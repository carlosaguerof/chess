import { CURSOS_NUEVOS } from '../../src/curso/datos.ts'
import type { DatosCurso } from '../../src/curso/tipos.ts'

/**
 * Los textos de un curso que se ven en pantalla, con su lugar. Se recorre el curso ya compuesto (la capa de la Caro-Kann
 * por estructuras, con lo que hereda) y se salta lo que la app no muestra: las fuentes y sus claves (`fuentes`,
 * `fuente`, `motor`), la frecuencia de dónde salió (`fuenteFrecuencia`), la `nota` del curso (la de cada sección sí se
 * ve), y los datos que no son texto (jugadas, casillas, ids). Que la app no lea esos campos lo comprueba
 * `tests/unit/comentarios-ronda3.test.ts`.
 */
export const NO_SE_VEN = new Set(['fuentes', 'fuente', 'fuenteFrecuencia', 'motor', 'id', 'version', 'apertura', 'color', 'tipo', 'lado', 'base', 'jugadas', 'reinicio', 'inicio', 'linea', 'buenas', 'fen', 'de', 'a', 'en', 'por', 'antesDe', 'fichasDe'])

export function textosQueSeVen(c: DatosCurso): { donde: string; texto: string }[] {
  const r: { donde: string; texto: string }[] = []
  const recorrer = (o: unknown, donde: string) => {
    if (typeof o === 'string') r.push({ donde, texto: o })
    else if (Array.isArray(o)) o.forEach((x, i) => recorrer(x, `${donde}[${i}]`))
    else if (o && typeof o === 'object')
      for (const [k, v] of Object.entries(o)) {
        if (NO_SE_VEN.has(k)) continue
        recorrer(v, `${donde}.${k}`)
      }
  }
  const { nota: _nota, ...curso } = c as DatosCurso & { nota?: string }
  recorrer(curso, c.id)
  return r
}

/** Todos los cursos: los que se ven y el de antes de la Caro-Kann, que es la base de la capa. */
export const TODOS_LOS_CURSOS = Object.values(CURSOS_NUEVOS)
