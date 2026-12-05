import { expect, test, type Page } from '@playwright/test'

/**
 * Las capturas de La estructura de los otros siete cursos (vuelta 5, 2026-12-04): cada página y cada paso de su "Ver paso a
 * paso", al ancho del iPhone (390×844, emulado en Chromium: en la Air, WebKit no corre). Antes y después de aplicarles lo de
 * la Caro-Kann (Carlos, 2026-12-04: "Sí me funcionó. Aplícalo a los otros 7.").
 * `CAPTURAS=antes|despues npx playwright test --project=escritorio --grep @capturas-estructura-siete`; van a
 * `iterations/v5/capturas/estructura-siete-cursos/<curso>/<antes|despues>/`. Con `CURSOS=italiana,alapin`, solo esos.
 */
const ETAPA = process.env.CAPTURAS === 'antes' ? 'antes' : 'despues'
const SOLO = process.env.CURSOS?.split(',')

/** En el orden de "Seguir": la carpeta y el id del curso. */
const CURSOS: [string, string][] = [
  ['italiana', 'italiana:w'],
  ['avance-caro-kann', 'caro-kann:w'],
  ['avance-francesa', 'francesa:w'],
  ['alapin', 'siciliana:w'],
  ['escandinava', 'escandinava:w'],
  ['eslava', 'eslava:b'],
  ['otros-negras', 'otros-negras:b'],
]

/** Con el tablero ya quieto: al cambiar de paso, las piezas se animan de una posición a la otra. */
async function quieto(page: Page) {
  await page.waitForTimeout(450)
}

test.describe('capturas de La estructura de los otros siete cursos', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })

  for (const [carpeta, id] of CURSOS.filter(([c]) => !SOLO || SOLO.includes(c)))
    test(`${carpeta}: cada página y cada paso de su paso a paso @capturas-estructura-siete`, async ({ page }) => {
      test.setTimeout(600_000)
      const destino = `iterations/v5/capturas/estructura-siete-cursos/${carpeta}/${ETAPA}`
      await page.goto(`/#/curso/${encodeURIComponent(id)}/leer/estructura`)
      await expect(page.getByTestId('pieza-estructura')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const paginas = Number((await page.getByTestId('pagina-n-de-m').textContent())!.split(' de ')[1])
      for (let i = 1; i <= paginas; i++) {
        await expect(page.getByTestId('pagina-n-de-m')).toHaveText(`${i} de ${paginas}`)
        await page.evaluate(() => window.scrollTo(0, 0))
        await quieto(page)
        await page.screenshot({ path: `${destino}/${i}-pagina.png`, fullPage: true })
        await page.getByTestId('ver-paso-a-paso').click()
        const ventana = page.getByTestId('paso-a-paso')
        const total = Number((await ventana.locator('.como-funciona-cuenta').textContent())!.split(' de ')[1])
        for (let k = 1; k <= total; k++) {
          await expect(ventana).toHaveAttribute('data-paso', String(k))
          await quieto(page)
          await ventana.screenshot({ path: `${destino}/${i}-paso-${String(k).padStart(2, '0')}.png` })
          await page.getByTestId('pap-siguiente').click()
        }
        await expect(ventana).toHaveCount(0)
        if (i < paginas) await page.getByTestId('pagina-siguiente').click()
      }
    })
})
