import type { PostHog } from 'posthog-js'

/**
 * PostHog (specs/analitica.md): visitas a cada pantalla, autocaptura y grabaciones, sin identificar a nadie.
 *
 * Tres reglas:
 * - **Sin llave no se mide nada** y la app funciona igual. La llave entra a los builds de producción, salvo `npm run casa` (vite.config.ts).
 * - **Nunca rompe ni frena la app:** la librería se baja después de que la página terminó de cargar (`load`), cada
 *   llamada va protegida, y sin internet o con PostHog bloqueado no pasa nada.
 * - **Las pruebas no mandan nada:** un navegador manejado por un programa (`navigator.webdriver`, Playwright) no se mide.
 *   En desarrollo no hay llave; las pruebas ponen una de mentira, con su servidor de mentira, en `localStorage`
 *   (`prueba-posthog`), y eso no existe en el build.
 */

export interface ConfigPosthog {
  llave: string
  servidor: string
  /** el número del proyecto (793136), para el enlace a la grabación */
  proyecto?: string
}

/** Solo en desarrollo: la llave y el servidor que ponen las pruebas (tests/e2e/comentarios.spec.ts). */
export const CLAVE_PRUEBA = 'prueba-posthog'

function leerConfig(): ConfigPosthog | null {
  try {
    if (import.meta.env.DEV) {
      const t = localStorage.getItem(CLAVE_PRUEBA)
      const c = t ? (JSON.parse(t) as Partial<ConfigPosthog>) : null
      return c?.llave && c.servidor ? { llave: c.llave, servidor: c.servidor.replace(/\/$/, ''), proyecto: c.proyecto } : null
    }
    const llave = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN
    if (!llave || navigator.webdriver) return null
    return { llave, servidor: (import.meta.env.VITE_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com').replace(/\/$/, ''), proyecto: import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_ID }
  } catch {
    return null
  }
}

let config: ConfigPosthog | null | undefined

/** La llave y el servidor, o null si esta app no mide nada. */
export function configPosthog(): ConfigPosthog | null {
  if (config === undefined) config = typeof window === 'undefined' ? null : leerConfig()
  return config
}

let instancia: PostHog | null = null
let cargando: Promise<PostHog | null> | null = null

/** Arranca PostHog cuando la página ya cargó. Se llama una vez, desde main.tsx. */
export function iniciarAnalitica(): void {
  const c = configPosthog()
  if (!c || cargando) return
  let listo: (p: PostHog | null) => void = () => undefined
  cargando = new Promise((r) => (listo = r))
  const arrancar = () => {
    import('posthog-js')
      .then(({ default: posthog }) => {
        posthog.init(c.llave, {
          api_host: c.servidor,
          defaults: '2026-08-30',
          // las pantallas van con "#/…": una visita por cada cambio de dirección, también sin recargar. Desde los
          // valores de fábrica de 2026-06-25, PostHog quita el "#…" de las direcciones (y de las grabaciones): aquí se
          // deja, porque sin él todas las pantallas serían la misma página
          capture_pageview: { path: true, hash: true },
          disable_capture_url_hashes: false,
          // nadie inicia sesión: nadie se identifica
          person_profiles: 'identified_only',
          // lo de localhost queda como interno o de prueba (el filtro del proyecto lo deja fuera)
          internal_or_test_user_hostname: /^(localhost|127\.0\.0\.1)$/,
          // las grabaciones, encendidas (Carlos, 2026-10-27); los campos de texto van tapados, como viene de fábrica
          disable_session_recording: false,
          // la copia de la página que arma la foto de un comentario (un iframe escondido) no va a la grabación
          session_recording: { blockSelector: '.html2canvas-container' },
          // posthog-js tira todo lo que viene de un navegador manejado por un programa (Playwright): un candado más. Solo
          // en desarrollo, donde la llave y el servidor son de mentira, se apaga, para probar las visitas
          opt_out_useragent_filter: import.meta.env.DEV,
        })
        instancia = posthog
        // solo en desarrollo: las pruebas leen los eventos que salen (tests/e2e/comentarios.spec.ts)
        if (import.meta.env.DEV) (window as unknown as { __posthogPrueba?: PostHog }).__posthogPrueba = posthog
        listo(posthog)
      })
      .catch(() => listo(null))
  }
  try {
    if (document.readyState === 'complete') setTimeout(arrancar, 0)
    else window.addEventListener('load', () => setTimeout(arrancar, 0), { once: true })
  } catch {
    listo(null)
  }
}

/** PostHog ya cargado, esperando cuando mucho `ms`; null si no hay llave, no cargó o tardó más. */
export async function posthogListo(ms = 2000): Promise<PostHog | null> {
  if (instancia) return instancia
  if (!cargando) return null
  return Promise.race([cargando, new Promise<null>((r) => setTimeout(() => r(null), ms))])
}

/** La sesión de PostHog de este momento, para ligar un comentario con su grabación. */
export interface Sesion {
  distinct_id?: string
  session_id?: string
  grabacion_url?: string
}

export function sesionActual(p: PostHog | null): Sesion {
  if (!p) return {}
  const r: Sesion = {}
  try {
    r.distinct_id = p.get_distinct_id()
  } catch {
    /* sin id */
  }
  try {
    r.session_id = p.get_session_id()
  } catch {
    /* sin sesión */
  }
  try {
    // la grabación abre unos segundos antes de este momento. La librería pone la llave donde va el número del proyecto
    // (`/project/phc_…/replay/…`); con el número, es el enlace de siempre de PostHog
    const url = p.get_session_replay_url({ withTimestamp: true, timestampLookBack: 10 })
    const proyecto = configPosthog()?.proyecto
    r.grabacion_url = proyecto ? url.replace(/\/project\/[^/]+\/replay\//, `/project/${proyecto}/replay/`) : url
  } catch {
    /* sin grabación */
  }
  return r
}
