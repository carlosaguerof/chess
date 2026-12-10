# Publicación (specs)

> Decisiones 15, 16 y 17 de `log.md` (MVP Notas 6 a 9).

## Dónde y cómo

- La app se publica en **GitHub Pages**, desde este mismo repo (público): <https://carlosaguerof.github.io/chess/>.
- `npm run publicar` construye con la ruta base `/chess/` (`npm run build:pages` → `dist-pages/`) y sube el sitio construido a la rama **`gh-pages`** como un commit encima del anterior, con un push normal (nunca forzado). `npm run publicar -- --prueba` lista lo que subiría sin subir nada. Script: `scripts/publicar.mjs`.
- Pages sirve la rama `gh-pages` desde la raíz.

## La llave de PostHog

Desde la vuelta 5 (`specs/analitica.md`).
- **Vive en `vite.config.ts`** (`POSTHOG_LLAVE`, con el servidor y el número del proyecto). Entra al build solo con `mode === 'production'` (`npm run build`, `npm run build:pages` y `npm run publicar`), como `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN`, `VITE_PUBLIC_POSTHOG_HOST` y `VITE_PUBLIC_POSTHOG_PROJECT_ID`. Así `npm run publicar` la trae desde cualquier Mac, sin un archivo que solo exista en una.
- **Es pública por diseño:** la llave `phc_…` de un proyecto solo sirve para mandarle eventos, y queda en la página de todos modos. La personal de la API de PostHog sí es secreta y no se usa aquí.
- **No va en `.env.production`:** `.env*` está en `.gitignore` (no llegaría a otra Mac) y en las reglas de Carlos un `.env*` es secreto.
- Para cambiarla, o para un build sin medir nada: la variable de entorno gana (`VITE_PUBLIC_POSTHOG_PROJECT_TOKEN= npm run build:pages` la deja vacía, y sin llave no se mide nada).
- **Las tres van juntas** (`variablesPosthog`, 2026-12-09): si la llave viene de la terminal, el servidor y el número del proyecto también salen de la terminal, o quedan vacíos (sin número, el enlace a la grabación no se reescribe; sin servidor, el de EE. UU.). Con la llave de chess, las tres son las de chess. Así nunca se arma el enlace a la grabación con el número de chess y la llave de otro proyecto.
- `npm run dev` no la trae: lo de desarrollo y las pruebas no le mandan nada a PostHog. **`npm run casa` tampoco** (construye con la variable vacía): lo que se prueba en la red de la casa no se mezcla con el uso real.

## Cuándo

- Solo con **`npm test` y `npm run e2e` en verde**, y solo si `gh repo view carlosaguerof/chess --json visibility` dice `PUBLIC` (el script lo revisa).
- **La corrida final antes de publicar va en GitHub** (`.github/workflows/pruebas.yml`, cómo se lanza: `AGENTS.md`), sobre la rama que se va a publicar. **En la Air, mientras se trabaja, Chromium**: el perfil del iPhone en WebKit llena el WindowServer y tira la pantalla (`iterations/v3/learning.md` n.º 15 y 36).
- Publicar está autorizado al cerrar una corrida que lo diga en su instructivo; fuera de eso, solo cuando Carlos lo pida.

## Comprobación después de publicar

1. `curl -sI https://carlosaguerof.github.io/chess/` da 200, y el `.wasm` del motor sale como `application/wasm`.
2. **Playwright contra la página publicada corre en GitHub,** con `.github/workflows/pagina-publicada.yml`, los dos perfiles: `npm run e2e:pages` (`playwright.publicado.config.ts`) con `SITIO=https://carlosaguerof.github.io/chess/`, y el iPhone en WebKit, que en la Air no se corre. Abre la app y el bot juega; y sin internet la app carga y el bot juega (service worker). Se lanza a mano después de publicar (`AGENTS.md`), prueba la página con las pruebas de `main`, no hace commits ni publica nada, y deja `test-results-publicado/` en un artefacto de 14 días. **Esas pruebas no corren con `npm test` ni con `npm run e2e`:** al cambiar algo que la app lista (tarjetas, conteos), se busca también en `tests/publicado/`, antes de publicar. Si solo cae una prueba de esa carpeta y el `trace` muestra que la página está bien, se corrige la prueba y no se vuelve a publicar. **Esas pruebas no le mandan nada a PostHog,** aunque la página trae su llave: cada una importa `test` de `tests/publicado/_prueba.ts`, que corta las peticiones a PostHog y falla si la app intentó alguna (`specs/analitica.md`). Una prueba nueva en esa carpeta importa de ahí, no de `@playwright/test`.

## Licencia (GPL)

- Stockfish y chessground son GPL-3.0: como la página es pública, el código fuente completo está en este repo público, bajo **GPL-3.0-or-later** (`LICENSE`).
- `LICENCIAS.md` lista cada dependencia y cada recurso de fuera con su licencia y su enlace (también los de las ilustraciones de los personajes).
- En la app, en el menú Más, "Código fuente y licencias" lleva al repo y a `LICENCIAS.md`, con las atribuciones que piden atribución.

## Commits

- Este repo es público: los commits van con el **correo privado de GitHub** (`git config user.email` = la dirección `…@users.noreply.github.com`), nunca con el correo personal.
- Nada privado en el repo: ni secretos, ni datos personales, ni capturas de otros productos (las de chess.com se quedan en el repo privado de la dirección).
