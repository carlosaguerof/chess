import { expect, test as base } from '@playwright/test'

/**
 * Las pruebas de la página publicada corren contra el sitio de verdad, que trae la llave de PostHog: contarían como
 * visitas reales (specs/analitica.md). Dos candados:
 * 1. La app no mide nada en un navegador manejado por un programa (`navigator.webdriver`, src/analitica/posthog.ts).
 * 2. Aquí, cualquier petición a PostHog se corta antes de salir.
 * Y se comprueba el primero: al final de cada prueba, la app no intentó hablarle a PostHog ni una vez.
 */
export const test = base.extend<{ sinPosthog: void }>({
  sinPosthog: [
    async ({ context }, usar) => {
      const intentos: string[] = []
      await context.route(/^https?:\/\/[^/]*posthog\.com\//i, (route) => {
        intentos.push(route.request().url())
        return route.abort('blockedbyclient')
      })
      await usar()
      expect(intentos, 'la página publicada no le manda nada a PostHog en las pruebas').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
