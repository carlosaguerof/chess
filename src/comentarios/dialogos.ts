import { useSyncExternalStore } from 'react'

/**
 * Los diálogos abiertos (el paso a paso, las ayudas, el fin de la partida, una confirmación…): cada fondo de diálogo
 * (`.dialogo-fondo`) lleva `ref={marcarDialogo}`, y avisa al abrirse y al cerrarse. Con uno abierto, el ícono de
 * "Enviar un comentario" sale encima (specs/ux.md). Así no se vigila todo el documento, que en la partida cambia en cada
 * jugada (segunda revisión, 2026-12-05).
 */
const abiertos = new Set<HTMLElement>()
const oyentes = new Set<() => void>()
const avisar = () => {
  for (const f of oyentes) f()
}

/** El `ref` de un fondo de diálogo: React lo llama al montarlo, y su limpieza al quitarlo. */
export function marcarDialogo(el: HTMLElement | null): (() => void) | undefined {
  if (!el) return undefined
  abiertos.add(el)
  avisar()
  return () => {
    abiertos.delete(el)
    avisar()
  }
}

/** Si hay algún diálogo abierto (que no sea la caja del comentario). */
export function useHayDialogo(): boolean {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f)
      return () => oyentes.delete(f)
    },
    () => abiertos.size > 0,
  )
}
