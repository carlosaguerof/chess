/**
 * La foto de la pantalla como estaba justo antes de abrir la caja del comentario (specs/analitica.md).
 *
 * Se dibuja con html2canvas-pro (MIT): copia la página tal como está en el instante de la llamada (la copia es inmediata;
 * el dibujo tarda un poco después) y la pinta en un lienzo. Se guarda como JPEG chico: cabe de sobra en un evento de
 * PostHog y no pasa de `MAX_FOTO` caracteres. La librería se baja sola, después de cargar la app, para que al abrir la
 * caja ya esté a la mano (y, guardada por el service worker, también sin internet).
 */

/** El tope de la foto, en caracteres: el de un texto de un evento en posthog-js (`properties_string_max_length`, 65 535). */
export const MAX_FOTO = 60_000

type Html2Canvas = typeof import('html2canvas-pro').default

let modulo: Html2Canvas | null = null
let bajando: Promise<Html2Canvas | null> | null = null

/** Baja la librería de la foto (una sola vez). */
export function prepararFoto(): Promise<Html2Canvas | null> {
  if (modulo) return Promise.resolve(modulo)
  bajando ??= import('html2canvas-pro')
    .then((m) => (modulo = m.default))
    .catch(() => {
      bajando = null
      return null
    })
  return bajando
}

export interface Foto {
  /** "data:image/jpeg;base64,…" */
  foto?: string
  /** "ok", o por qué no hay foto */
  foto_estado: string
  foto_ancho?: number
  foto_alto?: number
  foto_ms?: number
  /**
   * Si la librería no estaba lista al abrir la caja, la foto se tomó hasta que cargó: cuántos ms después. Para entonces
   * la caja ya estaba abierta (no sale en la foto, ni el aviso), pero la partida ya se había detenido.
   */
  foto_tarde_ms?: number
}

/**
 * Lo que nunca sale en la foto: el menú "Más" (se cierra al tocar), la caja del comentario y su aviso, que van encima
 * de todo y se quitan de la copia. El ícono del comentario no se quita: se esconde (`esconderIconos`).
 */
const fuera = (e: Element) => e.classList?.contains('menu-mas-fondo') || ((e as HTMLElement).dataset?.comentario !== undefined && !e.classList?.contains('boton-comentario'))

/**
 * El ícono del comentario, en la copia, se esconde sin dejar de ocupar su lugar: quitarlo recorría lo demás de la barra
 * (el reloj del rival salía más a la derecha en la foto de la partida). Así la foto es idéntica a lo que se veía, sin el
 * ícono (detalles de la tercera revisión, 2026-12-09).
 */
function esconderIconos(doc: Document): void {
  for (const b of Array.from(doc.querySelectorAll<HTMLElement>('.boton-comentario'))) b.style.visibility = 'hidden'
}

/**
 * Las casillas del tablero son un SVG de fondo sin tamaño propio (src/componentes/tablero.css): el navegador lo estira
 * bien, pero html2canvas dibuja solo una esquina, estirada (salían cuatro bloques en lugar de 64 casillas). En la copia
 * de la página, el fondo se cambia por 64 cuadros sencillos, debajo de todo lo demás del tablero. La casilla de arriba a
 * la izquierda es clara con blancas o con negras abajo.
 */
function casillasDelTablero(doc: Document): void {
  // en la copia, `cg-board` ya es un `div` con sus estilos escritos en él: se reconoce por su dibujo de 8×8
  for (const t of Array.from(doc.querySelectorAll<HTMLElement>('.cg-wrap div'))) {
    if (!/svg\+xml.*viewBox='0 0 8 8'/.test(t.style.backgroundImage)) continue
    const clara = t.style.backgroundColor || '#ebecd0'
    const oscura = doc.defaultView?.getComputedStyle(doc.documentElement).getPropertyValue('--casilla-oscura').trim() || '#779556'
    const capa = doc.createElement('div')
    capa.style.cssText = 'position:absolute;inset:0;pointer-events:none'
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const c = doc.createElement('div')
        c.style.cssText = `position:absolute;left:${x * 12.5}%;top:${y * 12.5}%;width:12.5%;height:12.5%;background:${(x + y) % 2 ? oscura : clara}`
        capa.appendChild(c)
      }
    t.style.backgroundImage = 'none'
    t.insertBefore(capa, t.firstChild)
  }
}

/** El JPEG más claro que no pase de `max` caracteres; si ni chico cabe, null. */
export function comprimir(lienzo: HTMLCanvasElement, max = MAX_FOTO): { url: string; ancho: number; alto: number } | null {
  let fuente = lienzo
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    for (const q of [0.72, 0.58, 0.45, 0.34]) {
      const url = fuente.toDataURL('image/jpeg', q)
      if (url.startsWith('data:image/jpeg') && url.length <= max) return { url, ancho: fuente.width, alto: fuente.height }
    }
    // a la mitad, y otra vez
    const chico = document.createElement('canvas')
    chico.width = Math.max(1, Math.round(fuente.width / 1.5))
    chico.height = Math.max(1, Math.round(fuente.height / 1.5))
    chico.getContext('2d')?.drawImage(fuente, 0, 0, chico.width, chico.height)
    fuente = chico
  }
  return null
}

/**
 * Empieza la foto ahora mismo (la copia de la página es inmediata si la librería ya está) y la termina en segundo plano.
 * Nunca lanza: si no se puede, dice por qué.
 */
export function tomarFoto(): Promise<Foto> {
  const t0 = performance.now()
  const dibujar = (h2c: Html2Canvas): Promise<Foto> => {
    const ancho = window.innerWidth
    // unos 600 puntos de ancho como mucho: se lee el tablero y el texto grande, y pesa poco
    const escala = Math.min(window.devicePixelRatio || 1, 600 / ancho)
    let p: Promise<HTMLCanvasElement>
    try {
      p = h2c(document.body, {
        x: window.scrollX,
        y: window.scrollY,
        width: ancho,
        height: window.innerHeight,
        windowWidth: ancho,
        windowHeight: window.innerHeight,
        scale: escala,
        backgroundColor: '#312e2b',
        logging: false,
        ignoreElements: fuera,
        onclone: (doc) => {
          casillasDelTablero(doc)
          esconderIconos(doc)
        },
      })
    } catch (e) {
      return Promise.resolve({ foto_estado: `no_se_pudo: ${String((e as Error)?.message ?? e).slice(0, 120)}` })
    }
    return p
      .then((lienzo) => {
        const r = comprimir(lienzo)
        if (!r) return { foto_estado: 'muy_grande' }
        return { foto: r.url, foto_estado: 'ok', foto_ancho: r.ancho, foto_alto: r.alto, foto_ms: Math.round(performance.now() - t0) }
      })
      .catch((e: unknown) => ({ foto_estado: `no_se_pudo: ${String((e as Error)?.message ?? e).slice(0, 120)}` }))
  }
  try {
    if (modulo) return dibujar(modulo)
    const pedida = performance.now()
    return prepararFoto().then(async (m) => {
      if (!m) return { foto_estado: 'no_se_pudo: la librería no cargó (¿sin internet?)' }
      const tarde = Math.round(performance.now() - pedida)
      return { ...(await dibujar(m)), foto_tarde_ms: tarde }
    })
  } catch (e) {
    return Promise.resolve({ foto_estado: `no_se_pudo: ${String((e as Error)?.message ?? e).slice(0, 120)}` })
  }
}
