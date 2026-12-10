import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { CURSOS_NUEVOS, jugadasDeVariante } from '../../src/curso/datos.ts'
import { fenQueSeVe, fotosDePasos, soloPeones } from '../../src/curso/pasos.ts'
import { frasesDe, palabras } from '../../src/curso/textos.ts'
import type { DatosCurso } from '../../src/curso/tipos.ts'

/**
 * La estructura, de la partida real a los peones, en los ocho cursos (`specs/cursos.md` §2.1). Carlos, en su iPhone, con
 * la Caro-Kann (2026-11-28): "pondría en toda esa descripción solo la idea general de esa lección y el paso a paso verlo
 * con el botón"; "De repente ya no existen 2 peones, 1 y 1 de cada jugador, no entiendo por qué". Y el 2026-12-04, de la
 * Caro-Kann: "Sí me funcionó. Aplícalo a los otros 7." Aquí, lo que vale igual en los ocho; "cada término se explica la
 * primera vez" va en la prueba de cada curso, con su tabla (`tests/unit/estructura-comun.ts`).
 */

/**
 * La lección que juega el paso a paso de cada página (la de La base de esa forma), en el orden de las páginas; El mapa
 * (`null`) juega las ramas de su pregunta y no sigue una sola lección.
 */
const LECCION_DE_CADA_PAGINA: Record<string, (string | null)[]> = {
  'caro-kann-estructuras:b': [null, 'avance-short', 'cambio', 'clasica', 'dos-caballos'],
  'italiana:w': [null, 'dos-caballos-d3', 'la-bourdonnais', 'anti-higado-frito'],
  'caro-kann:w': [null, 'af5', 'c5'],
  'francesa:w': [null, 'cge7', 'cambio-d4', 'principal'],
  'siciliana:w': [null, 'cambio-central', 'cf6-d4', 'centro-cc6'],
  'escandinava:w': [null, 'clasica', 'valenciana', 'jaque-e5', 'gipslis'],
  'eslava:b': [null, 'tranquila-schallopp', 'cambio', 'cc3', 'checa'],
  'otros-negras:b': [null, 'otras-hungara', 'reti-bogoljubow', 'inglesa-caro-kann'],
}

const QUITAMOS = 'Quitamos las demás piezas para ver solo los peones.'
const tableroDe = (fen: string) => fen.split(' ')[0]!

/** Cuántas piezas de cada clase se ven: "bp" → 7. */
function cuenta(fen: string) {
  const r = new Map<string, number>()
  for (const s of new Chess(fen, { skipValidation: true }).board().flat()) if (s) r.set(s.color + s.type, (r.get(s.color + s.type) ?? 0) + 1)
  return r
}

for (const [id, lecciones] of Object.entries(LECCION_DE_CADA_PAGINA)) {
  const c: DatosCurso = CURSOS_NUEVOS[id]!
  const paginas = c.piezas.estructura.paginas
  const leccion = (k: number) => {
    const v = c.variantes.find((x) => x.id === lecciones[k])!
    expect(v, `${c.nombre}: la lección ${lecciones[k]}`).toBeDefined()
    return jugadasDeVariante(c, v)
  }

  describe(`La estructura, de la partida real a los peones · ${c.nombre}`, () => {
    it('una lección por cada página de forma, y El mapa primero', () => {
      expect(paginas.length, c.nombre).toBe(lecciones.length)
      expect(paginas[0]!.subtitulo).toBe('El mapa')
    })

    it('arriba, solo la idea general, en una o dos frases cortas (45 palabras o menos), con la posición real de la lección', () => {
      paginas.forEach((p, k) => {
        const frases = p.texto.flatMap((t) => frasesDe(t))
        expect(frases.length, p.subtitulo).toBeLessThanOrEqual(2)
        expect(palabras(p.texto.join(' ')), p.subtitulo).toBeLessThanOrEqual(45)
        // el detalle se fue al paso a paso: arriba ya no van las listas de peones, ni un «Ver qué pasaría» por párrafo
        expect(p.texto.join(' '), p.subtitulo).not.toMatch(/Tus peones:|Los de blancas:|Los de negras:/)
        expect(p.ver, `${p.subtitulo}: su «Ver qué pasaría» pasa al paso a paso`).toBeUndefined()
        // el tablero de arriba: una posición de la partida, con todas las piezas
        expect(p.tablero?.jugadas, p.subtitulo).toBeDefined()
        expect(p.tablero!.fen, p.subtitulo).toBeUndefined()
        expect(p.tablero!.soloPeones, p.subtitulo).toBeFalsy()
        expect(p.pasoAPaso, p.subtitulo).toBeDefined()
        // la de cada forma es la de su lección, hasta donde la estructura ya está formada
        if (lecciones[k]) {
          const j = p.tablero!.jugadas!
          expect(j, p.subtitulo).toEqual(leccion(k).slice(0, j.length))
        }
        // y el paso a paso llega a ella
        const ch = new Chess()
        for (const s of p.tablero!.jugadas!) ch.move(s)
        expect(fotosDePasos(p.pasoAPaso!).map((f) => f.fen), `${p.subtitulo}: el paso a paso pasa por el tablero de arriba`).toContain(ch.fen())
      })
    })

    it('cada paso a paso parte de la posición inicial con todas las piezas y juega la partida de su lección; solo después de un paso que lo dice, enseña los peones', () => {
      paginas.forEach((p, k) => {
        const pa = p.pasoAPaso!
        const fotos = fotosDePasos(pa)
        expect(pa.fen, p.subtitulo).toBeUndefined()
        expect(pa.soloPeones || pa.ilustrativo, p.subtitulo).toBeFalsy()
        // el primer tablero: la posición inicial, con sus 32 piezas (y lo que jugó el primer paso)
        const primero = new Chess()
        for (const m of fotos[0]!.hechas) expect(primero.move(m.san).san, p.subtitulo).toBe(m.san)
        expect(primero.fen(), `${p.subtitulo}: el primer paso parte de la posición inicial`).toBe(fotos[0]!.fen)
        // a lo más un paso quita las piezas; lo dice, no juega nada, y desde ahí es ilustración
        const quita = pa.pasos.findIndex((x) => x.soloPeones)
        expect(pa.pasos.filter((x) => x.soloPeones !== undefined).length, p.subtitulo).toBeLessThanOrEqual(1)
        expect(pa.pasos.filter((x) => x.ilustrativo !== undefined).length, p.subtitulo).toBeLessThanOrEqual(1)
        if (quita >= 0) {
          expect(pa.pasos[quita]!.frase, p.subtitulo).toBe(QUITAMOS)
          expect(pa.pasos[quita]!.ilustrativo, p.subtitulo).toBe(true)
          expect(pa.pasos[quita]!.jugadas ?? [], `${p.subtitulo}: el paso que quita las piezas no juega nada`).toEqual([])
          expect(pa.pasos[quita]!.reinicio, `${p.subtitulo}: ni regresa`).toBeUndefined()
          fotos.forEach((f, i) => expect([f.soloPeones, f.ilustrativo], `${p.subtitulo}, paso ${i + 1}`).toEqual([i >= quita, i >= quita]))
        } else {
          // sin quitar las piezas (una página que trata de una pieza): todo es partida, con las jugadas de los dos lados
          fotos.forEach((f, i) => expect([f.soloPeones, f.ilustrativo], `${p.subtitulo}, paso ${i + 1}`).toEqual([false, false]))
        }
        if (!lecciones[k]) return
        // hasta el primer regreso o la ilustración, las jugadas de los dos lados, una tras otra: la línea de su lección
        const corte = pa.pasos.findIndex((x, i) => x.reinicio || fotos[i]!.ilustrativo)
        const jugadas = fotos.slice(0, corte < 0 ? undefined : corte).flatMap((f) => f.hechas.map((m) => m.san))
        expect(jugadas, p.subtitulo).toEqual(leccion(k).slice(0, jugadas.length))
        expect(jugadas.length, p.subtitulo).toBeGreaterThanOrEqual(6)
      })
    })

    it('ningún peón ni pieza desaparece sin una captura en ese paso, y cada captura se dice en palabras (quién toma a quién); un regreso vuelve a un tablero que ya se vio', () => {
      for (const p of paginas) {
        const pa = p.pasoAPaso!
        const fotos = fotosDePasos(pa)
        const vistos: string[] = [tableroDe(new Chess().fen())]
        let antes = new Chess().fen()
        pa.pasos.forEach((paso, i) => {
          const f = fotos[i]!
          const donde = `${p.subtitulo}, paso ${i + 1}: «${paso.frase}»`
          if (paso.reinicio) {
            const de = new Chess()
            for (const s of paso.reinicio) de.move(s)
            const seVe = f.soloPeones ? soloPeones(de.fen()) : de.fen()
            expect(vistos, `${donde}: regresa a un tablero que no se vio`).toContain(tableroDe(seVe))
            expect(paso.frase, donde).toMatch(/^(.+: )?[Vv]olvemos/)
            antes = seVe
          }
          const ahora = fenQueSeVe(f)
          const [a, b] = [cuenta(antes), cuenta(ahora)]
          const tomadas = new Map<string, number>()
          for (const m of f.hechas.filter((x) => x.captured)) tomadas.set((m.color === 'w' ? 'b' : 'w') + m.captured, (tomadas.get((m.color === 'w' ? 'b' : 'w') + m.captured) ?? 0) + 1)
          for (const k of new Set([...a.keys(), ...b.keys()])) {
            const menos = (a.get(k) ?? 0) - (b.get(k) ?? 0)
            // el paso que quita las piezas: se van todas las que no son peones, y solo esas
            if (f.cambiaVista && f.soloPeones && k[1] !== 'p') expect(b.get(k) ?? 0, donde).toBe(0)
            // una coronación no cuenta aquí: ningún paso a paso corona
            else expect(menos, `${donde}: ${k}`).toBe(tomadas.get(k) ?? 0)
          }
          // y por casilla: lo capturado se vio en esa casilla en el tablero de antes (una jugada y su captura no van en el
          // mismo paso: la revisión de la Caro-Kann, 2026-11-28)
          const capturo = f.hechas.filter((x) => x.captured)
          const visto = new Chess(antes, { skipValidation: true })
          for (const m of capturo) {
            const en = m.isEnPassant() ? `${m.to[0]}${m.from[1]}` : m.to
            expect(visto.get(en as never), `${donde}: ${m.san} toma en ${en} algo que no se veía ahí`).toMatchObject({ type: m.captured, color: m.color === 'w' ? 'b' : 'w' })
          }
          if (capturo.length) expect(paso.frase, `${donde}: la captura, en palabras`).toMatch(/\b(toma|tomas|retoma|retomas)\b/i)
          vistos.push(tableroDe(ahora))
          antes = ahora
        })
      }
    })

    it('"casilla clave" es siempre una casilla vacía, la que se nombra justo después', () => {
      for (const p of paginas) {
        const fotos = fotosDePasos(p.pasoAPaso!)
        p.pasoAPaso!.pasos.forEach((paso, i) => {
          const m = paso.frase.match(/casilla clave[^.]*?\b([a-h][1-8])\b/i)
          if (!m) return
          expect(new Chess(fenQueSeVe(fotos[i]!), { skipValidation: true }).get(m[1] as never), `${p.subtitulo}, paso ${i + 1}: «${paso.frase}»`).toBeUndefined()
        })
      }
    })
  })
}
