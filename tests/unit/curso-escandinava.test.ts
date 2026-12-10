import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { Chess, type Move } from 'chess.js'
import { instalarLocalStorage } from './memoria-navegador.ts'
import { BASE } from '../../src/base/base.ts'
import { CURSOS_NUEVOS, esOpcional, soloObligatorias, jugadasDeLaBaseEn, leccionIdDe, lineaPorId, lineasDe, misJugadas, obligatorias, opcionales } from '../../src/curso/datos.ts'
import { continuar, empezar, intentar, jugarRival, progreso, reintentar, type EstadoCiclo } from '../../src/curso/ciclo.ts'
import { fotosDePasos } from '../../src/curso/pasos.ts'
import { posicion } from '../../src/curso/textos.ts'
import { registrarPasoCurso } from '../../src/registro/eventos.ts'
import { jugadasFalladas } from '../../src/registro/refuerza.ts'
import { lineasDe as lineasDeFavorita, repertorioCompleto } from '../../src/aprender/favoritas.ts'
import { cursos } from '../../src/cursos/datos.ts'
import { LECCIONES_ESCANDINAVA, pasarEscandinava } from '../../src/aprender/migracion.ts'
import type { LineaCurso } from '../../src/curso/tipos.ts'
import { cadaTerminoSeExplica } from './estructura-comun.ts'

/**
 * El curso de la captura contra la Escandinava, por estructuras (2026-11-25; `specs/cursos.md` §6). Las reglas de
 * contenido que valen para todo curso corren sobre este también (`vite.config.ts`, proyecto "curso escandinava"); aquí,
 * lo propio: el mapa contra las líneas (chess.js), la tabla de obligatorio y opcional contra los datos, el ciclo con sus
 * líneas, Refuerza y el Repaso sin las opcionales, y la migración de lo guardado.
 */
const c = CURSOS_NUEVOS['escandinava:w']!
const linea = (id: string) => lineaPorId(c, `v:${id}`)!

const CLAVADA = 'La clavada'
const CASA = 'La dama en casa'
const GRANDE = 'El centro grande'
/** El jaque: entrada del mapa con sus dos lecciones desde el 2026-11-25 (D1 A de Carlos, "agregarles lección"). */
const JAQUE = 'El jaque'
/** La dama en d6 sale en menos del 5 %: sus lecciones quedan fuera del mapa, sin etiqueta (gate del mapa, nota 7) */
const FUERA = undefined
const TABLA: [string, string, boolean, [string, string | undefined][]][] = [
  ['La base', 'base', false, [['clasica', CLAVADA], ['valenciana', CASA], ['gipslis', GRANDE], ['jaque-e5', JAQUE]]],
  ['Las que más te van a salir', 'frecuentes', false, [['lasker', CLAVADA], ['jaque-e6', JAQUE]]],
  ['Opcional', 'opcional', true, [['bronstein', FUERA], ['schiller-pytel', FUERA], ['marshall', GRANDE], ['richter', GRANDE]]],
]

/** Las jugadas de una línea, con lo que hizo cada una. */
function jugadas(l: Pick<LineaCurso, 'jugadas'>): Move[] {
  const ch = new Chess()
  return l.jugadas.map((s) => ch.move(s))
}

/**
 * La pregunta del mapa, con chess.js sobre toda la línea: ¿dónde quedó la pieza que recuperó el peón de d5? La primera
 * captura de negras en d5 dice la pieza; si es la dama, su siguiente jugada dice a dónde se fue.
 */
function formaDe(l: Pick<LineaCurso, 'jugadas'>): string | undefined {
  const m = jugadas(l)
  const i = m.findIndex((x) => x.color === 'b' && x.to === 'd5' && !!x.captured)
  if (i < 0) return undefined
  if (m[i]!.piece === 'n') return GRANDE
  if (m[i]!.piece !== 'q') return undefined
  const sig = m.slice(i + 1).find((x) => x.color === 'b')
  if (sig?.piece !== 'q') return undefined
  return ({ a5: CLAVADA, d8: CASA, e5: JAQUE, e6: JAQUE } as Record<string, string>)[sig.to]
}

/**
 * La tabla de obligatorio y opcional (iterations/v4/mapa-escandinava.md): las partidas de lichess (CC0, septiembre de
 * 2026, Rapid) de 1.e4 d5, en las dos bandas, como las deja `node scripts/frecuencias-cursos.mjs escandinava:w` con el
 * método del mapa (`scripts/frecuencias/escandinava.mjs`; la forma del archivo, en `conocimiento/frecuencias/README.md`).
 * `null` es "sin datos" (ninguna secuencia con 3 partidas o más). Cada lección, en la posición que la define en la base
 * (la Valenciana en 5...Ag4, no toda la dama en casa). Antes estaban escritas aquí a mano.
 */
type Banda = { pct: number | null; n: number }
type Frecuencias = {
  curso: string
  partidas: Record<string, number>
  lecciones: Record<string, { forma: string | null } & Record<string, Banda>>
  formas: Record<string, Record<string, Banda>>
  otras?: Record<string, Record<string, Banda>>
}
const FRECUENCIAS = JSON.parse(readFileSync('conocimiento/frecuencias/escandinava.json', 'utf8')) as Frecuencias
const BANDAS = ['600-1000', '1000-1400'] as const
/** La entrada de la dama en d6, fuera del mapa: en el archivo, la forma de la Bronstein y la Schiller-Pytel. */
const D6 = 'La dama en d6 (fuera del mapa)'
const dosBandas = (x: Record<string, Banda>): [number | null, number | null] => [x[BANDAS[0]]!.pct, x[BANDAS[1]]!.pct]
const FORMAS = Object.fromEntries(Object.entries(FRECUENCIAS.formas).map(([f, x]) => [f, dosBandas(x)]))
const LECCIONES = Object.fromEntries(Object.entries(FRECUENCIAS.lecciones).map(([id, x]) => [id, dosBandas(x)]))
const max = (x: [number | null, number | null]) => Math.max(x[0] ?? 0, x[1] ?? 0)

describe('El curso de la Escandinava · las lecciones', () => {
  it('es el curso de la tarjeta de siempre (escandinava:w), con su nombre', () => {
    expect(c.id).toBe('escandinava:w')
    expect(c.color).toBe('w')
    expect(c.nombre).toBe('Contra la Escandinava')
    expect(c.fichasDe).toBeUndefined()
    expect(cursos().find((x) => x.id === 'escandinava:w')?.nombre).toBe('Contra la Escandinava')
  })

  it('las secciones, sus lecciones y su orden, tal como la tabla', () => {
    expect(c.secciones!.map((s) => [s.titulo, s.id, !!s.opcional, s.variantes])).toEqual(TABLA.map(([t, id, o, ls]) => [t, id, o, ls.map(([x]) => x)]))
    expect(c.variantes.map((v) => [v.id, v.estructura])).toEqual(TABLA.flatMap(([, , , ls]) => ls))
    expect(c.secciones![2]!.nota).toBe('No cuentan para terminar el curso.')
    expect(obligatorias(c)).toHaveLength(6)
    expect(opcionales(c)).toHaveLength(4)
    // la primera empieza desde 1.e4; las demás, con el tronco 1.e4 d5 2.exd5 en el tablero
    expect(c.variantes.map((v) => v.desde)).toEqual([0, 3, 3, 3, 3, 3, 3, 3, 3, 3])
  })

  it('una lección por cada variante de la base que no se separa de otra por una jugada tuya (nota 2 del orchestrator)', () => {
    // las 10 de b696d89, con blancas: la Grünfeld (6.Ce5) y la Transposición Panov (3.c4) se separan por tu jugada
    const viejas = ['da5-clasica', 'da5-grunfeld', 'da5-lasker', 'dd6-bronstein', 'dd6-schiller-pytel', 'dd8-valenciana', 'moderna-marshall', 'moderna-gipslis', 'moderna-richter', 'moderna-panov']
    const ap = BASE.aperturas.find((a) => a.id === 'escandinava')!
    for (const v of viejas) {
      const nueva = LECCIONES_ESCANDINAVA[v]
      if (v === 'da5-grunfeld' || v === 'moderna-panov') {
        expect(nueva, v).toBeUndefined()
        continue
      }
      // la lección nueva empieza con la misma fila de lichess y sigue con su continuación
      const vieja = ap.variantes.find((x) => x.id === v)!.jugadas
      const leccion = c.variantes.find((x) => x.base === nueva)!
      expect(ap.variantes.find((x) => x.id === nueva)!.jugadas.slice(0, vieja.length), v).toEqual(vieja)
      expect(leccion, v).toBeDefined()
    }
    // y sus jugadas siguen en la base, en azul: 6.Ce5 en la Clásica, 3.c4 contra 2...Cf6
    const clasica = linea('clasica')
    expect(jugadasDeLaBaseEn(posicion(clasica.jugadas, 10).fen()).has('Ne5')).toBe(true)
    expect(jugadasDeLaBaseEn(posicion(linea('gipslis').jugadas, 4).fen()).has('c4')).toBe(true)
  })

  it('una sola jugada tuya por posición: si dos lecciones llegan a la misma posición, enseñan la misma jugada', () => {
    const tuya = new Map<string, string>()
    for (const l of lineasDe(c).filter((x) => x.tipo === 'variante'))
      for (const ply of misJugadas(l)) {
        const k = posicion(l.jugadas, ply).fen().split(' ').slice(0, 4).join(' ')
        expect(tuya.get(k) ?? l.jugadas[ply], `${l.id} ${ply}`).toBe(l.jugadas[ply])
        tuya.set(k, l.jugadas[ply]!)
      }
  })

  it('máximo 8 jugadas tuyas por lección, y la línea termina en una jugada tuya', () => {
    for (const l of lineasDe(c).filter((x) => x.tipo === 'variante')) {
      expect(misJugadas(l).length, l.id).toBeLessThanOrEqual(8)
      expect(l.jugadas.length % 2, `${l.id}: termina en una jugada de blancas`).toBe(1)
    }
  })
})

describe('El curso de la Escandinava · el mapa (chess.js)', () => {
  it('cada etiqueta dice lo que pasa en su línea, mirando toda la línea', () => {
    for (const v of c.variantes) expect(formaDe(linea(v.id)), v.id).toBe(v.estructura)
  })

  it('la etiqueta se sostiene hasta el final: la pieza que recuperó sigue en juego, y en el centro grande c4 echa al caballo', () => {
    for (const v of c.variantes) {
      const m = jugadas(linea(v.id))
      const fin = posicion(linea(v.id).jugadas, linea(v.id).jugadas.length)
      if (v.estructura === GRANDE) {
        // el caballo que recuperó en d5 se va de ahí porque c4 lo ataca, y quedan c4 y d4
        const c4 = m.findIndex((x) => x.color === 'w' && x.san === 'c4')
        expect(c4, v.id).toBeGreaterThan(0)
        expect(fin.get('c4'), v.id).toMatchObject({ type: 'p', color: 'w' })
        expect(fin.get('d4'), v.id).toMatchObject({ type: 'p', color: 'w' })
        expect(fin.findPiece({ type: 'p', color: 'b' }).some((s) => s[0] === 'd'), `${v.id}: negras sin peón en la columna d`).toBe(false)
      } else expect(fin.findPiece({ type: 'q', color: 'b' }), v.id).toHaveLength(1)
    }
  })

  it('juegas d4 en todas las lecciones, y en ninguna queda tu peón de e', () => {
    for (const v of c.variantes) {
      const m = jugadas(linea(v.id))
      expect(m.some((x) => x.color === 'w' && x.san === 'd4'), v.id).toBe(true)
      expect(posicion(linea(v.id).jugadas, linea(v.id).jugadas.length).findPiece({ type: 'p', color: 'w' }).some((s) => s[0] === 'e'), v.id).toBe(false)
    }
  })

  it('la clavada: con la dama en a5 y d4 jugado, tu caballo de c3 no se puede mover; con Ad2, sí', () => {
    const l = linea('clasica')
    const tras4 = posicion(l.jugadas, 7)
    const conTurno = new Chess(tras4.fen().replace(' b ', ' w '))
    expect(conTurno.moves({ square: 'c3' })).toEqual([])
    const tras7 = posicion(l.jugadas, 13)
    expect(new Chess(tras7.fen().replace(' b ', ' w ')).moves({ square: 'c3' }).length).toBeGreaterThan(0)
  })

  it('El mapa: cada respuesta tiene su nombre, y el paso a paso la muestra en el tablero', () => {
    const p = c.piezas.estructura.paginas[0]!
    expect(p.subtitulo).toBe('El mapa')
    // arriba, la pregunta; cada respuesta con su nombre pasó al paso a paso (La estructura, de la partida real a los
    // peones: Carlos, 2026-12-04, "Aplícalo a los otros 7"; specs/cursos.md §2.1)
    // la pregunta cubre también la rama del caballo, como La idea (pase adversarial de La estructura, 2026-12-09, n.º 16)
    expect(p.texto.join(' ')).toContain('¿a dónde se fue la dama cuando la atacaste, o recuperó con el caballo?')
    const pasos = p.pasoAPaso!.pasos
    const fotos = fotosDePasos(p.pasoAPaso!)
    const indice = (texto: string) => {
      const k = pasos.findIndex((x) => x.frase.startsWith(texto))
      expect(k, texto).toBeGreaterThanOrEqual(0)
      return k
    }
    const cuando = (texto: string) => new Chess(fotos[indice(texto)]!.fen)
    expect(pasos.some((x) => x.frase.includes('Tres respuestas, cada una con su nombre'))).toBe(true)
    // las cuatro entradas, en el orden del mapa, y cada una con la dama (o el caballo) donde dice su nombre
    const entradas = ['La clavada:', 'La dama en casa:', 'El jaque:', 'El centro grande:'].map(indice)
    expect(entradas).toEqual([...entradas].sort((a, b) => a - b))
    expect(cuando('La clavada:').get('a5')).toMatchObject({ type: 'q', color: 'b' })
    expect(pasos[indice('La clavada:')]!.frase).toContain('se va a a5')
    expect(cuando('La dama en casa:').get('d8')).toMatchObject({ type: 'q', color: 'b' })
    expect(cuando('El jaque:').get('e5')).toMatchObject({ type: 'q', color: 'b' })
    expect(cuando('El jaque:').inCheck()).toBe(true)
    expect(pasos[indice('El jaque:')]!.frase).toContain('o desde e6')
    // el centro grande: negras saca el caballo y recupera con él en el paso siguiente; no hay dama que atacar
    expect(cuando('El centro grande:').get('f6')).toMatchObject({ type: 'n', color: 'b' })
    expect(new Chess(fotos[indice('El centro grande:') + 1]!.fen).get('d5')).toMatchObject({ type: 'n', color: 'b' })
    expect(pasos.slice(indice('El centro grande:')).some((x) => x.frase.includes('no hay dama que atacar'))).toBe(true)
    // la dama en d6, fuera del mapa
    expect(pasos.find((x) => /\bd6\b/.test(x.frase))!.frase).toContain('fuera del mapa')
    expect(c.piezas.estructura.paginas.map((x) => x.subtitulo)).toEqual(['El mapa', CLAVADA, CASA, 'El jaque', GRANDE])
  })

  it('la dama en d6 queda fuera del mapa: sus dos lecciones, opcionales y sin etiqueta', () => {
    const d6 = c.variantes.filter((v) => jugadas(linea(v.id)).some((x, i, m) => x.color === 'b' && x.piece === 'q' && x.to === 'd6' && m.slice(0, i).some((y) => y.color === 'b' && y.to === 'd5' && y.piece === 'q')))
    expect(d6.map((v) => v.id)).toEqual(['bronstein', 'schiller-pytel'])
    for (const v of d6) {
      expect(esOpcional(c, v.id), v.id).toBe(true)
      expect(v.estructura, v.id).toBeUndefined()
    }
  })

  it('El jaque: lo que dice la página se ve en el tablero (Ae2 tapa; d4 contra ...Ag4 y Cf3 contra ...Cc6 atacan a la dama de e5; Ab5 clava a la dama de c6)', () => {
    const tras = (s: string) => posicion(s.split(' '), s.split(' ').length)
    const ataca = (s: string, de: string, a: string) => tras(s).attackers(a as never, 'w').includes(de as never)
    expect(tras('e4 d5 exd5 Qxd5 Nc3 Qe5+ Be2').inCheck()).toBe(false)
    expect(ataca('e4 d5 exd5 Qxd5 Nc3 Qe5+ Be2 Bg4 d4', 'd4', 'e5')).toBe(true)
    expect(ataca('e4 d5 exd5 Qxd5 Nc3 Qe5+ Be2 Nc6 Nf3', 'f3', 'e5')).toBe(true)
    // Ab5 ataca a la dama de c6, y detrás está el rey de e8: no se puede quitar sin dejarlo en jaque
    const c6 = tras('e4 d5 exd5 Qxd5 Nc3 Qe6+ Be2 Qc6 Bb5')
    expect(c6.attackers('c6', 'w')).toContain('b5')
    expect(c6.moves({ square: 'c6', verbose: true }).every((m) => m.to === 'b5' || ['d7', 'b5'].includes(m.to))).toBe(true)
    // y el paso a paso de la página juega eso mismo (hasta el 2026-12-04 lo decía el texto de arriba: "contra ...Ag4, d4")
    const pagina = c.piezas.estructura.paginas.find((p) => p.subtitulo === 'El jaque')!
    const fens = fotosDePasos(pagina.pasoAPaso!).map((f) => f.fen)
    for (const s of ['e4 d5 exd5 Qxd5 Nc3 Qe5+ Be2 Bg4 d4', 'e4 d5 exd5 Qxd5 Nc3 Qe5+ Be2 Nc6 Nf3', 'e4 d5 exd5 Qxd5 Nc3 Qe6+ Be2 Nc6 d4', 'e4 d5 exd5 Qxd5 Nc3 Qe6+ Be2 Qc6 Bb5']) expect(fens, s).toContain(tras(s).fen())
  })

  it('las lecciones del jaque: lo que dicen se ve en el tablero (chess.js)', () => {
    const tras = (js: string[]) => posicion(js, js.length)
    const e5 = linea('jaque-e5').jugadas
    const e6 = linea('jaque-e6').jugadas
    // 5...De6 defiende al alfil de g4, que no tiene otro defensor; tras 6.f3, el alfil ya no llega a e2
    const conDe6 = tras(e5.slice(0, e5.indexOf('f3')))
    expect(conDe6.attackers('g4', 'b')).toEqual(['e6'])
    const conF3 = tras(e5.slice(0, e5.indexOf('f3') + 1))
    expect(conF3.moves({ square: 'g4' })).not.toContain('Bxe2')
    // 8.f4 amenaza f5, que atacaría a la dama de e6 y al alfil de g6
    const conF5 = new Chess(tras(e5).fen().replace(' b ', ' w '))
    conF5.move('f5')
    expect(['e6', 'g6'].map((x) => conF5.attackers(x as never, 'w').includes('f5' as never))).toEqual([true, true])
    // el error 5.Cf3: tras 5...Axf3, tu alfil de e2 no puede retomar (dejaría a tu rey en jaque de la dama de e5)
    const err = tras([...e5.slice(0, e5.indexOf('d4')), 'Nf3', 'Bxf3'])
    expect(err.moves()).not.toContain('Bxf3')
    expect(err.moves()).toContain('gxf3')
    // y una jugada después: 6.Cf3 Axf3, con la dama en e6, tampoco deja retomar con el alfil
    const err6 = tras([...e5.slice(0, e5.indexOf('f3')), 'Nf3', 'Bxf3'])
    expect(err6.moves()).not.toContain('Bxf3')
    expect(err6.moves()).toContain('gxf3')
    // 5.d4 amenaza d5 contra la dama de e6 y el caballo de c6
    const conD4 = new Chess(tras(e6.slice(0, e6.indexOf('d4') + 1)).fen().replace(' b ', ' w '))
    conD4.move('d5')
    expect(['e6', 'c6'].map((x) => conD4.attackers(x as never, 'w').includes('d5' as never))).toEqual([true, true])
    // con tu rey en e1, tu alfil de e2 está clavado: antes del enroque no se puede mover
    const antesDelEnroque = new Chess(tras(e6.slice(0, e6.indexOf('O-O'))).fen())
    expect(antesDelEnroque.moves({ square: 'e2' })).toEqual([])
    // si el caballo de b4 se come c2, tu dama lo retoma
    expect(tras([...e6.slice(0, e6.indexOf('Nf3') + 1), 'Nxc2+']).moves()).toContain('Qxc2')
  })

  it('las introducciones abren con la forma y no nombran una jugada tuya', () => {
    for (const v of c.variantes) {
      expect(v.intro, v.id).toMatch(v.estructura ? new RegExp(`^Estás en ${v.estructura.toLowerCase()}:`) : /^Esta lección queda fuera del mapa:/)
      const l = linea(v.id)
      for (const ply of misJugadas(l)) {
        const j = posicion(l.jugadas, ply).move(l.jugadas[ply]!)
        // ni la jugada ni su casilla de llegada (en la introducción no hay capturas que den contexto)
        expect(v.intro, `${v.id}: ${j.san}`).not.toMatch(new RegExp(`\\b${j.to}\\b`))
      }
    }
  })
})

describe('El curso de la Escandinava · las excepciones, jugadas en el paso a paso de su página (revisión final; La estructura, 2026-12-04)', () => {
  const pagina = (t: string) => c.piezas.estructura.paginas.find((p) => p.subtitulo === t)!
  const tras = (jugadas: string) => {
    const ch = new Chess()
    for (const s of jugadas.split(' ')) ch.move(s)
    return ch
  }
  /**
   * Las líneas de los «Ver qué pasaría» que traían las páginas (uno por párrafo, cada excepción con el suyo) hasta el
   * 2026-12-04: desde La estructura de la partida real a los peones (specs/cursos.md §2.1), el paso a paso de la página las
   * juega, con un regreso a un tablero ya visto ("Volvemos…") y las mismas jugadas. Cada una, desde 1.e4.
   */
  const A5 = 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4'
  const D8 = 'e4 d5 exd5 Qxd5 Nc3 Qd8 d4'
  const LINEAS: Record<string, Record<string, string>> = {
    'La clavada': {
      cc6: `${A5} Nc6 d5 Nd8`,
      excepcion: `${A5} Nf6 Nf3 Nc6 Bd2 Bg4 h3 Bxf3 Qxf3 O-O-O`,
      ab5: `${A5} Nf6 Nf3 Bg4 h3 Bxf3 Qxf3 Nc6 Bb5 O-O-O Bxc6 bxc6 Qxc6`,
    },
    'La dama en casa': {
      cc6: `${D8} Nc6 d5 Nb8`,
      excepcion: `${D8} Nc6 Nf3 Bg4 h3 Bxf3 Qxf3 Nxd4`,
      otra: `${D8} Nf6 Nf3 c6 Bc4 Bg4 h3 Bxf3 Qxf3 Qxd4`,
      ab5: `${D8} Nf6 Nf3 Bg4 h3 Bxf3 Qxf3 Nc6 Bb5 Rb8 d5`,
    },
    'El jaque': { g5: 'e4 d5 exd5 Qxd5 Nc3 Qe5+ Be2 Qg5 Nf3 Qxg2 Rg1 Qh3 Rg3' },
  }
  /** El paso de la página que deja el tablero al final de esa línea. */
  const pasoAl = (titulo: string, linea: string) => {
    const pa = pagina(titulo).pasoAPaso!
    const k = fotosDePasos(pa).findIndex((f) => f.fen === tras(linea).fen())
    expect(k, `${titulo}: ${linea}`).toBeGreaterThanOrEqual(0)
    return pa.pasos[k]!
  }

  it('ninguna página trae «Ver qué pasaría»: el paso a paso juega cada una de sus líneas, y cada excepción empieza con su nombre y un regreso', () => {
    for (const p of c.piezas.estructura.paginas) expect(p.ver, p.subtitulo).toBeUndefined()
    for (const [titulo, lineas] of Object.entries(LINEAS)) for (const l of Object.values(lineas)) pasoAl(titulo, l)
    // cada excepción dice a qué regla es la excepción: a h3 (pase adversarial de La estructura, 2026-12-09, n.º 5 y 11)
    const excepciones = (t: string) => pagina(t).pasoAPaso!.pasos.filter((x) => /^(Otra )?[Ee]xcepción a h3: volvemos/.test(x.frase))
    expect(excepciones('La clavada').map((x) => x.reinicio?.length)).toEqual([9])
    expect(excepciones('La dama en casa').map((x) => x.frase.split(':')[0])).toEqual(['Excepción a h3', 'Otra excepción a h3'])
  })

  it('lo que dicen esos pasos se cumple en el tablero', () => {
    // la clavada: tras 8...0-0-0, la torre y el caballo atacan d4 y nadie lo defiende
    const cl = tras(LINEAS['La clavada']!.excepcion!)
    expect(cl.attackers('d4', 'b').sort()).toEqual(['c6', 'd8'])
    expect(cl.attackers('d4', 'w')).toEqual([])
    expect(pasoAl('La clavada', LINEAS['La clavada']!.excepcion!).frase).toContain('atacan tu peón de d4 dos veces, y ninguna pieza tuya lo defiende')
    // la dama en casa: el caballo de d4 ataca a la dama; tras 8.Dxf3 nadie defiende d4, y la dama de d4 ataca al alfil de c4
    expect(tras(LINEAS['La dama en casa']!.excepcion!).attackers('f3', 'b')).toContain('d4')
    expect(pasoAl('La dama en casa', LINEAS['La dama en casa']!.excepcion!).frase).toContain('ataca a tu dama')
    const otra = LINEAS['La dama en casa']!.otra!
    expect(tras(otra.split(' ').slice(0, -1).join(' ')).attackers('d4', 'w')).toEqual([])
    expect(pasoAl('La dama en casa', otra.split(' ').slice(0, -1).join(' ')).frase).toContain('ya nadie defiende tu peón de d4')
    expect(tras(otra).attackers('c4', 'b')).toContain('d4')
    expect(pasoAl('La dama en casa', otra).frase).toContain('ataca a tu alfil de c4')
    // Ab5 clava: el caballo de c6 no se puede mover (con el peón en d5 atacándolo)
    expect(tras(LINEAS['La dama en casa']!.ab5!).moves({ square: 'c6' })).toEqual([])
    expect(pasoAl('La dama en casa', LINEAS['La dama en casa']!.ab5!).frase).toContain('no se puede mover sin dejar a su rey en jaque')
    // el jaque: tras 7.Tg3, la torre ataca a la dama de h3
    expect(tras(LINEAS['El jaque']!.g5!).attackers('h3', 'w')).toContain('g3')
    expect(pasoAl('El jaque', LINEAS['El jaque']!.g5!).frase).toContain('la vuelves a atacar')
  })

  it('las reglas del Repaso y de las lecciones son cortas: la idea en una frase; las excepciones, en la página de su forma', () => {
    const repaso = c.piezas.repaso.paginas.flatMap((p) => p.texto).join(' ')
    expect(repaso).toContain('Las excepciones de las reglas 2 y 3')
    for (const v of c.variantes) expect((v.regla ?? '').split(/(?<=\.) /).length, v.id).toBeLessThanOrEqual(2)
  })
})

describe('El curso de la Escandinava · obligatorio y opcional', () => {
  it('los números salen de conocimiento/frecuencias/escandinava.json: una fila por lección del curso, ni una de más, con su entrada', () => {
    expect(FRECUENCIAS.curso).toBe('escandinava:w')
    expect(Object.keys(FRECUENCIAS.lecciones).sort()).toEqual(c.variantes.map((v) => v.id).sort())
    // la entrada de cada lección, medida en el script con chess.js, es la etiqueta del curso (la dama en d6, sin etiqueta)
    for (const v of c.variantes) expect(FRECUENCIAS.lecciones[v.id]!.forma, v.id).toBe(v.estructura ?? D6)
    expect(Object.keys(FRECUENCIAS.formas).sort()).toEqual([...new Set(c.variantes.map((v) => v.estructura ?? D6))].sort())
    // cada fila trae las dos bandas; "sin datos" es null con n 0, y un número viene de 3 partidas o más
    const filas = [...Object.values(FRECUENCIAS.lecciones), ...Object.values(FRECUENCIAS.formas), ...Object.values(FRECUENCIAS.otras ?? {})]
    for (const x of filas)
      for (const b of BANDAS) {
        const { pct, n } = x[b]!
        if (pct === null) expect(n).toBe(0)
        else expect(n).toBeGreaterThanOrEqual(3)
      }
    for (const b of BANDAS) expect(FRECUENCIAS.partidas[b]).toBeGreaterThan(0)
  })

  it('el número que cita cada lección (su fuente de frecuencia) es el del archivo, en 1000–1400', () => {
    for (const v of c.variantes) {
      const x = FRECUENCIAS.lecciones[v.id]![BANDAS[1]]!.pct
      expect(v.fuenteFrecuencia, v.id).toContain(x === null ? 'sin datos' : `1000–1400: ${x.toFixed(1)} % en `)
    }
    // la Valenciana cita también su entrada, la dama en casa
    expect(c.variantes.find((v) => v.id === 'valenciana')!.fuenteFrecuencia).toContain(`la dama en casa, ${FORMAS[CASA]![1]!.toFixed(1)} %`)
  })

  it('el jaque es una entrada del mapa con sus dos lecciones (D1 A de Carlos): 5 % o más en las dos bandas; cada lección, en la respuesta del rival a 4.Ae2 que la nombra', () => {
    for (const b of BANDAS) expect(FRECUENCIAS.formas[JAQUE]![b]!.pct!, b).toBeGreaterThanOrEqual(5)
    expect(c.variantes.filter((v) => v.estructura === JAQUE).map((v) => v.id)).toEqual(['jaque-e5', 'jaque-e6'])
    // ya no va en `otras` como entrada sin lección
    expect(Object.keys(FRECUENCIAS.otras ?? {}).some((k) => k.startsWith('El jaque'))).toBe(false)
    // las dos, 2 % o más en una banda con 10 partidas o más: la más jugada es de La base; la otra, de las que más te van a salir
    for (const id of ['jaque-e5', 'jaque-e6']) expect(BANDAS.some((b) => FRECUENCIAS.lecciones[id]![b]!.pct! >= 2 && FRECUENCIAS.lecciones[id]![b]!.n >= 10), id).toBe(true)
    expect(max(LECCIONES['jaque-e5']!)).toBeGreaterThan(max(LECCIONES['jaque-e6']!))
    // la página del jaque y su regla siguen, ahora en su paso a paso (desde el 2026-12-04): juega 4...Ag4 5.d4, y dice que
    // ya tiene lecciones, con lo que enseña cada una
    const pagina = c.piezas.estructura.paginas.find((p) => p.subtitulo === 'El jaque')!
    const jugadas = fotosDePasos(pagina.pasoAPaso!).flatMap((f) => f.hechas.map((m) => m.san))
    expect(jugadas.join(' ')).toContain('Bg4 d4')
    const lecciones = pagina.pasoAPaso!.pasos.find((x) => x.frase.startsWith('Sus dos lecciones'))
    expect(lecciones?.frase).toContain('con la dama en e5, ...Ag4; con la dama en e6, ...Cc6')
  })

  it('la regla de §6 con los datos de este curso da la tabla: por forma, 5 % o más; por lección, 2 % o más', () => {
    const porForma = Object.entries(FORMAS).filter(([, x]) => max(x) >= 5).map(([f]) => f)
    const masJugada = (f: string) => c.variantes.filter((v) => v.estructura === f).sort((a, b) => max(LECCIONES[b.id]!) - max(LECCIONES[a.id]!))[0]!.id
    const base = porForma.map(masJugada)
    const frecuentes = c.variantes.map((v) => v.id).filter((id) => !base.includes(id) && max(LECCIONES[id]!) >= 2)
    expect(new Set(base)).toEqual(new Set(c.secciones![0]!.variantes))
    expect(frecuentes).toEqual(c.secciones![1]!.variantes)
    expect(c.variantes.filter((v) => esOpcional(c, v.id)).map((v) => v.id)).toEqual(c.variantes.map((v) => v.id).filter((id) => !base.includes(id) && !frecuentes.includes(id)))
    // las formas: el corte cae en un salto (7.2 y después 2.9)
    expect(Object.values(FORMAS).map(max).filter((x) => x < 5)).toEqual([2.9])
    // las lecciones: las obligatorias van de 3.0 a 1.8 (la Valenciana, debajo del 2 %, entra por ser la lección de su
    // entrada); las opcionales, 0.2 o sin datos
    const de = (ids: string[]) => ids.map((id) => max(LECCIONES[id]!))
    expect(Math.min(...de(obligatorias(c).map((v) => v.id)))).toBe(1.8)
    expect(Math.max(...de(c.variantes.filter((v) => esOpcional(c, v.id)).map((v) => v.id)))).toBe(0.2)
    expect(max(LECCIONES.valenciana!)).toBeLessThan(2)
  })
})

describe('El curso de la Escandinava · el ciclo, el Repaso y Refuerza', () => {
  beforeEach(() => instalarLocalStorage())
  const l = linea('clasica')
  const mov = (san: string, e: EstadoCiclo) => {
    const m = posicion(l.jugadas, e.ply).move(san)
    return { san: m.san, desde: m.from, hasta: m.to }
  }
  const hastaMiTurno = (e: EstadoCiclo) => {
    let x = e
    for (let i = 0; i < 10 && x.momento !== 'tuTurno' && x.momento !== 'fin' && x.momento !== 'plan'; i++) x = x.momento === 'rival' ? jugarRival(l, x) : continuar(l, x)
    return x
  }

  it('la primera lección empieza desde 1.e4, con blancas: la primera jugada es tuya', () => {
    let e = empezar(l)
    expect(e.momento).toBe('intro')
    expect(e.ply).toBe(0)
    e = hastaMiTurno(continuar(l, e))
    expect(e.ply).toBe(0)
    expect(progreso(l, e)).toEqual({ n: 1, m: 8 })
  })

  it('correcta, error y buena de otra línea: 6.Ac4 es la de la lección; 6.Ce5 (la Grünfeld) sale en azul, sin fallo', () => {
    let e = hastaMiTurno(empezar(l))
    for (const s of ['e4', 'exd5', 'Nc3', 'd4', 'Nf3']) e = hastaMiTurno(intentar(l, e, mov(s, e), { esperar: true }).estado)
    expect(e.ply).toBe(10)
    const buenas = jugadasDeLaBaseEn(posicion(l.jugadas, e.ply).fen())
    expect(intentar(l, e, mov('Bc4', e), { buenas }).resultado).toBe('correcta')
    const otra = intentar(l, e, mov('Ne5', e), { buenas })
    expect(otra.resultado).toBe('buena')
    expect(otra.estado.pasos[10]?.fallos ?? 0).toBe(0)
    const mal = intentar(l, e, mov('Qe2', e), { buenas })
    expect(mal.resultado).toBe('error')
    expect(mal.estado.pasos[10]!.fallos).toBe(1)
    expect(reintentar(mal.estado).momento).toBe('tuTurno')
  })

  // el filtro de las opcionales es común a todos los cursos (llegó con «una sola Caro-Kann», nota 6 del orchestrator)
  it('un fallo en Practicar de una obligatoria sale en Refuerza; el de una opcional, no (nota 4: "que solo lo obligatorio salga en Repaso y Refuerza")', () => {
    const fallo = (lin: LineaCurso, ply: number) =>
      registrarPasoCurso({ fen: posicion(lin.jugadas, ply).fen(), esperada: lin.jugadas[ply]!, paso: { fallos: 1, pista: false, respuesta: false }, linea: lin.nombre, camino: lin.jugadas.slice(0, ply) })
    const clasica = fallo(l, 14) // 8.Cd5
    const bronstein = linea('bronstein')
    const opcional = fallo(bronstein, 10) // 6.g3, solo en la Bronstein
    const falladas = jugadasFalladas(soloObligatorias(repertorioCompleto()), [clasica, opcional])
    expect(falladas.some((j) => j.esperada === 'Nd5')).toBe(true)
    expect(falladas.some((j) => j.esperada === 'g3')).toBe(false)
    // las líneas de la base de la Escandinava con blancas que entran a Refuerza son las de las seis obligatorias
    const deLaEscandinava = soloObligatorias(repertorioCompleto()).lineas.filter((x) => x.apertura === 'escandinava' && x.color === 'w').map((x) => x.claveBase).sort()
    expect(deLaEscandinava).toEqual(obligatorias(c).map((v) => `escandinava/${v.base}`).sort())
    // y la apertura sigue completa en la base (la guía y los bots no cambian)
    expect(lineasDeFavorita('escandinava:w').length).toBeGreaterThan(deLaEscandinava.length)
  })

  it('el Repaso lleva solo las seis obligatorias (las dos del jaque, desde el 2026-11-25), con su id de siempre', () => {
    const curso = cursos().find((x) => x.id === 'escandinava:w')!
    // las opcionales van marcadas y el Repaso no las saca (`esLeccionOpcional`, la condición común)
    expect(curso.lecciones.filter((x) => !x.opcional).map((x) => x.id)).toEqual(obligatorias(c).map((v) => leccionIdDe(c, v)))
    expect(curso.lecciones.filter((x) => x.opcional).map((x) => x.id)).toEqual(opcionales(c).map((v) => leccionIdDe(c, v)))
    expect(curso.lecciones.map((x) => x.id)).toContain('escandinava:w/w:escandinava/curso-valenciana')
  })
})

describe('El curso de la Escandinava · lo guardado de antes', () => {
  it('lo del Repaso de una lección vieja pasa a la lección nueva de la misma línea, sin quedar dos veces', () => {
    const viejo = { 'escandinava:w/w:escandinava/dd8-valenciana': { escalon: 2 }, 'italiana:w/w:italiana/paris': { escalon: 1 } }
    const nuevo = pasarEscandinava(viejo)
    expect(nuevo['escandinava:w/w:escandinava/curso-valenciana']).toEqual({ escalon: 2 })
    expect(nuevo['escandinava:w/w:escandinava/dd8-valenciana']).toBeUndefined()
    expect(nuevo['italiana:w/w:italiana/paris']).toEqual({ escalon: 1 })
    // si la nueva ya tenía algo, la vieja se queda como estaba
    const ya = pasarEscandinava({ 'escandinava:w/w:escandinava/da5-clasica': { escalon: 1 }, 'escandinava:w/w:escandinava/curso-clasica': { escalon: 3 } })
    expect(ya['escandinava:w/w:escandinava/curso-clasica']).toEqual({ escalon: 3 })
    expect(ya['escandinava:w/w:escandinava/da5-clasica']).toEqual({ escalon: 1 })
  })

  it('cada lección vieja va a una lección del curso; la Grünfeld y el Panov se quedan guardados y dejan de salir', () => {
    const ids = new Set(c.variantes.map((v) => v.base))
    for (const nueva of Object.values(LECCIONES_ESCANDINAVA)) expect(ids.has(nueva), nueva).toBe(true)
    const r = pasarEscandinava({ 'escandinava:w/w:escandinava/da5-grunfeld': { escalon: 2 } })
    expect(r).toEqual({ 'escandinava:w/w:escandinava/da5-grunfeld': { escalon: 2 } })
  })
})

// La estructura, de la partida real a los peones (Carlos, 2026-12-04: "Sí me funcionó. Aplícalo a los otros 7."; specs/cursos.md
// §2.1, punto 5): cada término se explica la primera vez que sale, en el orden en que se lee, o se cambia por palabras simples.
// La tabla: el término y la frase que lo explica. Lo demás de la regla, en tests/unit/estructura-de-la-partida.test.ts.
describe('La estructura de la Escandinava · cada término se explica la primera vez que sale', () => {
  it('cada término común que usa, y "estructura de peones" en El mapa', () => {
    cadaTerminoSeExplica(
      c,
      {
        'estructura de peones': 'como un peón nunca regresa, esa forma dura y te dice qué plan toca',
        clavada: 'si se moviera, la dama daría jaque a tu rey',
        espacio: 'más casillas para tus piezas detrás de tus peones',
      },
      // el tiempo ganado, la idea de todo el curso
      [[/\btiempo\b/, 'a eso se le llama ganar un tiempo']],
    )
  })
})
