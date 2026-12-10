import { describe, expect, it } from 'vitest'
import { bloquesDe, partesDe, sinMarcas } from '../../src/curso/bloques.ts'
import { CURSOS_NUEVOS } from '../../src/curso/datos.ts'

/**
 * El Repaso del curso y La idea, fáciles de leer (Carlos, 2026-12-05: "todo ese texto está muy «sucio». No es agradable a
 * la vista leerlo"). La regla: `specs/cursos.md` §1.1.
 */

describe('los bloques de una página de leer', () => {
  it('un título, una lista numerada, una lista de puntos y un párrafo', () => {
    const b = bloquesDe(['## Tres reglas', '1. Saca el alfil.', '2. Primero ...h5.', '## El plan', '- **Cadena:** golpeas con ...c5.', '- **Tensión:** sacas tus piezas.', 'Un párrafo.'])
    expect(b).toEqual([
      { tipo: 'titulo', texto: 'Tres reglas', k: 0 },
      { tipo: 'lista', numerada: true, desde: 1, puntos: [{ texto: 'Saca el alfil.', k: 1 }, { texto: 'Primero ...h5.', k: 2 }] },
      { tipo: 'titulo', texto: 'El plan', k: 3 },
      { tipo: 'lista', numerada: false, desde: 1, puntos: [{ texto: '**Cadena:** golpeas con ...c5.', k: 4 }, { texto: '**Tensión:** sacas tus piezas.', k: 5 }] },
      { tipo: 'parrafo', texto: 'Un párrafo.', k: 6 },
    ])
  })

  it('un texto de antes, sin marcas, se lee igual: un párrafo por renglón, con su lugar (para su «Ver qué pasaría»)', () => {
    const viejo = ['1.e4 c6 2.d4 d5: la línea.', 'Contra 3.Cf3, la clave es 3...Ag4.']
    const b = bloquesDe(viejo)
    expect(b).toEqual([
      { tipo: 'parrafo', texto: viejo[0], k: 0 },
      { tipo: 'parrafo', texto: viejo[1], k: 1 },
    ])
    // las jugadas van pegadas a su número ("1.e4"): no abren una lista
    expect(bloquesDe(['1.e4 e5 2.Cf3'])[0]!.tipo).toBe('parrafo')
  })

  it('lo destacado y el renglón sin marcas', () => {
    expect(partesDe('**Cadena:** golpeas con ...c5.')).toEqual([
      { texto: 'Cadena:', destacado: true },
      { texto: ' golpeas con ...c5.', destacado: false },
    ])
    expect(sinMarcas('- **Cadena:** golpeas con ...c5.')).toBe('Cadena: golpeas con ...c5.')
    expect(sinMarcas('2. Con la dama en a5, Ad2.')).toBe('Con la dama en a5, Ad2.')
    expect(sinMarcas('1.e4 c6')).toBe('1.e4 c6')
  })

  it('cada página de cada curso se parte sin perder un renglón', () => {
    for (const c of Object.values(CURSOS_NUEVOS))
      for (const p of [c.piezas.idea, c.piezas.estructura, c.piezas.repaso])
        for (const g of p.paginas) {
          const ks = bloquesDe(g.texto).flatMap((b) => (b.tipo === 'lista' ? b.puntos.map((x) => x.k) : [b.k]))
          expect(ks, `${c.id}, ${p.titulo}`).toEqual(g.texto.map((_, k) => k))
        }
  })
})

/** Los renglones del Repaso y de La idea de cada curso que se ve, con su lugar. */
function renglones() {
  const r: { donde: string; texto: string }[] = []
  for (const c of Object.values(CURSOS_NUEVOS)) {
    if (c.id === 'caro-kann:b') continue // no se ve: es la base de la capa (lo que hereda se prueba en la capa)
    for (const p of [c.piezas.idea, c.piezas.repaso])
      p.paginas.forEach((g, i) => {
        if (g.subtitulo) r.push({ donde: `${c.id}, ${p.titulo} ${i + 1}, subtítulo`, texto: g.subtitulo })
        g.texto.forEach((t, k) => r.push({ donde: `${c.id}, ${p.titulo} ${i + 1}, renglón ${k}`, texto: t }))
        g.pasoAPaso?.pasos.forEach((s, k) => r.push({ donde: `${c.id}, ${p.titulo} ${i + 1}, paso ${k + 1}`, texto: s.frase }))
      })
  }
  return r
}

describe('el Repaso del curso y La idea se leen de un vistazo (specs/cursos.md §1.1)', () => {
  const todos = renglones()
  const comoSeLee = (t: string) => sinMarcas(t)

  it('ninguna lista escrita en línea ("1) … 2) …")', () => {
    expect(todos.filter((t) => /(^|\s)\d\)\s/.test(t.texto)).map((t) => `${t.donde}: ${t.texto.slice(0, 80)}`)).toEqual([])
  })

  it('ninguna etiqueta pegada al párrafo ("La pregunta:", "Tres reglas:"): el título va en su renglón', () => {
    // en una lista de planes, el nombre destacado ("**Cadena:**") sí va con su punto
    const etiqueta = /^(\S+\s){0,2}[^\s:]+:\s/
    const malos = todos.filter((t) => t.donde.includes('renglón') && !/^(-|\d+\.)\s/.test(t.texto) && !/^##\s/.test(t.texto) && etiqueta.test(t.texto) && !/^\S*\d/.test(t.texto))
    expect(malos.map((t) => `${t.donde}: ${t.texto.slice(0, 80)}`)).toEqual([])
  })

  it('sin cadenas de punto y coma ni paréntesis largos', () => {
    const malos = todos.filter((t) => (comoSeLee(t.texto).match(/;/g) ?? []).length > 1 || /\([^)]{40,}\)/.test(comoSeLee(t.texto)))
    expect(malos.map((t) => `${t.donde}: ${t.texto.slice(0, 80)}`)).toEqual([])
  })

  it('ninguna frase entre comillas como si se conociera («…»), salvo el nombre de un botón', () => {
    const malos = todos.filter((t) => /«(?!Ver qué pasaría»|Ver paso a paso»)[^»]*»/.test(t.texto))
    expect(malos.map((t) => `${t.donde}: ${t.texto.slice(0, 80)}`)).toEqual([])
  })

  it('ningún texto ni paso le contesta a una guía que no se ve (specs/cursos.md §1.1, punto 5)', () => {
    // Las respuestas que quedaron tras quitar la cita: "no atacan al rey", "Es correcto, pero no es todo", "Sí, si nadie
    // ataca tu e4", "coincide con la teoría". Se miran los renglones y los pasos del paso a paso (revisión, 2026-12-10).
    const respuesta = /\bno atac(a|as|an) al rey\b|\bes correcto, pero\b|^sí,|\bcoincide(s)? con la teoría\b|^«?[^»]*»?:\s*(sí|casi|coincide)\b/i
    expect(todos.filter((t) => respuesta.test(comoSeLee(t.texto))).map((t) => `${t.donde}: ${t.texto.slice(0, 80)}`)).toEqual([])
    expect(todos.some((t) => t.donde.includes('paso'))).toBe(true)
  })

  it('el Repaso de cada curso abre con su título y su lista de reglas', () => {
    for (const c of Object.values(CURSOS_NUEVOS)) {
      if (c.id === 'caro-kann:b') continue
      const b = bloquesDe(c.piezas.repaso.paginas[0]!.texto)
      expect(b[0]?.tipo, c.id).toBe('titulo')
      expect(b.some((x) => x.tipo === 'lista' && x.numerada), `${c.id}: las reglas, numeradas`).toBe(true)
    }
  })
})
