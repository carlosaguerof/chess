import { useSyncExternalStore } from 'react'
import { configPosthog, posthogListo, sesionActual, type Sesion } from '../analitica/posthog.ts'
import { fechaLocal, tomarMomento, type Momento } from './contexto.ts'
import { prepararFoto, tomarFoto, type Foto } from './foto.ts'
import { apartar, enviarComentario, guardarPendiente, idNuevo, soltar, vigilarPendientes, type EventoComentario, type Resultado } from './pendientes.ts'
import { guardar, leer } from '../estado/almacen.ts'

/**
 * "Enviar un comentario" (specs/analitica.md, specs/ux.md): la caja se abre encima de lo que estaba, sin cambiar de
 * pantalla, y el comentario se manda con todo lo que había en pantalla, la foto y su grabación.
 */

/** Sin llave de PostHog no se ofrece: no llegaría a ningún lado. */
export const hayComentarios = (): boolean => configPosthog() !== null

export const MAX_TEXTO = 500

export interface Aviso {
  resultado: Resultado | 'enviando'
  texto: string
}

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

export function useCaja(): Estado {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f)
      return () => oyentes.delete(f)
    },
    () => estado,
  )
}

/** La caja está abierta: la partida se detiene mientras tanto (el reloj y el bot). */
export const useCajaAbierta = (): boolean => useCaja().abierta

/** Al abrir la app: lo pendiente se manda, y la librería de la foto se baja después de cargar (sin frenar nada). */
export function iniciarComentarios(): void {
  const c = configPosthog()
  if (!c) return
  vigilarPendientes(c)
  try {
    const despues = () => setTimeout(() => void prepararFoto(), 1500)
    if (document.readyState === 'complete') despues()
    else window.addEventListener('load', despues, { once: true })
    // el aviso es de la pantalla donde se escribió: al cambiar de pantalla se va (no tapa la barra de la siguiente)
    window.addEventListener('hashchange', () => estado.aviso && estado.aviso.resultado !== 'enviando' && quitarAviso())
  } catch {
    /* la app sigue */
  }
}

/** Abre la caja. Lo que había en pantalla y la foto se toman aquí, antes de que la caja se vea. */
/** El id del último comentario enviado: solo su resultado sale en el aviso (no el de uno anterior, que tardó más). */
let ultimoEnvio: string | null = null
/**
 * Lo del último comentario que todavía no se ha visto: "enviando" mientras se manda, o su resultado si llegó con otra caja
 * abierta. Si esa caja se cierra sin enviar, sale.
 */
let sinVer: Resultado | 'enviando' | null = null

const mostrar = (r: Resultado | 'enviando') => cambiar({ aviso: { resultado: r, texto: TEXTOS[r] } })

export function abrirComentario(desde: 'mas' | 'barra' | 'dialogo'): void {
  if (!hayComentarios() || estado.abierta) return
  const momento = tomarMomento(desde)
  const foto = tomarFoto()
  // el aviso de un comentario anterior no sale encima de la caja nueva (si se cierra sin enviar, regresa)
  cambiar({ abierta: true, momento, foto, sesion: {}, aviso: null })
  // la grabación, en este momento (si PostHog ya cargó; si no, al enviar)
  void posthogListo(0).then((p) => estado.momento === momento && cambiar({ sesion: sesionActual(p) }))
}

export function cerrarComentario(): void {
  if (!estado.abierta) return
  cambiar({ abierta: false, momento: null, foto: null, sesion: {} })
  // lo del comentario anterior que no se vio por tener la caja abierta: "enviando", o cómo le fue
  if (sinVer) {
    mostrar(sinVer)
    if (sinVer !== 'enviando') sinVer = null
  }
}

export function quitarAviso(): void {
  cambiar({ aviso: null })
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

const TEXTOS: Record<Resultado | 'enviando', string> = {
  enviando: 'Enviando tu comentario…',
  enviado: 'Comentario enviado.',
  sin_internet: 'Sin internet: tu comentario se guardó y se enviará cuando haya internet.',
  pendiente: 'No se pudo enviar ahora: tu comentario se guardó y se enviará solo en cuanto se pueda.',
  sin_guardar: 'No se pudo enviar ni guardar en el teléfono: se seguirá intentando mientras la app esté abierta.',
  rechazado: 'PostHog no aceptó tu comentario: se quedó guardado en el teléfono y se intentará unas veces más.',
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
  ultimoEnvio = uuid
  sinVer = 'enviando'
  let resultado: Resultado = 'pendiente'
  try {
    guardarPendiente(base)
    cerrarComentario() // muestra "Enviando tu comentario…"
    // la copia completa es la 1: al llegar, se lleva también la 0 que se guardó al tocar "Enviar"
    const completo = { ...(await completarEvento(base, foto, sesion).catch(() => base)), copia: 1 }
    resultado = await enviarComentario(c, completo)
  } catch {
    resultado = 'pendiente'
  } finally {
    soltar(uuid)
  }
  // solo si sigue siendo el último comentario (no en lugar del aviso de otro), y nunca encima de una caja abierta
  if (ultimoEnvio === uuid) {
    if (estado.abierta) sinVer = resultado
    else {
      sinVer = null
      mostrar(resultado)
    }
  }
  return resultado
}
