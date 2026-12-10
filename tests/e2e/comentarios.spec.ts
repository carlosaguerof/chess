import { writeFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { posthogFalso, vigilarPosthogReal, guardarFoto, capturaComentario, type EventoRecibido, type PosthogFalso } from './_posthog.ts'

/**
 * PostHog y "Enviar un comentario" desde cualquier pantalla (specs/analitica.md, specs/ux.md; 2026-12-05).
 * Ninguna de estas pruebas le manda nada al PostHog de verdad: usan uno de mentira (tests/e2e/_posthog.ts) y lo
 * comprueban.
 */

const CURSO = '/#/curso/caro-kann-estructuras%3Ab'
const TAL = CURSO + '/linea/' + encodeURIComponent('v:avance-tal')
const PARTIDA = '/#/prueba-partida?bot=brisa&color=w&guia=0&tiempo=3%2B0&jugadas=e2e4,e7e5'

const caja = (page: Page) => page.getByTestId('caja-comentario')
const aviso = (page: Page) => page.getByTestId('aviso-comentario')
const leccion = (page: Page) => page.getByTestId('leccion-curso')

/** PostHog ya cargó (en la app, después de `load`). */
const posthogCargado = (page: Page) => page.waitForFunction(() => !!(window as unknown as { __posthogPrueba?: unknown }).__posthogPrueba, undefined, { timeout: 15_000 })

async function abrirDesdeMas(page: Page) {
  await page.getByRole('button', { name: 'Más' }).click()
  await page.getByTestId('mas-comentario').click()
  await expect(caja(page)).toBeVisible()
}

async function escribirYEnviar(page: Page, texto: string) {
  await page.getByTestId('texto-comentario').fill(texto)
  await expect(page.getByTestId('contador-comentario')).toHaveText(`${texto.length}/500`)
  await page.getByTestId('enviar-comentario').click()
  await expect(caja(page)).toBeHidden({ timeout: 15_000 })
  await expect(aviso(page)).toBeVisible()
}

async function comentario(f: PosthogFalso, n = 1): Promise<EventoRecibido> {
  await expect.poll(() => f.comentarios.length, { timeout: 15_000 }).toBe(n)
  return f.comentarios[n - 1]!
}

/** Lo que va siempre con un comentario, venga de donde venga. */
function revisarLoComun(e: EventoRecibido, texto: string) {
  const p = e.properties
  expect(e.event).toBe('comentario_enviado')
  expect(p.texto).toBe(texto)
  expect(String(p.abierto_en)).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/)
  expect(Number.isNaN(Date.parse(e.timestamp))).toBe(false)
  expect(typeof p.pantalla_ruta).toBe('string')
  expect(typeof p.pantalla_nombre).toBe('string')
  expect(p.ajuste_notacion).toBe('figuras')
  expect(String(p.version)).toMatch(/^[0-9a-f]{7,}$|^sin-version$/)
  expect(p.pantalla_ancho).toBeGreaterThan(0)
  expect(p.pantalla_alto).toBeGreaterThan(0)
  // ligado a la grabación: la sesión de PostHog y el enlace a ese momento
  expect(typeof p.$session_id).toBe('string')
  expect(String(p.grabacion_url)).toContain(`/project/1/replay/${String(p.$session_id)}`)
  expect(p.$process_person_profile).toBe(false)
  // la foto de la pantalla, chica
  expect(p.foto_estado).toBe('ok')
  expect(String(p.foto)).toMatch(/^data:image\/jpeg;base64,/)
  expect(String(p.foto).length).toBeLessThanOrEqual(60_000)
}

test.describe('sin llave de PostHog', () => {
  test('"Enviar un comentario" no aparece en ningún lado y no se manda nada', async ({ page }) => {
    const reales = vigilarPosthogReal(page)
    const cualquiera: string[] = []
    page.on('request', (r) => /posthog|ph-falso/i.test(new URL(r.url()).hostname) && cualquiera.push(r.url()))
    await page.goto('/#/')
    await page.getByRole('button', { name: 'Más' }).click()
    await expect(page.getByRole('menu')).toBeVisible()
    await expect(page.getByTestId('mas-comentario')).toHaveCount(0)
    await page.goto(TAL)
    await expect(leccion(page)).toBeVisible()
    await expect(page.getByTestId('abrir-comentario')).toHaveCount(0)
    await page.goto(PARTIDA)
    await expect(page.getByTestId('partida')).toBeVisible()
    await expect(page.getByTestId('abrir-comentario')).toHaveCount(0)
    // sin llave no se mide nada, y "Código fuente y licencias" no lo dice
    await page.goto('/#/licencias')
    await expect(page.getByRole('heading', { name: 'Código fuente y licencias' })).toBeVisible()
    await expect(page.getByTestId('aviso-medicion')).toHaveCount(0)
    await page.waitForTimeout(1500)
    expect(await page.evaluate(() => 'posthog-js cargado: ' + !!(window as unknown as { __posthogPrueba?: unknown }).__posthogPrueba)).toBe('posthog-js cargado: false')
    expect(cualquiera).toEqual([])
    expect(reales).toEqual([])
  })
})

test.describe('con PostHog (de mentira)', () => {
  let f: PosthogFalso
  let reales: string[]
  test.beforeEach(async ({ page }) => {
    f = await posthogFalso(page)
    reales = vigilarPosthogReal(page)
  })
  test.afterEach(() => {
    expect(reales, 'ninguna prueba le habla al PostHog de verdad').toEqual([])
  })

  test('cada cambio de pantalla (#/…) cuenta como una visita, sin recargar', async ({ page }) => {
    await page.goto('/#/')
    await posthogCargado(page)
    await page.evaluate(() => {
      const w = window as unknown as { __vistas: string[]; __posthogPrueba: { on: (n: string, f: (e: { event: string; properties: Record<string, unknown> }) => void) => void } }
      w.__vistas = []
      w.__posthogPrueba.on('eventCaptured', (e) => e.event === '$pageview' && w.__vistas.push(String(e.properties.$current_url)))
    })
    await page.getByRole('link', { name: 'Jugar' }).click()
    await page.getByRole('link', { name: 'Aprender' }).click()
    await page.evaluate(() => (location.hash = '#/ajustes'))
    await expect.poll(() => page.evaluate(() => (window as unknown as { __vistas: string[] }).__vistas.map((u) => new URL(u).hash))).toEqual(['#/bots', '#/cursos', '#/ajustes'])
  })

  test('desde Inicio, en "Más": se abre encima, se escribe y se envía con todo lo de ese momento', async ({ page }, info) => {
    await page.goto('/#/')
    await posthogCargado(page)
    await page.getByRole('button', { name: 'Más' }).click()
    await expect(page.getByTestId('mas-comentario')).toHaveText('Enviar un comentario')
    await capturaComentario(page, info, '01-inicio-mas')
    await page.getByTestId('mas-comentario').click()
    await expect(caja(page)).toBeVisible()
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(caja(page).getByRole('heading')).toHaveText('Enviar un comentario')
    await expect(page.getByTestId('contador-comentario')).toHaveText('0/500')
    await expect(page.getByTestId('enviar-comentario')).toBeDisabled()
    await capturaComentario(page, info, '02-inicio-caja')
    // Esc cierra sin enviar; con texto, un toque fuera no la cierra (lo escrito no se pierde)
    await page.keyboard.press('Escape')
    await expect(caja(page)).toBeHidden()
    await abrirDesdeMas(page)
    await page.getByTestId('texto-comentario').fill('algo')
    await page.mouse.click(5, 5)
    await expect(caja(page)).toBeVisible()
    await expect(page.getByTestId('texto-comentario')).toHaveValue('algo')
    // el contador no pasa de 500
    await page.getByTestId('texto-comentario').fill('x'.repeat(600))
    await expect(page.getByTestId('contador-comentario')).toHaveText('500/500')
    await escribirYEnviar(page, 'El botón Seguir no se ve.')
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'enviado')
    await expect(aviso(page)).toHaveText('Comentario enviado.')
    await capturaComentario(page, info, '03-inicio-enviado')
    const e = await comentario(f)
    revisarLoComun(e, 'El botón Seguir no se ve.')
    expect(e.properties).toMatchObject({ pantalla_ruta: '#/', pantalla_nombre: 'Inicio', abierto_desde: 'mas', dialogo_abierto: [] })
    guardarFoto(e, info, 'foto-inicio')
    // ya llegó: no queda nada pendiente en el teléfono
    expect(await page.evaluate(() => localStorage.getItem('ajedrez.v1.comentarios-pendientes'))).toBe('[]')
  })

  test('desde la página de un curso', async ({ page }, info) => {
    await page.goto(CURSO)
    await posthogCargado(page)
    await abrirDesdeMas(page)
    await capturaComentario(page, info, '04-curso-caja')
    await escribirYEnviar(page, 'Este curso va bien.')
    const e = await comentario(f)
    revisarLoComun(e, 'Este curso va bien.')
    expect(e.properties).toMatchObject({ pantalla_ruta: '#/curso/caro-kann-estructuras%3Ab', pantalla_nombre: 'Página del curso', curso: 'caro-kann-estructuras:b' })
    guardarFoto(e, info, 'foto-curso')
  })

  test('con un diálogo abierto (el paso a paso): el ícono sale encima; Esc cierra solo la caja; queda cuál diálogo era', async ({ page }, info) => {
    await page.goto(`${CURSO}/leer/estructura`)
    await posthogCargado(page)
    await expect(page.getByTestId('abrir-comentario-dialogo')).toHaveCount(0)
    await page.getByTestId('ver-paso-a-paso').first().click()
    const pap = page.getByTestId('paso-a-paso')
    await expect(pap).toBeVisible()
    await page.getByTestId('pap-siguiente').click()
    await expect(pap).toHaveAttribute('data-paso', '2')
    await page.getByTestId('abrir-comentario-dialogo').click()
    await expect(caja(page)).toBeVisible()
    await capturaComentario(page, info, '09-paso-a-paso-caja')
    await page.keyboard.press('Escape')
    await expect(caja(page)).toBeHidden()
    await expect(pap).toBeVisible() // el paso a paso sigue abierto, en su paso
    await expect(pap).toHaveAttribute('data-paso', '2')
    await page.getByTestId('abrir-comentario-dialogo').click()
    await escribirYEnviar(page, 'No entiendo este paso.')
    await expect(pap).toHaveAttribute('data-paso', '2')
    const e = await comentario(f)
    revisarLoComun(e, 'No entiendo este paso.')
    expect(e.properties.abierto_desde).toBe('dialogo')
    expect(String((e.properties.dialogo_abierto as string[])[0])).toContain('paso a paso')
    // el paso a la vista, como dato (revisión del 2026-12-05): el del diálogo y la página de la pieza
    expect(e.properties.paso_a_paso_paso).toMatch(/^2 de \d+$/)
    expect(e.properties.paso_a_paso_tipo).toBe('paso a paso')
    expect(String(e.properties.paso_a_paso_fen)).toMatch(/^[\w/]+ [wb] /)
    expect(e.properties).toMatchObject({ pieza: 'estructura', curso: 'caro-kann-estructuras:b' })
    expect(e.properties.pagina).toMatch(/^1 de \d+$/)
    guardarFoto(e, info, 'foto-paso-a-paso')
    await page.keyboard.press('Escape')
    await expect(pap).toBeHidden()
    await expect(page.getByTestId('abrir-comentario-dialogo')).toHaveCount(0)
  })

  test('desde una lección a media línea: arriba a la derecha; al cerrar, sigue en su jugada', async ({ page }, info) => {
    await page.goto('/#/')
    await page.evaluate(() => localStorage.setItem('ajedrez.v1.curso:caro-kann-estructuras:b', JSON.stringify({ piezas: {}, variantes: {}, errores: {}, enCurso: { linea: 'v:avance-tal', vuelta: 'aprender', ply: 11, fecha: Date.now() } })))
    await page.goto(TAL)
    await page.reload()
    await expect(leccion(page)).toHaveAttribute('data-momento', 'tuTurno', { timeout: 10_000 })
    await expect(leccion(page)).toHaveAttribute('data-ply', '11')
    await posthogCargado(page)
    const fen = await page.getByTestId('tablero').first().getAttribute('data-fen')
    const narracion = await page.getByTestId('narracion').innerText()
    await capturaComentario(page, info, '05-leccion-barra')
    await page.getByTestId('abrir-comentario').click()
    await expect(caja(page)).toBeVisible()
    await capturaComentario(page, info, '06-leccion-caja')
    await page.getByTestId('cerrar-comentario').click()
    await expect(caja(page)).toBeHidden()
    // regresas exactamente a donde estabas
    await expect(leccion(page)).toHaveAttribute('data-ply', '11')
    await expect(leccion(page)).toHaveAttribute('data-momento', 'tuTurno')
    await expect(page.getByTestId('tablero').first()).toHaveAttribute('data-fen', fen!)
    expect(await page.getByTestId('narracion').innerText()).toBe(narracion)
    await page.getByTestId('abrir-comentario').click()
    await escribirYEnviar(page, 'No entiendo esta flecha.')
    await expect(leccion(page)).toHaveAttribute('data-ply', '11')
    const e = await comentario(f)
    revisarLoComun(e, 'No entiendo esta flecha.')
    expect(e.properties).toMatchObject({
      pantalla_nombre: 'Lección del curso',
      abierto_desde: 'barra',
      curso: 'caro-kann-estructuras:b',
      leccion: 'v:avance-tal',
      vuelta: 'aprender',
      momento: 'tuTurno',
      ply: 11,
      lado: 'negras',
      fen,
    })
    expect(e.properties.jugadas).toHaveLength(11)
    expect(String(e.properties.jugadas_en_pantalla)).toMatch(/^1\.e4 c6 2\.d4 d5 3\.e5 ♗f5/)
    expect(String(e.properties.narracion).length).toBeGreaterThan(0)
    guardarFoto(e, info, 'foto-leccion')
  })

  test('desde una partida: arriba a la derecha; con la caja abierta, el reloj se detiene', async ({ page }, info) => {
    await page.goto(PARTIDA)
    await expect(page.getByTestId('partida')).toBeVisible()
    await posthogCargado(page)
    const reloj = page.getByTestId('reloj-yo')
    // mi reloj corre (es mi turno)
    const t0 = await reloj.innerText()
    await expect.poll(() => reloj.innerText(), { timeout: 5000 }).not.toBe(t0)
    await capturaComentario(page, info, '07-partida-barra')
    await page.getByTestId('abrir-comentario').click()
    await expect(caja(page)).toBeVisible()
    await page.waitForTimeout(300)
    const t1 = await reloj.innerText()
    await page.waitForTimeout(2200)
    expect(await reloj.innerText(), 'con la caja abierta, el reloj no corre').toBe(t1)
    await capturaComentario(page, info, '08-partida-caja')
    await page.getByTestId('cerrar-comentario').click()
    await expect(caja(page)).toBeHidden()
    await expect.poll(() => reloj.innerText(), { timeout: 5000 }).not.toBe(t1)
    await expect(page.getByTestId('partida')).toHaveAttribute('data-jugadas', 'e4 e5')
    await page.getByTestId('abrir-comentario').click()
    await escribirYEnviar(page, 'El bot tarda.')
    const e = await comentario(f)
    revisarLoComun(e, 'El bot tarda.')
    expect(e.properties).toMatchObject({ pantalla_nombre: 'Partida', abierto_desde: 'barra', bot: 'brisa', lado: 'blancas', jugadas: ['e4', 'e5'], tiempo: '3+0' })
    expect(String(e.properties.fen)).toContain('4p3/4P3')
    guardarFoto(e, info, 'foto-partida')
  })

  test('sin internet: se guarda en el teléfono y sale al volver, también tras cerrar la app', async ({ page, context }) => {
    await page.goto('/#/')
    await posthogCargado(page)
    await page.waitForTimeout(2000) // la librería de la foto ya bajó
    await context.setOffline(true)
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'Uno, sin internet.')
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'sin_internet')
    await expect(aviso(page)).toHaveText('Sin internet: tu comentario se guardó y se enviará cuando haya internet.')
    expect(f.comentarios).toHaveLength(0)
    const pendientes = () => page.evaluate(() => JSON.parse(localStorage.getItem('ajedrez.v1.comentarios-pendientes') ?? '[]').length as number)
    expect(await pendientes()).toBe(1)
    // vuelve el internet: sale solo
    await context.setOffline(false)
    const e = await comentario(f)
    expect(e.properties.texto).toBe('Uno, sin internet.')
    await expect.poll(pendientes).toBe(0)
    // otro, sin internet, y la app se cierra antes de que vuelva
    await context.setOffline(true)
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'Dos, y cierro la app.')
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'sin_internet')
    await page.close()
    await context.setOffline(false)
    const otra = await context.newPage()
    await otra.goto('/#/')
    const e2 = await comentario(f, 2)
    expect(e2.properties.texto).toBe('Dos, y cierro la app.')
    // el que llega tarde cae en su momento: la hora en que se escribió
    expect(Date.parse(e2.timestamp)).toBeLessThan(Date.now() - 500)
  })

  test('el aviso de un comentario lento no sale encima de la caja del siguiente, ni en su lugar', async ({ page }) => {
    f.modo = 'lento'
    f.demora = 4000
    await page.goto('/#/')
    await posthogCargado(page)
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'Primero, lento.')
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'enviando')
    // el aviso nunca sale en la foto: va marcado como parte del comentario
    await expect(aviso(page)).toHaveAttribute('data-comentario', '')
    await abrirDesdeMas(page)
    await expect(caja(page)).toBeVisible()
    await expect(aviso(page)).toHaveCount(0)
    await expect.poll(() => f.comentarios.length, { timeout: 10_000 }).toBe(1) // el primero llegó con la caja abierta…
    // …y su resultado no sale encima (se mira al instante: el aviso se va solo, y esperar a que no esté no prueba nada)
    for (let k = 0; k < 6; k++) {
      expect(await aviso(page).count(), 'ningún aviso encima de la caja abierta').toBe(0)
      await page.waitForTimeout(250)
    }
    // si esa caja se cierra sin enviar, el resultado del primero sí sale (no se pierde)
    await page.getByTestId('cerrar-comentario').click()
    await expect(caja(page)).toBeHidden()
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'enviado')
    f.modo = 'ok'
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'Segundo.')
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'enviado')
    expect(f.comentarios.map((e) => e.properties.texto)).toEqual(['Primero, lento.', 'Segundo.'])
  })

  test('si PostHog lo rechaza (no por tamaño): el aviso lo dice y el comentario se queda guardado con su foto', async ({ page }) => {
    f.modo = 'rechaza'
    await page.goto('/#/')
    await posthogCargado(page)
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'Me rechazan.')
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'rechazado')
    const guardado = await page.evaluate(() => JSON.parse(localStorage.getItem('ajedrez.v1.comentarios-pendientes') ?? '[]'))
    expect(guardado).toHaveLength(1)
    expect(guardado[0].properties.texto).toBe('Me rechazan.')
    expect(guardado[0].properties.foto_estado).toBe('ok')
    expect(String(guardado[0].properties.foto)).toMatch(/^data:image\/jpeg;base64,/)
    expect(guardado[0].rechazos).toBe(1)
  })

  // ---- segunda revisión (2026-12-05, nota 4) ----

  test('si PostHog tarda más de 8 s: el aviso dice que está tardando, y luego que llegó; llega una sola vez', async ({ page }) => {
    test.slow()
    f.decidir = (t) => (t === 'Muy lento.' ? { demora: 10_000 } : undefined)
    await page.goto('/#/')
    await posthogCargado(page)
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'Muy lento.')
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'enviando')
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'tardando', { timeout: 10_000 })
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'enviado', { timeout: 10_000 })
    await page.waitForTimeout(500)
    expect(f.comentarios.map((e) => e.properties.texto)).toEqual(['Muy lento.'])
  })

  test('si mandas otro mientras el anterior sale y el anterior termina mal, se dice; el aviso de cuidado no es verde', async ({ page }) => {
    f.decidir = (t) => (t === 'El primero.' ? { demora: 3000, estado: 403 } : undefined)
    await page.goto('/#/')
    await posthogCargado(page)
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'El primero.')
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'El segundo.')
    // el segundo espera a que salga el primero (uno a la vez); el primero termina mal: se dice, y se queda a la vista
    await expect(aviso(page)).toContainText('comentario anterior', { timeout: 8000 })
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'rechazado')
    // el borde, del color de cuidado (no el verde de "enviado")
    expect(await aviso(page).evaluate((el) => getComputedStyle(el).borderLeftColor)).toBe('rgb(224, 176, 76)')
    await page.waitForTimeout(1000)
    await expect(aviso(page)).toContainText('comentario anterior')
    // y luego, el del último
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'enviado', { timeout: 8000 })
    expect(f.comentarios.map((e) => e.properties.texto)).toEqual(['El segundo.'])
  })

  test('al cambiar de pantalla con la caja abierta (Atrás), la caja se cierra y lo escrito se queda de borrador', async ({ page }) => {
    await page.goto('/#/')
    await posthogCargado(page)
    await page.evaluate(() => void (location.hash = '#/licencias'))
    await expect(page.getByRole('heading', { name: 'Código fuente y licencias' })).toBeVisible()
    await abrirDesdeMas(page)
    await caja(page).getByTestId('texto-comentario').fill('A medio escribir.')
    await page.evaluate(() => history.back())
    await expect(page).not.toHaveURL(/#\/licencias/)
    await expect(caja(page)).toBeHidden()
    expect(f.comentarios).toHaveLength(0)
    await abrirDesdeMas(page)
    await expect(caja(page).getByTestId('texto-comentario')).toHaveValue('A medio escribir.')
    await page.getByTestId('enviar-comentario').click()
    const e = await comentario(f)
    expect(e.properties).toMatchObject({ texto: 'A medio escribir.', pantalla_nombre: 'Inicio' })
    // ya enviado, la caja siguiente sale vacía
    await abrirDesdeMas(page)
    await expect(caja(page).getByTestId('texto-comentario')).toHaveValue('')
  })

  test('el paso a la vista, como dato, también en La idea, el Repaso y Errores y trampas', async ({ page }) => {
    await page.goto(`${CURSO}/leer/idea`)
    await posthogCargado(page)
    for (const [ruta, pieza] of [
      ['/leer/idea', 'idea'],
      ['/leer/repaso', 'repaso'],
    ] as const) {
      await page.goto(CURSO + ruta)
      await expect(page.getByTestId(`pieza-${pieza}`)).toBeVisible()
      const antes = f.comentarios.length
      await abrirDesdeMas(page)
      await escribirYEnviar(page, `En ${pieza}.`)
      const e = await comentario(f, antes + 1)
      expect(e.properties).toMatchObject({ curso: 'caro-kann-estructuras:b', pieza })
      expect(e.properties.pagina).toMatch(/^1 de \d+$/)
    }
    await page.goto(CURSO + '/errores')
    await expect(page.getByTestId('pieza-errores')).toBeVisible()
    const antes = f.comentarios.length
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'En errores.')
    const e = await comentario(f, antes + 1)
    expect(e.properties).toMatchObject({ curso: 'caro-kann-estructuras:b', pieza: 'errores' })
    expect(e.properties.errores_hechos).toMatch(/^\d+ de \d+$/)
  })

  test('foto tardía: si la librería de la foto tarda, foto_tarde_ms lo dice, y el aviso "Enviando…" no sale en la foto', async ({ page }) => {
    // la referencia: Inicio con la librería ya lista (sin aviso a la vista al tomar la foto)
    await page.goto('/#/')
    await posthogCargado(page)
    await page.waitForFunction(() => performance.getEntriesByType('resource').some((r) => r.name.includes('html2canvas')))
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'Referencia.')
    const ref = await comentario(f)
    expect(ref.properties.foto_estado).toBe('ok')
    expect(ref.properties.foto_tarde_ms).toBeUndefined()
    // ahora, con la librería tardando 3 s: la caja se abre y se envía antes de que cargue
    await page.route('**/*html2canvas*', async (r) => {
      await new Promise((ok) => setTimeout(ok, 3000))
      await r.continue()
    })
    await page.reload()
    await posthogCargado(page)
    await abrirDesdeMas(page)
    await escribirYEnviar(page, 'Tardía.')
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'enviando')
    const zona = await aviso(page).boundingBox()
    const e = await comentario(f, 2)
    expect(e.properties.foto_estado).toBe('ok')
    expect(Number(e.properties.foto_tarde_ms)).toBeGreaterThan(1000)
    // mirando las dos fotos: donde estaba el aviso, la tardía se ve igual que la de referencia
    const diferencia = await page.evaluate(
      async ({ a, b, r }) => {
        const cargar = (src: string) => new Promise<HTMLImageElement>((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src })
        const [ia, ib] = await Promise.all([cargar(a), cargar(b)])
        const k = ia.width / window.innerWidth
        const x = Math.round(r.x * k), y = Math.round(r.y * k), w = Math.round(r.width * k), h = Math.round(r.height * k)
        const pixeles = (i: HTMLImageElement) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d')!; g.drawImage(i, 0, 0); return g.getImageData(x, y, w, h).data }
        const pa = pixeles(ia), pb = pixeles(ib)
        let suma = 0
        for (let j = 0; j < pa.length; j += 4) suma += Math.abs(pa[j]! - pb[j]!) + Math.abs(pa[j + 1]! - pb[j + 1]!) + Math.abs(pa[j + 2]! - pb[j + 2]!)
        return suma / (pa.length / 4) / 3
      },
      { a: String(ref.properties.foto), b: String(e.properties.foto), r: zona! },
    )
    expect(diferencia, 'el aviso no sale en la foto (diferencia media por canal, 0 a 255)').toBeLessThan(6)
  })

  test('la foto es idéntica a lo que se veía, sin el ícono: en la partida y en la lección nada se recorre', async ({ page }) => {
    /**
     * Compara la foto con una captura de la pantalla tomada justo antes, con el ícono escondido (lo que se veía, sin él),
     * en cada zona: diferencia media por canal, de 0 a 255. Si el ícono se quitara en lugar de esconderse, lo demás de la
     * barra se recorre y la zona deja de coincidir (detalles de la tercera revisión, 2026-12-09).
     */
    async function compararZonas(selectores: string[], n: number) {
      await page.waitForFunction(() => performance.getEntriesByType('resource').some((r) => r.name.includes('html2canvas')))
      const zonas = await Promise.all(selectores.map(async (s) => (await page.locator(s).first().boundingBox())!))
      const estilo = await page.addStyleTag({ content: '.boton-comentario { visibility: hidden !important; }' })
      const pantalla = (await page.screenshot()).toString('base64')
      await estilo.evaluate((e) => (e as HTMLElement).remove())
      await page.getByTestId('abrir-comentario').click()
      await escribirYEnviar(page, `Foto ${n}.`)
      const e = await comentario(f, n)
      expect(e.properties.foto_estado).toBe('ok')
      return page.evaluate(
        async ({ foto, pantalla, zonas }) => {
          const cargar = (src: string) => new Promise<HTMLImageElement>((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src })
          const [a, b] = await Promise.all([cargar(foto), cargar(`data:image/png;base64,${pantalla}`)])
          // las dos, al tamaño de la foto
          const pixeles = (i: HTMLImageElement) => { const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const g = c.getContext('2d')!; g.drawImage(i, 0, 0, a.width, a.height); return g }
          const ga = pixeles(a), gb = pixeles(b)
          const k = a.width / window.innerWidth
          // en cuadritos de unos 8 puntos: el dibujo de las letras de la librería no es idéntico al del navegador, pero
          // algo recorrido sí cambia el promedio de cada cuadrito
          const lado = Math.max(2, Math.round(8 * k))
          return zonas.map((r) => {
            const x = Math.round(r.x * k), y = Math.round(r.y * k), w = Math.max(lado, Math.round(r.width * k)), h = Math.max(lado, Math.round(r.height * k))
            const pa = ga.getImageData(x, y, w, h).data, pb = gb.getImageData(x, y, w, h).data
            let suma = 0, cuadritos = 0
            for (let cy = 0; cy + lado <= h; cy += lado)
              for (let cx = 0; cx + lado <= w; cx += lado) {
                for (let canal = 0; canal < 3; canal++) {
                  let sa = 0, sb = 0
                  for (let yy = cy; yy < cy + lado; yy++) for (let xx = cx; xx < cx + lado; xx++) { const j = (yy * w + xx) * 4 + canal; sa += pa[j]!; sb += pb[j]! }
                  suma += Math.abs(sa - sb) / (lado * lado)
                }
                cuadritos++
              }
            return Math.round((suma / cuadritos / 3) * 10) / 10
          })
        },
        { foto: String(e.properties.foto), pantalla, zonas },
      )
    }

    // la partida: el reloj del rival (a la izquierda del ícono) y el lugar del ícono
    await page.goto(PARTIDA)
    await expect(page.getByTestId('partida')).toBeVisible()
    await posthogCargado(page)
    const enPartida = await compararZonas(['[data-testid="reloj-rival"]', '[data-testid="abrir-comentario"]'], 1)
    console.log(`[foto contra pantalla] partida: reloj del rival ${enPartida[0]}, lugar del ícono ${enPartida[1]}`)
    // la lección a media línea: la barra de arriba y el lugar del ícono
    await page.goto(TAL)
    await expect(leccion(page)).toHaveAttribute('data-momento', /.+/, { timeout: 10_000 })
    await posthogCargado(page)
    const enLeccion = await compararZonas(['.leccion-curso .partida-arriba', '[data-testid="abrir-comentario"]'], 2)
    console.log(`[foto contra pantalla] lección: barra de arriba ${enLeccion[0]}, lugar del ícono ${enLeccion[1]}`)
    for (const d of [...enPartida, ...enLeccion]) expect(d, 'la foto coincide con la pantalla (diferencia media por canal, 0 a 255)').toBeLessThan(14)
  })

  test('"Código fuente y licencias" dice que la app mide su uso y graba las visitas', async ({ page }) => {
    await page.goto('/#/licencias')
    await expect(page.getByTestId('aviso-medicion')).toHaveText(
      'Esta app mide su uso y graba las visitas con PostHog, sin saber quién eres: no hay cuentas ni se pide ningún dato. Lo que escribes en «Enviar un comentario» le llega a quien hace esta app, con lo que había en la pantalla.',
    )
  })

  test('con PostHog bloqueado o caído: la app funciona igual y el comentario se queda guardado', async ({ page }) => {
    f.modo = 'caido'
    await page.goto('/#/')
    await page.getByRole('link', { name: 'Jugar' }).click()
    await expect(page.getByRole('button', { name: /^Jugar/ }).last()).toBeVisible()
    await page.goto(TAL)
    await expect(leccion(page)).toHaveAttribute('data-momento', 'intro')
    await page.getByTestId('empezar-vuelta').click()
    await expect(leccion(page)).not.toHaveAttribute('data-momento', 'intro')
    await page.getByTestId('abrir-comentario').click()
    await escribirYEnviar(page, 'PostHog caído.')
    await expect(aviso(page)).toHaveAttribute('data-resultado', 'pendiente')
    expect(f.comentarios).toHaveLength(0)
    // PostHog vuelve: sale solo (al volver a la app, o a los 30 s)
    f.modo = 'ok'
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    const e = await comentario(f)
    expect(e.properties.texto).toBe('PostHog caído.')
  })
})

/**
 * Las capturas a 390 de ancho hechas en la Air (Chromium con pantalla de iPhone), para revisar sin esperar a GitHub:
 * `npx playwright test --project=escritorio --grep @capturas tests/e2e/comentarios.spec.ts`. Las del iPhone de verdad
 * (WebKit) salen de la corrida de GitHub, en iphone/.
 */
test.describe('capturas a 390 (Chromium) @capturas', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
  test('dónde se abre y la caja, en cada tipo de pantalla', async ({ page }, info) => {
    test.skip(info.project.name !== 'escritorio', 'el perfil del iPhone ya es de 390')
    const f = await posthogFalso(page)
    const dir = 'iterations/v5/capturas/comentarios/chromium-390'
    const foto = (nombre: string) => page.screenshot({ path: `${dir}/${nombre}.png` })
    const guardar = (e: EventoRecibido, nombre: string) => {
      const m = /^data:image\/jpeg;base64,(.+)$/.exec(String(e.properties.foto ?? ''))
      if (m) writeFileSync(`${dir}/${nombre}.jpg`, Buffer.from(m[1]!, 'base64'))
    }
    await page.goto('/#/')
    await posthogCargado(page)
    await page.getByRole('button', { name: 'Más' }).click()
    await foto('01-inicio-mas')
    await page.getByTestId('mas-comentario').click()
    await foto('02-inicio-caja')
    await page.getByTestId('texto-comentario').fill('El botón Seguir no se ve.')
    await page.getByTestId('enviar-comentario').click()
    await expect(aviso(page)).toBeVisible()
    await foto('03-inicio-enviado')
    guardar(await comentario(f), 'foto-inicio')
    await page.goto(CURSO)
    await abrirDesdeMas(page)
    await foto('04-curso-caja')
    await page.goto('/#/')
    await page.evaluate(() => localStorage.setItem('ajedrez.v1.curso:caro-kann-estructuras:b', JSON.stringify({ piezas: {}, variantes: {}, errores: {}, enCurso: { linea: 'v:avance-tal', vuelta: 'aprender', ply: 11, fecha: Date.now() } })))
    await page.goto(TAL)
    await page.reload()
    await expect(leccion(page)).toHaveAttribute('data-momento', 'tuTurno', { timeout: 10_000 })
    await foto('05-leccion-barra')
    await page.getByTestId('abrir-comentario').click()
    await foto('06-leccion-caja')
    await page.getByTestId('texto-comentario').fill('No entiendo esta flecha.')
    await page.getByTestId('enviar-comentario').click()
    guardar(await comentario(f, 2), 'foto-leccion')
    // el aviso de "enviado" dura 5 s y taparía la barra de arriba de la partida
    await expect(aviso(page)).toBeHidden({ timeout: 8_000 })
    await page.goto(PARTIDA)
    await expect(page.getByTestId('partida')).toBeVisible()
    await foto('07-partida-barra')
    await page.getByTestId('abrir-comentario').click()
    await foto('08-partida-caja')
    await page.getByTestId('cerrar-comentario').click()
    await page.goto(`${CURSO}/leer/estructura`)
    await page.getByTestId('ver-paso-a-paso').first().click()
    await expect(page.getByTestId('paso-a-paso')).toBeVisible()
    await foto('09-paso-a-paso-icono')
    await page.getByTestId('abrir-comentario-dialogo').click()
    await foto('10-paso-a-paso-caja')
  })
})
