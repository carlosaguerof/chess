import type { ConfigPosthog } from '../analitica/posthog.ts'
import { idNuevo } from './id.ts'
import { versionApp } from './version.ts'

export { idNuevo }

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
 *
 * Revisión del 2026-12-05: mientras la caja manda un comentario, los reintentos no lo tocan (`apartar`), y de lo guardado
 * solo se borra la misma copia que llegó. La cola ocupa poco (`MAX_GUARDADO`): vive junto al avance de Carlos, que nunca
 * se debe quedar sin espacio. Solo un 413 quita la foto; otro rechazo se reintenta unas veces y luego se deja guardado.
 *
 * Segunda revisión (2026-12-05): con la app abierta en dos pestañas, cada envío va con un candado entre pestañas
 * (`navigator.locks`), y la pestaña que arma un comentario lo marca como suyo (`tomado`) para que la otra no lo mande a
 * medias. La caja no corta su envío a los 8 s: lo deja terminar, y el comentario sigue apartado mientras tanto. Lo que
 * PostHog rechazó 5 veces se vuelve a intentar con una versión nueva de la app.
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
  /** cuántas veces PostHog lo rechazó en total, en todas las versiones (no se manda) */
  rechazos?: number
  /** cuándo fue el último rechazo (ms; no se manda): el siguiente intento espera `ESPERA_RECHAZO` */
  rechazado_en?: number
  /**
   * Qué copia es (no se manda): 0 la que se guarda al tocar "Enviar", 1 la completa, con la foto. Quitarle la foto no
   * cambia el número. Al llegar una copia, se borran las guardadas del mismo comentario con número igual o menor.
   */
  copia?: number
  /**
   * los rechazos de cada versión de la app (no se manda): a las `MAX_RECHAZOS` en una versión, esa ya no lo intenta; una
   * versión nueva empieza de cero. Por versión, para que dos pestañas de versiones distintas no se reinicien la cuenta.
   */
  rechazos_por_version?: Record<string, number>
  /** la pestaña que lo está armando o mandando, y desde cuándo (ms; no se manda): las demás no lo tocan un rato */
  tomado?: { pestana: string; en: number }
}

/**
 * `sin_guardar`: no llegó y el teléfono no dejó guardarlo; vive mientras la app siga abierta. `rechazado`: PostHog dijo
 * que no (no por tamaño); se queda guardado y se reintenta unas veces.
 */
export type Resultado = 'enviado' | 'sin_internet' | 'pendiente' | 'sin_guardar' | 'rechazado' | 'rechazado_final'

/**
 * Lo que puede ocupar la cola guardada, en caracteres: unas cuatro fotos y el texto de todos. El almacenamiento del
 * navegador es de unos 5 MB por sitio y lo comparte con la partida y el avance; con esto, la cola nunca pasa de un 10 %.
 * Más que esto y las fotos de los más viejos se quitan; si aún no cabe, sus datos de más (el texto y la hora, nunca).
 */
export const MAX_GUARDADO = 250_000

/** A los cuántos rechazos (que no son por tamaño) se deja de intentar. */
export const MAX_RECHAZOS = 5

/** Entre un rechazo y el siguiente intento, al menos esto (ms): así los 5 intentos duran unos minutos, no un instante. */
export const ESPERA_RECHAZO = 25_000

/** Lo que una pestaña aparta para sí (`tomado`) dura esto: si se cerró a medias, después lo manda otra. */
export const TOMADO_MS = 180_000

/** Lo más que se espera a PostHog en un envío (ms): la caja no corta antes; su aviso dice "está tardando" a los 8 s. */
export const ESPERA_ENVIO = 60_000

/** Esta pestaña. */
const PESTANA = idNuevo()

/** Lo más que un reintento de fondo espera a PostHog en cada intento (ms). */
export const ESPERA_FONDO = 15_000

/**
 * Lo más que la caja espera su turno en el candado entre pestañas (ms). Más que el peor reintento de fondo de otra
 * pestaña (dos intentos de 15 s, si el primero fue un 413, y un margen): ese no la hace rendirse. Si otra pestaña lo
 * tiene más tiempo (dormida a medio envío, o mandando su propia caja con PostHog muy lento), la caja se rinde: el
 * comentario queda guardado como pendiente, sale después, y el aviso termina (detalles de la tercera revisión,
 * 2026-12-09).
 */
export const ESPERA_CANDADO = 2 * ESPERA_FONDO + 10_000

/** No le tocó el candado entre pestañas a tiempo (`ESPERA_CANDADO`). */
export class CandadoOcupado extends Error {
  constructor() {
    super('candado ocupado')
  }
}

/**
 * Un candado entre pestañas para cada envío (y lo que guarda alrededor): dos pestañas nunca mandan el mismo comentario a
 * la vez ni se pisan la cola. Sin `navigator.locks` (Safari antes de 15.4), solo dentro de la pestaña; entre pestañas
 * queda la marca `tomado`.
 *
 * Con `espera`, se espera el turno a lo más eso: si no llega, se rechaza con `CandadoOcupado`, y `fn` ya no corre aunque
 * el turno llegue después (lo suelta en seguida). Una vez que le tocó, no se corta: el envío tiene su propio tope.
 */
let cadena: Promise<unknown> = Promise.resolve()
export function conCandado<T>(fn: () => Promise<T>, espera?: number): Promise<T> {
  let corrio = false
  let rendido = false
  const correr = (): Promise<T> => {
    // le tocó tarde: nadie lo espera ya; suelta el candado sin hacer nada
    if (rendido) return Promise.resolve(undefined as T)
    corrio = true
    return fn()
  }
  const enLaPestana = (): Promise<T> => {
    const r = cadena.then(correr, correr)
    cadena = r.catch(() => undefined)
    return r
  }
  let turno: Promise<T>
  try {
    const locks = typeof navigator !== 'undefined' ? (navigator as Navigator & { locks?: LockManager }).locks : undefined
    // si el candado del navegador falla (una página a medio cargar o encerrada), el de la pestaña
    turno = locks?.request
      ? (locks.request('ajedrez.v1.comentarios', correr) as Promise<T>).catch((e: unknown) => (corrio || rendido ? Promise.reject(e) : enLaPestana()))
      : enLaPestana()
  } catch {
    /* sin candado del navegador: el de la pestaña */
    turno = enLaPestana()
  }
  if (espera === undefined) return turno
  return new Promise<T>((ok, mal) => {
    const reloj = setTimeout(() => {
      if (corrio) return
      rendido = true
      mal(new CandadoOcupado())
    }, espera)
    turno.then(
      (v) => {
        clearTimeout(reloj)
        ok(v)
      },
      (e: unknown) => {
        clearTimeout(reloj)
        mal(e)
      },
    )
  })
}

/** Lo marca como de esta pestaña (al guardarlo), para que otra no lo mande a medias. */
export const tomar = (e: EventoComentario): EventoComentario => ({ ...e, tomado: { pestana: PESTANA, en: Date.now() } })
const soltarMarca = (e: EventoComentario): EventoComentario => {
  const { tomado: _, ...libre } = e
  return libre
}
const deOtraPestana = (e: EventoComentario): boolean => !!e.tomado && e.tomado.pestana !== PESTANA && Date.now() - e.tomado.en < TOMADO_MS

/** Los que la caja está armando o mandando: los reintentos de fondo no los tocan. */
const ocupados = new Set<string>()
export const apartar = (uuid: string): void => void ocupados.add(uuid)
export const soltar = (uuid: string): void => void ocupados.delete(uuid)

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

/** Si el comentario está guardado en el teléfono (cualquier copia). */
export const estaGuardado = (uuid: string): boolean => leerGuardados().some((x) => x.uuid === uuid)

/** Los que no se pudieron guardar en el teléfono: siguen aquí mientras la app esté abierta. */
let enMemoria: EventoComentario[] = []

const numero = (e: EventoComentario): number => e.copia ?? 0

/** La de memoria gana si es más completa, o la misma copia con más rechazos contados (el teléfono no dejó guardarlos). */
const ganaMemoria = (m: EventoComentario, x: EventoComentario): boolean =>
  numero(m) > numero(x) || (numero(m) === numero(x) && ((m.rechazos ?? 0) > (x.rechazos ?? 0) || (m.rechazado_en ?? 0) > (x.rechazado_en ?? 0)))

/** Los rechazos de este comentario en esta versión de la app. */
export const rechazosAqui = (e: EventoComentario): number => e.rechazos_por_version?.[versionApp()] ?? 0

/** Lo guardado y, si la memoria tiene una versión más al día de alguno (no cupo en el teléfono), esa. */
export const leerPendientes = (): EventoComentario[] => {
  const g = leerGuardados().map((x) => {
    const m = enMemoria.find((y) => y.uuid === x.uuid)
    return m && ganaMemoria(m, x) ? m : x
  })
  return [...g, ...enMemoria.filter((m) => !g.some((x) => x.uuid === m.uuid))]
}

const sinFoto = (e: EventoComentario, estado = 'no_cupo_en_el_telefono'): EventoComentario =>
  e.properties.foto ? { ...e, properties: { ...e.properties, foto: undefined, foto_estado: estado } } : e

/**
 * Lo que se queda de un comentario al que, sin fotos, todavía no le cabe la cola: el texto, su hora, dónde estaba (la
 * pantalla, la versión, el enlace a la grabación) y lo que veía: la posición (`fen`) y, si son cortos, el curso, la
 * lección, el paso, el lado o el bot. La grabación no basta: si los comentarios se juntan sin salir, lo más probable es
 * que PostHog no se alcanzara y tampoco haya grabación (revisión, 2026-12-10). Lo de más (la narración, las jugadas, el
 * navegador…) se va, y `datos_estado` lo dice (detalles de la tercera revisión, 2026-12-09).
 */
const ESENCIALES = ['texto', 'abierto_en', 'enviado_en', 'zona_horaria', 'pantalla_ruta', 'pantalla_nombre', 'abierto_desde', 'version', 'foto_estado', 'grabacion_url', '$session_id', '$lib', '$process_person_profile', 'error_al_armar', 'fen', 'paso_a_paso_fen']
/** Lo que dice en qué iba: se queda si cabe en `CORTO` caracteres. */
const SI_SON_CORTOS = ['curso', 'leccion', 'leccion_numero', 'vuelta', 'momento', 'paso', 'ply', 'lado', 'bot', 'pieza', 'pagina', 'paso_a_paso_paso']
const CORTO = 60
const recortado = (e: EventoComentario): EventoComentario => {
  const f = sinFoto(e)
  if (f.properties.datos_estado) return f
  const queda = (k: string) => ESENCIALES.includes(k) || (SI_SON_CORTOS.includes(k) && String(f.properties[k]).length <= CORTO)
  const p = Object.fromEntries(Object.keys(f.properties).filter(queda).map((k) => [k, f.properties[k]]))
  return { ...f, properties: { ...p, datos_estado: 'recortados_en_el_telefono' } }
}

/** Escribe el texto de la cola y comprueba que quedó. */
function guardarTexto(t: string): boolean {
  try {
    localStorage.setItem(CLAVE_PENDIENTES, t)
    return localStorage.getItem(CLAVE_PENDIENTES) === t
  } catch {
    return false
  }
}

/**
 * Escribe la lista y comprueba que quedó. Dice si quedó guardada.
 * 1. Si pasa de `MAX_GUARDADO`, o el teléfono no tiene espacio, quita las fotos de los más viejos, una por una.
 * 2. Si sin fotos todavía pasa del tope, quita de los más viejos los datos de más (nunca el texto ni la hora), hasta que
 *    quepa. Si ni así cabe (cientos de comentarios sin mandar), se guarda igual: el texto no se pierde.
 * Si lo que falta es espacio en el teléfono y no el tope, no se recorta nada: lo que no cupo sigue completo en la memoria
 * de la app (`guardarPendiente`).
 */
function escribir(lista: EventoComentario[]): boolean {
  let l = lista
  let cambio = true
  for (let i = 0; i <= l.length; i++) {
    // un paso que no cambia nada (uno sin foto) no se vuelve a medir
    if (cambio) {
      let t: string | null = null
      try {
        t = JSON.stringify(l)
      } catch {
        /* no se pudo medir: se quita una foto más */
      }
      if (t !== null && t.length <= MAX_GUARDADO && guardarTexto(t)) return true
    }
    if (i < l.length) {
      const sin = sinFoto(l[i]!)
      cambio = sin !== l[i]
      if (cambio) l = l.map((e, j) => (j === i ? sin : e))
    }
  }
  let t: string
  try {
    t = JSON.stringify(l)
  } catch {
    return false
  }
  // lo que mide la lista ("[a,b,…]") cambia en lo que cambia cada uno: no hace falta medirla toda en cada paso
  let largo = t.length
  for (let i = 0; i < l.length && largo > MAX_GUARDADO; i++) {
    const r = recortado(l[i]!)
    // si ya solo traía lo esencial, recortarlo no ahorra nada: se queda como estaba (y no se marca)
    const ahorro = JSON.stringify(l[i]).length - JSON.stringify(r).length
    if (r === l[i] || ahorro <= 0) continue
    largo -= ahorro
    l = l.map((e, j) => (j === i ? r : e))
  }
  if (largo !== t.length) t = JSON.stringify(l)
  return guardarTexto(t)
}

/** Guarda (o reemplaza) el comentario. Es lo primero que pasa al tocar Enviar. Dice si quedó en el teléfono. */
export function guardarPendiente(e: EventoComentario): boolean {
  // si ya estaba, se queda en su lugar (no pasa a ser el más nuevo: las fotos se quitan de los más viejos)
  const g = leerGuardados()
  const ok = escribir(g.some((x) => x.uuid === e.uuid) ? g.map((x) => (x.uuid === e.uuid ? e : x)) : [...g, e])
  enMemoria = enMemoria.filter((x) => x.uuid !== e.uuid)
  if (!ok) enMemoria.push(e)
  return ok
}

/** Una copia que ya no hace falta si `llego` llegó: del mismo comentario y no más completa (con o sin su foto). */
const cubierta = (x: EventoComentario, llego: EventoComentario): boolean => x.uuid === llego.uuid && numero(x) <= numero(llego)

/** Quita lo que la copia que llegó ya cubre. Si lo guardado es una copia más completa, se queda: nunca se borra lo que no llegó. */
function quitar(llego: EventoComentario): void {
  enMemoria = enMemoria.filter((x) => !cubierta(x, llego))
  const g = leerGuardados()
  if (g.some((x) => cubierta(x, llego))) escribir(g.filter((x) => !cubierta(x, llego)))
}

const sinRed = () => typeof navigator !== 'undefined' && navigator.onLine === false

/**
 * Manda uno. 'ok' si PostHog lo recibió; 'grande' si no cabe (413); 'rechazo' si dijo que no por otra cosa (otro 4xx
 * que no sea por esperar); 'falla' en lo demás (sin red, caído, tardó): se reintenta después.
 */
async function mandarUno(c: ConfigPosthog, e: EventoComentario, ms: number): Promise<'ok' | 'grande' | 'rechazo' | 'falla'> {
  const ctl = typeof AbortController === 'undefined' ? null : new AbortController()
  const reloj = setTimeout(() => ctl?.abort(), ms)
  try {
    const r = await fetch(`${c.servidor}/i/v0/e/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: c.llave, uuid: e.uuid, event: e.event, distinct_id: e.distinct_id, timestamp: e.timestamp, properties: e.properties }),
      signal: ctl?.signal,
    })
    if (r.ok) return 'ok'
    if (r.status === 413) return 'grande'
    if (r.status >= 400 && r.status < 500 && r.status !== 429 && r.status !== 408) return 'rechazo'
    return 'falla'
  } catch {
    return 'falla'
  } finally {
    clearTimeout(reloj)
  }
}

/**
 * Manda uno; si no cabe con la foto (413), va sin ella: el comentario es lo que no se puede perder. Lo guardado se toca
 * solo para eso, para contar un rechazo o para quitar la copia que llegó.
 */
async function mandarConRespaldo(c: ConfigPosthog, e: EventoComentario, ms: number): Promise<'ok' | 'rechazo' | 'rechazo_final' | 'falla'> {
  let actual = e
  let r = await mandarUno(c, actual, ms)
  if (r === 'grande' && actual.properties.foto) {
    actual = sinFoto(actual, 'no_cupo_en_posthog')
    guardarPendiente(tomar(actual))
    r = await mandarUno(c, actual, ms)
  }
  if (r === 'ok') {
    quitar(actual)
    return 'ok'
  }
  if (r === 'rechazo' || r === 'grande') {
    // se cuenta sobre lo guardado (con o sin su foto), si sigue siendo esta copia o una menos completa: no se pisa una más nueva
    // cada versión de la app lleva su cuenta: una nueva empieza de cero
    const g = leerPendientes().find((x) => cubierta(x, actual))
    if (!g) return 'rechazo'
    const v = versionApp()
    const aqui = rechazosAqui(g) + 1
    guardarPendiente(soltarMarca({ ...g, rechazos: (g.rechazos ?? 0) + 1, rechazos_por_version: { ...g.rechazos_por_version, [v]: aqui }, rechazado_en: Date.now() }))
    return aqui >= MAX_RECHAZOS ? 'rechazo_final' : 'rechazo'
  }
  return 'falla'
}

/**
 * Si todavía se reintenta: no lo está mandando esta pestaña ni lo tiene otra, no se acaba de rechazar, y no llegó a los
 * `MAX_RECHAZOS` en esta versión de la app.
 */
const sePuedeMandar = (e: EventoComentario): boolean =>
  !ocupados.has(e.uuid) &&
  !deOtraPestana(e) &&
  rechazosAqui(e) < MAX_RECHAZOS &&
  Date.now() - (e.rechazado_en ?? 0) >= ESPERA_RECHAZO

const porMandar = (): EventoComentario[] => leerPendientes().filter(sePuedeMandar)

/** Lo que no llegó queda libre para los reintentos, de esta pestaña o de otra. */
function liberar(uuid: string): void {
  const g = leerPendientes().find((x) => x.uuid === uuid)
  if (g?.tomado) guardarPendiente(soltarMarca(g))
}

let enCurso: Promise<void> | null = null
/** Alguien pidió mandar mientras ya se mandaba: al terminar, se da otra vuelta (con lo que haya entonces). */
let otraVuelta = false

/** Manda los que estén guardados, uno por uno, cada uno con el candado entre pestañas. Nunca lanza. */
export function enviarPendientes(c: ConfigPosthog | null, ms = ESPERA_FONDO): Promise<void> {
  if (!c) return Promise.resolve()
  if (enCurso) {
    otraVuelta = true
    // si la vuelta en curso ya no alcanza a verlo (terminó y solo falta cerrarse), se da otra al cerrarse
    return enCurso.then(() => (otraVuelta ? enviarPendientes(c, ms) : undefined))
  }
  enCurso = (async () => {
    do {
      otraVuelta = false
      for (const { uuid } of porMandar()) {
        if (sinRed()) return
        await conCandado(async () => {
          // ya con el candado, se vuelve a leer: otra pestaña (o la caja) pudo mandarlo o tomarlo mientras tanto
          const e = leerPendientes().find((x) => x.uuid === uuid)
          if (!e || !sePuedeMandar(e)) return
          ocupados.add(uuid)
          // marcado como de esta pestaña mientras sale (por si el navegador no tiene candado entre pestañas)
          guardarPendiente(tomar(e))
          let r: 'ok' | 'rechazo' | 'rechazo_final' | 'falla' = 'falla'
          try {
            r = await mandarConRespaldo(c, e, ms)
          } finally {
            if (r === 'falla') liberar(uuid)
            ocupados.delete(uuid)
          }
        })
      }
    } while (otraVuelta)
  })()
    .catch(() => undefined)
    .finally(() => {
      enCurso = null
    })
  return enCurso
}

/**
 * Guarda y manda uno nuevo; dice la verdad de lo que pasó. El nuevo va primero, sin esperar a los de antes (que siguen
 * después, por su cuenta). No se corta a los pocos segundos: si PostHog tarda, la caja dice "está tardando" y esto
 * espera hasta `ms`; mientras, el comentario sigue apartado y ningún reintento lo toca, en esta pestaña ni en otra.
 */
export async function enviarComentario(c: ConfigPosthog, e: EventoComentario, ms = ESPERA_ENVIO, esperaCandado = ESPERA_CANDADO): Promise<Resultado> {
  apartar(e.uuid)
  let resultado: Resultado = 'pendiente'
  try {
    resultado = await conCandado(async (): Promise<Resultado> => {
      // si la copia completa no cupo, la que se guardó al tocar "Enviar" sí está: el texto no se pierde
      const guardado = guardarPendiente(tomar(e)) || leerGuardados().some((x) => x.uuid === e.uuid)
      let r: 'ok' | 'rechazo' | 'rechazo_final' | 'falla' = 'falla'
      try {
        if (!sinRed()) r = await mandarConRespaldo(c, e, ms).catch((): 'falla' => 'falla')
      } finally {
        if (r === 'falla') liberar(e.uuid)
      }
      if (r === 'ok') return 'enviado'
      if (!guardado) return 'sin_guardar'
      if (r === 'rechazo') return 'rechazado'
      if (r === 'rechazo_final') return 'rechazado_final'
      return sinRed() ? 'sin_internet' : 'pendiente'
    }, esperaCandado).catch((err: unknown): Resultado => {
      if (!(err instanceof CandadoOcupado)) throw err
      // otra pestaña tiene el candado demasiado tiempo (dormida a medio envío): se da por pendiente y se suelta. La copia
      // completa se guarda sin marca, libre para los reintentos (de esta pestaña o de otra)
      const guardado = guardarPendiente(e) || estaGuardado(e.uuid)
      if (!guardado) return 'sin_guardar'
      return sinRed() ? 'sin_internet' : 'pendiente'
    })
    return resultado
  } finally {
    soltar(e.uuid)
    // si llegó, los de antes siguen ahora; si no, no se reintenta al instante (lo toman los 30 s o el internet que vuelve)
    if (resultado === 'enviado') void enviarPendientes(c)
  }
}

let vigilando = false

/** Al abrir la app: manda lo pendiente ahora, al volver el internet, al volver a la app y cada 30 s si queda algo. */
export function vigilarPendientes(c: ConfigPosthog | null): void {
  if (!c || vigilando || typeof window === 'undefined') return
  vigilando = true
  const intentar = () => {
    if (porMandar().length > 0) void enviarPendientes(c)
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
