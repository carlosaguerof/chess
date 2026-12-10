/// <reference types="vitest/config" />
import { execFileSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * PostHog (specs/analitica.md): la llave del proyecto `chess` (id 793136) es pública por diseño, viaja dentro de la página.
 * Va escrita aquí para que el build de publicación la traiga desde cualquier Mac, sin un archivo que solo existe en una
 * máquina (specs/publicacion.md). Entra a cualquier build de producción (`npm run build`, `build:pages`, `publicar`):
 * `npm run dev`, Vitest y Playwright corren sin ella y no mandan nada. Una variable de la terminal le gana:
 * `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN= npm run build` construye sin medir nada (así corre `npm run casa`). Las tres variables (llave, servidor y número) van juntas: `variablesPosthog`. La llave personal de la API de PostHog es secreta y nunca va al repo.
 */
const POSTHOG_LLAVE = 'phc_yXu9cewh6eR9jSfBPTUWpauR5W2Mj3hrSnobmviRZTfg'
const POSTHOG_SERVIDOR = 'https://us.i.posthog.com'
/** El número del proyecto: para que el enlace a la grabación de cada comentario abra directo (`…/project/793136/replay/…`). */
const POSTHOG_PROYECTO = '793136'

type VariablePosthog = 'VITE_PUBLIC_POSTHOG_PROJECT_TOKEN' | 'VITE_PUBLIC_POSTHOG_HOST' | 'VITE_PUBLIC_POSTHOG_PROJECT_ID'

/**
 * Las tres variables de PostHog van juntas, nunca se pisan por separado (detalles de la tercera revisión, 2026-12-09).
 * Sin llave en la terminal (o con la de chess), las tres son las de chess. Si la llave viene de la terminal, el servidor
 * y el número del proyecto también, o ninguno: nunca el número de chess con otra llave (el enlace a la grabación se
 * reescribiría con un proyecto que no es el de esa llave). Sin número no se reescribe; sin servidor, el de EE. UU.
 */
export function variablesPosthog(env: Partial<Record<string, string>>): Record<VariablePosthog, string> {
  const llave = env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN
  if (llave === undefined || llave === POSTHOG_LLAVE)
    return { VITE_PUBLIC_POSTHOG_PROJECT_TOKEN: POSTHOG_LLAVE, VITE_PUBLIC_POSTHOG_HOST: POSTHOG_SERVIDOR, VITE_PUBLIC_POSTHOG_PROJECT_ID: POSTHOG_PROYECTO }
  return { VITE_PUBLIC_POSTHOG_PROJECT_TOKEN: llave, VITE_PUBLIC_POSTHOG_HOST: env.VITE_PUBLIC_POSTHOG_HOST ?? '', VITE_PUBLIC_POSTHOG_PROJECT_ID: env.VITE_PUBLIC_POSTHOG_PROJECT_ID ?? '' }
}

/** La versión de la app (el commit), para cada comentario. */
function versionDeLaApp(): string {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return 'sin-version'
  }
}

export default defineConfig(({ mode }) => {
  if (mode === 'production') Object.assign(process.env, variablesPosthog(process.env))
  return {
    plugins: [react()],
    define: { __VERSION_APP__: JSON.stringify(versionDeLaApp()) },
    server: { port: 5174, strictPort: true },
    // npm run casa: se abre desde el iPhone por el nombre de la Air en la red de la casa
    preview: { port: 4173, strictPort: true, allowedHosts: ['air-station.local', '.local'] },
    test: {
      environment: 'node',
      projects: [
        { extends: true, test: { name: 'app', include: ['tests/unit/**/*.test.ts', 'src/**/*.test.ts'] } },
        // las pruebas de contenido corren sobre los dos cursos de la Caro-Kann, sin relajarse (specs/cursos.md §6)
        {
          extends: true,
          test: {
            name: 'curso por estructuras',
            include: ['curso-contenido', 'curso-ciclo', 'correcciones-marcas', 'correcciones-paso-a-paso', 'correcciones-practicar', 'ver-que-pasa'].map((p) => `tests/unit/${p}.test.ts`),
            env: { CURSO: 'caro-kann-estructuras:b' },
          },
        },
        // y sobre la Italiana por estructuras (2026-11-25)
        {
          extends: true,
          test: {
            name: 'curso de la Italiana',
            include: ['curso-contenido', 'curso-ciclo', 'correcciones-marcas', 'correcciones-paso-a-paso', 'correcciones-practicar', 'ver-que-pasa'].map((p) => `tests/unit/${p}.test.ts`),
            env: { CURSO: 'italiana:w' },
          },
        },
        // los cursos del Avance (2026-11-25): las mismas pruebas de contenido, sin relajarse; el ciclo de la lección es el de
        // la Caro-Kann (sus jugadas), y lo propio de estos cursos está en tests/unit/curso-avance.test.ts
        // la Eslava y Otras aperturas de blancas (2026-11-25): igual; lo propio, en tests/unit/curso-eslava.test.ts y
        // curso-otros-negras.test.ts
        // la Alapin contra la Siciliana (2026-11-25): igual; lo propio, en tests/unit/curso-alapin.test.ts
        // el ciclo de la lección también corre en todos (cierre de los cursos, §3.6): lo de la Tal se salta y lo general corre
        ...['caro-kann:w', 'francesa:w', 'eslava:b', 'otros-negras:b', 'siciliana:w'].map((curso) => ({
          extends: true as const,
          test: {
            name: `curso ${curso}`,
            include: ['curso-contenido', 'curso-ciclo', 'correcciones-marcas', 'correcciones-paso-a-paso', 'correcciones-practicar', 'ver-que-pasa'].map((p) => `tests/unit/${p}.test.ts`),
            env: { CURSO: curso },
          },
        })),
        // la captura contra la Escandinava, por estructuras (2026-11-25): las mismas pruebas de contenido, sin relajarse
        {
          extends: true,
          test: {
            name: 'curso escandinava',
            include: ['curso-contenido', 'curso-ciclo', 'correcciones-marcas', 'correcciones-paso-a-paso', 'correcciones-practicar', 'ver-que-pasa'].map((p) => `tests/unit/${p}.test.ts`),
            env: { CURSO: 'escandinava:w' },
          },
        },
      ],
    },
  }
})
