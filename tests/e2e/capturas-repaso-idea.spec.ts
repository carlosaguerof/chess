import { expect, test } from '@playwright/test'
import { CURSOS_NUEVOS } from '../../src/curso/datos.ts'

/**
 * Las capturas de La idea y del Repaso del curso de cada curso que se ve, a 390 de ancho (iPhone emulado en Chromium: en
 * la Air, WebKit no corre). Antes y después de dejarlas fáciles de leer y sin referencias a la guía (2026-12-09):
 * `CAPTURAS=antes|despues npx playwright test --project=escritorio --grep @capturas-repaso`. Cada página, entera.
 */
const CUANDO = process.env.CAPTURAS ?? 'despues'
const CARPETA = process.env.CARPETA_CAPTURAS ?? `iterations/v5/capturas/sin-referencias-guia/${CUANDO}`
// el curso de antes de la Caro-Kann no se ve: su dirección lleva al de estructuras
const QUE_SE_VEN = Object.keys(CURSOS_NUEVOS).filter((id) => id !== 'caro-kann:b')
const corto = (id: string) => id.replace(':', '-')

test.describe('capturas de La idea y del Repaso del curso', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })

  for (const id of QUE_SE_VEN)
    test(`${id}: La idea y las páginas del Repaso @capturas-repaso`, async ({ page }) => {
      const c = CURSOS_NUEVOS[id]!
      for (const pieza of ['idea', 'repaso'] as const) {
        await page.goto(`/#/curso/${encodeURIComponent(id)}/leer/${pieza}`)
        await expect(page.getByTestId(`pieza-${pieza}`)).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        const n = c.piezas[pieza].paginas.length
        for (let i = 1; i <= n; i++) {
          if (n > 1) await expect(page.getByTestId('pagina-n-de-m')).toHaveText(`${i} de ${n}`)
          await page.waitForTimeout(400)
          await page.screenshot({ path: `${CARPETA}/${corto(id)}-${pieza}-${i}.png`, fullPage: true })
          if (i < n) await page.getByTestId('pagina-siguiente').click()
        }
      }
    })
})
