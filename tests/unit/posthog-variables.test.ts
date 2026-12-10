import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { ConfigEnv, UserConfigFnObject } from 'vite'
import config, { variablesPosthog } from '../../vite.config.ts'

/**
 * Las variables de PostHog del build no se pisan por separado (detalles de la tercera revisión, 2026-12-09): si la llave
 * viene de la terminal, el servidor y el número del proyecto también; nunca el número de chess (793136) con otra llave.
 */

const NOMBRES = ['VITE_PUBLIC_POSTHOG_PROJECT_TOKEN', 'VITE_PUBLIC_POSTHOG_HOST', 'VITE_PUBLIC_POSTHOG_PROJECT_ID'] as const
let antes: Record<string, string | undefined>

/** Lo que el build de producción deja en las variables, con esto en la terminal. */
function construir(terminal: Partial<Record<(typeof NOMBRES)[number], string>>) {
  for (const n of NOMBRES) delete process.env[n]
  Object.assign(process.env, terminal)
  ;(config as UserConfigFnObject)({ mode: 'production', command: 'build' } as ConfigEnv)
  return Object.fromEntries(NOMBRES.map((n) => [n, process.env[n]]))
}

describe('las variables de PostHog van juntas', () => {
  beforeEach(() => (antes = Object.fromEntries(NOMBRES.map((n) => [n, process.env[n]]))))
  afterEach(() => {
    for (const n of NOMBRES) {
      if (antes[n] === undefined) delete process.env[n]
      else process.env[n] = antes[n]
    }
  })

  it('sin nada en la terminal: las tres de chess', () => {
    const v = construir({})
    expect(v.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN).toMatch(/^phc_/)
    expect(v.VITE_PUBLIC_POSTHOG_HOST).toBe('https://us.i.posthog.com')
    expect(v.VITE_PUBLIC_POSTHOG_PROJECT_ID).toBe('793136')
  })

  it('con la llave de otro proyecto en la terminal: no se queda el número de chess', () => {
    const v = construir({ VITE_PUBLIC_POSTHOG_PROJECT_TOKEN: 'phc_otro' })
    expect(v.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN).toBe('phc_otro')
    expect(v.VITE_PUBLIC_POSTHOG_PROJECT_ID).not.toBe('793136')
    expect(v.VITE_PUBLIC_POSTHOG_PROJECT_ID).toBe('')
  })

  it('con las tres de otro proyecto en la terminal: las tres de ese', () => {
    const otro = { VITE_PUBLIC_POSTHOG_PROJECT_TOKEN: 'phc_otro', VITE_PUBLIC_POSTHOG_HOST: 'https://eu.i.posthog.com', VITE_PUBLIC_POSTHOG_PROJECT_ID: '42' }
    expect(construir(otro)).toEqual(otro)
  })

  it('con la llave de chess, un número suelto en la terminal no la acompaña', () => {
    const v = construir({ VITE_PUBLIC_POSTHOG_PROJECT_ID: '42' })
    expect(v.VITE_PUBLIC_POSTHOG_PROJECT_ID).toBe('793136')
  })

  it('`npm run casa` (llave vacía) construye sin medir nada', () => {
    expect(variablesPosthog({ VITE_PUBLIC_POSTHOG_PROJECT_TOKEN: '' })).toMatchObject({ VITE_PUBLIC_POSTHOG_PROJECT_TOKEN: '', VITE_PUBLIC_POSTHOG_PROJECT_ID: '' })
  })
})
