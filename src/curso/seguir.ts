import { Chess } from 'chess.js'
import { cursoPorId } from '../cursos/datos.ts'
import { leerFalladas, siguienteEnSesion } from '../cursos/sesion.ts'
import { leerProgreso } from '../repertorio/estado.ts'
import { pasosDelCurso, siguientePaso } from '../pantallas/CursoPagina.tsx'
import { leerAvance } from './avance.ts'
import { cursoNuevo, jugadasDeVariante, troncoDelCurso } from './datos.ts'
import { frasesDe } from './textos.ts'
import { soloPeones } from './pasos.ts'
import { cursoQueQueda } from './queda.ts'
import type { DatosCurso, TableroLeer } from './tipos.ts'

/**
 * "Seguir" (vuelta 5, escalón 1; `specs/aprender.md`, "Seguir"): un curso completo antes del siguiente, en este orden.
 * Carlos, 2026-11-26: "Adelante con el orden de la tabla" (`iterations/v5/analisis-orden.md`, opción A). Son los ids de
 * las tarjetas de Aprender; la Caro-Kann abre el curso que queda (`queda.ts`). Cambiar el orden no pierde avance.
 */
export const ORDEN_SEGUIR = ['caro-kann:b', 'italiana:w', 'caro-kann:w', 'francesa:w', 'siciliana:w', 'escandinava:w', 'eslava:b', 'otros-negras:b', 'otros-1e4:w'] as const

/** A dónde lleva el botón: el curso (el nombre de su tarjeta) y el paso que toca, o el Repaso de hoy con todo terminado. */
export type DestinoSeguir = { fin: false; cursoId: string; curso: string; paso: string; url: string } | { fin: true; url: string }

/** El tablero chico de la tarjeta "Seguir aprendiendo": la posición, la última jugada (si la hay) y desde qué lado. */
export interface TableroSeguir {
  fen: string
  ultima?: [string, string]
  orientacion: 'white' | 'black'
}

/**
 * Lo que dice la tarjeta "Seguir aprendiendo" de Inicio (opción E, Carlos, 2026-12-04): el curso, "Paso N de M" (en
 * Otras defensas contra 1.e4, "Lección N de M"), cuántos pasos llevas hechos para la barra, y el paso que toca con su
 * nombre, su frase y su tablero. Con los nueve terminados, solo el Repaso de hoy.
 */
export type TarjetaSeguir =
  | (Extract<DestinoSeguir, { fin: false }> & {
      /** "Paso" o, en Otras defensas contra 1.e4, "Lección" */
      cuenta: 'Paso' | 'Lección'
      n: number
      m: number
      hechos: number
      /** una lección (una variante, o una de Otras defensas) o una pieza para leer (La idea, La estructura, Errores y trampas, Repaso) */
      tipo: 'leccion' | 'pieza'
      /** el nombre del paso, en la notación de las guías (la pantalla lo convierte) */
      nombre: string
      /** de qué trata la lección: la primera frase de su introducción; las piezas no llevan */
      frase?: string
      /** Sin tablero solo si ni la posición del paso ni la del tronco del curso se pudieron calcular (un dato roto). */
      tablero?: TableroSeguir
    })
  | { fin: true; url: string; cursos: number }

/** Lo que "Seguir" lee de lo guardado. Las pruebas lo cambian; la app usa lo del teléfono. */
export interface LecturaSeguir {
  avance: typeof leerAvance
  progreso: typeof leerProgreso
  falladas: typeof leerFalladas
}

const DEL_TELEFONO: LecturaSeguir = { avance: leerAvance, progreso: leerProgreso, falladas: leerFalladas }

type Detalle = Omit<Extract<TarjetaSeguir, { fin: false }>, 'fin' | 'cursoId' | 'curso' | 'paso' | 'url'>

/** La posición tras las primeras `n` jugadas (SAN inglés), con la última marcada. */
function posicion(jugadas: string[], n: number, orientacion: TableroSeguir['orientacion']): TableroSeguir {
  const ch = new Chess()
  let ultima: [string, string] | undefined
  for (const s of jugadas.slice(0, n)) {
    const m = ch.move(s)
    ultima = [m.from, m.to]
  }
  return { fen: ch.fen(), ultima, orientacion }
}

/**
 * Hasta qué media jugada llega el nombre de una lección: la jugada con número más adelantada que nombra ("Avance:
 * 4.Cf3" → 7; "3...Ac5 y 4...Cf6" → 8; "2.Ac4" → 3). Sin jugadas en el nombre, `undefined`.
 */
export function plyDelNombre(nombre: string): number | undefined {
  let max: number | undefined
  for (const m of nombre.matchAll(/(\d+)\.(\.\.)?\s?[RDTACa-h0]/g)) {
    const ply = (Number(m[1]) - 1) * 2 + (m[2] ? 2 : 1)
    max = Math.max(max ?? 0, ply)
  }
  return max
}

/**
 * La primera frase de un texto, cortada igual que en la lección (`frasesDe`): las de "1.e4" o "3...Af5" no cortan,
 * porque después del punto no va un espacio.
 */
export const primeraFrase = (t: string): string => (frasesDe(t)[0] ?? t).trim()

/** El tablero de una pieza para leer: el de su primera página que lo tenga. */
function tableroDePieza(t: TableroLeer | undefined, orientacion: TableroSeguir['orientacion']): TableroSeguir | undefined {
  if (!t) return undefined
  if (t.jugadas) {
    const p = posicion(t.jugadas, t.jugadas.length, orientacion)
    return t.soloPeones ? { ...p, fen: soloPeones(p.fen) } : p
  }
  if (t.fen) return { fen: t.soloPeones ? soloPeones(t.fen) : t.fen, orientacion }
  return undefined
}

/**
 * El tablero del paso que toca en un curso nuevo. Una lección: la posición hasta la jugada que su nombre dice, la que la
 * distingue de las demás (sin ella, donde empieza la lección, o lo que comparten todas). La idea y La estructura: el de
 * su primera página con tablero; Errores y trampas y el Repaso del curso, que no traen, el de La idea.
 */
export function tableroDelPaso(c: DatosCurso, id: string): TableroSeguir {
  const lado = c.color === 'w' ? 'white' : 'black'
  const deLaIdea = () => tableroDePieza(c.piezas.idea.paginas.find((p) => p.tablero)?.tablero, lado) ?? posicion(troncoDelCurso(c), troncoDelCurso(c).length, lado)
  if (id.startsWith('v:')) {
    const v = c.variantes.find((x) => x.id === id.slice(2))!
    const jugadas = jugadasDeVariante(c, v)
    const ply = plyDelNombre(v.nombre)
    const hasta = ply !== undefined && ply <= jugadas.length ? ply : Math.max(v.desde, troncoDelCurso(c).length)
    return posicion(jugadas, hasta, lado)
  }
  if (id === 'estructura') return tableroDePieza(c.piezas.estructura.paginas.find((p) => p.tablero)?.tablero, lado) ?? deLaIdea()
  return deLaIdea()
}

/**
 * El tablero de la tarjeta, sin tumbar Inicio: si la posición del paso no se puede calcular (una jugada que no se puede
 * jugar, una lección que ya no está), la del tronco del curso; si tampoco, sin tablero. La tarjeta y su botón salen
 * igual (nota 2 de la revisión, 2026-12-10). Que los datos de hoy no caigan aquí lo prueba `tests/unit/seguir.test.ts`.
 */
export function tableroConRespaldo(calcular: () => TableroSeguir, respaldo?: () => TableroSeguir): TableroSeguir | undefined {
  for (const intento of [calcular, respaldo]) {
    if (!intento) continue
    try {
      return intento()
    } catch {
      // un dato que no cuadra: el siguiente intento
    }
  }
  return undefined
}

const delTronco = (c: DatosCurso) => () => posicion(troncoDelCurso(c), troncoDelCurso(c).length, c.color === 'w' ? 'white' : 'black')

/** El paso que toca en un curso, o `undefined` si ya lo terminé. */
function pasoDe(id: string, leer: LecturaSeguir): { paso: string; url: string; detalle: Detalle } | undefined {
  // los ocho cursos nuevos: lo mismo que el "Seguir" de su página
  const nuevo = cursoNuevo(cursoQueQueda(id) ?? id)
  if (nuevo) {
    const a = leer.avance(nuevo.id)
    const p = siguientePaso(nuevo, a)
    if (!p) return undefined
    const pasos = pasosDelCurso(nuevo, a)
    const v = p.id.startsWith('v:') ? nuevo.variantes.find((x) => x.id === p.id.slice(2)) : undefined
    return {
      paso: p.nombre,
      url: p.url,
      detalle: {
        cuenta: 'Paso',
        n: pasos.findIndex((x) => x.id === p.id) + 1,
        m: pasos.length,
        hechos: pasos.filter((x) => x.hecho).length,
        tipo: v ? 'leccion' : 'pieza',
        nombre: p.nombre,
        ...(v?.intro ? { frase: primeraFrase(v.intro) } : {}),
        tablero: tableroConRespaldo(() => tableroDelPaso(nuevo, p.id), delTronco(nuevo)),
      },
    }
  }
  // Otras defensas contra 1.e4, con la lección de antes: terminado con sus lecciones hechas; si no, la que fallé en esta
  // sesión (la regla del botón "Siguiente" de esa lección) o la primera sin hacer
  const curso = cursoPorId(id)
  if (!curso) return undefined
  const guardado: unknown = leer.progreso()
  const hechas = (guardado && typeof guardado === 'object' ? guardado : {}) as Record<string, unknown>
  const cuentan = curso.lecciones.filter((l) => !l.opcional)
  if (cuentan.every((l) => hechas[l.id])) return undefined
  const l = siguienteEnSesion({ ...curso, lecciones: cuentan }, hechas, undefined, leer.falladas())
  if (!l) return undefined
  // el nombre de la base dice mis jugadas ("Variante de los Dos Caballos"): solo la defensa del rival, con su número
  // (las dos de la Nimzowitsch van seguidas y, sin él, el botón no cambiaría al terminar la primera)
  const n = cuentan.indexOf(l) + 1
  const nombre = l.familia || curso.nombre
  return {
    paso: `Lección ${n} de ${cuentan.length}: ${nombre}`,
    url: `/leccion/${encodeURIComponent(curso.id)}/${curso.lecciones.indexOf(l)}`,
    // su tablero: la defensa del rival, su primera jugada (estas lecciones no traen introducción: van sin frase)
    detalle: {
      cuenta: 'Lección',
      n,
      m: cuentan.length,
      hechos: cuentan.filter((x) => hechas[x.id]).length,
      tipo: 'leccion',
      nombre,
      tablero: tableroConRespaldo(() => posicion(l.jugadas, curso.color === 'w' ? 2 : 1, curso.color === 'w' ? 'white' : 'black')),
    },
  }
}

/**
 * Lo que dice la tarjeta "Seguir aprendiendo": el primer curso del orden que no has terminado y, dentro, su paso, con
 * todo lo que la tarjeta muestra. Solo lee lo guardado; no escribe nada. Con los nueve terminados, el Repaso de hoy.
 */
export function tarjetaSeguir(leer: LecturaSeguir = DEL_TELEFONO): TarjetaSeguir {
  for (const id of ORDEN_SEGUIR) {
    const p = pasoDe(id, leer)
    if (p) return { fin: false, cursoId: id, curso: cursoPorId(id)?.nombre ?? id, paso: p.paso, url: p.url, ...p.detalle }
  }
  return { fin: true, url: '/repaso', cursos: ORDEN_SEGUIR.length }
}

const EN_LETRAS = [
  'cero',
  'un',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
]

/**
 * Lo que dice la tarjeta con todo terminado, con el mismo número que su "N de N" (`cursos`): si el orden cambia, los dos
 * cambian juntos (revisión, 2026-12-09). Hasta veinte, en letras; más, en cifras.
 */
export const textoTerminaste = (n: number): string => (n === 1 ? 'Terminaste el curso' : `Terminaste los ${EN_LETRAS[n] ?? n} cursos`)

/**
 * Lo siguiente que toca: el primer curso del orden que no he terminado y, dentro, su paso. Solo lee lo guardado; no
 * escribe nada (ni avance, ni Repaso, ni Refuerza). Con los nueve terminados, el Repaso de hoy.
 */
export function seguir(leer: LecturaSeguir = DEL_TELEFONO): DestinoSeguir {
  const t = tarjetaSeguir(leer)
  return t.fin ? { fin: true, url: t.url } : { fin: false, cursoId: t.cursoId, curso: t.curso, paso: t.paso, url: t.url }
}
