import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { instalarLocalStorage } from './memoria-navegador.ts'

/**
 * Los avisos de "Enviar un comentario" (src/comentarios/caja.ts), sin pantalla: qué aviso se ve, en orden. Lo de un
 * comentario anterior que terminó mal no se pierde (segunda revisión, 2026-12-05, y su pase adversarial).
 */

vi.mock('../../src/analitica/posthog.ts', () => ({
  configPosthog: () => ({ llave: 'phc_prueba', servidor: 'https://ph-falso.test' }),
  posthogListo: async () => null,
  sesionActual: () => ({}),
}))
vi.mock('../../src/comentarios/contexto.ts', () => ({
  fechaLocal: () => '2026-12-05T12:00:00-06:00',
  tomarMomento: () => ({ datos: {}, ajustes: {}, abierto_en: Date.now(), pantalla_ruta: '/', pantalla_nombre: 'Inicio' }),
}))
vi.mock('../../src/comentarios/foto.ts', () => ({ prepararFoto: async () => undefined, tomarFoto: () => null }))
vi.mock('../../src/estado/almacen.ts', () => ({ guardar: () => undefined, leer: (_k: string, d: unknown) => d }))
vi.mock('react', () => ({
  useSyncExternalStore: (suscribir: (f: () => void) => () => void, leer: () => unknown) => {
    ;(globalThis as Record<string, unknown>).__caja = { suscribir, leer }
    return leer()
  },
}))

type Caja = typeof import('../../src/comentarios/caja.ts')
interface Visto {
  aviso: { resultado: string; texto: string; anterior?: boolean; n: number } | null
  abierta: boolean
}

/** Un fetch que contesta cuando la prueba dice, en el orden en que se llamó. */
function fetchAMano() {
  const enEspera: { texto: string; contestar: (estado: number) => void }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn((_: string, init: RequestInit) => {
      const texto = String(JSON.parse(String(init.body)).properties.texto)
      return new Promise<Response>((r) => enEspera.push({ texto, contestar: (estado) => r(new Response('{}', { status: estado })) }))
    }),
  )
  return enEspera
}
const vueltas = async (k = 20) => {
  for (let i = 0; i < k; i++) await new Promise((r) => setTimeout(r, 0))
}

async function cargar() {
  vi.resetModules()
  const c: Caja = await import('../../src/comentarios/caja.ts')
  c.useCaja()
  const g = (globalThis as Record<string, unknown>).__caja as { suscribir: (f: () => void) => void; leer: () => Visto }
  const vistos: string[] = []
  g.suscribir(() => {
    const a = g.leer().aviso
    if (a) vistos.push(`${a.anterior ? 'anterior:' : ''}${a.resultado}`)
  })
  return { c, vistos, estado: g.leer }
}

describe('los avisos de los comentarios', () => {
  beforeEach(() => {
    instalarLocalStorage()
    vi.stubGlobal('navigator', { onLine: true })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('si el primero termina mal mientras escribes el segundo (caja abierta), al mandar el segundo se dice', async () => {
    const enEspera = fetchAMano()
    const { c, vistos } = await cargar()
    c.abrirComentario('mas')
    const p1 = c.enviar('uno')
    await vueltas()
    c.abrirComentario('mas') // la caja del segundo, abierta mientras sale el primero
    enEspera[0]!.contestar(403)
    expect(await p1).toBe('rechazado')
    const p2 = c.enviar('dos')
    await vueltas()
    expect(vistos.at(-1)).toBe('anterior:rechazado')
    enEspera[1]!.contestar(200)
    expect(await p2).toBe('enviado')
    // el del anterior se queda sus 5 s; al irse, sale el del último
    c.quitarAviso()
    expect(vistos.at(-1)).toBe('enviado')
  })

  it('dos anteriores que terminan mal se dicen los dos, en orden, y después el último; cada aviso es otro (su reloj empieza de nuevo)', async () => {
    const enEspera = fetchAMano()
    const { c, vistos, estado } = await cargar()
    c.abrirComentario('mas')
    const p1 = c.enviar('uno')
    c.abrirComentario('mas')
    const p2 = c.enviar('dos')
    c.abrirComentario('mas')
    const p3 = c.enviar('tres')
    c.abrirComentario('mas') // una cuarta caja, abierta mientras terminan los tres
    await vueltas()
    enEspera[0]!.contestar(403)
    expect(await p1).toBe('rechazado')
    await vueltas()
    enEspera[1]!.contestar(403)
    expect(await p2).toBe('rechazado')
    await vueltas()
    enEspera[2]!.contestar(200)
    expect(await p3).toBe('enviado')
    expect(estado().aviso).toBeNull()
    c.cerrarComentario()
    const primero = estado().aviso!
    expect(primero.anterior).toBe(true)
    c.quitarAviso() // lo que hace el reloj de 5 s
    const segundo = estado().aviso!
    expect(segundo).toMatchObject({ anterior: true, resultado: 'rechazado' })
    expect(segundo.n).not.toBe(primero.n)
    c.quitarAviso()
    expect(estado().aviso).toMatchObject({ resultado: 'enviado' })
    expect(vistos.filter((v) => v === 'anterior:rechazado')).toHaveLength(2)
  })

  it('nunca encima de la caja abierta: lo que llega mientras, sale al cerrarla', async () => {
    const enEspera = fetchAMano()
    const { c, estado } = await cargar()
    c.abrirComentario('mas')
    const p1 = c.enviar('uno')
    await vueltas()
    c.abrirComentario('mas')
    enEspera[0]!.contestar(200)
    expect(await p1).toBe('enviado')
    expect(estado().aviso).toBeNull()
    c.cerrarComentario()
    expect(estado().aviso).toMatchObject({ resultado: 'enviado' })
  })
})
