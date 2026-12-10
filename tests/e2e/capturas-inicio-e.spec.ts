import { expect, test } from '@playwright/test'
import { Chess } from 'chess.js'
import { abrirInicioCon, ESTADOS } from './_seguir.ts'

/**
 * Las capturas de Inicio y de Aprender antes y después de la opción E (vuelta 5; `specs/aprender.md`, "Seguir"), con lo
 * guardado en tres momentos: empezando, a medias de un curso (con jugadas falladas, para que Refuerza tenga su botón) y
 * con todo terminado; al ancho del iPhone (390×844) y de la computadora (1440×900), la página completa.
 * Se corre aparte, en Chromium: `CAPTURAS=antes|despues npx playwright test tests/e2e/capturas-inicio-e.spec.ts --grep @capturas --project=escritorio`.
 * Van a `iterations/v5/capturas/inicio-e/<antes|despues>/<iphone|escritorio>/`.
 */
const ETAPA = process.env.CAPTURAS === 'antes' ? 'antes' : 'despues'
const TAMANOS = [
  { nombre: 'iphone', width: 390, height: 844 },
  { nombre: 'escritorio', width: 1440, height: 900 },
]

/** Una entrada del registro: la jugada `esperada` después de `camino` (como en `ajustes-app.spec.ts`). */
function entrada(camino: string[], esperada: string, resultado: string) {
  const c = new Chess()
  for (const s of camino) c.move(s)
  return { fen: c.fen().split(' ').slice(0, 4).join(' '), esperada, resultado, lugar: 'curso', fecha: Date.now() - 86_400_000, linea: 'ejemplo', camino }
}

const MOMENTOS: Record<string, Record<string, unknown>> = {
  empezando: ESTADOS.vacio,
  'a-medias': { ...ESTADOS['a-medias'], registro: [entrada(['e4'], 'c6', 'fallo'), entrada(['e4', 'c6', 'd4', 'd5'], 'e5', 'fallo')] },
  todo: ESTADOS.todo,
}

test('capturas de Inicio y Aprender, opción E @capturas', async ({ page }) => {
  test.setTimeout(180_000)
  for (const t of TAMANOS) {
    await page.setViewportSize({ width: t.width, height: t.height })
    for (const [momento, guardado] of Object.entries(MOMENTOS)) {
      await abrirInicioCon(page, guardado)
      await expect(page.getByTestId('jugar-recomendado')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(400)
      await page.screenshot({ path: `iterations/v5/capturas/inicio-e/${ETAPA}/${t.nombre}/inicio-${momento}.png`, fullPage: true })
      for (const [pestana, ruta] of [
        ['blancas', '/#/cursos'],
        ['negras', '/#/cursos/negras'],
      ] as const) {
        await page.goto(ruta)
        await expect(page.getByTestId('lista-aperturas')).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        await page.waitForTimeout(400)
        await page.screenshot({ path: `iterations/v5/capturas/inicio-e/${ETAPA}/${t.nombre}/aprender-${pestana}-${momento}.png`, fullPage: true })
      }
    }
  }
})
