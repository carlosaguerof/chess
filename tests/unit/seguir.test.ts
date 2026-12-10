import { beforeEach, describe, expect, it } from 'vitest'
import { instalarLocalStorage } from './memoria-navegador.ts'
import { Chess } from 'chess.js'
import { ORDEN_SEGUIR, plyDelNombre, primeraFrase, seguir, tableroConRespaldo, tableroDelPaso, tarjetaSeguir, textoTerminaste } from '../../src/curso/seguir.ts'
import { readFileSync } from 'node:fs'
import { jugadasDeVariante, troncoDelCurso } from '../../src/curso/datos.ts'
import { sanAEspanol } from '../../src/ajedrez/notacion.ts'
import { cursos, cursoPorId } from '../../src/cursos/datos.ts'
import { CURSOS_NUEVOS, cursoNuevo, obligatorias, opcionales } from '../../src/curso/datos.ts'
import { cursoQueQueda } from '../../src/curso/queda.ts'
import { pasosDelCurso, siguientePaso } from '../../src/pantallas/CursoPagina.tsx'
import { leerAvance, type AvanceCurso } from '../../src/curso/avance.ts'
import type { DatosCurso } from '../../src/curso/tipos.ts'

/** "Seguir" (vuelta 5, escalón 1): `specs/aprender.md`, "Seguir". */

const P = 'ajedrez.v1.'
let local: Map<string, string>
let sesion: Map<string, string>

function instalarSessionStorage(): Map<string, string> {
  const m = new Map<string, string>()
  ;(globalThis as unknown as { sessionStorage: Storage }).sessionStorage = {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
    key: (i: number) => [...m.keys()][i] ?? null,
    get length() {
      return m.size
    },
  } as Storage
  return m
}

beforeEach(() => {
  local = instalarLocalStorage()
  sesion = instalarSessionStorage()
})

/** El curso nuevo detrás de una tarjeta (la Caro-Kann abre el curso por estructuras). */
const nuevo = (id: string): DatosCurso => cursoNuevo(cursoQueQueda(id) ?? id)!
const guardarAvance = (cursoId: string, a: AvanceCurso) => local.set(`${P}curso:${cursoId}`, JSON.stringify(a))
const terminado = (c: DatosCurso): AvanceCurso => ({
  piezas: { idea: 1, estructura: 1, errores: 1, repaso: 1 },
  variantes: Object.fromEntries(obligatorias(c).map((v) => [v.id, { aprendida: 1, terminada: 1 }])),
  errores: {},
})
const terminar = (id: string) => guardarAvance(nuevo(id).id, terminado(nuevo(id)))
const otros = () => cursoPorId('otros-1e4:w')!
const guardarProgreso = (ids: string[]) => local.set(`${P}progreso`, JSON.stringify(Object.fromEntries(ids.map((id) => [id, { fecha: 1 }]))))
const terminarLosOchoNuevos = () => ORDEN_SEGUIR.slice(0, 8).forEach(terminar)
const url = (c: DatosCurso, resto: string) => `/curso/${encodeURIComponent(c.id)}${resto}`

describe('Seguir · el orden', () => {
  it('son los nueve cursos de Aprender, cada uno una tarjeta que existe, en el orden que escogió Carlos', () => {
    expect(ORDEN_SEGUIR).toHaveLength(9)
    expect(new Set(ORDEN_SEGUIR).size).toBe(9)
    expect([...ORDEN_SEGUIR].sort()).toEqual(
      cursos()
        .map((c) => c.id)
        .sort(),
    )
    // los nombres de las tarjetas, como los dice la regla
    expect(ORDEN_SEGUIR.map((id) => cursoPorId(id)!.nombre)).toEqual([
      'Defensa Caro-Kann',
      'Apertura Italiana',
      'Contra la Caro-Kann',
      'Contra la Francesa',
      'Contra la Siciliana',
      'Contra la Escandinava',
      'Defensa Eslava',
      'Otras aperturas de blancas',
      'Otras defensas contra 1.e4',
    ])
  })
  it('los ocho primeros abren un curso nuevo (la Caro-Kann, el que queda); el noveno sigue con la lección de antes', () => {
    for (const id of ORDEN_SEGUIR.slice(0, 8)) expect(nuevo(id), id).toBeDefined()
    expect(nuevo('caro-kann:b').id).toBe('caro-kann-estructuras:b')
    expect(cursoNuevo('otros-1e4:w')).toBeUndefined()
    expect(otros().lecciones.filter((l) => !l.opcional)).toHaveLength(8)
  })
})

describe('Seguir · qué toca', () => {
  it('nada hecho: Defensa Caro-Kann, La idea', () => {
    const d = seguir()
    const ck = nuevo('caro-kann:b')
    expect(d).toEqual({ fin: false, cursoId: 'caro-kann:b', curso: 'Defensa Caro-Kann', paso: ck.piezas.idea.titulo, url: url(ck, '/leer/idea') })
  })

  it('un curso a medias: el primer paso pendiente, igual que el "Seguir" de su página', () => {
    const ck = nuevo('caro-kann:b')
    const [v1, v2] = obligatorias(ck)
    guardarAvance(ck.id, { piezas: { idea: 1, estructura: 1 }, variantes: { [v1!.id]: { terminada: 1 } }, errores: {} })
    const d = seguir()
    expect(d).toMatchObject({ cursoId: 'caro-kann:b', paso: v2!.nombre, url: url(ck, `/linea/${encodeURIComponent(`v:${v2!.id}`)}`) })
  })

  it('una lección a medias en el curso en turno: regresa a ella, aunque haya pasos antes sin hacer', () => {
    const ck = nuevo('caro-kann:b')
    const v3 = obligatorias(ck)[2]!
    guardarAvance(ck.id, { piezas: { idea: 1 }, variantes: {}, errores: {}, enCurso: { linea: `v:${v3.id}`, vuelta: 'practicar', ply: 5, fecha: 1 } })
    expect(seguir()).toMatchObject({ cursoId: 'caro-kann:b', paso: v3.nombre, url: url(ck, `/linea/${encodeURIComponent(`v:${v3.id}`)}`) })
  })

  it('una opcional a medias no cuenta: sigue lo primero pendiente', () => {
    const ck = nuevo('caro-kann:b')
    const op = opcionales(ck)[0]!
    guardarAvance(ck.id, { piezas: { idea: 1 }, variantes: {}, errores: {}, enCurso: { linea: `v:${op.id}`, vuelta: 'aprender', ply: 3, fecha: 1 } })
    expect(seguir()).toMatchObject({ cursoId: 'caro-kann:b', paso: ck.piezas.estructura.titulo })
  })

  it('una lección a medias en un curso de más adelante espera su turno; cuando llega, empieza en ella', () => {
    const it = nuevo('italiana:w')
    const v = obligatorias(it)[3]!
    guardarAvance(it.id, { piezas: {}, variantes: {}, errores: {}, enCurso: { linea: `v:${v.id}`, vuelta: 'aprender', ply: 4, fecha: 1 } })
    expect(seguir()).toMatchObject({ cursoId: 'caro-kann:b', paso: 'La idea' })
    terminar('caro-kann:b')
    expect(seguir()).toMatchObject({ cursoId: 'italiana:w', curso: 'Apertura Italiana', paso: v.nombre })
  })

  it('un curso de más adelante ya terminado se salta', () => {
    terminar('caro-kann:b')
    terminar('italiana:w')
    terminar('caro-kann:w')
    terminar('siciliana:w') // el 5, terminado antes del 4
    expect(seguir()).toMatchObject({ cursoId: 'francesa:w', curso: 'Contra la Francesa', paso: 'La idea' })
    terminar('francesa:w')
    expect(seguir()).toMatchObject({ cursoId: 'escandinava:w', curso: 'Contra la Escandinava' })
  })

  it('lo de un curso de más adelante no se pierde: sus lecciones hechas no se repiten cuando llega', () => {
    const es = nuevo('escandinava:w')
    const [a, b] = obligatorias(es)
    guardarAvance(es.id, { piezas: { idea: 1, estructura: 1 }, variantes: { [a!.id]: { terminada: 1 } }, errores: {} })
    for (const id of ORDEN_SEGUIR.slice(0, 5)) terminar(id)
    expect(seguir()).toMatchObject({ cursoId: 'escandinava:w', paso: b!.nombre })
  })

  it('la Caro-Kann cuenta lo que terminé en el curso de antes (leerAvance)', () => {
    const ck = nuevo('caro-kann:b')
    const v1 = obligatorias(ck)[0]!
    guardarAvance(ck.id, { piezas: { idea: 1, estructura: 1 }, variantes: {}, errores: {} })
    guardarAvance('caro-kann:b', { piezas: {}, variantes: { [v1.id]: { terminada: 1 } }, errores: {} })
    expect(leerAvance(ck.id).variantes[v1.id]?.terminada).toBe(1)
    expect(seguir()).toMatchObject({ cursoId: 'caro-kann:b', paso: obligatorias(ck)[1]!.nombre })
  })

  it('un curso que viene de la lección de antes cuenta sus lecciones hechas, pero no sus páginas de leer', () => {
    terminar('caro-kann:b')
    const it = nuevo('italiana:w')
    const ids = cursoPorId('italiana:w')!.lecciones.map((l) => l.id)
    guardarProgreso(ids)
    expect(seguir()).toMatchObject({ cursoId: 'italiana:w', paso: 'La idea' })
    guardarAvance(it.id, { piezas: { idea: 1, estructura: 1 }, variantes: {}, errores: {} })
    expect(seguir()).toMatchObject({ cursoId: 'italiana:w', paso: it.piezas.errores.titulo, url: url(it, '/errores') })
  })

  it('el paso es el mismo que el "Seguir" de la página de cada curso, en los ocho', () => {
    for (const [i, id] of ORDEN_SEGUIR.slice(0, 8).entries()) {
      local.clear()
      for (const antes of ORDEN_SEGUIR.slice(0, i)) terminar(antes)
      const c = nuevo(id)
      const primero = pasosDelCurso(c, leerAvance(c.id))[0]!
      expect(seguir(), id).toMatchObject({ fin: false, cursoId: id, paso: primero.nombre, url: primero.url })
    }
  })

  it('con avances a medias, el paso es el que da siguientePaso en la página de cada curso', () => {
    for (const [i, id] of ORDEN_SEGUIR.slice(0, 8).entries()) {
      const c = nuevo(id)
      const vs = obligatorias(c)
      const parciales: AvanceCurso[] = [
        { piezas: { idea: 1 }, variantes: {}, errores: {} },
        { piezas: { idea: 1, estructura: 1 }, variantes: { [vs[0]!.id]: { terminada: 1 } }, errores: {} },
        { piezas: { idea: 1, estructura: 1 }, variantes: Object.fromEntries(vs.map((v) => [v.id, { terminada: 1 }])), errores: {} },
        { piezas: { idea: 1, estructura: 1, errores: 1 }, variantes: Object.fromEntries(vs.map((v) => [v.id, { terminada: 1 }])), errores: {} },
        { piezas: {}, variantes: {}, errores: {}, enCurso: { linea: `v:${vs[vs.length - 1]!.id}`, vuelta: 'aprender', ply: 2, fecha: 1 } },
        { piezas: {}, variantes: { [vs[0]!.id]: { terminada: 1 } }, errores: {}, enCurso: { linea: `v:${vs[0]!.id}`, vuelta: 'practicar', ply: 2, fecha: 1 } },
      ]
      for (const [k, a] of parciales.entries()) {
        local.clear()
        for (const antes of ORDEN_SEGUIR.slice(0, i)) terminar(antes)
        guardarAvance(c.id, a)
        const p = siguientePaso(c, leerAvance(c.id))!
        expect(p, `${id} caso ${k}`).toBeDefined()
        expect(seguir(), `${id} caso ${k}`).toMatchObject({ fin: false, cursoId: id, paso: p.nombre, url: p.url })
      }
    }
  })
})

describe('Seguir · lo guardado dañado no lo tumba', () => {
  it('avance dañado: empieza en La idea', () => {
    for (const malo of ['"texto"', '{roto', 'null', '{"variantes":null,"enCurso":"x"}']) {
      local.clear()
      local.set(`${P}curso:caro-kann-estructuras:b`, malo)
      expect(seguir(), malo).toMatchObject({ cursoId: 'caro-kann:b', paso: 'La idea' })
    }
  })
  it('progreso o falladas dañados, con Otras defensas en turno: cuentan como vacíos', () => {
    for (const [progreso, falladas] of [
      ['null', 'null'],
      ['"x"', '{"a":1}'],
      ['{roto', '[1, null]'],
    ]) {
      local.clear()
      sesion.clear()
      terminarLosOchoNuevos()
      local.set(`${P}progreso`, progreso!)
      sesion.set('ajedrez.v1.sesion-falladas', falladas!)
      expect(seguir(), `${progreso} ${falladas}`).toMatchObject({ cursoId: 'otros-1e4:w', url: `/leccion/${encodeURIComponent('otros-1e4:w')}/0` })
    }
  })
})

describe('Seguir · Otras defensas contra 1.e4 (la lección de antes)', () => {
  it('con los ocho nuevos terminados: su primera lección, en el orden de su página', () => {
    terminarLosOchoNuevos()
    const o = otros()
    expect(seguir()).toEqual({
      fin: false,
      cursoId: 'otros-1e4:w',
      curso: 'Otras defensas contra 1.e4',
      paso: `Lección 1 de 8: ${o.lecciones[0]!.familia}`,
      url: `/leccion/${encodeURIComponent(o.id)}/0`,
    })
  })
  it('la primera sin hacer', () => {
    terminarLosOchoNuevos()
    const o = otros()
    guardarProgreso([o.lecciones[0]!.id, o.lecciones[1]!.id, o.lecciones[3]!.id])
    expect(seguir()).toMatchObject({ url: `/leccion/${encodeURIComponent(o.id)}/2`, paso: `Lección 3 de 8: ${o.lecciones[2]!.familia}` })
  })
  it('la que fallé en esta sesión vuelve antes (la regla del botón "Siguiente" de la lección)', () => {
    terminarLosOchoNuevos()
    const o = otros()
    guardarProgreso([o.lecciones[0]!.id, o.lecciones[1]!.id])
    sesion.set('ajedrez.v1.sesion-falladas', JSON.stringify(['eslava:b/x', o.lecciones[1]!.id]))
    expect(seguir()).toMatchObject({ url: `/leccion/${encodeURIComponent(o.id)}/1` })
  })
  it('con sus ocho hechas está terminado, aunque una fallada de la sesión siga en la lista: va al Repaso', () => {
    terminarLosOchoNuevos()
    const o = otros()
    guardarProgreso(o.lecciones.map((l) => l.id))
    sesion.set('ajedrez.v1.sesion-falladas', JSON.stringify([o.lecciones[4]!.id]))
    expect(seguir()).toEqual({ fin: true, url: '/repaso' })
  })
  it('lo hecho ahí antes de su turno espera: con un curso nuevo pendiente, "Seguir" no salta a Otras defensas', () => {
    const o = otros()
    guardarProgreso(o.lecciones.slice(0, 7).map((l) => l.id))
    expect(seguir()).toMatchObject({ cursoId: 'caro-kann:b' })
  })
  it('el nombre no adelanta tu jugada: solo la defensa del rival', () => {
    terminarLosOchoNuevos()
    const o = otros()
    const pasos: string[] = []
    for (const [i, l] of o.lecciones.entries()) {
      guardarProgreso(o.lecciones.slice(0, i).map((x) => x.id))
      const d = seguir()
      expect(d.fin).toBe(false)
      if (d.fin) continue
      expect(d.paso, l.nombre).toBe(`Lección ${i + 1} de 8: ${l.familia}`)
      expect(d.paso).toMatch(/^Lección [1-8] de 8: Defensa [A-ZÁÉÍÓÚ][a-záéíóú]+( [A-Z][a-z]+)?$/)
      expect(l.nombre.startsWith(l.familia)).toBe(true)
      // las dos de la Nimzowitsch, seguidas, no dicen lo mismo
      pasos.push(d.paso)
    }
    expect(new Set(pasos).size).toBe(8)
  })
})

describe('Seguir · todo terminado', () => {
  it('con los nueve terminados lleva al Repaso de hoy', () => {
    terminarLosOchoNuevos()
    guardarProgreso(otros().lecciones.map((l) => l.id))
    expect(seguir()).toEqual({ fin: true, url: '/repaso' })
  })
})

describe('Seguir · solo lee lo guardado', () => {
  const foto = () => JSON.stringify({ local: [...local.entries()].sort(), sesion: [...sesion.entries()].sort() })
  it('localStorage y sessionStorage quedan idénticos, en cada caso', () => {
    const casos: (() => void)[] = [
      () => {},
      () =>
        guardarAvance(nuevo('caro-kann:b').id, {
          piezas: { idea: 1 },
          variantes: {},
          errores: {},
          enCurso: { linea: `v:${obligatorias(nuevo('caro-kann:b'))[1]!.id}`, vuelta: 'practicar', ply: 3, fecha: 1 },
        }),
      () => {
        terminar('caro-kann:b')
        guardarProgreso(cursoPorId('italiana:w')!.lecciones.map((l) => l.id))
      },
      () => {
        terminarLosOchoNuevos()
        sesion.set('ajedrez.v1.sesion-falladas', JSON.stringify([otros().lecciones[0]!.id]))
        guardarProgreso([otros().lecciones[0]!.id])
      },
      () => {
        terminarLosOchoNuevos()
        guardarProgreso(otros().lecciones.map((l) => l.id))
      },
    ]
    for (const preparar of casos) {
      local.clear()
      sesion.clear()
      preparar()
      const antes = foto()
      seguir()
      seguir()
      tarjetaSeguir()
      expect(foto()).toBe(antes)
    }
  })
  it('cada curso nuevo de la app está en el orden (si se agrega uno, la prueba lo pide)', () => {
    const queSeVen = new Set(ORDEN_SEGUIR.map((id) => cursoQueQueda(id) ?? id))
    const ocultos = Object.keys(CURSOS_NUEVOS).filter((id) => cursoQueQueda(id))
    for (const id of Object.keys(CURSOS_NUEVOS)) expect(queSeVen.has(id) || ocultos.includes(id), id).toBe(true)
  })
})

/** La posición tras las primeras `n` jugadas (SAN inglés) y la última jugada [de, a]. */
function tras(jugadas: string[], n = jugadas.length) {
  const ch = new Chess()
  let ultima: [string, string] | undefined
  for (const j of jugadas.slice(0, n)) {
    const m = ch.move(j)
    ultima = [m.from, m.to]
  }
  return { fen: ch.fen(), ultima }
}

describe('La tarjeta "Seguir aprendiendo" (opción E de Inicio, 2026-12-04)', () => {
  it('dice lo mismo que "Seguir": el curso, el paso y a dónde lleva', () => {
    const casos: (() => void)[] = [() => {}, () => terminar('caro-kann:b'), terminarLosOchoNuevos, () => (terminarLosOchoNuevos(), guardarProgreso(otros().lecciones.map((l) => l.id)))]
    for (const preparar of casos) {
      local.clear()
      preparar()
      const t = tarjetaSeguir()
      const d = seguir()
      expect(t.fin).toBe(d.fin)
      expect(t.url).toBe(d.url)
      if (!t.fin && !d.fin) expect({ cursoId: t.cursoId, curso: t.curso, paso: t.paso }).toEqual({ cursoId: d.cursoId, curso: d.curso, paso: d.paso })
    }
  })

  it('nada hecho: Paso 1 de M (los pasos que cuentan para terminar el curso, sin opcionales), barra en cero, La idea con su tablero', () => {
    const ck = nuevo('caro-kann:b')
    const t = tarjetaSeguir()
    if (t.fin) throw new Error('no')
    expect(t.m).toBe(pasosDelCurso(ck, leerAvance(ck.id)).length)
    expect(t.m).toBe(obligatorias(ck).length + 4)
    expect({ cuenta: t.cuenta, n: t.n, hechos: t.hechos, tipo: t.tipo, nombre: t.nombre, frase: t.frase }).toEqual({
      cuenta: 'Paso',
      n: 1,
      hechos: 0,
      tipo: 'pieza',
      nombre: 'La idea',
      frase: undefined,
    })
    expect(t.tablero).toEqual({ ...tras(['e4', 'c6', 'd4', 'd5']), orientacion: 'black' })
  })

  it('a medias: N es el paso que toca (la lección a medias, aunque haya otro pendiente antes) y la barra cuenta los hechos', () => {
    const ck = nuevo('caro-kann:b')
    const [v1, v2, v3] = obligatorias(ck)
    guardarAvance(ck.id, { piezas: { idea: 1 }, variantes: { [v1!.id]: { aprendida: 1, terminada: 1 } }, errores: {}, enCurso: { linea: `v:${v3!.id}`, vuelta: 'aprender', ply: 2, fecha: 1 } })
    const t = tarjetaSeguir()
    if (t.fin) throw new Error('no')
    // La idea (1), La estructura (2, sin hacer), v1 (3), v2 (4), v3 (5): toca v3, a medias; hechos: La idea y v1
    expect(v2).toBeDefined()
    expect({ n: t.n, hechos: t.hechos, tipo: t.tipo, nombre: t.nombre }).toEqual({ n: 5, hechos: 2, tipo: 'leccion', nombre: v3!.nombre })
    expect(t.frase).toBe(primeraFrase(v3!.intro))
  })

  it('al terminar un curso: el siguiente, desde el paso 1; La estructura, Errores y trampas y el Repaso traen su tablero', () => {
    terminar('caro-kann:b')
    const it = nuevo('italiana:w')
    const t = tarjetaSeguir()
    if (t.fin) throw new Error('no')
    expect({ cursoId: t.cursoId, n: t.n, hechos: t.hechos, m: t.m }).toEqual({ cursoId: 'italiana:w', n: 1, hechos: 0, m: obligatorias(it).length + 4 })
    expect(t.tablero!.orientacion).toBe('white')
    // con todo hecho menos el Repaso del curso: su tablero es el de La idea
    guardarAvance(it.id, { ...terminado(it), piezas: { idea: 1, estructura: 1, errores: 1 } })
    const r = tarjetaSeguir()
    if (r.fin) throw new Error('no')
    expect({ nombre: r.nombre, n: r.n, hechos: r.hechos, tipo: r.tipo }).toEqual({ nombre: it.piezas.repaso.titulo, n: r.m, hechos: r.m - 1, tipo: 'pieza' })
    expect(r.tablero!.fen).toBe(t.tablero!.fen)
  })

  it('Otras defensas contra 1.e4: "Lección N de M", el nombre de la defensa, sin frase y el tablero tras su primera jugada', () => {
    terminarLosOchoNuevos()
    guardarProgreso([otros().lecciones[0]!.id, otros().lecciones[2]!.id])
    const t = tarjetaSeguir()
    if (t.fin) throw new Error('no')
    const l = otros().lecciones[1]!
    expect({ cuenta: t.cuenta, n: t.n, m: t.m, hechos: t.hechos, nombre: t.nombre, frase: t.frase }).toEqual({ cuenta: 'Lección', n: 2, m: 8, hechos: 2, nombre: l.familia, frase: undefined })
    expect(t.tablero).toEqual({ ...tras(l.jugadas, 2), orientacion: 'white' })
  })

  it('con los nueve terminados: el Repaso de hoy, con la cuenta de los nueve cursos', () => {
    terminarLosOchoNuevos()
    guardarProgreso(otros().lecciones.map((l) => l.id))
    expect(tarjetaSeguir()).toEqual({ fin: true, url: '/repaso', cursos: 9 })
  })

  it('el tablero de cada lección llega hasta la jugada que su nombre dice, y es esa jugada (en los ocho cursos)', () => {
    for (const id of ORDEN_SEGUIR.slice(0, 8)) {
      const c = nuevo(id)
      for (const v of obligatorias(c)) {
        const ply = plyDelNombre(v.nombre)
        const jugadas = jugadasDeVariante(c, v)
        expect(ply, `${c.id} ${v.nombre}`).toBeDefined()
        expect(ply!, `${c.id} ${v.nombre}`).toBeLessThanOrEqual(jugadas.length)
        // la jugada del nombre ("4.Cf3", "3...Af5") es la que el tablero marca como la última
        const jugada = sanAEspanol(jugadas[ply! - 1]!).replace(/[+#]$/, '')
        expect(v.nombre, `${c.id} ${v.nombre}`).toContain(`${Math.ceil(ply! / 2)}.${ply! % 2 === 0 ? '..' : ''}${jugada}`)
      }
    }
  })

  it('el número de media jugada de un nombre: la jugada numerada más adelantada', () => {
    expect(plyDelNombre('Avance: 4.Cf3')).toBe(7)
    expect(plyDelNombre('3...Ac5 y 4...Cf6')).toBe(8)
    expect(plyDelNombre('2.Ac4')).toBe(3)
    expect(plyDelNombre('Réti: 2.c4 y 3.b3')).toBe(5)
    expect(plyDelNombre('La dama en a5: Clásica (5...Af5)')).toBe(10)
    expect(plyDelNombre('La idea')).toBeUndefined()
  })

  it('la frase es la primera de la introducción: las jugadas ("1.e4", "3...Af5") no la cortan', () => {
    expect(primeraFrase('Empiezas desde 1.e4 c6 2.d4 d5. Después blancas cierra.')).toBe('Empiezas desde 1.e4 c6 2.d4 d5.')
    expect(primeraFrase('Tras 3.e5 Af5, blancas juega 4.Cc3 y va por tu alfil.')).toBe('Tras 3.e5 Af5, blancas juega 4.Cc3 y va por tu alfil.')
    expect(primeraFrase('Tras 3...Af5 sigue. Otra.')).toBe('Tras 3...Af5 sigue.')
  })
})

describe('"Terminaste los nueve cursos" sale del mismo número que "9 de 9" (revisión, 2026-12-09)', () => {
  it('con todo terminado, el texto y la cuenta salen del largo del orden', () => {
    expect(textoTerminaste(ORDEN_SEGUIR.length)).toBe('Terminaste los nueve cursos')
    expect(textoTerminaste(10)).toBe('Terminaste los diez cursos')
    expect(textoTerminaste(1)).toBe('Terminaste el curso')
    expect(textoTerminaste(25)).toBe('Terminaste los 25 cursos')
  })
  it('Inicio no lo escribe a mano: usa textoTerminaste con la misma cuenta que la barra', () => {
    const inicio = readFileSync(new URL('../../src/pantallas/Inicio.tsx', import.meta.url), 'utf8')
    expect(inicio).not.toMatch(/Terminaste los/)
    expect(inicio).toContain('{textoTerminaste(sigue.cursos)}')
  })
})

describe('Inicio nunca queda en blanco por un dato (nota 2 de la revisión, 2026-12-10)', () => {
  it('si la posición del paso no se puede calcular, la del tronco; si tampoco, sin tablero', () => {
    const roto = () => new Chess().move('Zz9') as never
    const bueno = () => ({ fen: new Chess().fen(), orientacion: 'white' as const })
    expect(tableroConRespaldo(bueno, roto)).toEqual(bueno())
    expect(tableroConRespaldo(roto, bueno)).toEqual(bueno())
    expect(tableroConRespaldo(roto, roto)).toBeUndefined()
    expect(tableroConRespaldo(roto)).toBeUndefined()
  })

  it('con una jugada rota en el tablero de La idea, la tarjeta sale igual, con el tablero del tronco, y lleva a La idea', () => {
    const c = nuevo('caro-kann:b')
    const pagina = c.piezas.idea.paginas.find((p) => p.tablero?.jugadas)!
    const antes = pagina.tablero!.jugadas!
    const sano = tarjetaSeguir()
    try {
      pagina.tablero!.jugadas = [...antes.slice(0, 2), 'Zz9']
      expect(() => tableroDelPaso(c, 'idea')).toThrow()
      const t = tarjetaSeguir()
      if (t.fin || sano.fin) throw new Error('no')
      expect({ curso: t.curso, paso: t.paso, url: t.url, n: t.n }).toEqual({ curso: sano.curso, paso: sano.paso, url: sano.url, n: sano.n })
      expect(t.tablero).toEqual({ ...tras(troncoDelCurso(c)), orientacion: 'black' })
    } finally {
      pagina.tablero!.jugadas = antes
    }
  })

  it('cada paso de los ocho cursos da su tarjeta y su tablero, sin caer en el respaldo', () => {
    let pasos = 0
    for (const [i, id] of ORDEN_SEGUIR.slice(0, 8).entries()) {
      const c = nuevo(id)
      for (const p of pasosDelCurso(c, leerAvance(c.id))) {
        local.clear()
        for (const antes of ORDEN_SEGUIR.slice(0, i)) terminar(antes)
        // hecho todo lo de antes de este paso: así es el que toca
        const todos = pasosDelCurso(c, leerAvance(c.id))
        const previos = todos.slice(
          0,
          todos.findIndex((x) => x.id === p.id),
        )
        guardarAvance(c.id, {
          piezas: Object.fromEntries(previos.filter((x) => !x.id.startsWith('v:')).map((x) => [x.id, 1])),
          variantes: Object.fromEntries(previos.filter((x) => x.id.startsWith('v:')).map((x) => [x.id.slice(2), { aprendida: 1, terminada: 1 }])),
          errores: {},
        })
        const t = tarjetaSeguir()
        expect(t, `${id} ${p.id}`).toMatchObject({ fin: false, cursoId: id, paso: p.nombre, url: p.url })
        if (t.fin) continue
        // el cálculo directo no lanza (los datos cuadran) y la tarjeta trae ese mismo tablero; un tablero de ocho filas
        // (los de La estructura van solo con peones, sin reyes: no son una posición legal, y así se quiere)
        const directo = tableroDelPaso(c, p.id)
        expect(t.tablero, `${id} ${p.id}`).toEqual(directo)
        expect(directo.fen.split(' ')[0]!.split('/'), `${id} ${p.id}`).toHaveLength(8)
        pasos++
      }
    }
    expect(pasos).toBeGreaterThanOrEqual(60)
  })
})
