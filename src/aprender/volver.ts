import { leer } from '../estado/almacen.ts'
import { FAVORITAS_PRENDIDAS } from './interruptores.ts'

/**
 * A dónde regresa "Volver" a Aprender: a la pestaña de donde vine. Con las favoritas, "Todas" o "Mis favoritas" (la que
 * guardó Aprender). Sin ellas, la página de una apertura regresa a la pestaña de su color; Refuerza, que no es de un
 * color, a la última que abrí. Una sola regla para las dos salidas (revisión de la opción E, 2026-12-09).
 * `favoritas` es para las pruebas: la app usa el interruptor.
 */
export function volverAAprender(color?: 'w' | 'b', favoritas: boolean = FAVORITAS_PRENDIDAS): string {
  if (favoritas) return leer<string>('pestana-aprender', 'favoritas') === 'todas' ? '#/cursos/todas' : '#/cursos'
  const lado = color ?? (leer<string>('pestana-aprender', 'blancas') === 'negras' ? 'b' : 'w')
  return lado === 'b' ? '#/cursos/negras' : '#/cursos'
}
