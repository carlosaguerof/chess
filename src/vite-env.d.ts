/// <reference types="vite/client" />

declare global {
  interface ImportMetaEnv {
    /** La llave pública del proyecto de PostHog: solo en el build (vite.config.ts) */
    readonly VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?: string
    readonly VITE_PUBLIC_POSTHOG_HOST?: string
    readonly VITE_PUBLIC_POSTHOG_PROJECT_ID?: string
  }
}

export {}
