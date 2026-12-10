import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { instalarLocalStorage } from './memoria-navegador.ts'
import type { EventoComentario } from '../../src/comentarios/pendientes.ts'

/**
 * Los detalles de "Enviar un comentario" que dejó la tercera revisión (2026-12-09,
 * 00_corridas/chess/2026-12-09_PROMPT_comentarios-detalles.md): cada prueba falla si se le quita su arreglo.
 */

vi.mock('../../src/analitica/posthog.ts', () => ({
  configPosthog: () => ({ llave: 'phc_prueba', servidor: 'https://ph-falso.test' }),
  posthogListo: async () => null,
  sesionActual: () => ({}),
}))
vi.mock('../../src/comentarios/contexto.ts', () => ({
  fechaLocal: () => '2026-12-09T22:00:00-06:00',
  tomarMomento: () => ({ datos: {}, ajustes: {}, abierto_en: Date.now(), pantalla_ruta: '/', pantalla_nombre: 'Inicio' }),
}))
vi.mock('../../src/comentarios/foto.ts', () => ({ prepararFoto: async () => undefined, tomarFoto: () => null }))
vi.mock('../../src/estado/almacen.ts', () => ({ guardar: () => undefined, leer: (_k: string, d: unknown) => d }))
/** Cada `useSyncExternalStore` que se pide, con su suscripción y su foto del estado (`getSnapshot`). */
const tiendas: { suscribir: (f: () => void) => () => void; leer: () => unknown }[] = []
vi.mock('react', () => ({
  useSyncExternalStore: (suscribir: (f: () => void) => () => void, leer: () => unknown) => {
    tiendas.push({ suscribir, leer })
    return leer()
  },
}))

type Caja = typeof import('../../src/comentarios/caja.ts')
type Pendientes = typeof import('../../src/comentarios/pendientes.ts')
interface Visto {
  aviso: { resultado: string; texto: string } | null
  abierta: boolean
}

const C = { llave: 'phc_prueba', servidor: 'https://ph-falso.test' }
let n = 0
const evento = (texto: string, extra: Partial<EventoComentario> = {}): EventoComentario => ({
  uuid: `00000000-0000-4000-9000-${String(++n).padStart(12, '0')}`,
  event: 'comentario_enviado',
  distinct_id: 'yo',
  timestamp: new Date().toISOString(),
  properties: { texto, foto_estado: 'no_se_tomo' },
  ...extra,
})
const vueltas = async (k = 20) => {
  for (let i = 0; i < k; i++) await new Promise((r) => setTimeout(r, 0))
}

async function cargarCaja() {
  vi.resetModules()
  tiendas.length = 0
  const c: Caja = await import('../../src/comentarios/caja.ts')
  c.useCaja()
  const t = tiendas.at(-1)!
  return { c, estado: t.leer as () => Visto }
}

/** Un `navigator.locks` que otra pestaña (dormida a medio envío) tiene tomado: el turno llega solo cuando la prueba lo suelta. */
function candadoTomadoPorOtra() {
  const enFila: (() => Promise<unknown>)[] = []
  const locks = {
    request: (_: string, fn: () => Promise<unknown>) =>
      new Promise((ok, mal) => enFila.push(() => Promise.resolve().then(fn).then(ok, mal))),
  }
  vi.stubGlobal('navigator', { onLine: true, locks })
  /** La otra pestaña despierta y suelta el candado: le toca a lo que estaba en fila. */
  return async () => {
    while (enFila.length) await enFila.shift()!()
  }
}

describe('1. "Está tardando…" solo dice "guardado" si de verdad se guardó', () => {
  beforeEach(() => {
    instalarLocalStorage()
    vi.stubGlobal('navigator', { onLine: true })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('con el teléfono sin espacio y PostHog lento, el aviso no dice que está guardado', async () => {
    vi.useFakeTimers()
    // el teléfono no deja guardar nada
    localStorage.setItem = () => {
      throw new Error('QuotaExceededError')
    }
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => undefined)))
    const { c, estado } = await cargarCaja()
    c.abrirComentario('mas')
    void c.enviar('sin espacio')
    await vi.advanceTimersByTimeAsync(c.AVISO_TARDANDO_MS + 10)
    const a = estado().aviso!
    expect(a.resultado).toBe('tardando_sin_guardar')
    expect(a.texto).not.toMatch(/guardado en el teléfono/)
    expect(a.texto).toMatch(/no dejó guardar/)
  })

  it('con el teléfono bien, sí lo dice (y es verdad)', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => undefined)))
    const { c, estado } = await cargarCaja()
    c.abrirComentario('mas')
    void c.enviar('con espacio')
    await vi.advanceTimersByTimeAsync(c.AVISO_TARDANDO_MS + 10)
    expect(estado().aviso).toMatchObject({ resultado: 'tardando', texto: expect.stringMatching(/ya está guardado en el teléfono/) })
    expect(JSON.parse(localStorage.getItem('ajedrez.v1.comentarios-pendientes')!)).toHaveLength(1)
  })
})

describe('2. la espera del candado entre pestañas tiene tope', () => {
  beforeEach(() => void instalarLocalStorage())
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('si otra pestaña tiene el candado demasiado tiempo, el envío queda pendiente, guardado y libre; al soltarlo, no se manda a medias', async () => {
    const soltarOtra = candadoTomadoPorOtra()
    const llegadas: string[] = []
    vi.stubGlobal('fetch', vi.fn((_: string, init: RequestInit) => (llegadas.push(String(JSON.parse(String(init.body)).properties.texto)), Promise.resolve(new Response('{}', { status: 200 })))))
    vi.resetModules()
    const p: Pendientes = await import('../../src/comentarios/pendientes.ts')
    const e = { ...evento('detrás de una pestaña dormida'), copia: 1 }
    const tope = new Promise((r) => setTimeout(() => r('sin terminar'), 2000))
    expect(await Promise.race([p.enviarComentario(C, e, 60_000, 50), tope])).toBe('pendiente')
    expect(llegadas).toEqual([])
    // guardado completo y sin marca: lo toman los reintentos, de esta pestaña o de otra
    const g = p.leerPendientes()
    expect(g).toHaveLength(1)
    expect(g[0]).toMatchObject({ uuid: e.uuid, copia: 1 })
    expect(g[0]!.tomado).toBeUndefined()
    // la otra pestaña despierta: el turno que llegó tarde no manda nada a medias
    await soltarOtra()
    await vueltas()
    expect(llegadas).toEqual([])
  })

  it('el aviso de la caja termina: "Está tardando…" pasa a "No se pudo enviar ahora…"', async () => {
    vi.useFakeTimers()
    candadoTomadoPorOtra()
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 200 }))))
    const { c, estado } = await cargarCaja()
    const { ESPERA_CANDADO } = await import('../../src/comentarios/pendientes.ts')
    c.abrirComentario('mas')
    const r = c.enviar('con otra pestaña dormida')
    await vi.advanceTimersByTimeAsync(c.AVISO_TARDANDO_MS + 10)
    expect(estado().aviso?.resultado).toBe('tardando')
    await vi.advanceTimersByTimeAsync(ESPERA_CANDADO)
    expect(await r).toBe('pendiente')
    expect(estado().aviso).toMatchObject({ resultado: 'pendiente' })
  })

  it('el peor reintento de fondo de otra pestaña (un 413 y su segundo intento: 2 × 15 s) no hace rendirse a la caja', async () => {
    vi.useFakeTimers()
    const soltarOtra = candadoTomadoPorOtra()
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 200 }))))
    vi.resetModules()
    const p: Pendientes = await import('../../src/comentarios/pendientes.ts')
    const e = { ...evento('detrás de un reintento lento'), copia: 1 }
    const r = p.enviarComentario(C, e)
    // la otra pestaña tiene el candado lo que duran sus dos intentos, y lo suelta
    await vi.advanceTimersByTimeAsync(2 * p.ESPERA_FONDO)
    await soltarOtra()
    await vi.advanceTimersByTimeAsync(10)
    expect(await r).toBe('enviado')
  })
})

describe('8. el tope de la cola se cumple de verdad', () => {
  beforeEach(() => void instalarLocalStorage())
  afterEach(() => vi.unstubAllGlobals())

  /** Un comentario sin foto con sus datos de más (la narración, las jugadas, el navegador): unos 5 000 caracteres. */
  const conDatos = (i: number) =>
    evento(`comentario ${i}`, {
      properties: { texto: `comentario ${i}`, abierto_en: `2026-12-09T22:${String(i % 60).padStart(2, '0')}:00-06:00`, pantalla_nombre: 'Partida', foto_estado: 'no_se_tomo', fen: 'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', leccion: 'v:avance-tal', ply: 11, lado: 'negras', pieza: 'p'.repeat(100), narracion: 'n'.repeat(3000), jugadas: Array.from({ length: 80 }, () => 'Nf3'), navegador: 'x'.repeat(400) },
    })

  it('sin fotos y sin caber todavía, se recortan los datos de más de los más viejos; el texto y la hora de todos se quedan', async () => {
    vi.resetModules()
    const p: Pendientes = await import('../../src/comentarios/pendientes.ts')
    const todos = Array.from({ length: 80 }, (_, i) => conDatos(i))
    for (const e of todos) expect(p.guardarPendiente(e)).toBe(true)
    expect(localStorage.getItem(p.CLAVE_PENDIENTES)!.length).toBeLessThanOrEqual(p.MAX_GUARDADO)
    const g = p.leerPendientes()
    expect(g.map((x) => x.properties.texto)).toEqual(todos.map((x) => x.properties.texto))
    expect(g.map((x) => x.properties.abierto_en)).toEqual(todos.map((x) => x.properties.abierto_en))
    // los más viejos, recortados (y lo dicen); el más nuevo, completo
    expect(g[0]!.properties).toMatchObject({ datos_estado: 'recortados_en_el_telefono', pantalla_nombre: 'Partida' })
    expect(g[0]!.properties.narracion).toBeUndefined()
    // lo que veía se queda (revisión, 2026-12-10): la posición y, si son cortos, la lección y el paso; lo largo, no
    expect(g[0]!.properties).toMatchObject({ fen: todos[0]!.properties.fen, leccion: 'v:avance-tal', ply: 11, lado: 'negras' })
    expect(g[0]!.properties.pieza).toBeUndefined()
    expect(g.at(-1)!.properties.narracion).toHaveLength(3000)
    expect(g.at(-1)!.properties.datos_estado).toBeUndefined()
  })

  it('si ni recortados caben (cientos sin mandar), se guardan igual: el texto no se pierde (specs/analitica.md lo dice)', async () => {
    vi.resetModules()
    const p: Pendientes = await import('../../src/comentarios/pendientes.ts')
    const lista = Array.from({ length: 600 }, (_, i) => ({ ...conDatos(i), properties: { ...conDatos(i).properties, texto: `${i} ` + 't'.repeat(495) } }))
    localStorage.setItem(p.CLAVE_PENDIENTES, JSON.stringify(lista.slice(0, -1)))
    expect(p.guardarPendiente(lista.at(-1)!)).toBe(true)
    expect(localStorage.getItem(p.CLAVE_PENDIENTES)!.length).toBeGreaterThan(p.MAX_GUARDADO)
    expect(p.leerPendientes().map((x) => x.properties.texto)).toEqual(lista.map((x) => x.properties.texto))
  })

  it('a uno que ya solo trae lo esencial no se le marca como recortado: no se le quitó nada', async () => {
    vi.resetModules()
    const p: Pendientes = await import('../../src/comentarios/pendientes.ts')
    const lista = Array.from({ length: 600 }, (_, i) => evento(`${i} ` + 't'.repeat(495)))
    localStorage.setItem(p.CLAVE_PENDIENTES, JSON.stringify(lista.slice(0, -1)))
    expect(p.guardarPendiente(lista.at(-1)!)).toBe(true)
    expect(p.leerPendientes().filter((x) => x.properties.datos_estado)).toEqual([])
  })
})

describe('7. la caja abierta no repinta la partida ni las lecciones con cada cambio del aviso', () => {
  beforeEach(() => {
    instalarLocalStorage()
    vi.stubGlobal('navigator', { onLine: true })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('lo que ve la pantalla (`useCajaAbierta`) solo cambia al abrir o cerrar la caja', async () => {
    let contestar: (r: Response) => void = () => undefined
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((r) => (contestar = r))))
    const { c } = await cargarCaja()
    tiendas.length = 0
    c.useCajaAbierta()
    const pantalla = tiendas.at(-1)!
    // React vuelve a pintar cuando la foto del estado (`getSnapshot`) cambia (Object.is)
    let repintadas = 0
    let antes = pantalla.leer()
    pantalla.suscribir(() => {
      const ahora = pantalla.leer()
      if (!Object.is(ahora, antes)) repintadas++
      antes = ahora
    })
    c.abrirComentario('mas')
    expect(repintadas).toBe(1)
    const r = c.enviar('sin repintar') // cierra la caja: "Enviando…"
    await vueltas()
    expect(repintadas).toBe(2)
    contestar(new Response('{}', { status: 200 }))
    expect(await r).toBe('enviado') // "Comentario enviado."
    c.quitarAviso() // el aviso se va
    expect(repintadas).toBe(2)
  })
})
