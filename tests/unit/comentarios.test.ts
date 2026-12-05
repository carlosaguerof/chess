import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { instalarLocalStorage } from './memoria-navegador.ts'
import { enviarComentario, enviarPendientes, guardarPendiente, leerPendientes, idNuevo, type EventoComentario } from '../../src/comentarios/pendientes.ts'
import { nombreDePantalla, fechaLocal } from '../../src/comentarios/contexto.ts'
import { textoDelRespaldo } from '../../src/estado/respaldo.ts'

/** "Enviar un comentario": nunca se pierde uno (specs/analitica.md). Lo de la pantalla, en tests/e2e/comentarios.spec.ts. */

const C = { llave: 'phc_prueba', servidor: 'https://ph-falso.test' }
const evento = (texto: string, foto?: string): EventoComentario => ({ uuid: idNuevo(), event: 'comentario_enviado', distinct_id: 'yo', timestamp: new Date().toISOString(), properties: { texto, foto, foto_estado: foto ? 'ok' : 'no_se_tomo' } })
const respuesta = (status: number) => Promise.resolve(new Response(status === 200 ? '{"status":1}' : '', { status }))

describe('los comentarios pendientes', () => {
  beforeEach(() => {
    instalarLocalStorage()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('se guarda antes de mandarse y se borra solo cuando PostHog contesta que llegó', async () => {
    const cuerpos: string[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, init: RequestInit) => {
        expect(leerPendientes()).toHaveLength(1) // ya estaba guardado en el teléfono
        expect(url).toBe('https://ph-falso.test/i/v0/e/')
        cuerpos.push(String(init.body))
        return respuesta(200)
      }),
    )
    expect(await enviarComentario(C, evento('hola'))).toBe('enviado')
    expect(leerPendientes()).toEqual([])
    const enviado = JSON.parse(cuerpos[0]!)
    expect(enviado).toMatchObject({ api_key: 'phc_prueba', event: 'comentario_enviado', distinct_id: 'yo', properties: { texto: 'hola' } })
  })

  it('si PostHog no contesta, se queda guardado y sale en el siguiente intento', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))
    expect(await enviarComentario(C, evento('uno'))).toBe('pendiente')
    expect(await enviarComentario(C, evento('dos'))).toBe('pendiente')
    expect(leerPendientes().map((e) => e.properties.texto)).toEqual(['uno', 'dos'])
    vi.stubGlobal('fetch', vi.fn(() => respuesta(500)))
    await enviarPendientes(C)
    expect(leerPendientes()).toHaveLength(2)
    vi.stubGlobal('fetch', vi.fn(() => respuesta(200)))
    await enviarPendientes(C)
    expect(leerPendientes()).toEqual([])
  })

  it('sin internet no lo intenta y lo dice', async () => {
    const f = vi.fn(() => respuesta(200))
    vi.stubGlobal('fetch', f)
    vi.stubGlobal('navigator', { onLine: false })
    expect(await enviarComentario(C, evento('sin red'))).toBe('sin_internet')
    expect(f).not.toHaveBeenCalled()
    expect(leerPendientes()).toHaveLength(1)
  })

  it('si no cabe (413), va sin la foto: el texto nunca se pierde', async () => {
    const f = vi.fn((_: string, init: RequestInit) => respuesta(String(init.body).includes('data:image') ? 413 : 200))
    vi.stubGlobal('fetch', f)
    expect(await enviarComentario(C, evento('con foto', 'data:image/jpeg;base64,AAAA'))).toBe('enviado')
    expect(f).toHaveBeenCalledTimes(2)
    expect(JSON.parse(String(f.mock.calls[1]![1].body)).properties).toMatchObject({ texto: 'con foto', foto_estado: 'no_cupo_en_posthog' })
  })

  it('si el teléfono no deja guardar, no dice "se guardó" y se sigue intentando mientras la app esté abierta', async () => {
    const real = localStorage.setItem.bind(localStorage)
    vi.spyOn(localStorage, 'setItem').mockImplementation((k: string, v: string) => {
      if (k.includes('comentarios-pendientes')) throw new DOMException('lleno', 'QuotaExceededError')
      real(k, v)
    })
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))
    expect(await enviarComentario(C, evento('sin espacio'))).toBe('sin_guardar')
    expect(leerPendientes().map((e) => e.properties.texto)).toEqual(['sin espacio']) // en la memoria de la app
    vi.stubGlobal('fetch', vi.fn(() => respuesta(200)))
    await enviarPendientes(C)
    expect(leerPendientes()).toEqual([])
    vi.restoreAllMocks()
  })

  it('nunca dice "enviado" si ese comentario no llegó, aunque otro sí', async () => {
    vi.stubGlobal('fetch', vi.fn((_: string, init: RequestInit) => respuesta(String(init.body).includes('"nuevo"') ? 500 : 200)))
    guardarPendiente(evento('viejo'))
    expect(await enviarComentario(C, evento('nuevo'))).toBe('pendiente')
    await enviarPendientes(C)
    expect(leerPendientes().map((e) => e.properties.texto)).toEqual(['nuevo'])
  })

  it('lo guardado dañado no tumba los envíos', async () => {
    localStorage.setItem('ajedrez.v1.comentarios-pendientes', '{"no":"es una lista"}')
    vi.stubGlobal('fetch', vi.fn(() => respuesta(200)))
    expect(leerPendientes()).toEqual([])
    expect(await enviarComentario(C, evento('después del daño'))).toBe('enviado')
  })

  it('si no cabe en el teléfono con las fotos, se quitan las fotos de los más viejos y nunca el texto', () => {
    const foto = 'data:image/jpeg;base64,' + 'A'.repeat(59_000)
    for (let i = 0; i < 25; i++) expect(guardarPendiente(evento(`c${i}`, foto))).toBe(true)
    const p = leerPendientes()
    expect(p.map((e) => e.properties.texto)).toEqual(Array.from({ length: 25 }, (_, i) => `c${i}`))
    expect(p.at(-1)!.properties.foto).toBe(foto) // el más nuevo conserva su foto
    expect(p[0]!.properties.foto_estado).toBe('no_cupo_en_el_telefono')
  })

  it('el respaldo no se lleva los comentarios por mandar', () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('x'))))
    localStorage.setItem('ajedrez.v1.comentarios-pendientes', JSON.stringify([evento('x')]))
    localStorage.setItem('ajedrez.v1.comentarios-id', '"id"')
    const r = JSON.parse(textoDelRespaldo())
    expect(JSON.stringify(r.ajustes ?? {})).not.toContain('comentarios')
  })
})

describe('lo que queda con cada comentario', () => {
  it('el nombre de cada pantalla, por su dirección', () => {
    expect(nombreDePantalla([])).toBe('Inicio')
    expect(nombreDePantalla(['partida'])).toBe('Partida')
    expect(nombreDePantalla(['curso', 'caro-kann-estructuras:b'])).toBe('Página del curso')
    expect(nombreDePantalla(['curso', 'caro-kann-estructuras:b', 'linea', 'v:avance-tal'])).toBe('Lección del curso')
    expect(nombreDePantalla(['curso', 'caro-kann-estructuras:b', 'errores'])).toBe('Errores y trampas')
    expect(nombreDePantalla(['repaso'])).toBe('Repaso de hoy')
  })
  it('la fecha con la hora de aquí', () => {
    expect(fechaLocal(new Date(2026, 11, 5, 13, 4, 9))).toMatch(/^2026-12-05T13:04:09[+-]\d\d:\d\d$/)
  })
})
