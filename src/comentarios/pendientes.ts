import type { ConfigPosthog } from '../analitica/posthog.ts'

/**
 * Nunca se pierde un comentario (specs/analitica.md): primero se guarda en el teléfono y después se manda. Solo se borra
 * cuando PostHog contesta que lo recibió. Sin internet, con PostHog caído o con la app cerrada a medias, se queda guardado
 * y se manda en cuanto se pueda: al abrir la app, al volver el internet, al volver a la app y cada 30 s mientras haya
 * alguno pendiente.
 *
 * Se manda directo a la API de PostHog (`/i/v0/e/`) y no con `posthog.capture`, porque `capture` no avisa si llegó.
 *
 * Si el teléfono no deja guardar (sin espacio, bloqueado), el comentario se queda en la memoria de la app y se sigue
 * intentando mientras esté abierta; el aviso lo dice (pase adversarial, 2026-12-05).
 */

export const CLAVE_PENDIENTES = 'ajedrez.v1.comentarios-pendientes'

/** Un evento listo para la API de PostHog, con su id: si llega dos veces, PostHog lo cuenta una. */
export interface EventoComentario {
  uuid: string
  event: 'comentario_enviado'
  distinct_id: string
  /** cuándo se escribió (no cuándo llegó): así cae en su lugar de la grabación */
  timestamp: string
  properties: Record<string, unknown>
}

/** `sin_guardar`: no llegó y el teléfono no dejó guardarlo; vive mientras la app siga abierta. */
export type Resultado = 'enviado' | 'sin_internet' | 'pendiente' | 'sin_guardar'

/** Lo que cabe guardado en el teléfono, con las fotos: más que esto y las fotos de los más viejos se quitan (el texto, nunca). */
const MAX_GUARDADO = 1_200_000

const esEvento = (x: unknown): x is EventoComentario =>
  !!x && typeof x === 'object' && typeof (x as EventoComentario).uuid === 'string' && !!(x as EventoComentario).properties && typeof (x as EventoComentario).properties === 'object'

function leerGuardados(): EventoComentario[] {
  try {
    const t = localStorage.getItem(CLAVE_PENDIENTES)
    if (!t) return []
    const v: unknown = JSON.parse(t)
    return Array.isArray(v) ? v.filter(esEvento) : []
  } catch {
    return []
  }
}

/** Los que no se pudieron guardar en el teléfono: siguen aquí mientras la app esté abierta. */
let enMemoria: EventoComentario[] = []

export const leerPendientes = (): EventoComentario[] => {
  const g = leerGuardados()
  return [...g, ...enMemoria.filter((m) => !g.some((x) => x.uuid === m.uuid))]
}

const sinFoto = (e: EventoComentario, estado = 'no_cupo_en_el_telefono'): EventoComentario =>
  e.properties.foto ? { ...e, properties: { ...e.properties, foto: undefined, foto_estado: estado } } : e

/** Escribe la lista y comprueba que quedó; si no cabe, quita fotos de los más viejos. Dice si quedó guardada. */
function escribir(lista: EventoComentario[]): boolean {
  let l = lista
  for (let i = 0; i <= l.length; i++) {
    try {
      const t = JSON.stringify(l)
      if (t.length <= MAX_GUARDADO || i === l.length) {
        localStorage.setItem(CLAVE_PENDIENTES, t)
        if (localStorage.getItem(CLAVE_PENDIENTES) === t) return true
      }
    } catch {
      /* sin espacio: se quita una foto más */
    }
    if (i < l.length) l = l.map((e, j) => (j === i ? sinFoto(e) : e))
  }
  return false
}

/** Guarda (o reemplaza) el comentario. Es lo primero que pasa al tocar Enviar. Dice si quedó en el teléfono. */
export function guardarPendiente(e: EventoComentario): boolean {
  const ok = escribir([...leerGuardados().filter((x) => x.uuid !== e.uuid), e])
  enMemoria = enMemoria.filter((x) => x.uuid !== e.uuid)
  if (!ok) enMemoria.push(e)
  return ok
}

function quitar(uuid: string): void {
  enMemoria = enMemoria.filter((x) => x.uuid !== uuid)
  const g = leerGuardados()
  if (g.some((x) => x.uuid === uuid)) escribir(g.filter((x) => x.uuid !== uuid))
}

const sinRed = () => typeof navigator !== 'undefined' && navigator.onLine === false

/** Manda uno. 'ok' si PostHog lo recibió; 'grande' si no cabe; 'falla' en lo demás (se reintenta después). */
async function mandarUno(c: ConfigPosthog, e: EventoComentario, ms: number): Promise<'ok' | 'grande' | 'falla'> {
  const ctl = typeof AbortController === 'undefined' ? null : new AbortController()
  const reloj = setTimeout(() => ctl?.abort(), ms)
  try {
    const r = await fetch(`${c.servidor}/i/v0/e/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: c.llave, ...e }),
      signal: ctl?.signal,
    })
    if (r.ok) return 'ok'
    // 413: no cabe. Otro 4xx que no sea por esperar (429): algo del evento no le gustó; sin la foto va más ligero
    if (r.status === 413 || (r.status >= 400 && r.status < 500 && r.status !== 429 && r.status !== 408)) return 'grande'
    return 'falla'
  } catch {
    return 'falla'
  } finally {
    clearTimeout(reloj)
  }
}

/** Manda uno; si no cabe con la foto, va sin ella (el comentario es lo que no se puede perder). true si llegó. */
async function mandarConRespaldo(c: ConfigPosthog, e: EventoComentario, ms: number): Promise<boolean> {
  let r = await mandarUno(c, e, ms)
  if (r === 'grande' && e.properties.foto) {
    const ligero = sinFoto(e, 'no_cupo_en_posthog')
    guardarPendiente(ligero)
    r = await mandarUno(c, ligero, ms)
  }
  if (r === 'ok') quitar(e.uuid)
  return r === 'ok'
}

let enCurso: Promise<void> | null = null

/** Manda los que estén guardados, uno por uno. Nunca lanza. */
export function enviarPendientes(c: ConfigPosthog | null, ms = 15000): Promise<void> {
  if (!c) return Promise.resolve()
  if (enCurso) return enCurso
  enCurso = (async () => {
    for (const e of leerPendientes()) {
      if (sinRed()) return
      await mandarConRespaldo(c, e, ms)
    }
  })()
    .catch(() => undefined)
    .finally(() => {
      enCurso = null
    })
  return enCurso
}

/**
 * Guarda y manda uno nuevo; dice la verdad de lo que pasó. El nuevo va primero, sin esperar a los de antes (que siguen
 * después, por su cuenta): así el aviso no tarda más de `ms`.
 */
export async function enviarComentario(c: ConfigPosthog, e: EventoComentario, ms = 8000): Promise<Resultado> {
  const guardado = guardarPendiente(e)
  let llego = false
  if (!sinRed()) llego = await mandarConRespaldo(c, e, ms).catch(() => false)
  if (llego) {
    void enviarPendientes(c)
    return 'enviado'
  }
  if (!guardado) return 'sin_guardar'
  return sinRed() ? 'sin_internet' : 'pendiente'
}

let vigilando = false

/** Al abrir la app: manda lo pendiente ahora, al volver el internet, al volver a la app y cada 30 s si queda algo. */
export function vigilarPendientes(c: ConfigPosthog | null): void {
  if (!c || vigilando || typeof window === 'undefined') return
  vigilando = true
  const intentar = () => {
    if (leerPendientes().length > 0) void enviarPendientes(c)
  }
  try {
    window.addEventListener('online', intentar)
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && intentar())
    setInterval(intentar, 30_000)
    intentar()
  } catch {
    /* la app sigue */
  }
}

/** Un id único (para el evento y, si PostHog no cargó, para quien comenta). */
export function idNuevo(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  } catch {
    /* sin crypto */
  }
  const h = (n: number) =>
    Array.from({ length: n }, () =>
      Math.floor(Math.random() * 16)
        .toString(16),
    ).join('')
  return `${h(8)}-${h(4)}-4${h(3)}-${'89ab'[Math.floor(Math.random() * 4)]}${h(3)}-${h(12)}`
}
