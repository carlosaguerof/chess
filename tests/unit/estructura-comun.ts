import { expect } from 'vitest'
import type { DatosCurso, PaginaLeer } from '../../src/curso/tipos.ts'

/**
 * Lo común de "cada término se explica la primera vez que sale" en La estructura de los ocho cursos (`specs/cursos.md`
 * §2.1, punto 5; Carlos, 2026-11-28 y 2026-12-04). Cada curso trae su tabla (término → la frase que lo explica) en su
 * propia prueba, porque las palabras cambian de curso a curso; aquí, la lista de términos que ningún curso puede usar sin
 * explicar y cómo se mide.
 */

/** Las frases de una página en el orden en que se leen: la idea de arriba y después cada paso. */
export const frasesDePagina = (p: PaginaLeer) => [...p.texto, ...(p.pasoAPaso?.pasos.map((x) => x.frase) ?? [])]

/** Todas las frases de La estructura de un curso, en el orden en que se leen, página por página. */
export const frasesDeLaEstructura = (c: DatosCurso) => c.piezas.estructura.paginas.flatMap(frasesDePagina)

/**
 * Los términos que, si un curso los usa en La estructura, tiene que explicar la primera vez que salen (o cambiarlos por
 * palabras simples). "La base sola" es el nombre de una forma, y "La base" en medio de una frase, el de la sección del
 * curso: no son el término. "La base…" al inicio de una frase sí lo es.
 */
export const TERMINOS_COMUNES: Record<string, RegExp> = {
  'estructura de peones': /estructura de peones/i,
  cadena: /cadena/i,
  base: /(?<!La )\bbase\b|(?<![\p{L},] )\bLa base\b(?! sola\b)/u,
  'casilla clave': /casilla clave/i,
  ruptura: /ruptura/i,
  'ataque de minorías': /ataque de minor[ií]as/i,
  'lado de rey': /lado de rey/i,
  'lado de dama': /lado de dama/i,
  débil: /\bd[eé]bil(es)?\b/i,
  tensión: /tensi[oó]n/i,
  espacio: /espacio/i,
  aislado: /aislad[oa]/i,
  clavada: /\bclava(da|do|r|s)?\b/i,
  'al paso': /al paso/i,
  gambito: /gambito/i,
  fianchetto: /fianchetto/i,
  'diagonal larga': /diagonal larga/i,
  punta: /\bpunta\b/i,
  cabeza: /\bcabeza\b/i,
  bloquear: /\bbloque(a|ar|o|an)\b/i,
}

/** Palabras que ningún curso usa en La estructura: se dicen con palabras simples (el pase adversarial de la Caro-Kann). */
export const PALABRAS_QUE_NO = /sim[eé]tric|debilidades|casi iguales/i

/**
 * Cada término se explica la primera vez que sale: la primera frase que lo nombra tiene que traer su explicación. Todo
 * término de `TERMINOS_COMUNES` que el curso use va en su tabla (`explica`), y "estructura de peones", siempre: cada Mapa
 * dice qué es una estructura de peones y por qué sirve reconocerla. `propios`: términos de ese curso, con su regla.
 */
export function cadaTerminoSeExplica(c: DatosCurso, explica: Record<string, string>, propios: [RegExp, string][] = []) {
  const todas = frasesDeLaEstructura(c)
  const usados = Object.entries(TERMINOS_COMUNES).filter(([, re]) => todas.some((f) => re.test(f)))
  // la tabla trae todos los que el curso usa, y ninguno que ya no use
  expect(Object.keys(explica).sort(), `${c.nombre}: los términos de su tabla`).toEqual(usados.map(([t]) => t).sort())
  expect(Object.keys(explica), `${c.nombre}: cada Mapa dice qué es una estructura de peones`).toContain('estructura de peones')
  for (const [termino, re] of [...usados.map(([t, r]) => [t, r] as const), ...propios.map(([r, e]) => [String(r), r] as const)]) {
    const primera = todas.findIndex((f) => re.test(f))
    expect(primera, `${c.nombre}: «${termino}» está en su tabla, pero ya no sale en La estructura`).toBeGreaterThanOrEqual(0)
    const frase = explica[termino] ?? propios.find(([r]) => String(r) === termino)![1]
    expect(todas[primera], `${c.nombre}: «${termino}» se explica la primera vez que sale`).toContain(frase)
  }
  // la estructura de peones se explica en El mapa, con su para qué: te dice qué plan toca
  const mapa = frasesDePagina(c.piezas.estructura.paginas[0]!)
  const primera = mapa.find((f) => TERMINOS_COMUNES['estructura de peones']!.test(f))
  expect(primera, `${c.nombre}: El mapa dice qué es una estructura de peones`).toBeDefined()
  expect(primera, `${c.nombre}: y por qué sirve reconocerla`).toMatch(/plan/)
  for (const f of todas) expect(f, c.nombre).not.toMatch(PALABRAS_QUE_NO)
}
