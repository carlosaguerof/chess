/** La versión de la app (el commit del build): la pone `vite.config.ts`. */
declare const __VERSION_APP__: string | undefined

export const versionApp = (): string => (typeof __VERSION_APP__ === 'string' ? __VERSION_APP__ : 'sin-version')
