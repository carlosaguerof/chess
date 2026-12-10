import type { Page } from '@playwright/test'
import { cursoNuevo, obligatorias } from '../../src/curso/datos.ts'
import { cursoQueQueda } from '../../src/curso/queda.ts'
import { cursoPorId } from '../../src/cursos/datos.ts'
import type { DatosCurso } from '../../src/curso/tipos.ts'

/** Lo guardado para las pruebas y las capturas de "Seguir" (`specs/aprender.md`, "Seguir"). */

/**
 * El orden de la regla, escrito aquí a mano: la prueba no lee el de la app (`ORDEN_SEGUIR`, que además importa una
 * pantalla con su CSS y Playwright no lo carga).
 */
export const ORDEN = ['caro-kann:b', 'italiana:w', 'caro-kann:w', 'francesa:w', 'siciliana:w', 'escandinava:w', 'eslava:b', 'otros-negras:b', 'otros-1e4:w'] as const

export const nuevoDe = (id: string): DatosCurso => cursoNuevo(cursoQueQueda(id) ?? id)!
export const otros = () => cursoPorId('otros-1e4:w')!

const terminado = (c: DatosCurso) => ({
  piezas: { idea: 1, estructura: 1, errores: 1, repaso: 1 },
  variantes: Object.fromEntries(obligatorias(c).map((v) => [v.id, { aprendida: 1, terminada: 1 }])),
  errores: {},
})

/** Las claves (sin prefijo) de los cursos nuevos terminados. */
export function cursosTerminados(ids: readonly string[]): Record<string, unknown> {
  return Object.fromEntries(ids.map((id) => [`curso:${nuevoDe(id).id}`, terminado(nuevoDe(id))]))
}

/** Las tres formas de lo guardado: nada, la Caro-Kann a medias y todo terminado. */
export const ESTADOS: Record<'vacio' | 'a-medias' | 'un-curso' | 'todo', Record<string, unknown>> = {
  vacio: {},
  'a-medias': (() => {
    const ck = nuevoDe('caro-kann:b')
    const [v1, v2] = obligatorias(ck)
    return {
      [`curso:${ck.id}`]: {
        piezas: { idea: 1, estructura: 1 },
        variantes: { [v1!.id]: { aprendida: 1, terminada: 1 } },
        errores: {},
        enCurso: { linea: `v:${v2!.id}`, vuelta: 'practicar', ply: 5, fecha: 1 },
      },
    }
  })(),
  'un-curso': cursosTerminados(ORDEN.slice(0, 1)),
  todo: { ...cursosTerminados(ORDEN.slice(0, 8)), progreso: Object.fromEntries(otros().lecciones.map((l) => [l.id, { fecha: 1 }])) },
}

/**
 * Lo guardado para que toque esta lección: los cursos de antes en el orden, terminados; en el suyo, La idea, La
 * estructura y las lecciones obligatorias de antes, hechas.
 */
export function enTurno(id: (typeof ORDEN)[number], variante: string): Record<string, unknown> {
  const c = nuevoDe(id)
  const vs = obligatorias(c)
  const i = vs.findIndex((v) => v.id === variante)
  if (i < 0) throw new Error(`${id} no tiene la lección obligatoria ${variante}`)
  const hechas = Object.fromEntries(vs.slice(0, i).map((v) => [v.id, { aprendida: 1, terminada: 1 }]))
  return { ...cursosTerminados(ORDEN.slice(0, ORDEN.indexOf(id))), [`curso:${c.id}`]: { piezas: { idea: 1, estructura: 1 }, variantes: hechas, errores: {} } }
}

/** Las lecciones de nombre más largo de los ocho cursos (en figuras: 35, 35, 33 y 29 caracteres), con su frase. */
export const NOMBRES_LARGOS = [
  ['escandinava:w', 'valenciana'],
  ['escandinava:w', 'gipslis'],
  ['italiana:w', 'la-bourdonnais'],
  ['siciliana:w', 'cf6-d4'],
] as const

/** Borra lo guardado, pone esto y abre Inicio. */
export async function abrirInicioCon(page: Page, guardado: Record<string, unknown>) {
  await page.goto('/')
  await page.evaluate((g) => {
    localStorage.clear()
    sessionStorage.clear()
    for (const [k, v] of Object.entries(g)) localStorage.setItem('ajedrez.v1.' + k, JSON.stringify(v))
  }, guardado)
  await page.goto('/#/')
  await page.reload()
}

/** Lo que puede decir el botón de un curso: el nombre de su tarjeta y cada paso suyo. */
export function nombresPosibles(id: string): string[] {
  const tarjeta = cursoPorId(id)!.nombre
  if (id === 'otros-1e4:w') return [tarjeta, ...otros().lecciones.map((l, i, ls) => `Lección ${i + 1} de ${ls.length}: ${l.familia}`)]
  const c = nuevoDe(id)
  return [tarjeta, c.piezas.idea.titulo, c.piezas.estructura.titulo, ...obligatorias(c).map((v) => v.nombre), c.piezas.errores.titulo, c.piezas.repaso.titulo]
}
