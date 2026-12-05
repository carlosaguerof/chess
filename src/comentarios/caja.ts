import { useSyncExternalStore } from 'react'
import { configPosthog, posthogListo, sesionActual, type Sesion } from '../analitica/posthog.ts'
import { fechaLocal, tomarMomento, type Momento } from './contexto.ts'
import { prepararFoto, tomarFoto, type Foto } from './foto.ts'
import { enviarComentario, idNuevo, vigilarPendientes, type EventoComentario, type Resultado } from './pendientes.ts'
import { guardar, leer } from '../estado/almacen.ts'

/**
 * "Enviar un comentario" (specs/analitica.md, specs/ux.md): la caja se abre encima de lo que estaba, sin cambiar de
 * pantalla, y el comentario se manda con todo lo que había en pantalla, la foto y su grabación.
 */

/** Sin llave de PostHog no se ofrece: no llegaría a ningún lado. */
export const hayComentarios = (): boolean => configPosthog() !== null

export const MAX_TEXTO = 500

export interface Aviso {
  resultado: Resultado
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
  } catch {
    /* la app sigue */
  }
}

/** Abre la caja. Lo que había en pantalla y la foto se toman aquí, antes de que la caja se vea. */
export function abrirComentario(desde: 'mas' | 'barra'): void {
  if (!hayComentarios() || estado.abierta) return
  const momento = tomarMomento(desde)
  const foto = tomarFoto()
  cambiar({ abierta: true, momento, foto, sesion: {}, aviso: null })
  // la grabación, en este momento (si PostHog ya cargó; si no, al enviar)
  void posthogListo(0).then((p) => estado.momento === momento && cambiar({ sesion: sesionActual(p) }))
}

export function cerrarComentario(): void {
  cambiar({ abierta: false, momento: null, foto: null, sesion: {} })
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

const TEXTOS: Record<Resultado, string> = {
  enviado: 'Comentario enviado.',
  sin_internet: 'Sin internet: tu comentario se guardó y se enviará cuando haya internet.',
  pendiente: 'No se pudo enviar ahora: tu comentario se guardó y se enviará solo en cuanto se pueda.',
}

/** Arma el evento `comentario_enviado` con todo lo de este momento. */
export async function armarEvento(texto: string, momento: Momento, foto: Promise<Foto> | null, sesionAlAbrir: Sesion): Promise<EventoComentario> {
  const ph = await posthogListo(1500)
  const ahora = sesionActual(ph)
  const sesion = { ...ahora, ...Object.fromEntries(Object.entries(sesionAlAbrir).filter(([, v]) => v)) }
  // la foto tarda poco; si se pasa de 4 s, el comentario va sin ella
  const f: Foto = foto ? await Promise.race([foto, new Promise<Foto>((r) => setTimeout(() => r({ foto_estado: 'tardo_demasiado' }), 4000))]) : { foto_estado: 'no_se_tomo' }
  const { datos, ajustes, abierto_en, ...resto } = momento
  const ajustesPlanos = Object.fromEntries(Object.entries(ajustes).map(([k, v]) => [`ajuste_${k}`, v]))
  return {
    uuid: idNuevo(),
    event: 'comentario_enviado',
    distinct_id: sesion.distinct_id ?? idPropio(),
    // en la línea de tiempo (y en la grabación) cae cuando abrí la caja: lo que veía
    timestamp: new Date(abierto_en).toISOString(),
    properties: {
      texto,
      abierto_en,
      enviado_en: fechaLocal(),
      zona_horaria: (() => {
        try {
          return Intl.DateTimeFormat().resolvedOptions().timeZone
        } catch {
          return ''
        }
      })(),
      ...resto,
      ...datos,
      ...ajustesPlanos,
      ...f,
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

/** Manda el comentario escrito; la caja se cierra y el aviso dice lo que pasó. */
export async function enviar(texto: string): Promise<Resultado> {
  const c = configPosthog()
  const { momento, foto, sesion } = estado
  if (!c || !momento) return 'pendiente'
  let resultado: Resultado
  try {
    const e = await armarEvento(texto.slice(0, MAX_TEXTO), momento, foto, sesion)
    resultado = await enviarComentario(c, e)
  } catch (err) {
    // si algo falló al armarlo, el texto no se pierde: va con lo mínimo
    const minimo: EventoComentario = {
      uuid: idNuevo(),
      event: 'comentario_enviado',
      distinct_id: idPropio(),
      timestamp: new Date().toISOString(),
      properties: { texto: texto.slice(0, MAX_TEXTO), abierto_en: momento.abierto_en, pantalla_ruta: momento.pantalla_ruta, pantalla_nombre: momento.pantalla_nombre, error_al_armar: String((err as Error)?.message ?? err).slice(0, 200), $process_person_profile: false },
    }
    resultado = await enviarComentario(c, minimo).catch((): Resultado => 'pendiente')
  }
  cerrarComentario()
  cambiar({ aviso: { resultado, texto: TEXTOS[resultado] } })
  return resultado
}
