import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { instalarLocalStorage } from './memoria-navegador.ts'
import type { EventoComentario } from '../../src/comentarios/pendientes.ts'

/**
 * La segunda revisión de "Enviar un comentario" (2026-12-05, nota 4): dos pestañas, el teléfono lleno con un rechazo,
 * el envío lento y los rechazos de otra versión de la app.
 */

type Pendientes = typeof import('../../src/comentarios/pendientes.ts')

/** Una pestaña: su propia copia del código (su memoria), con el mismo almacenamiento que las demás. */
async function pestana(): Promise<Pendientes> {
  vi.resetModules()
  return import('../../src/comentarios/pendientes.ts')
}

const C = { llave: 'phc_prueba', servidor: 'https://ph-falso.test' }
let n = 0
const evento = (texto: string, extra: Partial<EventoComentario> = {}): EventoComentario => ({
  uuid: `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`,
  event: 'comentario_enviado',
  distinct_id: 'yo',
  timestamp: new Date().toISOString(),
  properties: { texto, foto_estado: 'no_se_tomo' },
  ...extra,
})
const ok = () => Promise.resolve(new Response('{"status":1}', { status: 200 }))
const cuerpo = (init: RequestInit) => JSON.parse(String(init.body)) as EventoComentario & { api_key: string }

/** Un `navigator.locks` de mentira, compartido entre las pestañas (como el del navegador). */
function instalarCandado(): void {
  let cola: Promise<unknown> = Promise.resolve()
  const locks = {
    request: (_: string, fn: () => Promise<unknown>) => {
      const r = cola.then(fn, fn)
      cola = r.catch(() => undefined)
      return r
    },
  }
  vi.stubGlobal('navigator', { onLine: true, locks })
}

describe('dos pestañas no se pisan los comentarios', () => {
  beforeEach(() => void instalarLocalStorage())
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('mientras una pestaña arma un comentario, la otra no lo manda a medias (aun sin candado del navegador)', async () => {
    const mandados: string[] = []
    vi.stubGlobal('fetch', vi.fn((_: string, init: RequestInit) => (mandados.push(String(cuerpo(init).copia ?? cuerpo(init).properties.foto_estado)), ok())))
    const a = await pestana()
    const b = await pestana()
    // en A se toca "Enviar": la copia 0 queda guardada, marcada como de A, y A dibuja la foto
    const base = evento('desde A')
    a.apartar(base.uuid)
    a.guardarPendiente(a.tomar(base))
    await b.enviarPendientes(C) // el reintento de B cae justo ahí
    expect(mandados).toEqual([])
    const completo = { ...base, copia: 1, properties: { ...base.properties, foto_estado: 'ok' } }
    expect(await a.enviarComentario(C, completo)).toBe('enviado')
    a.soltar(base.uuid)
    await b.enviarPendientes(C)
    await a.enviarPendientes(C)
    expect(mandados).toEqual(['ok'])
    expect(a.leerPendientes()).toEqual([])
  })

  it('con el candado del navegador, dos pestañas que reintentan a la vez mandan cada comentario una sola vez', async () => {
    instalarCandado()
    const llegadas: string[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_: string, init: RequestInit) => {
        await new Promise((r) => setTimeout(r, 20))
        llegadas.push(String(cuerpo(init).properties.texto))
        return new Response('{"status":1}', { status: 200 })
      }),
    )
    const a = await pestana()
    const b = await pestana()
    a.guardarPendiente(evento('uno'))
    a.guardarPendiente(evento('dos'))
    await Promise.all([a.enviarPendientes(C), b.enviarPendientes(C)])
    expect(llegadas.sort()).toEqual(['dos', 'uno'])
    expect(a.leerPendientes()).toEqual([])
  })

  it('lo que una pestaña tomó y dejó a medias (se cerró), otra lo manda pasado el rato', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.stubGlobal('fetch', vi.fn(() => ok()))
    const a = await pestana()
    const b = await pestana()
    a.guardarPendiente(a.tomar(evento('A se cerró')))
    await b.enviarPendientes(C)
    expect(b.leerPendientes()).toHaveLength(1)
    vi.setSystemTime(Date.now() + b.TOMADO_MS)
    await b.enviarPendientes(C)
    expect(b.leerPendientes()).toEqual([])
  })
})

describe('los rechazos y el envío lento', () => {
  beforeEach(() => void instalarLocalStorage())
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('con el teléfono lleno, un rechazo respeta su espera y su tope: cuenta la versión de la memoria', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const p = await pestana()
    const x = evento('sin espacio')
    expect(p.guardarPendiente(x)).toBe(true)
    // desde aquí, el teléfono no deja guardar nada más grande (lo que cuenta el rechazo crece la lista)
    const setItem = localStorage.setItem.bind(localStorage)
    localStorage.setItem = (k: string, v: string) => {
      if (k === p.CLAVE_PENDIENTES && v.length > (localStorage.getItem(k) ?? '').length) throw new DOMException('lleno', 'QuotaExceededError')
      setItem(k, v)
    }
    const f = vi.fn(() => Promise.resolve(new Response('', { status: 400 })))
    vi.stubGlobal('fetch', f)
    await p.enviarPendientes(C)
    expect(f).toHaveBeenCalledTimes(1)
    await p.enviarPendientes(C) // al instante: espera su turno
    expect(f).toHaveBeenCalledTimes(1)
    for (let i = 0; i < 10; i++) {
      vi.setSystemTime(Date.now() + p.ESPERA_RECHAZO)
      await p.enviarPendientes(C)
    }
    expect(f).toHaveBeenCalledTimes(p.MAX_RECHAZOS)
  })

  it('el quinto rechazo lo dice: "rechazado_final"; con otra versión de la app, se vuelve a intentar desde uno', async () => {
    const { versionApp } = await import('../../src/comentarios/version.ts')
    const p = await pestana()
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('', { status: 403 }))))
    const e = evento('cuarto rechazo', { rechazos: p.MAX_RECHAZOS - 1, rechazos_version: versionApp() })
    expect(await p.enviarComentario(C, e)).toBe('rechazado_final')
    // otro, que llegó a 5 en una versión anterior
    const viejo = evento('de otra versión', { rechazos: p.MAX_RECHAZOS, rechazos_version: 'version-anterior' })
    p.guardarPendiente(viejo)
    const llegan: string[] = []
    vi.stubGlobal('fetch', vi.fn((_: string, init: RequestInit) => (llegan.push(String(cuerpo(init).properties.texto)), Promise.resolve(new Response('', { status: 403 })))))
    await p.enviarPendientes(C)
    expect(llegan).toEqual(['de otra versión']) // el de esta versión, con 5, ya no
    const g = p.leerPendientes().find((x) => x.uuid === viejo.uuid)!
    expect(g).toMatchObject({ rechazos: 1, rechazos_version: versionApp() })
  })

  it('si PostHog tarda más de 8 s, el envío de la caja no se corta y ningún reintento lo manda otra vez', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
    let soltarFetch: (r: Response) => void = () => undefined
    const senales: AbortSignal[] = []
    const f = vi.fn((_: string, init: RequestInit) => {
      if (init.signal) senales.push(init.signal)
      return new Promise<Response>((r) => (soltarFetch = r))
    })
    vi.stubGlobal('fetch', f)
    const a = await pestana()
    const b = await pestana()
    const e = evento('lento')
    const resultado = a.enviarComentario(C, e)
    await vi.advanceTimersByTimeAsync(10_000)
    expect(senales[0]!.aborted).toBe(false)
    // ni esta pestaña ni otra lo tocan mientras tanto
    void a.enviarPendientes(C)
    await b.enviarPendientes(C)
    await vi.advanceTimersByTimeAsync(0)
    expect(f).toHaveBeenCalledTimes(1)
    soltarFetch(new Response('{"status":1}', { status: 200 }))
    expect(await resultado).toBe('enviado')
    expect(a.leerPendientes()).toEqual([])
    expect(f).toHaveBeenCalledTimes(1)
  })
})

describe('el ícono sobre los diálogos', () => {
  it('cada fondo de diálogo avisa al abrirse y cerrarse (ref={marcarDialogo}), salvo la caja del comentario', async () => {
    const { readdirSync, readFileSync, statSync } = await import('node:fs')
    const { join } = await import('node:path')
    const archivos: string[] = []
    const recorrer = (d: string) => {
      for (const n of readdirSync(d)) {
        const r = join(d, n)
        if (statSync(r).isDirectory()) recorrer(r)
        else if (r.endsWith('.tsx')) archivos.push(r)
      }
    }
    recorrer('src')
    const sinAviso: string[] = []
    let fondos = 0
    for (const a of archivos) {
      for (const linea of readFileSync(a, 'utf8').split('\n')) {
        if (!/className="dialogo-fondo/.test(linea)) continue
        fondos++
        if (!linea.includes('ref={marcarDialogo}') && !linea.includes('comentario-fondo')) sinAviso.push(`${a}: ${linea.trim().slice(0, 80)}`)
      }
    }
    expect(fondos).toBeGreaterThanOrEqual(7)
    expect(sinAviso).toEqual([])
  })
})
