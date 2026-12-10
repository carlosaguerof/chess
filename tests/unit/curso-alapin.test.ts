import { describe, expect, it } from 'vitest'
import { Chess, type Move } from 'chess.js'
import { CURSOS_NUEVOS, esLeccionOpcional, jugadasDeVariante, leccionIdDe, lineaPorId, misJugadas, obligatorias, opcionales, soloObligatorias } from '../../src/curso/datos.ts'
import { LECCIONES_ALAPIN, pasarAlapin } from '../../src/aprender/migracion.ts'
import { repertorioCompleto } from '../../src/aprender/favoritas.ts'
import { cursos } from '../../src/cursos/datos.ts'
import { BASE } from '../../src/base/base.ts'
import { readFileSync } from 'node:fs'
import { fenQueSeVe, fotosDePasos } from '../../src/curso/pasos.ts'
import { cadaTerminoSeExplica } from './estructura-comun.ts'

/** Las frecuencias del curso (`conocimiento/frecuencias/README.md`): por banda, el porcentaje (null: sin datos) y las partidas. */
const BANDAS = ['600-1000', '1000-1400'] as const
type Celda = { pct: number | null; n: number }
type Fila = Record<(typeof BANDAS)[number], Celda>
const F = JSON.parse(readFileSync(new URL('../../conocimiento/frecuencias/alapin.json', import.meta.url), 'utf8')) as {
  curso: string
  lecciones: Record<string, Fila & { forma: string; frecuencia: number | null }>
  formas: Record<string, Fila>
  otras: Record<string, Fila>
}

/**
 * Lo propio del curso de la Alapin contra la Siciliana, por estructuras (2026-11-25; `specs/cursos.md` §6 y su apartado de
 * la Alapin). El mapa, con su prueba y sus números: `iterations/v4/mapa-alapin.md`. Las pruebas de contenido corren
 * aparte sobre este curso (`vite.config.ts`, proyecto "curso alapin").
 */
const c = CURSOS_NUEVOS['siciliana:w']!
const jugar = (js: string[]) => {
  const ch = new Chess()
  const ms: Move[] = js.map((s) => ch.move(s))
  return { ch, ms }
}
const peones = (ch: Chess, color: 'w' | 'b') => ch.board().flat().filter((s) => s && s.type === 'p' && s.color === color).map((s) => s!.square).sort()
const material = (ch: Chess) => {
  const v: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
  let d = 0
  for (const s of ch.board().flat()) if (s) d += (s.color === 'w' ? 1 : -1) * v[s.type]!
  return d
}
const posicion = (js: string[]) => jugar(js).ch.fen().split(' ').slice(0, 4).join(' ')

/**
 * La estructura, de la partida real a los peones (2026-12-04): el detalle de cada página pasó de arriba al paso a paso.
 * Lo que la prueba medía en el texto de arriba se mide ahora en el paso que lo dice, con el tablero de ese paso.
 */
const pagina = (titulo: string) => c.piezas.estructura.paginas.find((p) => p.subtitulo === titulo)!
const frasesDePagina = (titulo: string) => [...pagina(titulo).texto, ...pagina(titulo).pasoAPaso!.pasos.map((x) => x.frase)]
const enPaso = (titulo: string, empieza: string) => {
  const pa = pagina(titulo).pasoAPaso!
  const i = pa.pasos.findIndex((x) => x.frase.startsWith(empieza))
  expect(i, `${titulo}: «${empieza}…»`).toBeGreaterThanOrEqual(0)
  const foto = fotosDePasos(pa)[i]!
  return { i, paso: pa.pasos[i]!, foto, ch: new Chess(foto.fen), seVe: new Chess(fenQueSeVe(foto), { skipValidation: true }) }
}
const QUITAMOS = 'Quitamos las demás piezas para ver solo los peones.'

/**
 * La entrada del mapa de una línea, mirando toda la línea (no solo su final). Los dos peones del centro (2026-11-25, con
 * sus lecciones): tu peón de e4 no se mueve en toda la línea y en algún momento tienes peones en e4 y d4 a la vez.
 */
function entrada(js: string[]): 'aislado' | 'cadena' | 'gambito' | 'centro' | 'otra' {
  const { ms } = jugar(js)
  const i = ms.findIndex((m) => m.color === 'w' && m.piece === 'p' && m.from === 'e4')
  if (i < 0) {
    const ch = new Chess()
    const juntos = js.some((s) => {
      ch.move(s)
      return ['e4', 'd4'].every((x) => ch.get(x as never)?.type === 'p' && ch.get(x as never)?.color === 'w')
    })
    return juntos ? 'centro' : 'otra'
  }
  if (ms[i]!.to === 'e5') return 'cadena'
  if (ms[i]!.to !== 'd5') return 'otra'
  const sig = ms[i + 1]
  if (!sig) return 'otra'
  if (sig.to !== 'd5') return 'gambito'
  return sig.piece === 'q' ? 'aislado' : 'otra'
}

describe('La Alapin · el mapa contra las líneas (chess.js)', () => {
  const ETIQUETA: Record<string, string> = { aislado: 'El rival retoma en d5 con la dama', cadena: 'El rival ataca tu e4 con el caballo', gambito: 'El rival no recupera el peón (gambito)', centro: 'El rival no ataca tu e4 de entrada' }

  it('cada lección cae en una sola entrada, y su etiqueta lo dice', () => {
    const vistas: Record<string, string[]> = {}
    for (const v of c.variantes) {
      const e = entrada(jugadasDeVariante(c, v))
      ;(vistas[e] ??= []).push(v.id)
      expect(v.estructura, v.id).toBe(ETIQUETA[e])
    }
    expect(vistas).toEqual({ aislado: ['cambio-central', 'moderna', 'cc6', 'g6'], cadena: ['cf6-d4'], centro: ['centro-cc6', 'centro-d6'], gambito: ['gambito'] })
  })

  it('El aislado: al final de sus cuatro lecciones, tu peón de d4 no tiene peones propios en c ni en e (hallazgo 10 del gate)', () => {
    for (const v of c.variantes.filter((x) => entrada(jugadasDeVariante(c, x)) === 'aislado')) {
      const { ch } = jugar(jugadasDeVariante(c, v))
      const w = peones(ch, 'w')
      expect(w, v.id).toContain('d4')
      expect(w.filter((s) => s[0] === 'c' || s[0] === 'e'), v.id).toEqual([])
    }
  })

  it('La cadena: llega intacta al final (d4 y e5), y la siguiente natural, 8...dxe5 9.Cxe5, la deshace: por eso su "pero…"', () => {
    const js = jugadasDeVariante(c, c.variantes.find((v) => v.id === 'cf6-d4')!)
    expect(peones(jugar(js).ch, 'w')).toEqual(expect.arrayContaining(['d4', 'e5']))
    const despues = jugar([...js, 'dxe5', 'Nxe5']).ch
    expect(peones(despues, 'w').filter((s) => s[0] === 'c' || s[0] === 'e')).toEqual([])
    expect(c.variantes.find((v) => v.id === 'cf6-d4')!.intro).toContain('pero')
  })

  it('El gambito: desde 3...Cf6, después de cada jugada tuya sigues con un peón de más', () => {
    const js = jugadasDeVariante(c, c.variantes.find((v) => v.id === 'gambito')!)
    // a media captura (7...Axc4, antes de 8.Dxc4) no cuenta: se mide cuando ya jugaste
    for (let n = js.indexOf('Nf6') + 2; n <= js.length; n += 2) expect(material(jugar(js.slice(0, n)).ch), js.slice(0, n).join(' ')).toBeGreaterThanOrEqual(1)
    expect(material(jugar(js).ch)).toBe(1)
  })

  it('Los dos peones del centro: tu peón de e4 sigue en e4 al final de sus dos lecciones, y cada una aplica la regla del caballo de su página', () => {
    const cc6 = jugadasDeVariante(c, c.variantes.find((v) => v.id === 'centro-cc6')!)
    const d6 = jugadasDeVariante(c, c.variantes.find((v) => v.id === 'centro-d6')!)
    for (const js of [cc6, d6]) expect(jugar(js).ch.get('e4'), js.join(' ')).toMatchObject({ type: 'p', color: 'w' })
    // en 2...Cc6, su caballo de f6 ataca e4 y su caballo de dama está en c6: d5 contra él
    const antesD5 = jugar(cc6.slice(0, -1)).ch
    expect(antesD5.attackers('e4' as never, 'b')).toContain('f6')
    expect(antesD5.get('c6')).toMatchObject({ type: 'n', color: 'b' })
    expect(cc6.at(-1)).toBe('d5')
    // y si el caballo de f6 se come e4, tu peón de d5 se come el de c6
    expect(jugar([...cc6, 'Nxe4']).ch.moves()).toContain('dxc6')
    // en 2...d6, su caballo ataca e4 y su caballo de dama sigue en b8: defiendes e4 con el caballo de b1
    const i = d6.indexOf('Nc3')
    const antesCc3 = jugar(d6.slice(0, i)).ch
    expect(antesCc3.attackers('e4' as never, 'b')).toContain('f6')
    expect(antesCc3.get('b8')).toMatchObject({ type: 'n', color: 'b' })
    expect(jugar(d6.slice(0, i + 1)).ch.attackers('e4' as never, 'w')).toContain('c3')
    // la página ya no dice que no tiene lección, y el mapa tampoco (el detalle de la página vive en su paso a paso)
    expect(frasesDePagina('Los dos peones del centro').join(' ')).not.toContain('no trae lección')
    expect(enPaso('Los dos peones del centro', 'Sus dos lecciones').paso.frase).toContain('...Cc6 con ...e6, y ...d6 con ...g6')
    expect(frasesDePagina('El mapa').join(' ')).not.toContain('no tiene lección')
  })

  it('las páginas de La estructura: El mapa, El aislado, La cadena y Los dos peones del centro (sin la del gambito)', () => {
    expect(c.piezas.estructura.paginas.map((p) => p.subtitulo)).toEqual(['El mapa', 'El aislado', 'La cadena', 'Los dos peones del centro'])
    // los peones de cada forma, en el tablero de arriba (la partida real de su lección) y en el paso que quita las piezas
    const arriba = (i: number) => jugar(c.piezas.estructura.paginas[i]!.tablero!.jugadas!).ch
    const sinPiezas = (i: number) => enPaso(c.piezas.estructura.paginas[i]!.subtitulo!, QUITAMOS).seVe
    for (const fen of [arriba, sinPiezas]) {
      expect(peones(fen(1), 'w')).toEqual(['a2', 'b2', 'd4', 'f2', 'g2', 'h2'])
      expect(peones(fen(2), 'w')).toEqual(['a2', 'b2', 'd4', 'e5', 'f2', 'g2', 'h2'])
      expect(peones(fen(3), 'w')).toEqual(['a2', 'b2', 'd4', 'e4', 'f2', 'g2', 'h2'])
      // el rival, sin peón en c (y en El aislado, tampoco en d)
      for (const i of [1, 2, 3]) expect(peones(fen(i), 'b').some((s) => s[0] === 'c'), `página ${i}`).toBe(false)
      expect(peones(fen(1), 'b').some((s) => s[0] === 'd')).toBe(false)
    }
  })

  it('lo que dicen las páginas de las transposiciones es cierto: 2...Cc6 al Cambio Central y 2...e6 al Avance contra la Francesa', () => {
    expect(posicion(['e4', 'c5', 'c3', 'Nc6', 'd4', 'cxd4', 'cxd4', 'd5', 'exd5', 'Qxd5', 'Nf3'])).toBe(posicion(['e4', 'c5', 'c3', 'd5', 'exd5', 'Qxd5', 'd4', 'cxd4', 'cxd4', 'Nc6', 'Nf3']))
    expect(posicion(['e4', 'c5', 'c3', 'e6', 'd4', 'd5', 'e5'])).toBe(posicion(['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3']))
    // con 3...cxd4 4.cxd4 d5 5.e5 hay cadena, pero no es la misma posición (hallazgo 8): la página no dice que lo sea
    expect(posicion(['e4', 'c5', 'c3', 'e6', 'd4', 'cxd4', 'cxd4', 'd5', 'e5'])).not.toBe(posicion(['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3']))
    // El aislado lo dice en el paso que tiene en el tablero esa posición (después de 6.Cf3), con las jugadas de ese orden
    expect(enPaso('El aislado', 'Esta posición es la de tu lección del Cambio Central').i).toBe(enPaso('El aislado', 'También llegas a ella').i - 1)
    const cc = enPaso('El aislado', 'También llegas a ella si su segunda jugada es ...Cc6')
    expect(cc.paso.frase).toContain('...Cc6: adelantas tu peón de d, ...cxd4, cxd4, ...d5, exd5, ...Dxd5 y Cf3')
    expect(cc.ch.fen().split(' ').slice(0, 4).join(' ')).toBe(posicion(['e4', 'c5', 'c3', 'Nc6', 'd4', 'cxd4', 'cxd4', 'd5', 'exd5', 'Qxd5', 'Nf3']))
    // La cadena la juega: 2...e6 3.d4, 3...d5 4.e5, y en el paso siguiente lo dice, con esa posición en el tablero
    const fr = enPaso('La cadena', 'Llegas a la misma posición de tu Avance contra la Francesa')
    const jugadas = fotosDePasos(pagina('La cadena').pasoAPaso!).slice(fr.i - 2, fr.i).flatMap((f) => f.hechas.map((m) => m.san))
    expect(jugadas).toEqual(['e6', 'd4', 'd5', 'e5'])
    expect(fr.ch.fen().split(' ').slice(0, 4).join(' ')).toBe(posicion(['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3']))
  })

  it('la regla de la jugada 3 se dice como lo que es: para tu jugada 3', () => {
    expect(enPaso('El mapa', 'Y la regla para tu jugada 3').paso.frase).toContain('la regla para tu jugada 3')
    expect(c.mias['e4 c5 c3 d5 exd5']!.hace).toContain('para tu jugada 3')
    expect(c.mias['e4 c5 c3 Nf6 e5']!.porque).toContain('para tu jugada 3')
    // y con los dos peones del centro, a un caballo que ataque e4 no se le echa: cada rama de la regla, en el paso que la
    // dice, con su posición en el tablero (antes, en el texto de arriba de la página)
    const P = 'Los dos peones del centro'
    // su caballo de dama ya salió a c6: avanzas d4 a d5 contra él (salvo si tu alfil estuviera en d3, con su peón en e6)
    const d5 = enPaso(P, 'Si lo ataca un caballo, mira su caballo de dama')
    expect(d5.paso.frase).toContain('ya salió a c6, así que avanzas tu peón de d4 contra él, 6.d5')
    expect(d5.foto.hechas.map((m) => [m.from, m.to])).toEqual([['d4', 'd5']])
    expect(d5.ch.get('c6')).toMatchObject({ type: 'n', color: 'b' })
    expect(d5.ch.attackers('e4' as never, 'b')).toContain('f6')
    expect(d5.ch.attackers('c6' as never, 'w')).toContain('d5')
    expect(enPaso(P, 'Si tu alfil estuviera en d3, con su peón en e6').i).toBe(d5.i + 1)
    // y por qué no choca con "primero atiendes tu e4": e4 sigue atacado, pero si su caballo lo toma, d5 toma el de c6 (D-cc6-cxe4)
    const e4 = enPaso(P, 'Aquí tu peón de e4 sigue atacado')
    expect(e4.i).toBe(d5.i + 2)
    expect(e4.ch.attackers('e4' as never, 'b')).toContain('f6')
    const trasCxe4 = new Chess(e4.foto.fen)
    trasCxe4.move('Nxe4')
    expect(trasCxe4.moves()).toContain('dxc6')
    // un peón desde d5, sin su peón en e6: si sacas antes el caballo de g1, ese peón se come e4; cambias en d5
    const g1 = enPaso(P, 'Si sacas antes el caballo de g1, ese peón se come tu e4')
    expect(g1.ch.attackers('e4' as never, 'b')).toContain('d5')
    expect(g1.ch.get('g1')).toMatchObject({ type: 'n', color: 'w' })
    expect(g1.ch.get('e6')).toBeUndefined()
    expect(enPaso(P, 'Si su peón ya estuviera en e6, lo avanzarías a e5').i).toBe(g1.i + 1)
    expect(enPaso(P, 'Aquí no está en e6, así que cambias').foto.hechas.map((m) => [m.from, m.to, m.captured])).toEqual([['e4', 'd5', 'p']])
    // tras 2...d6: su caballo ataca e4 y el de dama sigue en b8; avanzar a e5 cuesta un peón, y defiendes e4 con una pieza
    const e5 = enPaso(P, 'Con su peón en d6, avanzar a e5 te cuesta un peón')
    expect(e5.ch.get('d6')).toMatchObject({ type: 'p', color: 'b' })
    expect(e5.ch.get('b8')).toMatchObject({ type: 'n', color: 'b' })
    expect(e5.ch.attackers('e4' as never, 'b')).toContain('f6')
    const cc3 = enPaso(P, 'Si su caballo de dama no ha salido, defiendes e4 con una pieza')
    expect(cc3.i).toBe(e5.i + 1)
    expect(cc3.paso.frase).toContain('o Ad3 si tu peón sigue en c3')
    expect(cc3.ch.attackers('e4' as never, 'w')).toContain('c3')
    // Ad3, la de cuando tu peón sigue en c3 (2...d6 3.d4 Cf6, sin cambio en d4; C-d6-nf6): ahí c3 no está libre para el caballo
    expect(jugar(['e4', 'c5', 'c3', 'd6', 'd4', 'Nf6']).ch.get('c3')).toMatchObject({ type: 'p', color: 'w' })
  })
})

describe('La Alapin · obligatorio y opcional (§6, con las partidas de este curso)', () => {
  // Los números salen de `conocimiento/frecuencias/alapin.json` (`node scripts/frecuencias-cursos.mjs siciliana:w`, con el
  // método del mapa, `iterations/v4/mapa-alapin.md`): lichess 600–1000 y 1000–1400, siguiendo las jugadas del mapa.
  const max = (x: Fila) => Math.max(...BANDAS.map((b) => x[b].pct ?? 0))
  const FORMA_DE: Record<string, string> = { aislado: 'El aislado', cadena: 'La cadena', gambito: 'El gambito (la excepción)', centro: 'Los dos peones del centro' }
  const CENTRO = 'Los dos peones del centro'
  const TRANSPOSICION = '2...Cc6 3.d4 cxd4 4.cxd4 d5: con 5.exd5 Dxd5 6.Cf3 llega al Cambio Central'

  it('el archivo de frecuencias es de este curso: una fila por cada lección, y ninguna de más', () => {
    expect(F.curso).toBe('siciliana:w')
    expect(Object.keys(F.lecciones).sort()).toEqual(c.variantes.map((v) => v.id).sort())
    for (const v of c.variantes) expect(F.lecciones[v.id]!.forma, v.id).toBe(FORMA_DE[entrada(jugadasDeVariante(c, v))])
    expect(Object.keys(F.formas).sort()).toEqual(['El aislado', 'La cadena', CENTRO])
    // "sin datos" no es 0 %: un pct null va con n 0, y un pct con partidas
    for (const fila of [...Object.values(F.lecciones), ...Object.values(F.formas), ...Object.values(F.otras)])
      for (const b of BANDAS) expect(fila[b].pct === null, JSON.stringify(fila)).toBe(fila[b].n === 0)
  })

  it('la regla de la Caro-Kann, con los mismos cortes: la más jugada de cada forma de 5 % o más, y toda lección de 2 % o más', () => {
    const L = Object.entries(F.lecciones)
    const paso1 = Object.entries(F.formas).filter(([, p]) => max(p) >= 5).map(([f]) => L.filter(([, l]) => l.forma === f).sort((a, b) => max(b[1]) - max(a[1]))[0]![0])
    // el paso 2: 2 % o más en una banda donde la lección tiene 10 partidas o más (una banda con menos no decide, §6 n.º 14)
    const decide = (l: Fila) => BANDAS.some((b) => (l[b].pct ?? 0) >= 2 && l[b].n >= 10)
    const paso2 = L.filter(([id, l]) => decide(l) && !paso1.includes(id)).map(([id]) => id)
    expect(paso1).toEqual(['cambio-central', 'cf6-d4', 'centro-cc6'])
    expect(paso2).toEqual([])
    // 2...d6, con ...g6, medida en 5...g6, la jugada que la nombra: 2.7 % con 7 partidas, que no decide. Sigue obligatoria por
    // el gate, como la Checa en la Eslava (revisión del 2026-11-26): es la única lección del curso donde defiendes e4 con una
    // pieza, la otra rama de la regla del caballo de la página de Los dos peones del centro
    const POR_EL_GATE = ['centro-d6']
    expect(decide(F.lecciones['centro-d6']!)).toBe(false)
    expect(F.lecciones['centro-d6']!['1000-1400'].n).toBeLessThan(10)
    expect(obligatorias(c).map((v) => v.id)).toEqual([...paso1, ...POR_EL_GATE])
    expect(opcionales(c).map((v) => v.id)).toEqual(['moderna', 'cc6', 'g6', 'gambito'])
    expect(c.secciones!.map((s) => s.id)).toEqual(['base', 'frecuentes', 'opcional'])
    expect(c.secciones!.map((s) => s.variantes)).toEqual([paso1, POR_EL_GATE, ['moderna', 'cc6', 'g6', 'gambito']])
    expect(c.variantes.find((v) => v.id === 'centro-d6')!.fuenteFrecuencia).toContain('por el gate')
    expect(c.secciones!.find((s) => s.id === 'opcional')!.nota).toBe('No cuentan para terminar el curso.')
    // lo que más te va a salir ya tiene sus lecciones (D1 A de Carlos, 2026-11-25), y el gambito, la excepción, no tiene datos
    expect(max(F.formas[CENTRO]!)).toBeGreaterThanOrEqual(5)
    expect(L.filter(([, l]) => l.forma === CENTRO).map(([id]) => id)).toEqual(['centro-cc6', 'centro-d6'])
    expect(BANDAS.map((b) => F.otras['El gambito (la excepción)']![b].pct)).toEqual([null, null])
  })

  it('la frecuencia de cada lección es la de la tabla, y dice de dónde sale', () => {
    const t = (x: Celda) => `${x.pct!.toFixed(1)} %`
    for (const v of c.variantes) {
      const l = F.lecciones[v.id]!
      // la del curso es la de 1000–1400 con dos decimales; sin datos, 0
      expect(v.frecuencia, v.id).toBe(l.frecuencia ?? 0)
      expect(l.frecuencia === null, v.id).toBe(l['1000-1400'].pct === null)
      if (l.frecuencia !== null) expect(Math.abs(l.frecuencia - l['1000-1400'].pct!), v.id).toBeLessThanOrEqual(0.05 + 1e-9)
      expect(v.fuenteFrecuencia, v.id).toContain('lichess')
      // los números que cita el texto son los del archivo
      const alta = l['1000-1400']
      const baja = l['600-1000']
      if (alta.pct !== null) expect(v.fuenteFrecuencia, v.id).toContain(`1000–1400: ${t(alta)} de las partidas del curso (n ${alta.n})`)
      if (baja.pct !== null) expect(v.fuenteFrecuencia, v.id).toContain(`600–1000: ${t(baja)} (n ${baja.n})`)
      if (BANDAS.every((b) => l[b].pct === null)) expect(v.fuenteFrecuencia, v.id).toContain('sin datos en las dos bandas (n 0)')
    }
    const cc = c.variantes.find((v) => v.id === 'cambio-central')!.fuenteFrecuencia
    const tr = F.otras[TRANSPOSICION]!['1000-1400']
    expect(cc).toContain(`(${t(tr)}, n ${tr.n})`)
    expect(cc).toContain(`El aislado, ${t(F.formas['El aislado']!['1000-1400'])}`)
    const cf6 = c.variantes.find((v) => v.id === 'cf6-d4')!.fuenteFrecuencia
    expect(cf6).toContain(`600–1000: ${t(F.lecciones['cf6-d4']!['600-1000'])} (n ${F.lecciones['cf6-d4']!['600-1000'].n})`)
    expect(cf6).toContain(`la única de La cadena (${t(F.formas['La cadena']!['1000-1400'])} y ${t(F.formas['La cadena']!['600-1000'])})`)
  })

  it('las opcionales no salen en el Repaso ni en Refuerza: el filtro común (nota 6)', () => {
    for (const v of c.variantes) expect(esLeccionOpcional('siciliana', 'w', v.base), v.id).toBe(opcionales(c).includes(v))
    const curso = cursos().find((x) => x.id === 'siciliana:w')!
    expect(curso.lecciones.filter((l) => l.opcional).map((l) => l.id).sort()).toEqual(opcionales(c).map((v) => leccionIdDe(c, v)).sort())
    // en Refuerza, de la Alapin solo quedan las líneas de las dos obligatorias; las lecciones de antes salen
    const ids = soloObligatorias(repertorioCompleto()).lineas.filter((l) => l.apertura === 'siciliana' && l.color === 'w').map((l) => l.id).sort()
    expect(ids).toEqual(obligatorias(c).map((v) => `w:siciliana/${v.base}`).sort())
  })

  it('máximo 8 jugadas tuyas, desde 1.e4 c5 2.c3 (la primera, desde 1.e4)', () => {
    expect(c.variantes[0]!.desde).toBe(0)
    for (const v of c.variantes.slice(1)) expect(v.desde, v.id).toBe(3)
    for (const v of c.variantes) expect(misJugadas(lineaPorId(c, `v:${v.id}`)!).length, v.id).toBeLessThanOrEqual(8)
  })
})

describe('La Alapin · lo guardado de antes', () => {
  const P = 'siciliana:w/w:siciliana/'
  const viejas = BASE.aperturas.find((a) => a.id === 'siciliana')!.variantes.filter((v) => v.id.startsWith('alapin-') && !v.id.startsWith('alapin-curso-'))

  it('cada lección vieja de la Alapin tiene su lección nueva de la misma respuesta del rival', () => {
    expect(viejas.map((v) => v.id).sort()).toEqual(Object.keys(LECCIONES_ALAPIN).sort())
    const nuevas = new Set(c.variantes.map((v) => v.base))
    for (const [vieja, nueva] of Object.entries(LECCIONES_ALAPIN)) {
      expect(nuevas.has(nueva), `${vieja} → ${nueva}`).toBe(true)
      // la nueva empieza con la fila de la vieja, o es la de la misma respuesta del rival (Stoltz y Heidenfeld: 2...Cf6 3.e5 Cd5)
      const fila = viejas.find((v) => v.id === vieja)!.jugadas
      const linea = jugadasDeVariante(c, c.variantes.find((v) => v.base === nueva)!)
      const comunes = vieja.includes('stoltz') || vieja.includes('heidenfeld') ? 6 : fila.length
      expect(linea.slice(0, comunes), vieja).toEqual(fila.slice(0, comunes))
    }
  })

  it('se muda (no se copia), y si la nueva ya tenía algo, la vieja se queda como estaba', () => {
    const antes = { [`${P}alapin-d5-moderna`]: { escalon: 2 }, [`${P}alapin-cf6-d4`]: { escalon: 3 }, [`${P}alapin-cf6-stoltz`]: { escalon: 1 }, 'caro-kann:b/b:caro-kann/curso-clasica': { escalon: 4 } }
    const r = pasarAlapin(antes)
    expect(r).toEqual({ [`${P}alapin-curso-moderna`]: { escalon: 2 }, [`${P}alapin-curso-cf6-d4`]: { escalon: 3 }, [`${P}alapin-cf6-stoltz`]: { escalon: 1 }, 'caro-kann:b/b:caro-kann/curso-clasica': { escalon: 4 } })
    // la Heidenfeld sola sí se muda a la de 4.d4
    expect(pasarAlapin({ [`${P}alapin-cf6-heidenfeld`]: 7 })).toEqual({ [`${P}alapin-curso-cf6-d4`]: 7 })
    // el id nuevo es el de `leccionIdDe`: lo que se muda, el Repaso lo encuentra
    const ids = c.variantes.map((v) => leccionIdDe(c, v))
    for (const b of Object.values(LECCIONES_ALAPIN)) expect(ids).toContain(P + b)
    // las lecciones de Los dos peones del centro (2026-11-25) no tenían lección de antes: nada se muda a ellas
    expect(Object.values(LECCIONES_ALAPIN).filter((b) => b.includes('centro'))).toEqual([])
    // y todas las demás lecciones del curso sí reciben lo de una lección vieja
    for (const v of c.variantes.filter((x) => !x.id.startsWith('centro-'))) expect(Object.values(LECCIONES_ALAPIN).map((b) => P + b)).toContain(leccionIdDe(c, v))
  })
})

// La estructura, de la partida real a los peones (Carlos, 2026-12-04: "Sí me funcionó. Aplícalo a los otros 7."; specs/cursos.md
// §2.1, punto 5): cada término se explica la primera vez que sale, en el orden en que se lee, o se cambia por palabras simples.
// La tabla: el término y la frase que lo explica. Lo demás de la regla, en tests/unit/estructura-de-la-partida.test.ts.
describe('La estructura de la Alapin · cada término se explica la primera vez que sale', () => {
  it('cada término común que usa, y "estructura de peones" en El mapa', () => {
    cadaTerminoSeExplica(c, {
      'estructura de peones': 'es la forma que dejan tus peones y los del rival',
      aislado: 'sin peones tuyos en las columnas de al lado',
      cadena: 'en diagonal, d4 protege a e5, como en una cadena',
      gambito: 'el rival entrega un peón para sacar sus piezas más rápido',
      clavada: 'el caballo tapa a tu dama, y si se mueve, el alfil la ataca',
      espacio: 'más casillas para tus piezas detrás de tus peones',
      bloquear: 'ponérsela delante para que no avance',
      débil: 'es decir, difícil de defender',
      'casilla clave': 'la más importante aquí',
      base: 'la base de la cadena, el peón de atrás',
      punta: 'la punta de tu cadena, el peón de adelante',
    })
  })
})
