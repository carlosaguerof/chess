// La estructura de un curso, como se lee: cada página (la idea de arriba, su tablero) y cada paso de su "Ver paso a paso",
// con lo que juega el tablero, lo que captura y sus marcas. Para escribir y revisar la regla de `specs/cursos.md` §2.1 ("La
// estructura, de la partida real a los peones") y para el antes y después de un reporte.
//   node scripts/estructura-paginas.ts italiana:w            (las páginas)
//   node scripts/estructura-paginas.ts italiana:w --lineas   (además, la línea de cada lección con lo que el curso ya dice
//                                                             de cada jugada: de ahí salen las frases del paso a paso)
import { CURSOS_NUEVOS, jugadasDeVariante, textoRival } from '../src/curso/datos.ts'
import { fotosDePasos } from '../src/curso/pasos.ts'
import { jugadaEs } from '../src/curso/textos.ts'
import type { DatosCurso, Marca } from '../src/curso/tipos.ts'

const id = process.argv[2]
const c: DatosCurso | undefined = id ? CURSOS_NUEVOS[id] : undefined
if (!c) {
  console.error(`No conozco el curso «${id}». Los que hay: ${Object.keys(CURSOS_NUEVOS).join(', ')}`)
  process.exit(1)
}

const marca = (m: Marca) => `${m.tipo ?? '?'} ${m.en ? m.en : `${m.de}→${m.a}`} ${m.color}${m.punteada ? ' punteada' : ''}`
const r: string[] = [`# La estructura · ${c.nombre} (\`${c.id}\`)`, '']
c.piezas.estructura.paginas.forEach((p, k) => {
  r.push(`## ${k + 1}. ${p.subtitulo ?? ''}`, '')
  r.push(`**Arriba:** ${p.texto.join(' / ')}`, '')
  if (p.ver?.some(Boolean)) r.push(`**Con «Ver qué pasaría»:** ${p.ver.map((v, i) => (v ? `párrafo ${i + 1}` : null)).filter(Boolean).join(', ')}`, '')
  const t = p.tablero
  r.push(`**Tablero:** ${t?.jugadas ? `la posición real tras ${t.jugadas.length} jugadas${t.soloPeones ? ', solo los peones' : ', con todas las piezas'}` : t?.fen ? `una posición${t.soloPeones ? ' de solo peones' : ''} (${t.fen})` : 'sin tablero'}`, '')
  const pa = p.pasoAPaso
  if (!pa) return
  const fotos = fotosDePasos(pa)
  r.push(`**Paso a paso (${pa.pasos.length} pasos${pa.fen ? ', desde una posición' : ', desde la posición inicial'}${pa.soloPeones ? ', solo peones' : ''}${pa.ilustrativo ? ', ilustrativo' : ''}):**`, '')
  pa.pasos.forEach((s, i) => {
    const f = fotos[i]!
    const extra = [
      s.reinicio ? `regresa a ${s.reinicio.length ? `${s.reinicio.length} jugadas` : 'la salida'}` : '',
      f.hechas.length ? `juega ${f.hechas.map((m) => m.san).join(' ')}` : '',
      f.hechas.some((m) => m.captured) ? `captura: ${f.hechas.filter((m) => m.captured).map((m) => `${m.from}→${m.to}`).join(', ')}` : '',
      s.soloPeones !== undefined ? (s.soloPeones ? 'desde aquí, solo peones' : 'desde aquí, todas las piezas') : '',
      s.marcas?.length ? `marcas: ${s.marcas.map(marca).join('; ')}` : '',
    ].filter(Boolean)
    r.push(`${i + 1}. ${s.frase}${extra.length ? `  _(${extra.join(' · ')})_` : ''}`)
  })
  r.push('')
})

if (process.argv.includes('--lineas')) {
  r.push('# Las lecciones, jugada por jugada, con lo que el curso ya dice', '')
  for (const v of c.variantes) {
    const j = jugadasDeVariante(c, v)
    r.push(`## ${v.id} (${v.estructura ?? 'fuera del mapa'})`, '')
    j.forEach((san, ply) => {
      const quien = (ply % 2 === 0 ? 'w' : 'b') === c.color ? 'tuya' : 'rival'
      const clave = j.slice(0, ply + 1).join(' ')
      const m = c.mias[clave]
      const texto = quien === 'rival' ? textoRival(c, j, ply)?.texto : m ? [m.hace, m.porque, m.prepara, m.cuidado].filter(Boolean).join(' ') : undefined
      r.push(`- ${jugadaEs(san, ply)} (${quien}): ${texto ?? '—'}`)
    })
    r.push('', `Plan: ${v.plan.tuyo} | Del rival: ${v.plan.rival}`, '')
  }
}
console.log(r.join('\n'))
