import { beforeEach, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { Chess, type Move } from 'chess.js'
import { instalarLocalStorage } from './memoria-navegador.ts'
import { CURSOS_NUEVOS, leccionIdDe, lineaPorId, lineasDe, misJugadas, obligatorias, opcionales } from '../../src/curso/datos.ts'
import { adelanta } from '../../src/curso/adelantar.ts'
import { frasesDe, posicion } from '../../src/curso/textos.ts'
import { BASE } from '../../src/base/base.ts'
import { MIS_APERTURAS } from '../../src/aprender/interruptores.ts'
import { cursos } from '../../src/cursos/datos.ts'
import { LECCIONES_OTROS_NEGRAS, pasarEslavaYOtrosNegras } from '../../src/aprender/migracion.ts'
import type { LineaCurso } from '../../src/curso/tipos.ts'
import { cadaTerminoSeExplica } from './estructura-comun.ts'

/**
 * "...c6 + ...d5 contra lo demás", por estructuras (2026-11-25, `specs/cursos.md` §6): lo propio de este curso. Las reglas
 * de contenido que valen para todo curso corren sobre él en `vite.config.ts` (proyecto "curso otros-negras").
 */
const c = CURSOS_NUEVOS['otros-negras:b']!
const VARIANTES = lineasDe(c).filter((l) => l.tipo === 'variante')
const linea = (id: string) => lineaPorId(c, `v:${id}`)!
const jugadas = (l: LineaCurso): Move[] => {
  const ch = new Chess()
  return l.jugadas.map((s) => ch.move(s))
}

const CENTRO = 'Blancas no ataca tu peón de d5'
const ANGLO = 'Blancas ataca d5 con c4, sin d4'
const ESLAVA = 'Blancas juega c4 y d4: es la Eslava'

/** ¿Qué peón de blancas ataca tu peón de d5? Se mira toda la línea: los peones blancos que llegan a c4, e4 y d4. */
function formaDe(l: LineaCurso): string[] {
  const m = jugadas(l)
  const llega = (sq: string) => m.some((x) => x.color === 'w' && x.piece === 'p' && x.to === sq)
  if (!m.some((x) => x.color === 'b' && x.piece === 'p' && x.to === 'd5')) return []
  if (llega('c4') && llega('d4')) return [ESLAVA]
  if (llega('c4')) return [ANGLO]
  if (llega('e4')) return []
  return [CENTRO]
}

describe('...c6 + ...d5 · el curso', () => {
  it('es la tarjeta de "Otras aperturas de blancas" con negras, y la página dice el mismo nombre', () => {
    expect(MIS_APERTURAS).toContain('otros-negras:b')
    expect(c.id).toBe('otros-negras:b')
    expect(c.nombre).toBe(cursos().find((x) => x.id === 'otros-negras:b')!.nombre)
    expect(c.nombre).toBe('Otras aperturas de blancas')
    expect(c.color).toBe('b')
  })

  it('una lección por cada variante de la base (8), todas desde la primera jugada', () => {
    const base = BASE.aperturas.find((a) => a.id === 'otros-negras')!.variantes.filter((v) => !v.id.startsWith('curso-'))
    expect(base).toHaveLength(8)
    expect(c.variantes.map((v) => v.base.replace(/^curso-/, '')).sort()).toEqual(base.map((v) => v.id).sort())
    for (const v of c.variantes) expect(v.desde, v.id).toBe(0)
  })

  it('las secciones: La base (una por forma con 5 % o más), las que más salen y lo opcional', () => {
    expect(c.secciones!.map((s) => [s.id, s.variantes])).toEqual([
      ['base', ['reti-bogoljubow', 'otras-hungara']],
      ['frecuentes', ['inglesa-caro-kann', 'reti-fianchetto', 'larsen-clasica', 'otras-bird']],
      ['opcional', ['inglesa-anglo-eslava-g3', 'inglesa-gurevich']],
    ])
    expect(obligatorias(c)).toHaveLength(6)
    expect(opcionales(c).map((v) => v.id)).toEqual(['inglesa-anglo-eslava-g3', 'inglesa-gurevich'])
    expect(c.variantes.map((v) => v.id)).toEqual(c.secciones!.flatMap((s) => s.variantes))
  })

  it('cada etiqueta del mapa cuadra con las jugadas de su línea, mirando toda la línea', () => {
    for (const l of VARIANTES) expect(formaDe(l), l.id).toEqual([l.variante!.estructura])
  })

  it('la lección de 1.c4 llega a la misma posición que el Cambio de la Eslava (chess.js)', () => {
    const corta = (j: string[]) => posicion(j, j.length).fen().split(' ').slice(0, 4).join(' ')
    expect(corta(linea('inglesa-caro-kann').jugadas.slice(0, 7))).toBe(corta(['d4', 'd5', 'c4', 'c6', 'cxd5', 'cxd5', 'Nc3']))
    // y 1.c4 c6 2.d4 d5 es la de la Eslava
    expect(corta(['c4', 'c6', 'd4', 'd5'])).toBe(corta(['d4', 'd5', 'c4', 'c6']))
  })

  it('cada introducción abre con su frase: nombra su forma y no dice ninguna jugada tuya de la línea', () => {
    const nombre: Record<string, RegExp> = { [CENTRO]: /^Estás en el Centro libre/, [ANGLO]: /^Estás en la Anglo-Eslava/, [ESLAVA]: /^Estás en la Eslava/ }
    for (const l of VARIANTES) {
      const frase = frasesDe(l.variante!.intro)[0]!
      expect(frase, l.id).toMatch(nombre[l.variante!.estructura!]!)
      expect(frase, l.id).toMatch(/tu objetivo es/)
      expect(adelanta(l, l.desde - 1, frase), l.id).toEqual([])
      expect(frase, l.id).not.toContain('...')
      const m = jugadas(l)
      for (const p of misJugadas(l)) expect(frase, `${l.id}: ${m[p]!.san}`).not.toMatch(new RegExp(`\\b${m[p]!.to}\\b`))
    }
  })

  it('las que acaban cuando blancas puede cambiar de forma lo dicen ("Pero si…")', () => {
    for (const id of ['reti-fianchetto', 'inglesa-gurevich']) expect(linea(id).variante!.intro, id).toMatch(/Pero si.* ya es la Eslava\./)
    for (const id of ['larsen-clasica', 'otras-bird']) expect(linea(id).variante!.intro, id).toMatch(/Pero si blancas juega c4, ya es la Anglo-Eslava\./)
    expect(linea('otras-hungara').variante!.intro).toMatch(/Pero si blancas juega e4/)
  })
})

/**
 * La tabla de obligatorio y opcional contra los datos (`iterations/v4/mapa-otros-negras.md`). Los números salen de
 * `conocimiento/frecuencias/otros-negras.json` (`node scripts/frecuencias-cursos.mjs otros-negras:b`, con el método del
 * mapa en `scripts/frecuencias/otros-negras.mjs`; la forma del archivo, en `conocimiento/frecuencias/README.md`). Antes
 * estaban escritos aquí a mano. `pct: null` es "sin datos" (menos de 3 partidas por jugada), no cero.
 */
const BANDAS = ['600-1000', '1000-1400'] as const
type Celda = { pct: number | null; n: number }
type Fila = Record<(typeof BANDAS)[number], Celda>
const F = JSON.parse(readFileSync(new URL('../../conocimiento/frecuencias/otros-negras.json', import.meta.url), 'utf8')) as {
  curso: string
  lecciones: Record<string, Fila & { forma: string }>
  formas: Record<string, Fila>
  otras: Record<string, Fila>
}
/** La mayor de las dos bandas; "sin datos" queda debajo de cualquier porcentaje. */
const max = (x: Fila) => Math.max(...BANDAS.map((b) => x[b].pct ?? -1))
/** La regla de las partidas reales en una banda: 2 % o más, con 10 partidas o más (n ≥ 10). */
const cuenta = (x: Celda) => x.pct !== null && x.pct >= 2 && x.n >= 10

describe('...c6 + ...d5 · obligatorio y opcional, contra los datos', () => {
  it('el archivo de frecuencias es de este curso: una fila por cada lección, con su forma, y ninguna de más', () => {
    expect(F.curso).toBe('otros-negras:b')
    expect(Object.keys(F.lecciones).sort()).toEqual(c.variantes.map((v) => v.id).sort())
    for (const v of c.variantes) expect(F.lecciones[v.id]!.forma, v.id).toBe(v.estructura)
    expect(Object.keys(F.formas).sort()).toEqual([CENTRO, ANGLO, ESLAVA].sort())
    // "sin datos" no es 0 %: un pct null va con n 0, y un pct con partidas
    for (const fila of [...Object.values(F.lecciones), ...Object.values(F.formas), ...Object.values(F.otras)])
      for (const b of BANDAS) expect(fila[b].pct === null, JSON.stringify(fila)).toBe(fila[b].n === 0)
  })

  it('la regla de §6 da las seis obligatorias, y La base es la lección más jugada de cada forma con 5 % o más', () => {
    const base = new Set<string>()
    for (const [forma, fila] of Object.entries(F.formas)) {
      if (max(fila) < 5) continue
      base.add(c.variantes.filter((v) => v.estructura === forma).sort((a, b) => max(F.lecciones[b.id]!) - max(F.lecciones[a.id]!))[0]!.id)
    }
    expect([...base].sort()).toEqual(c.secciones![0]!.variantes.slice().sort())
    const r = new Set(base)
    for (const [id, l] of Object.entries(F.lecciones)) if (BANDAS.some((b) => cuenta(l[b]))) r.add(id)
    expect([...r].sort()).toEqual(obligatorias(c).map((v) => v.id).sort())
  })
})

describe('...c6 + ...d5 · lo guardado y el Repaso', () => {
  beforeEach(() => {
    instalarLocalStorage()
  })

  it('lo de las lecciones viejas se muda a la nueva de la misma línea; las que no cambiaron conservan su id', () => {
    const p = 'otros-negras:b/b:otros-negras/'
    expect(pasarEslavaYOtrosNegras({ [p + 'otras-bird']: { escalon: 2 }, [p + 'reti-fianchetto']: { escalon: 1 } })).toEqual({ [p + 'curso-otras-bird']: { escalon: 2 }, [p + 'reti-fianchetto']: { escalon: 1 } })
    const nuevas = new Set(c.variantes.map((v) => v.base))
    const viejas = BASE.aperturas.find((a) => a.id === 'otros-negras')!.variantes.filter((v) => !v.id.startsWith('curso-')).map((v) => v.id)
    for (const v of viejas) expect(nuevas.has(LECCIONES_OTROS_NEGRAS[v] ?? v), v).toBe(true)
  })

  it('en el Repaso salen solo las seis obligatorias', () => {
    const cu = cursos().find((x) => x.id === 'otros-negras:b')!
    expect(cu.lecciones.filter((l) => !l.opcional).map((l) => l.id)).toEqual(obligatorias(c).map((v) => leccionIdDe(c, v)))
    expect(cu.lecciones.filter((l) => l.opcional).map((l) => l.id)).toEqual(opcionales(c).map((v) => leccionIdDe(c, v)))
  })
})

// La estructura, de la partida real a los peones (Carlos, 2026-12-04: "Sí me funcionó. Aplícalo a los otros 7."; specs/cursos.md
// §2.1, punto 5): cada término se explica la primera vez que sale, en el orden en que se lee, o se cambia por palabras simples.
// La tabla: el término y la frase que lo explica. Lo demás de la regla, en tests/unit/estructura-de-la-partida.test.ts.
describe('La estructura de Otras aperturas de blancas · cada término se explica la primera vez que sale', () => {
  it('cada término común que usa, y "estructura de peones" en El mapa', () => {
    cadaTerminoSeExplica(c, {
      'estructura de peones': 'es la forma que dejan los peones',
      'diagonal larga': 'la que cruza el tablero de esquina a esquina',
    })
  })
})
