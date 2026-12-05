import { guardar, leer } from '../estado/almacen.ts'
import type { ConfigPosthog } from '../analitica/posthog.ts'

/**
 * Nunca se pierde un comentario (specs/analitica.md): primero se guarda en el teléfono y después se manda. Solo se borra
 * cuando PostHog contesta que lo recibió. Sin internet, con PostHog caído o con la app cerrada a medias, se queda guardado
 * y se manda en cuanto se pueda: al abrir la app, al volver el internet, al volver a la app y cada 30 s mientras haya
 * alguno pendiente.
 *
 * Se manda directo a la API de PostHog (`/i/v0/e/`) y no con `posthog.capture`, porque `capture` no avisa si llegó.
 */

export const CLAVE_PENDIENTES = 'comentarios-pendientes'

/** Un evento listo para la API de PostHog, con su id: si llega dos veces, PostHog lo cuenta una. */
export interface EventoComentario {
  uuid: string
  event: 'comentario_enviado'
  distinct_id: string
  /** cuándo se escribió (no cuándo llegó): así cae en su lugar de la grabación */
  timestamp: string
  properties: Record<string, unknown>
}

export type Resultado = 'enviado' | 'sin_internet' | 'pendiente'

export const leerPendientes = (): EventoComentario[] => leer<EventoComentario[]>(CLAVE_PENDIENTES, [])

/** Guarda el comentario en el teléfono. Es lo primero que pasa al tocar Enviar. */
export function guardarPendiente(e: EventoComentario): void {
  guardar(CLAVE_PENDIENTES, [...leerPendientes().filter((x) => x.uuid !== e.uuid), e])
}

function quitar(uuid: string): void {
  guardar(
    CLAVE_PENDIENTES,
    leerPendientes().filter((x) => x.uuid !== uuid),
  )
}

function reemplazar(e: EventoComentario): void {
  guardar(
    CLAVE_PENDIENTES,
    leerPendientes().map((x) => (x.uuid === e.uuid ? e : x)),
  )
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
    if (r.status === 413) return 'grande'
    return 'falla'
  } catch {
    return 'falla'
  } finally {
    clearTimeout(reloj)
  }
}

let enCurso: Promise<void> | null = null

/** Manda los que estén guardados, uno por uno. Nunca lanza. */
export function enviarPendientes(c: ConfigPosthog | null, ms = 15000): Promise<void> {
  if (!c) return Promise.resolve()
  if (enCurso) return enCurso
  enCurso = (async () => {
    for (const e of leerPendientes()) {
      if (sinRed()) return
      let r = await mandarUno(c, e, ms)
      // si no cabe por la foto, va sin ella: el comentario es lo que no se puede perder
      if (r === 'grande' && e.properties.foto) {
        const sinFoto = { ...e, properties: { ...e.properties, foto: undefined, foto_estado: 'no_cupo_en_posthog' } }
        reemplazar(sinFoto)
        r = await mandarUno(c, sinFoto, ms)
      }
      if (r === 'ok') quitar(e.uuid)
    }
  })()
    .catch(() => undefined)
    .finally(() => {
      enCurso = null
    })
  return enCurso
}

/** Guarda y manda uno nuevo; dice la verdad de lo que pasó. */
export async function enviarComentario(c: ConfigPosthog, e: EventoComentario, ms = 10000): Promise<Resultado> {
  guardarPendiente(e)
  if (sinRed()) return 'sin_internet'
  if (enCurso) await enCurso
  await enviarPendientes(c, ms)
  if (!leerPendientes().some((x) => x.uuid === e.uuid)) return 'enviado'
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
