import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Texto } from './Notacion.tsx'
import { TableroMini } from './TableroMini.tsx'
import { fenQueSeVe, fotosDePasos } from '../curso/pasos.ts'
import { marcasDelPaso, marcasNuevas } from '../curso/marcas.ts'
import { posicion } from '../curso/textos.ts'
import type { VerDelMomento } from '../curso/ver.ts'
import type { PasoAPaso } from '../curso/tipos.ts'
import { usePantallaParaComentario } from '../comentarios/contexto.ts'
import { marcarDialogo } from '../comentarios/dialogos.ts'

/** La última jugada de una línea, para el amarillo. */
function ultimaDe(jugadas: string[]): [string, string] | undefined {
  if (!jugadas.length) return undefined
  const m = posicion(jugadas, jugadas.length - 1).move(jugadas.at(-1)!)
  return [m.from, m.to]
}

/**
 * "Ver paso a paso" (correcciones de la Caro-Kann, C3; puntos 2 y 3 del feedback de Carlos): las páginas de leer
 * guardan su texto y suman este botón. Abre una ventana con un paso por vista: una frase, y el tablero hace o muestra lo
 * que dice. Abajo, en las esquinas, Atrás (no en el primero) y Siguiente, que en el último dice "Salir". Un toque fuera
 * (o Esc) la cierra. Como la ventana de "Cómo funciona" (`ComoFunciona.tsx`).
 */
export function BotonPasoAPaso({ clase, ...props }: { titulo: string; pa: PasoAPaso; inicio?: string[]; orientacion: 'white' | 'black'; clase?: string }) {
  return <BotonVentana {...props} clase={`boton secundario ${clase ?? ''}`} texto="Ver paso a paso" testid="ver-paso-a-paso" />
}

/**
 * "Ver qué pasaría" (2026-10-30): la misma ventana, para una frase que dice qué pasaría si se jugara otra cosa. El título es
 * la frase y el tablero empieza en la posición de la que habla, con su última jugada en amarillo. El botón es un enlace
 * chico, en el renglón, justo después de su frase: el pie es para seguir (`specs/ux.md`).
 */
export function BotonVerQuePasa({ ver, orientacion }: { ver: VerDelMomento; orientacion: 'white' | 'black' }) {
  return <BotonVentana titulo={ver.titulo} pa={ver.pa} inicio={ver.inicio} orientacion={orientacion} clase="enlace-chico enlace-ver" texto="Ver qué pasaría" testid="ver-que-pasa" verQuePasa />
}

interface PropsVentana {
  titulo: string
  pa: PasoAPaso
  inicio?: string[]
  orientacion: 'white' | 'black'
  verQuePasa?: boolean
}

function BotonVentana({ texto, testid, clase, ...props }: PropsVentana & { texto: string; testid: string; clase: string }) {
  const [abierta, setAbierta] = useState(false)
  return (
    <>
      <button type="button" className={clase} onClick={() => setAbierta(true)} data-testid={testid}>
        <span>{texto}</span>
      </button>
      {abierta && <VentanaPasoAPaso {...props} onCerrar={() => setAbierta(false)} />}
    </>
  )
}

function VentanaPasoAPaso({ titulo, pa, inicio, orientacion, verQuePasa, onCerrar }: PropsVentana & { onCerrar: () => void }) {
  const [i, setI] = useState(0)
  const fotos = useMemo(() => fotosDePasos(pa, inicio), [pa, inicio])
  const ultimo = i === pa.pasos.length - 1
  const siguiente = useRef<HTMLButtonElement>(null)
  useEffect(() => siguiente.current?.focus(), [i])
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onCerrar])
  // "Enviar un comentario": en qué paso va, como dato (no solo en la foto)
  usePantallaParaComentario({
    paso_a_paso: titulo,
    paso_a_paso_tipo: verQuePasa ? 'ver qué pasaría' : 'paso a paso',
    paso_a_paso_paso: `${i + 1} de ${pa.pasos.length}`,
    paso_a_paso_frase: pa.pasos[i]?.frase,
    paso_a_paso_fen: fotos[i] ? fenQueSeVe(fotos[i]) : undefined,
  })

  // la última jugada en amarillo: la de este paso, o la del último paso que movió (el que solo explica no la borra; el
  // que quita las piezas, sí: el amarillo quedaría en casillas que ya no enseñan nada)
  const ultimaJugada = (k: number): [string, string] | undefined => {
    for (let j = k; j >= 0; j--) {
      const m = fotos[j]!.hechas.at(-1)
      if (m) return [m.from, m.to]
      if (fotos[j]!.cambiaVista) return undefined
      const reinicio = pa.pasos[j]!.reinicio
      if (reinicio) return verQuePasa ? ultimaDe([...(inicio ?? []), ...reinicio]) : undefined
    }
    return verQuePasa ? ultimaDe(inicio ?? []) : undefined
  }
  const foto = fotos[i]!
  const fen = fenQueSeVe(foto)
  // la nota de la ilustración, desde el paso que pasa a ilustración (La estructura de la Caro-Kann). Su renglón no se aparta
  // desde el principio: dejaba una franja vacía arriba del tablero en los pasos de la partida (pase visual de la v1.4); el
  // tablero baja un renglón en el paso que quita las piezas, que de todos modos cambia todo el tablero

  return createPortal(
    <div ref={marcarDialogo} className="dialogo-fondo" onClick={onCerrar} data-testid="paso-a-paso-fondo">
      <div className={`dialogo paso-a-paso ${verQuePasa ? 'ver-que-pasa' : ''}`} role="dialog" aria-modal="true" aria-label={`${titulo}, paso a paso`} onClick={(e) => e.stopPropagation()} data-testid="paso-a-paso" data-paso={i + 1}>
        <h2 data-testid="paso-a-paso-titulo">
          <Texto t={titulo} />
        </h2>
        {foto.ilustrativo && (
          <p className="paso-a-paso-nota" data-testid="paso-a-paso-nota">
            Es una ilustración: el rival no contesta cada jugada.
          </p>
        )}
        {/* C5: las marcas de la frase, que se acumulan hasta que el tablero vuelve a mover (detrás del interruptor) */}
        <TableroMini fen={fen} orientacion={orientacion} ultima={ultimaJugada(i)} testid="tablero-paso-a-paso" coordenadas marcas={marcasNuevas() ? marcasDelPaso(pa, i) : undefined} />
        <p className="paso-a-paso-frase" data-testid="paso-a-paso-frase" aria-live="polite">
          <Texto t={pa.pasos[i]!.frase} />
        </p>
        <div className="como-funciona-botones">
          {i > 0 ? (
            <button type="button" className="boton secundario" onClick={() => setI(i - 1)} data-testid="pap-atras">
              Atrás
            </button>
          ) : (
            <span />
          )}
          <span className="apagado como-funciona-cuenta">
            {i + 1} de {pa.pasos.length}
          </span>
          <button type="button" className="boton primario" ref={siguiente} onClick={() => (ultimo ? onCerrar() : setI(i + 1))} data-testid="pap-siguiente">
            {ultimo ? 'Salir' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
