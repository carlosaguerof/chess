/**
 * Los textos de las páginas de leer (La idea, La estructura, el Repaso del curso), en bloques que se leen de un vistazo
 * (Carlos, 2026-12-05: "todo ese texto está muy «sucio». No es agradable a la vista leerlo"). Cada elemento de `texto`
 * es un renglón con, si hace falta, una marca al principio:
 *
 * - `## Tres reglas`: el título de un bloque.
 * - `1. Saca el alfil…`: un punto de una lista numerada (las reglas). Las jugadas van pegadas ("1.e4"): no se confunden.
 * - `- **Cadena:** golpeas…`: un punto de una lista sin números (los planes, uno por estructura).
 * - `**…**`, en cualquier renglón: lo destacado (el nombre de la estructura).
 *
 * Un renglón sin marca es un párrafo, como siempre: los textos que ya existían se ven igual. La regla: `specs/cursos.md`
 * §1.1.
 */

export interface RenglonDeTexto {
  /** el texto, sin la marca del principio */
  texto: string
  /** su lugar en `texto` (para su "Ver qué pasaría", `ver[k]`) */
  k: number
}

export type Bloque =
  | ({ tipo: 'titulo' } & RenglonDeTexto)
  | ({ tipo: 'parrafo' } & RenglonDeTexto)
  | { tipo: 'lista'; numerada: boolean; desde: number; puntos: RenglonDeTexto[] }

const TITULO = /^##\s+/
const NUMERADO = /^(\d+)\.\s+/
const PUNTO = /^-\s+/

/** Los bloques de una página: los puntos seguidos de la misma lista van juntos. */
export function bloquesDe(texto: string[]): Bloque[] {
  const r: Bloque[] = []
  texto.forEach((t, k) => {
    const n = NUMERADO.exec(t)
    const numerada = !!n
    if (n || PUNTO.test(t)) {
      const punto = { texto: t.replace(numerada ? NUMERADO : PUNTO, ''), k }
      const ultimo = r[r.length - 1]
      if (ultimo?.tipo === 'lista' && ultimo.numerada === numerada) ultimo.puntos.push(punto)
      else r.push({ tipo: 'lista', numerada, desde: n ? Number(n[1]) : 1, puntos: [punto] })
    } else if (TITULO.test(t)) r.push({ tipo: 'titulo', texto: t.replace(TITULO, ''), k })
    else r.push({ tipo: 'parrafo', texto: t, k })
  })
  return r
}

/** Las partes de un renglón: lo destacado (`**…**`) y lo demás, en orden. */
export function partesDe(t: string): { texto: string; destacado: boolean }[] {
  return t
    .split(/(\*\*[^*]+\*\*)/)
    .filter((p) => p !== '')
    .map((p) => (p.startsWith('**') && p.endsWith('**') && p.length > 4 ? { texto: p.slice(2, -2), destacado: true } : { texto: p, destacado: false }))
}

/** Un renglón sin sus marcas, como se lee (el título de su "Ver qué pasaría", las pruebas). */
export const sinMarcas = (t: string) =>
  partesDe(t.replace(TITULO, '').replace(NUMERADO, '').replace(PUNTO, ''))
    .map((p) => p.texto)
    .join('')
