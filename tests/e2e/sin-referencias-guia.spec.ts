import { expect, test, type Page } from '@playwright/test'
import { CURSOS_NUEVOS } from '../../src/curso/datos.ts'

/**
 * Lo que se ve de cada curso no cita la guía de Carlos ni lleva su nombre (Carlos, 2026-12-05: "Mi guía inicial no tiene
 * que estar referenciada aquí. Ninguna referencia va a aquí."), y el Repaso del curso se pinta en bloques: títulos y
 * listas, un punto por renglón (specs/cursos.md §1.1). Los datos se prueban en `tests/unit/comentarios-ronda3.test.ts` y
 * `tests/unit/textos-de-leer.test.ts`; aquí, la pantalla.
 */
const QUE_SE_VEN = Object.keys(CURSOS_NUEVOS).filter((id) => id !== 'caro-kann:b')
const CITA = /\btu gu[ií]a\b|gu[ií]a (dec[ií]a|dice|no dec[ií]a)|\bCarlos\b|«(?!¿Y si…\?»|Ver qué pasaría»)[^»]+»\s*:/i

/** El texto de cada página de una pieza de leer, de la primera a la última. */
async function paginas(page: Page, id: string, pieza: 'idea' | 'estructura' | 'repaso') {
  await page.goto(`/#/curso/${encodeURIComponent(id)}/leer/${pieza}`)
  await expect(page.getByTestId(`pieza-${pieza}`)).toBeVisible()
  const n = CURSOS_NUEVOS[id]!.piezas[pieza].paginas.length
  const textos: string[] = []
  for (let i = 1; i <= n; i++) {
    if (n > 1) await expect(page.getByTestId('pagina-n-de-m')).toHaveText(`${i} de ${n}`)
    textos.push(await page.getByTestId(`pieza-${pieza}`).innerText())
    if (i < n) await page.getByTestId('pagina-siguiente').click()
  }
  return textos
}

test.describe('sin referencias a la guía', () => {
  for (const id of QUE_SE_VEN)
    test(`${id}: la página del curso, La idea, La estructura y el Repaso no citan la guía`, async ({ page }) => {
      await page.goto(`/#/curso/${encodeURIComponent(id)}`)
      await expect(page.getByTestId('pagina-curso')).toBeVisible()
      const vistos = [await page.getByTestId('pagina-curso').innerText()]
      for (const pieza of ['idea', 'estructura', 'repaso'] as const) vistos.push(...(await paginas(page, id, pieza)))
      for (const t of vistos) expect(t).not.toMatch(CITA)
    })
})

test.describe('el Repaso del curso, en bloques', () => {
  test('la Caro-Kann: cada bloque con su título, y las reglas numeradas, una por renglón', async ({ page }) => {
    await page.goto(`/#/curso/${encodeURIComponent('caro-kann-estructuras:b')}/leer/repaso`)
    const texto = page.getByTestId('texto-pieza')
    await expect(texto.getByTestId('titulo-bloque')).toHaveText(['La pregunta', 'El plan según la estructura', 'Tres reglas'])
    const listas = texto.getByTestId('lista-pieza')
    await expect(listas).toHaveCount(2)
    await expect(listas.nth(0).locator('li')).toHaveCount(4)
    await expect(listas.nth(0).locator('li strong').first()).toHaveText('Cadena:')
    await expect(listas.nth(1)).toHaveJSProperty('tagName', 'OL')
    await expect(listas.nth(1).locator('li')).toHaveCount(3)
    // la página 2: «Ideas que se confunden», una lista con el tema destacado y las jugadas en la notación de Ajustes
    await page.getByTestId('pagina-siguiente').click()
    await expect(page.locator('.subtitulo-pieza')).toHaveText('Ideas que se confunden')
    const ideas = texto.getByTestId('lista-pieza').locator('li')
    await expect(ideas).toHaveCount(5)
    await expect(ideas.nth(2).locator('strong')).toHaveText('En la Clásica, 3.♘c3 defiende e4.')
  })

  test('un texto de antes, sin marcas, se ve igual: un párrafo por renglón', async ({ page }) => {
    const id = 'italiana:w'
    await page.goto(`/#/curso/${encodeURIComponent(id)}/leer/estructura`)
    const g = CURSOS_NUEVOS[id]!.piezas.estructura.paginas[0]!
    const texto = page.getByTestId('texto-pieza')
    await expect(texto.locator('p')).toHaveCount(g.texto.length)
    await expect(texto.getByTestId('titulo-bloque')).toHaveCount(0)
    await expect(texto.getByTestId('lista-pieza')).toHaveCount(0)
  })
})
