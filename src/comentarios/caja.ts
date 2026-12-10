import { useSyncExternalStore } from 'react'
import { configPosthog, posthogListo, sesionActual, type Sesion } from '../analitica/posthog.ts'
import { fechaLocal, tomarMomento, type Momento } from './contexto.ts'
import { prepararFoto, tomarFoto, type Foto } from './foto.ts'
import { apartar, enviarComentario, estaGuardado, guardarPendiente, idNuevo, soltar, tomar, vigilarPendientes, type EventoComentario, type Resultado } from './pendientes.ts'
import { guardar, leer } from '../estado/almacen.ts'

/**
 * "Enviar un comentario" (specs/analitica.md, specs/ux.md): la caja se abre encima de lo que estaba, sin cambiar de
 * pantalla, y el comentario se manda con todo lo que había en pantalla, la foto y su grabación.
 */

/** Sin llave de PostHog no se ofrece: no llegaría a ningún lado. */
export const hayComentarios = (): boolean => configPosthog() !== null

export const MAX_TEXTO = 500

/**
 * Lo que dice el aviso: el resultado, o que se está mandando ("enviando", y "tardando" pasados 8 s; "tardando_sin_guardar"
 * si para entonces el teléfono no dejó guardarlo).
 */
export type EstadoAviso = Resultado | 'enviando' | 'tardando' | 'tardando_sin_guardar'

/** Mientras se manda, el aviso no se va solo. */
export const enCamino = (r: EstadoAviso | null | undefined): boolean => r === 'enviando' || r === 'tardando' || r === 'tardando_sin_guardar'

export interface Aviso {
  resultado: EstadoAviso
  texto: string
  /** es de un comentario anterior: se queda sus 5 s, aunque mientras tanto llegue lo del último */
  anterior?: boolean
  /** cada aviso, el suyo: aunque diga lo mismo que el anterior, es otro (y su reloj de 5 s empieza de nuevo) */
  n: number
}

/** A los cuántos ms de "Enviando…" el aviso dice que está tardando (el envío sigue). */
export const AVISO_TARDANDO_MS = 8000

interface Estado {
  abierta: boolean
  momento: Momento | null
  foto: Promise<Foto> | null
  sesion: Sesion
  aviso: Aviso | null
}

let estado: Estado = { abierta: false, momento: null, foto: null, sesion: {}, aviso: null }
const oyentes = new Set<() => void>()
const cambiar = (e: Partial<Estado>) => {
  estado = { ...estado, ...e }
  for (const f of oyentes) f()
}

const suscribir = (f: () => void) => {
  oyentes.add(f)
  return () => void oyentes.delete(f)
}

export function useCaja(): Estado {
  return useSyncExternalStore(suscribir, () => estado)
}

/**
 * La caja está abierta: la partida se detiene mientras tanto (el reloj y el bot). La pantalla solo se entera de eso: los
 * cambios del aviso no la vuelven a pintar (detalles de la tercera revisión, 2026-12-09).
 */
export const useCajaAbierta = (): boolean => useSyncExternalStore(suscribir, () => estado.abierta)

/** Al abrir la app: lo pendiente se manda, y la librería de la foto se baja después de cargar (sin frenar nada). */
export function iniciarComentarios(): void {
  const c = configPosthog()
  if (!c) return
  try {
    // lo pendiente sale después de que la app cargó, como PostHog: no compite con la primera pantalla
    const despues = () => {
      vigilarPendientes(c)
      setTimeout(() => void prepararFoto(), 1500)
    }
    if (document.readyState === 'complete') despues()
    else window.addEventListener('load', despues, { once: true })
    window.addEventListener('hashchange', () => {
      // Atrás (o deslizar en Safari) con la caja abierta: la caja era de la pantalla de antes; se cierra, y lo escrito
      // se queda como borrador para la próxima vez que se abra (specs/ux.md)
      if (estado.abierta) cerrarComentario(true)
      // el aviso es de la pantalla donde se escribió: al cambiar de pantalla se va (no tapa la barra de la siguiente);
      // lo que todavía no se ha dicho (un anterior que terminó mal, lo que sigue en camino) sale en la nueva
      else if (estado.aviso && !enCamino(estado.aviso.resultado)) quitarAviso()
    })
  } catch {
    /* la app sigue */
  }
}

/** El id del último comentario enviado: su aviso es el que se ve. */
let ultimoEnvio: string | null = null
/**
 * Lo del último comentario que todavía no se ha visto: "enviando" o "tardando" mientras se manda, o su resultado si
 * llegó con otra caja abierta. Al cerrarse esa caja, sale.
 */
let sinVer: EstadoAviso | null = null
/** Los resultados de comentarios anteriores que terminaron mal mientras salía otro: se dicen, en orden; no se pierden. */
const anteriores: Resultado[] = []

let numeroDeAviso = 0
const mostrar = (r: EstadoAviso, texto = TEXTOS[r], deAnterior = false) =>
  cambiar({ aviso: { resultado: r, texto, anterior: deAnterior || undefined, n: ++numeroDeAviso } })

/** Pone el aviso que toca, si la caja está cerrada: primero lo malo de uno anterior, luego lo del último. */
function refrescar(): void {
  // nunca encima de la caja, ni en lugar del aviso de un anterior que todavía se lee (al irse, sale lo que siga)
  if (estado.abierta || estado.aviso?.anterior) return
  const r = anteriores.shift()
  if (r) {
    mostrar(r, TEXTOS_ANTERIOR[r], true)
    return
  }
  if (sinVer) {
    mostrar(sinVer)
    if (!enCamino(sinVer)) sinVer = null
  }
}

/** Lo escrito en la caja abierta, y lo que quedó de borrador al cambiar de pantalla con ella abierta. */
let textoEnCaja = ''
let borrador = ''
export const anotarTexto = (t: string): void => void (textoEnCaja = t)
export const borradorGuardado = (): string => borrador

/** Abre la caja. Lo que había en pantalla y la foto se toman aquí, antes de que la caja se vea. */
export function abrirComentario(desde: 'mas' | 'barra' | 'dialogo'): void {
  if (!hayComentarios() || estado.abierta) return
  const momento = tomarMomento(desde)
  const foto = tomarFoto()
  textoEnCaja = borrador
  // ningún aviso encima de la caja (lo que no se vio, sale al cerrarla)
  cambiar({ abierta: true, momento, foto, sesion: {}, aviso: null })
  // la grabación, en este momento (si PostHog ya cargó; si no, al enviar)
  void posthogListo(0).then((p) => estado.momento === momento && cambiar({ sesion: sesionActual(p) }))
}

/** Cierra la caja. Con `guardarBorrador` (al cambiar de pantalla), lo escrito se queda para la próxima vez. */
export function cerrarComentario(guardarBorrador = false): void {
  if (!estado.abierta) return
  borrador = guardarBorrador && textoEnCaja.trim() ? textoEnCaja : ''
  textoEnCaja = ''
  cambiar({ abierta: false, momento: null, foto: null, sesion: {} })
  refrescar()
}

export function quitarAviso(): void {
  cambiar({ aviso: null })
  // si algo sigue en camino, o hay algo que no se ha visto, sale
  refrescar()
}

/** Quien comenta, si PostHog no cargó: un id propio, guardado en el teléfono. */
function idPropio(): string {
  let id = leer<string>('comentarios-id', '')
  if (!id) {
    id = idNuevo()
    guardar('comentarios-id', id)
  }
  return id
}

const TEXTOS: Record<EstadoAviso, string> = {
  enviando: 'Enviando tu comentario…',
  enviado: 'Comentario enviado.',
  sin_internet: 'Sin internet: tu comentario se guardó y se enviará cuando haya internet.',
  pendiente: 'No se pudo enviar ahora: tu comentario se guardó y se enviará solo en cuanto se pueda.',
  sin_guardar: 'No se pudo enviar ni guardar en el teléfono: se seguirá intentando mientras la app esté abierta.',
  rechazado: 'PostHog no aceptó tu comentario: se quedó guardado en el teléfono y se intentará unas veces más.',
  rechazado_final: 'PostHog no aceptó tu comentario: se quedó guardado en el teléfono y se volverá a intentar con la próxima versión de la app.',
  tardando: 'Está tardando: tu comentario ya está guardado en el teléfono y saldrá en cuanto se pueda.',
  // solo dice "guardado" si de verdad lo está (detalles de la tercera revisión, 2026-12-09)
  tardando_sin_guardar: 'Está tardando, y el teléfono no dejó guardar tu comentario: se seguirá intentando mientras la app esté abierta.',
}

/** De un comentario anterior, que terminó mal mientras salía otro. */
const TEXTOS_ANTERIOR: Record<Resultado, string> = {
  enviado: 'Tu comentario anterior llegó.',
  sin_internet: 'Tu comentario anterior no se pudo enviar (sin internet): se guardó y se enviará cuando haya internet.',
  pendiente: 'Tu comentario anterior no se pudo enviar todavía: se guardó y se enviará solo en cuanto se pueda.',
  sin_guardar: 'Tu comentario anterior no se pudo enviar ni guardar en el teléfono: se seguirá intentando mientras la app esté abierta.',
  rechazado: 'PostHog no aceptó tu comentario anterior: se quedó guardado en el teléfono y se intentará unas veces más.',
  rechazado_final: 'PostHog no aceptó tu comentario anterior: se quedó guardado en el teléfono y se volverá a intentar con la próxima versión de la app.',
}

const zonaHoraria = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    return ''
  }
}

/**
 * El evento `comentario_enviado` con lo que ya se sabe al tocar Enviar (todo menos la foto y, si PostHog no había
 * cargado, la sesión). No espera nada: se guarda en el teléfono en ese mismo instante.
 */
export function eventoBase(uuid: string, texto: string, momento: Momento, sesion: Sesion): EventoComentario {
  const { datos, ajustes, abierto_en, ...resto } = momento
  const ajustesPlanos = Object.fromEntries(Object.entries(ajustes).map(([k, v]) => [`ajuste_${k}`, v]))
  return {
    uuid,
    event: 'comentario_enviado',
    distinct_id: sesion.distinct_id ?? idPropio(),
    // en la línea de tiempo (y en la grabación) cae cuando abrí la caja: lo que veía
    timestamp: new Date(abierto_en).toISOString(),
    properties: {
      texto,
      abierto_en,
      enviado_en: fechaLocal(),
      zona_horaria: zonaHoraria(),
      ...resto,
      ...datos,
      ...ajustesPlanos,
      foto_estado: 'no_se_tomo',
      grabacion_url: sesion.grabacion_url,
      navegador: navigator.userAgent,
      $session_id: sesion.session_id,
      $current_url: location.href,
      $host: location.host,
      $pathname: location.pathname,
      $screen_width: screen.width,
      $screen_height: screen.height,
      $viewport_width: momento.pantalla_ancho,
      $viewport_height: momento.pantalla_alto,
      $lib: 'chess-comentarios',
      // nadie se identifica: el comentario no crea una persona en PostHog
      $process_person_profile: false,
    },
  }
}

/** Le suma la foto y la sesión (si PostHog carga en 1.5 s; la foto, si llega en 4 s). */
export async function completarEvento(base: EventoComentario, foto: Promise<Foto> | null, sesionAlAbrir: Sesion): Promise<EventoComentario> {
  const ph = await posthogListo(1500)
  const sesion = { ...sesionActual(ph), ...Object.fromEntries(Object.entries(sesionAlAbrir).filter(([, v]) => v)) }
  const f: Foto = foto ? await Promise.race([foto, new Promise<Foto>((r) => setTimeout(() => r({ foto_estado: 'tardo_demasiado' }), 4000))]) : { foto_estado: 'no_se_tomo' }
  return {
    ...base,
    // el mismo de la copia ya guardada: si las dos llegaran, PostHog las junta por su id
    distinct_id: base.distinct_id,
    properties: { ...base.properties, ...f, grabacion_url: sesion.grabacion_url, $session_id: sesion.session_id },
  }
}

/** Para las pruebas de unidad: el evento completo de una vez. */
export async function armarEvento(texto: string, momento: Momento, foto: Promise<Foto> | null, sesionAlAbrir: Sesion): Promise<EventoComentario> {
  return completarEvento(eventoBase(idNuevo(), texto, momento, sesionAlAbrir), foto, sesionAlAbrir)
}

/**
 * Manda el comentario escrito. Al tocar Enviar, el texto se guarda en el teléfono en ese instante y la caja se cierra:
 * regresas a donde estabas sin esperar. El aviso dice "Enviando…" y luego lo que de verdad pasó.
 */
export async function enviar(texto: string): Promise<Resultado> {
  const c = configPosthog()
  const { momento, foto, sesion } = estado
  if (!c || !momento) return 'pendiente'
  const uuid = idNuevo()
  const t = texto.slice(0, MAX_TEXTO)
  let base: EventoComentario
  try {
    base = eventoBase(uuid, t, momento, sesion)
  } catch (err) {
    // si algo falló al armarlo, el texto no se pierde: va con lo mínimo
    base = {
      uuid,
      event: 'comentario_enviado',
      distinct_id: idPropio(),
      timestamp: new Date().toISOString(),
      properties: { texto: t, abierto_en: momento.abierto_en, pantalla_ruta: momento.pantalla_ruta, pantalla_nombre: momento.pantalla_nombre, error_al_armar: String((err as Error)?.message ?? err).slice(0, 200), $process_person_profile: false },
    }
  }
  apartar(uuid)
  // el resultado del último que no se ha visto (llegó con esta caja abierta): si fue malo, pasa a decirse como anterior
  if (sinVer && !enCamino(sinVer) && sinVer !== 'enviado') anteriores.push(sinVer as Resultado)
  ultimoEnvio = uuid
  sinVer = 'enviando'
  let resultado: Resultado = 'pendiente'
  // si PostHog tarda, el aviso lo dice (el envío sigue: no se corta, y nadie más lo toca mientras); "guardado en el
  // teléfono", solo si lo está en ese momento
  const reloj = setTimeout(() => {
    if (ultimoEnvio !== uuid || sinVer !== 'enviando') return
    sinVer = estaGuardado(uuid) ? 'tardando' : 'tardando_sin_guardar'
    if (estado.aviso?.resultado === 'enviando') mostrar(sinVer)
  }, AVISO_TARDANDO_MS)
  try {
    // marcado como de esta pestaña: otra pestaña no lo manda a medias
    guardarPendiente(tomar(base))
    cerrarComentario() // muestra "Enviando tu comentario…"
    // la copia completa es la 1: al llegar, se lleva también la 0 que se guardó al tocar "Enviar"
    const completo = { ...(await completarEvento(base, foto, sesion).catch(() => base)), copia: 1 }
    resultado = await enviarComentario(c, completo)
  } catch {
    resultado = 'pendiente'
  } finally {
    clearTimeout(reloj)
    soltar(uuid)
  }
  if (ultimoEnvio === uuid) {
    // el último: su resultado, nunca encima de una caja abierta (sale al cerrarla)
    sinVer = resultado
    refrescar()
  } else if (resultado !== 'enviado') {
    // uno anterior que terminó mal mientras salía otro: se dice
    anteriores.push(resultado)
    refrescar()
  }
  return resultado
}
