import { useEffect, useRef, useState } from 'react'
import { IconoCerrar, IconoComentario } from './Iconos.tsx'
import { MAX_TEXTO, abrirComentario, cerrarComentario, enviar, hayComentarios, quitarAviso, useCaja } from '../comentarios/caja.ts'

/**
 * "Enviar un comentario" (specs/ux.md): en las pantallas que cubren todo (la lección y la partida), un ícono gris en la
 * barra de arriba, a la derecha; donde está la barra de abajo, en "Más". Sin llave de PostHog no aparece.
 */
export function BotonComentario() {
  if (!hayComentarios()) return null
  return (
    <button type="button" className="salir boton-comentario" onClick={() => abrirComentario('barra')} aria-label="Enviar un comentario" title="Enviar un comentario" data-testid="abrir-comentario">
      <IconoComentario />
    </button>
  )
}

/**
 * Con un diálogo abierto (el paso a paso, las ayudas, el fin de la partida, una confirmación…), la barra de arriba y "Más"
 * quedan debajo de lo oscuro: el mismo ícono gris sale arriba a la derecha, encima, para comentar justo eso (pase
 * adversarial, 2026-12-05). Fuera del diálogo, no se ve.
 */
function BotonSobreDialogo() {
  const [hay, setHay] = useState(false)
  useEffect(() => {
    let cuadro = 0
    const revisar = () => {
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(() => setHay(!!document.querySelector('.dialogo-fondo:not([data-comentario])')))
    }
    const mira = new MutationObserver(revisar)
    mira.observe(document.body, { childList: true, subtree: true })
    revisar()
    return () => {
      cancelAnimationFrame(cuadro)
      mira.disconnect()
    }
  }, [])
  if (!hay) return null
  return (
    <button type="button" className="salir boton-comentario sobre-dialogo" data-comentario="" onClick={() => abrirComentario('dialogo')} aria-label="Enviar un comentario" title="Enviar un comentario" data-testid="abrir-comentario-dialogo">
      <IconoComentario />
    </button>
  )
}

/** La caja, encima de lo que estaba, y el aviso de qué pasó al enviar. Vive una sola vez, fuera de las pantallas. */
export function CajaComentario() {
  const caja = useCaja()
  if (!hayComentarios()) return null
  return (
    <>
      {!caja.abierta && <BotonSobreDialogo />}
      {caja.abierta && <Caja />}
      {caja.aviso && <AvisoEnviado texto={caja.aviso.texto} resultado={caja.aviso.resultado} />}
    </>
  )
}

function Caja() {
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null)
  const caja = useRef<HTMLDivElement>(null)

  // en la computadora se escribe de una vez; en el iPhone el teclado sale al tocar el cuadro
  useEffect(() => area.current?.focus({ preventScroll: true }), [])

  // Esc cierra la caja (sin enviar), y solo la caja: el diálogo de abajo, si lo había, sigue abierto
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      if (!enviando) cerrarComentario()
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [enviando])

  // en el iPhone, el teclado achica lo visible: la caja nunca pasa de ahí, para que "Enviar" quede a la vista
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const medir = () => caja.current?.style.setProperty('--alto-visible', `${Math.round(vv.height)}px`)
    medir()
    vv.addEventListener('resize', medir)
    return () => vv.removeEventListener('resize', medir)
  }, [])

  const vacio = texto.trim().length === 0
  const mandar = async () => {
    if (vacio || enviando) return
    setEnviando(true)
    await enviar(texto.trim())
  }

  return (
    // un toque fuera cierra solo si no has escrito nada: lo escrito no se pierde por un toque de más
    <div className="dialogo-fondo comentario-fondo" data-comentario="" onClick={() => vacio && !enviando && cerrarComentario()}>
      <div className="dialogo comentario" role="dialog" aria-modal="true" aria-label="Enviar un comentario" ref={caja} onClick={(e) => e.stopPropagation()} data-testid="caja-comentario">
        <button type="button" className="cerrar" aria-label="Cerrar" onClick={() => !enviando && cerrarComentario()} data-testid="cerrar-comentario">
          <IconoCerrar />
        </button>
        <h2>Enviar un comentario</h2>
        <p className="dialogo-texto">Se guarda junto con lo que tenías en pantalla.</p>
        <textarea
          ref={area}
          value={texto}
          maxLength={MAX_TEXTO}
          rows={4}
          onChange={(e) => setTexto(e.target.value.slice(0, MAX_TEXTO))}
          placeholder="¿Qué viste?"
          aria-label="Tu comentario"
          disabled={enviando}
          data-testid="texto-comentario"
        />
        <p className="contador apagado" aria-live="polite" data-testid="contador-comentario">
          {texto.length}/{MAX_TEXTO}
        </p>
        <button type="button" className="boton primario" onClick={mandar} disabled={vacio || enviando} data-testid="enviar-comentario">
          {enviando ? 'Enviando…' : 'Enviar'}
        </button>
      </div>
    </div>
  )
}

/**
 * Dice la verdad: enviando, enviado, o guardado para después. Se va solo a los 5 s (o al cambiar de pantalla). No recibe
 * toques: lo que está debajo (la barra de la partida) sigue funcionando.
 */
function AvisoEnviado({ texto, resultado }: { texto: string; resultado: string }) {
  useEffect(() => {
    if (resultado === 'enviando') return
    const t = setTimeout(quitarAviso, 5000)
    return () => clearTimeout(t)
  }, [texto, resultado])
  return (
    <div className={`aviso-comentario ${resultado}`} role="status" data-comentario="" data-testid="aviso-comentario" data-resultado={resultado}>
      {texto}
    </div>
  )
}
