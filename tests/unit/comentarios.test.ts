import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { instalarLocalStorage } from './memoria-navegador.ts'
import { CLAVE_PENDIENTES, ESPERA_RECHAZO, MAX_GUARDADO, MAX_RECHAZOS, apartar, enviarComentario, enviarPendientes, guardarPendiente, leerPendientes, idNuevo, soltar, type EventoComentario } from '../../src/comentarios/pendientes.ts'
import { guardar, leer } from '../../src/estado/almacen.ts'
import { nombreDePantalla, fechaLocal } from '../../src/comentarios/contexto.ts'
import { cursoNuevo } from '../../src/curso/datos.ts'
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

  // ---- revisión del 2026-12-05 ----

  it('mientras la caja arma y manda un comentario, los reintentos no lo tocan: sale una sola vez, con su foto', async () => {
    const mandados: string[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn((_: string, init: RequestInit) => {
        const b = JSON.parse(String(init.body))
        mandados.push(`${b.uuid}:${b.properties.foto_estado}`)
        return respuesta(200)
      }),
    )
    // la caja guarda la copia sin foto al tocar "Enviar" y la aparta mientras dibuja la foto
    const base = evento('sin foto todavía')
    apartar(base.uuid)
    guardarPendiente(base)
    await enviarPendientes(C) // el reintento de cada 30 s cae justo ahí
    expect(mandados).toEqual([])
    const completo = { ...base, properties: { ...base.properties, foto: 'data:image/jpeg;base64,AAAA', foto_estado: 'ok' } }
    expect(await enviarComentario(C, completo)).toBe('enviado')
    soltar(base.uuid)
    await enviarPendientes(C)
    expect(mandados).toEqual([`${base.uuid}:ok`])
    expect(leerPendientes()).toEqual([])
  })

  it('de lo guardado solo se borra la copia que llegó: si ya hay una más completa, se queda', async () => {
    let soltarFetch: (r: Response) => void = () => undefined
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((r) => (soltarFetch = r))))
    const base = evento('copia vieja')
    guardarPendiente(base)
    const mandando = enviarPendientes(C) // se manda la copia sin foto…
    await Promise.resolve()
    const completo = { ...base, copia: 1, properties: { ...base.properties, foto: 'data:image/jpeg;base64,AAAA', foto_estado: 'ok' } }
    guardarPendiente(completo) // …y mientras tanto queda guardada la completa
    soltarFetch(new Response('{"status":1}', { status: 200 }))
    await mandando
    expect(leerPendientes().map((e) => e.properties.foto_estado)).toEqual(['ok'])
  })

  it('un rechazo que no es por tamaño no quita la foto; a los 5 se deja de intentar, y el texto sigue guardado', async () => {
    const f = vi.fn(() => respuesta(403))
    vi.stubGlobal('fetch', f)
    vi.useFakeTimers({ toFake: ['Date'] })
    const e = evento('rechazado', 'data:image/jpeg;base64,AAAA')
    expect(await enviarComentario(C, e)).toBe('rechazado')
    await enviarPendientes(C) // al instante (como el envío que sigue al de la caja): no se vuelve a intentar todavía
    expect(f).toHaveBeenCalledTimes(1)
    for (let i = 0; i < 8; i++) {
      vi.setSystemTime(Date.now() + ESPERA_RECHAZO)
      await enviarPendientes(C)
    }
    vi.useRealTimers()
    expect(f).toHaveBeenCalledTimes(MAX_RECHAZOS)
    const [g] = leerPendientes()
    expect(g!.properties).toMatchObject({ texto: 'rechazado', foto: 'data:image/jpeg;base64,AAAA', foto_estado: 'ok' })
    expect(g!.rechazos).toBe(MAX_RECHAZOS)
    // lo que se manda nunca lleva el conteo
    expect(JSON.parse(String((f.mock.calls[0] as unknown as [string, RequestInit])[1].body))).not.toHaveProperty('rechazos')
  })

  it('si a lo guardado le quitaron la foto mientras se mandaba la completa, al llegar esta se borran las dos: no sale otra vez', async () => {
    const mandados: string[] = []
    let soltarFetch: (r: Response) => void = () => undefined
    vi.stubGlobal(
      'fetch',
      vi.fn((_: string, init: RequestInit) => {
        const b = JSON.parse(String(init.body))
        mandados.push(`${b.properties.texto}:${b.properties.foto ? 'foto' : '-'}`)
        return mandados.length === 1 ? new Promise<Response>((r) => (soltarFetch = r)) : respuesta(200)
      }),
    )
    const foto = 'data:image/jpeg;base64,' + 'A'.repeat(59_000)
    for (let i = 0; i < 4; i++) guardarPendiente(evento(`x${i}`, foto))
    const mandando = enviarPendientes(C) // sale x0, con su foto…
    await Promise.resolve()
    guardarPendiente(evento('nuevo', foto)) // …y con el nuevo, la cola se pasa del tope: a x0 guardado le quitan la foto
    expect(leerPendientes()[0]!.properties.foto_estado).toBe('no_cupo_en_el_telefono')
    soltarFetch(new Response('{"status":1}', { status: 200 }))
    await mandando
    await enviarPendientes(C)
    expect(mandados.filter((m) => m.startsWith('x0'))).toEqual(['x0:foto'])
    expect(leerPendientes()).toEqual([])
  })

  it('la copia completa que no cupo en el teléfono: se manda esa (no la del toque), y el aviso no dice "sin guardar"', async () => {
    const m = instalarLocalStorage()
    const setItem = localStorage.setItem.bind(localStorage)
    // cabe la copia del toque, pero no la completa (ni sin su foto: trae más datos)
    localStorage.setItem = (k: string, v: string) => {
      if (k === CLAVE_PENDIENTES && v.length > 400) throw new DOMException('lleno', 'QuotaExceededError')
      setItem(k, v)
    }
    const base = evento('del toque')
    expect(guardarPendiente(base)).toBe(true)
    const completo = { ...base, copia: 1, properties: { ...base.properties, sesion: 'x'.repeat(500), foto: 'data:image/jpeg;base64,AAAA', foto_estado: 'ok' } }
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))
    expect(await enviarComentario(C, completo)).toBe('pendiente')
    expect(leerPendientes()).toHaveLength(1)
    expect(leerPendientes()[0]!.copia).toBe(1)
    const mandados: string[] = []
    vi.stubGlobal('fetch', vi.fn((_: string, init: RequestInit) => (mandados.push(JSON.parse(String(init.body)).properties.foto_estado), respuesta(200))))
    await enviarPendientes(C)
    await enviarPendientes(C)
    expect(mandados).toEqual(['ok'])
    expect(leerPendientes()).toEqual([])
    expect(m.get(CLAVE_PENDIENTES)).toBe('[]')
  })

  it('con la cola llena, el avance se sigue guardando', () => {
    // un almacenamiento como el de Safari: unos 5 MB, que en caracteres (dos bytes cada uno) son 2.5 millones
    const TOPE = 2_500_000
    const m = instalarLocalStorage()
    const ocupado = () => [...m].reduce((n, [k, v]) => n + k.length + v.length, 0)
    const setItem = localStorage.setItem.bind(localStorage)
    localStorage.setItem = (k: string, v: string) => {
      if (ocupado() - (m.get(k)?.length ?? 0) + v.length > TOPE) throw new DOMException('lleno', 'QuotaExceededError')
      setItem(k, v)
    }
    // el avance de Carlos ya ocupa mucho
    guardar('progreso', 'x'.repeat(2_000_000))
    // 30 comentarios con foto, sin internet
    const foto = 'data:image/jpeg;base64,' + 'A'.repeat(59_000)
    for (let i = 0; i < 30; i++) guardarPendiente(evento(`c${i}`, foto))
    expect(localStorage.getItem(CLAVE_PENDIENTES)!.length).toBeLessThanOrEqual(MAX_GUARDADO)
    expect(leerPendientes()).toHaveLength(30) // el texto de todos
    // y el avance crece y se guarda
    guardar('progreso', 'y'.repeat(2_200_000))
    expect(leer('progreso', '').length).toBe(2_200_000)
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
  it('la lección de un curso nuevo se llama igual por sus dos direcciones (detalles de la tercera revisión)', () => {
    expect(nombreDePantalla(['leccion', 'caro-kann-estructuras:b', '0'])).toBe('Lección del curso')
    expect(nombreDePantalla(['leccion', 'italiana:w', '2'])).toBe('Lección del curso')
    // la lección de antes (un curso que no es de los nuevos) sigue siendo "Lección"
    expect(nombreDePantalla(['leccion', 'curso-de-antes', '0'])).toBe('Lección')
  })
  it('un nombre heredado de los objetos no es un curso nuevo (revisión de los detalles, 2026-12-10)', () => {
    for (const nombre of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
      expect(cursoNuevo(nombre), nombre).toBeUndefined()
      expect(nombreDePantalla(['leccion', nombre, '0'])).toBe('Lección')
    }
  })
  it('la fecha con la hora de aquí', () => {
    expect(fechaLocal(new Date(2026, 11, 5, 13, 4, 9))).toMatch(/^2026-12-05T13:04:09[+-]\d\d:\d\d$/)
  })
})
