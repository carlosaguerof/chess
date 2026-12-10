import { beforeEach, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { instalarLocalStorage } from './memoria-navegador.ts'
import { guardar } from '../../src/estado/almacen.ts'
import { volverAAprender } from '../../src/aprender/volver.ts'

/**
 * "Volver" a Aprender, desde la página de una apertura y desde Refuerza: una sola regla (`src/aprender/volver.ts`;
 * revisión de la opción E, 2026-12-09). Las favoritas están apagadas (`FAVORITAS_PRENDIDAS`); su caso se prueba
 * pasándolas prendidas.
 */
describe('volverAAprender', () => {
  beforeEach(() => {
    instalarLocalStorage()
  })
  it('sin favoritas: la página de una apertura regresa a la pestaña de su color', () => {
    guardar('pestana-aprender', 'negras')
    expect(volverAAprender('w', false)).toBe('#/cursos')
    expect(volverAAprender('b', false)).toBe('#/cursos/negras')
  })
  it('sin favoritas: Refuerza, que no es de un color, regresa a la última pestaña que abrí', () => {
    expect(volverAAprender(undefined, false)).toBe('#/cursos')
    guardar('pestana-aprender', 'negras')
    expect(volverAAprender(undefined, false)).toBe('#/cursos/negras')
    guardar('pestana-aprender', 'blancas')
    expect(volverAAprender(undefined, false)).toBe('#/cursos')
  })
  it('con favoritas: "Todas" regresa a "Todas" y lo demás a "Mis favoritas", desde Refuerza y desde una apertura', () => {
    guardar('pestana-aprender', 'todas')
    expect(volverAAprender(undefined, true)).toBe('#/cursos/todas')
    expect(volverAAprender('b', true)).toBe('#/cursos/todas')
    guardar('pestana-aprender', 'favoritas')
    expect(volverAAprender(undefined, true)).toBe('#/cursos')
    expect(volverAAprender('b', true)).toBe('#/cursos')
  })
  it('Refuerza y la página de una apertura la usan, sin una regla propia', () => {
    const refuerza = readFileSync(new URL('../../src/pantallas/Refuerza.tsx', import.meta.url), 'utf8')
    const aprender = readFileSync(new URL('../../src/pantallas/AperturasYDefensas.tsx', import.meta.url), 'utf8')
    expect(refuerza).toContain('href={volverAAprender()}')
    expect(aprender).toContain('volverAAprender(c.color)')
    for (const f of [refuerza, aprender]) expect(f).not.toMatch(/'#\/cursos\/negras' : '#\/cursos'/)
  })
})
