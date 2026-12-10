import { expect, test } from './_prueba.ts'

/**
 * La página construida trae la llave de PostHog, pero las pruebas no cuentan como visitas (specs/analitica.md): con
 * `navigator.webdriver`, la app no arranca PostHog ni ofrece "Enviar un comentario". El candado de `_prueba.ts`
 * comprueba al final que no hubo ni un intento.
 */
test('las pruebas no le mandan nada a PostHog, aunque la página trae su llave', async ({ page }) => {
  await page.goto('./#/')
  await expect(page.getByRole('button', { name: 'Más' })).toBeVisible()
  // PostHog arrancaría después de `load`: se le da tiempo de sobra
  await page.waitForLoadState('load')
  await page.waitForTimeout(3000)
  await page.getByRole('link', { name: 'Jugar' }).click()
  await page.getByRole('link', { name: 'Aprender' }).click()
  await page.getByRole('button', { name: 'Más' }).click()
  await expect(page.getByRole('menu')).toBeVisible()
  await expect(page.getByText('Enviar un comentario')).toHaveCount(0)
})
