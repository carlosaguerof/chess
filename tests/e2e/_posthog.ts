import { writeFileSync, mkdirSync } from 'node:fs'
import type { BrowserContext, Page, Request, TestInfo } from '@playwright/test'

/**
 * Un PostHog de mentira para las pruebas (specs/analitica.md): ninguna prueba le manda nada al PostHog de verdad.
 *
 * En desarrollo la app no tiene llave. Estas pruebas le ponen una de mentira con un servidor de mentira
 * (`https://ph-falso.test`), y lo que la app le manda se intercepta aquí: nunca sale de la máquina.
 */
export const SERVIDOR_FALSO = 'https://ph-falso.test'

export interface EventoRecibido {
  uuid: string
  event: string
  distinct_id: string
  timestamp: string
  properties: Record<string, unknown>
}

export interface PosthogFalso {
  /** los comentarios que llegaron (con api_key) */
  comentarios: EventoRecibido[]
  /**
   * 'ok': contesta 200; 'caido': no contesta (como si estuviera bloqueado o caído); 'lento': los comentarios tardan
   * `demora` ms en llegar; 'rechaza': contesta 403 a los comentarios
   */
  modo: 'ok' | 'caido' | 'lento' | 'rechaza'
  demora: number
  /** para un comentario en particular (por su texto): cuánto tarda y qué contesta; gana a `modo` */
  decidir?: (texto: string) => { demora?: number; estado?: number } | undefined
}

/**
 * Pone la llave de mentira y atiende al servidor de mentira, en todo el contexto (también en una pestaña nueva, como al
 * volver a abrir la app). Llamar antes del primer `goto`.
 */
export async function posthogFalso(page: Page | BrowserContext): Promise<PosthogFalso> {
  const f: PosthogFalso = { comentarios: [], modo: 'ok', demora: 3000 }
  const ctx = 'context' in page ? page.context() : page
  await ctx.addInitScript((servidor) => localStorage.setItem('prueba-posthog', JSON.stringify({ llave: 'phc_prueba', servidor, proyecto: '1' })), SERVIDOR_FALSO)
  await ctx.route(`${SERVIDOR_FALSO}/**`, async (route) => {
    if (f.modo === 'caido') return route.abort('connectionrefused')
    const r = route.request()
    if (r.method() === 'POST' && new URL(r.url()).pathname === '/i/v0/e/') {
      const cuerpo = r.postDataJSON() as EventoRecibido & { api_key: string }
      const d = cuerpo?.event === 'comentario_enviado' ? f.decidir?.(String(cuerpo.properties?.texto ?? '')) : undefined
      if (d) {
        if (d.demora) await new Promise((ok) => setTimeout(ok, d.demora))
        if (d.estado && d.estado !== 200) return route.fulfill({ status: d.estado, body: '' })
        f.comentarios.push(cuerpo)
        return route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":1}' })
      }
      if (cuerpo?.event === 'comentario_enviado' && f.modo === 'rechaza') return route.fulfill({ status: 403, body: '' })
      if (cuerpo?.event === 'comentario_enviado' && f.modo === 'lento') await new Promise((ok) => setTimeout(ok, f.demora))
      if (cuerpo?.event === 'comentario_enviado') f.comentarios.push(cuerpo)
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":1}' })
    }
    // lo demás de la librería (la configuración, sus eventos, el código de las grabaciones): una respuesta vacía
    if (r.url().includes('/static/')) return route.fulfill({ status: 404, body: '' })
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
  })
  return f
}

/** Junta cada petición a un PostHog de verdad (no debe haber ninguna). */
export function vigilarPosthogReal(page: Page): string[] {
  const vistas: string[] = []
  page.on('request', (r: Request) => {
    if (/posthog\.com/i.test(new URL(r.url()).hostname)) vistas.push(r.url())
  })
  return vistas
}

/** Guarda la foto que llegó con un comentario en iterations/v5/capturas/comentarios/<perfil>/<nombre>.jpg */
export function guardarFoto(e: EventoRecibido, info: TestInfo, nombre: string) {
  const foto = String(e.properties.foto ?? '')
  // cuánto tardó y cuánto pesa la foto en cada navegador (en el iPhone, WebKit, solo se ve en la corrida de GitHub)
  const medida = `${nombre}: ${String(e.properties.foto_estado)}, ${String(e.properties.foto_ms ?? '?')} ms, ${foto.length} caracteres, ${String(e.properties.foto_ancho ?? '?')}×${String(e.properties.foto_alto ?? '?')}`
  console.log(`[${info.project.name}] foto ${medida}`)
  info.annotations.push({ type: 'foto', description: medida })
  const m = /^data:image\/jpeg;base64,(.+)$/.exec(foto)
  if (!m) return
  const dir = `iterations/v5/capturas/comentarios/${info.project.name}`
  mkdirSync(dir, { recursive: true })
  writeFileSync(`${dir}/${nombre}.jpg`, Buffer.from(m[1]!, 'base64'))
}

/** Una captura en iterations/v5/capturas/comentarios/<perfil>/<nombre>.png */
export async function capturaComentario(page: Page, info: TestInfo, nombre: string) {
  await page.screenshot({ path: `iterations/v5/capturas/comentarios/${info.project.name}/${nombre}.png`, fullPage: false })
}
