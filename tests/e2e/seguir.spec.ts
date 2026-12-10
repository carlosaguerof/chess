import { expect, test, type Page } from '@playwright/test'
import { Chess } from 'chess.js'
import { obligatorias, troncoDelCurso } from '../../src/curso/datos.ts'
import { cambiarNotacion, mostrarTexto } from '../../src/ajedrez/mostrar.ts'
import { abrirInicioCon, cursosTerminados, enTurno, ESTADOS, NOMBRES_LARGOS, nombresPosibles, nuevoDe, ORDEN, otros } from './_seguir.ts'

/**
 * "Seguir aprendiendo" en Inicio, la opción E (Carlos, 2026-12-04; `specs/aprender.md`, "Seguir"): una tarjeta con el
 * curso en el que voy ("Tu curso: …" y "Paso N de M"), la barra de su avance, el tablero chico con la lección que toca
 * y el botón verde grande. Un toque y caes en lo siguiente que toca, sin pasar por Aprender: con el avance vacío, con la
 * Caro-Kann a medias, con un curso terminado, con Otras defensas contra 1.e4 en turno y con todo terminado. Nada de la
 * tarjeta brinca al cambiar el paso, y su texto cabe a 360 de ancho.
 */

/** Los nombres como se ven con "Notación: Letras" en Ajustes (Nf3, O-O); de regreso a figuras al terminar. */
function conLetras(ns: string[]): string[] {
  cambiarNotacion('letras')
  const r = ns.map((n) => mostrarTexto(n))
  cambiarNotacion('figuras')
  return r
}

/** La posición tras estas jugadas (SAN inglés), como la escribe el tablero en `data-fen`. */
const fenTras = (jugadas: string[]) => {
  const c = new Chess()
  for (const s of jugadas) c.move(s)
  return c.fen()
}

const boton = (page: Page) => page.getByTestId('seguir-inicio')
const tablero = (page: Page) => page.getByTestId('seguir-tablero')
const enc = encodeURIComponent

/** El tablero de la tarjeta: la posición, desde qué lado y la última jugada marcada (dos casillas). */
async function esperarTablero(page: Page, jugadas: string[], orientacion: 'white' | 'black') {
  await expect(tablero(page)).toHaveAttribute('data-fen', fenTras(jugadas))
  await expect(tablero(page)).toHaveAttribute('data-orientacion', orientacion)
  await expect(tablero(page).locator('square.last-move')).toHaveCount(2)
}

/** "Paso N de M" y la barra: hechos entre M, y su ancho cuadra. */
async function esperarCuenta(page: Page, texto: string, hechos: number, m: number) {
  await expect(page.getByTestId('seguir-cuenta')).toHaveText(texto)
  const barra = page.getByTestId('seguir-barra')
  await expect(barra).toHaveAttribute('data-hechos', String(hechos))
  await expect(barra).toHaveAttribute('data-m', String(m))
  const [lleno, total] = await barra.evaluate((b) => [(b.firstElementChild as HTMLElement).getBoundingClientRect().width, b.getBoundingClientRect().width])
  expect(Math.abs(lleno - (total * hechos) / m)).toBeLessThanOrEqual(1.5)
}

test.describe('Seguir aprendiendo en Inicio', () => {
  test('es lo primero de Inicio; debajo, el Repaso de hoy y al final Jugar; un solo botón verde grande y sin Refuerza', async ({ page }) => {
    await abrirInicioCon(page, ESTADOS.vacio)
    await expect(page.locator('.inicio > :not(.solo-lectores)').first()).toHaveAttribute('data-testid', 'tarjeta-seguir')
    const y = async (id: string) => (await page.getByTestId(id).boundingBox())!.y
    expect(await y('tarjeta-seguir')).toBeLessThan(await y('repaso-hoy'))
    expect(await y('repaso-hoy')).toBeLessThan(await y('fila-jugar'))
    await expect(page.locator('.inicio > *').last()).toHaveAttribute('data-testid', 'fila-jugar')
    // la acción principal es una sola ("Pantalla limpia", regla 1): el botón de la tarjeta; Jugar, gris y chico
    await expect(page.locator('.inicio .boton.primario.grande')).toHaveCount(1)
    await expect(page.getByTestId('tarjeta-seguir').locator('.boton.primario.grande')).toHaveCount(1)
    await expect(boton(page)).toHaveText('Seguir aprendiendo')
    await expect(page.getByTestId('jugar-recomendado')).toHaveClass(/secundario/)
    await expect(page.getByTestId('jugar-recomendado')).not.toHaveClass(/grande/)
    // la fila de Jugar: el bot, su nivel y el enlace a escoger otro; sin su frase
    await expect(page.getByTestId('fila-jugar')).toContainText('Brisa 700')
    await expect(page.getByTestId('fila-jugar').getByRole('link', { name: 'Escoger otro bot o color' })).toHaveAttribute('href', '#/bots')
    expect(
      await page
        .getByTestId('fila-jugar')
        .locator('img')
        .first()
        .evaluate((i) => Math.round(i.getBoundingClientRect().width)),
    ).toBe(52)
    // Refuerza salió de Inicio: vive en Aprender
    await expect(page.getByTestId('ir-refuerza')).toHaveCount(0)
  })

  test('con el avance vacío: Tu curso: Defensa Caro-Kann, Paso 1 de M, La idea con su tablero, y un toque la abre', async ({ page }) => {
    await abrirInicioCon(page, ESTADOS.vacio)
    const ck = nuevoDe('caro-kann:b')
    const m = obligatorias(ck).length + 4
    await expect(page.getByTestId('seguir-curso')).toHaveText('Tu curso: Defensa Caro-Kann')
    await esperarCuenta(page, `Paso 1 de ${m}`, 0, m)
    await expect(page.getByTestId('seguir-paso')).toHaveText('La idea')
    // una pieza para leer: sin "Lección" y sin frase; el tablero de La idea, desde negras
    await expect(page.locator('.seguir-tipo')).toHaveCount(0)
    await expect(page.getByTestId('seguir-frase')).toHaveCount(0)
    await esperarTablero(page, ['e4', 'c6', 'd4', 'd5'], 'black')
    await boton(page).click()
    await expect(page).toHaveURL(new RegExp(`#/curso/${enc('caro-kann-estructuras:b')}/leer/idea$`))
    await expect(page.getByTestId('pieza-idea')).toBeVisible()
  })

  test('con la Caro-Kann a medias: la lección que dejó, con su nombre, su frase y su tablero; regresa en la vuelta donde iba', async ({ page }) => {
    await abrirInicioCon(page, ESTADOS['a-medias'])
    const ck = nuevoDe('caro-kann:b')
    const v2 = obligatorias(ck)[1]!
    const m = obligatorias(ck).length + 4
    // hechas: La idea, La estructura y la primera lección; toca la segunda (el paso 4)
    await expect(page.getByTestId('seguir-curso')).toHaveText('Tu curso: Defensa Caro-Kann')
    await esperarCuenta(page, `Paso 4 de ${m}`, 3, m)
    await expect(page.locator('.seguir-tipo')).toHaveText('Lección')
    await expect(page.getByTestId('seguir-paso')).toHaveText(mostrarTexto(v2.nombre))
    // la primera frase de su introducción
    await expect(page.getByTestId('seguir-frase')).toHaveText(mostrarTexto(v2.intro.split(/(?<=\.)\s+/)[0]!))
    // "Cambio: 3.exd5": la posición hasta la jugada que la distingue, con ella marcada
    expect(v2.nombre).toBe('Cambio: 3.exd5')
    await esperarTablero(page, ['e4', 'c6', 'd4', 'd5', 'exd5'], 'black')
    await boton(page).click()
    await expect(page).toHaveURL(new RegExp(`/linea/${enc(`v:${v2.id}`)}$`))
    await expect(page.getByTestId('leccion-curso')).toHaveAttribute('data-vuelta', 'practicar')
  })

  test('al terminar un curso: el siguiente, Apertura Italiana, desde el paso 1 y con la barra en cero', async ({ page }) => {
    await abrirInicioCon(page, ESTADOS['un-curso'])
    const it = nuevoDe('italiana:w')
    const m = obligatorias(it).length + 4
    await expect(page.getByTestId('seguir-curso')).toHaveText('Tu curso: Apertura Italiana')
    await esperarCuenta(page, `Paso 1 de ${m}`, 0, m)
    await expect(page.getByTestId('seguir-paso')).toHaveText('La idea')
    await esperarTablero(page, ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'], 'white')
    await boton(page).click()
    await expect(page).toHaveURL(new RegExp(`#/curso/${enc('italiana:w')}/leer/idea$`))
    await expect(page.getByTestId('pieza-idea')).toBeVisible()
  })

  test('con los ocho nuevos terminados: Otras defensas contra 1.e4, "Lección N de M" y solo el nombre de la defensa', async ({ page }) => {
    const o = otros()
    await abrirInicioCon(page, {
      ...cursosTerminados(ORDEN.slice(0, 8)),
      progreso: { [o.lecciones[0]!.id]: { fecha: 1 } },
    })
    await expect(page.getByTestId('seguir-curso')).toHaveText('Tu curso: Otras defensas contra 1.e4')
    await esperarCuenta(page, 'Lección 2 de 8', 1, 8)
    await expect(page.getByTestId('seguir-paso')).toHaveText(o.lecciones[1]!.familia)
    // sin introducción: sin frase; el tablero, la defensa del rival
    await expect(page.getByTestId('seguir-frase')).toHaveCount(0)
    await esperarTablero(page, o.lecciones[1]!.jugadas.slice(0, 2), 'white')
    await boton(page).click()
    await expect(page).toHaveURL(new RegExp(`#/leccion/${enc('otros-1e4:w')}/1$`))
    await expect(page.getByTestId('leccion-pantalla')).toBeVisible()
  })

  test('con todo terminado: Terminaste los nueve cursos, la barra llena y "Repasar", al Repaso de hoy', async ({ page }) => {
    await abrirInicioCon(page, ESTADOS.todo)
    await expect(page.getByTestId('seguir-curso')).toHaveText('Terminaste los nueve cursos')
    await esperarCuenta(page, '9 de 9', 9, 9)
    await expect(boton(page)).toHaveText('Repasar')
    await expect(page.locator('.inicio .boton.primario.grande')).toHaveCount(1)
    // el Repaso de hoy tiene líneas, pero su "Repasar" baja a gris: el grande ya lleva ahí (pase adversarial, 2026-12-09)
    await expect(page.getByTestId('repaso-hoy')).not.toHaveAttribute('data-n', '0')
    await expect(page.getByTestId('repasar-tarjeta')).toHaveClass(/secundario/)
    await expect(page.locator('.inicio .boton.primario')).toHaveCount(1)
    await boton(page).click()
    await expect(page).toHaveURL(/#\/repaso$/)
  })

  test('nada de la tarjeta brinca al cambiar el paso: el renglón, la barra, el tablero y el botón quedan en su lugar', async ({ page }) => {
    const o = otros()
    const momentos = [
      ESTADOS.vacio,
      ESTADOS['a-medias'],
      ESTADOS['un-curso'],
      {
        ...cursosTerminados(ORDEN.slice(0, 8)),
        progreso: { [o.lecciones[0]!.id]: { fecha: 1 } },
      },
    ]
    // al ancho del iPhone, donde los nombres largos ocupan más renglones, y al de la computadora
    for (const ancho of [390, 1440]) {
      await page.setViewportSize({ width: ancho, height: 900 })
      const medidas: string[] = []
      for (const g of momentos) {
        await abrirInicioCon(page, g)
        await expect(tablero(page)).toBeVisible()
        // la frase nunca se sale del alto del tablero ni se corta a la mitad de un renglón
        const frase = await page.evaluate(() => {
          const f = document.querySelector('[data-testid="seguir-frase"]') as HTMLElement | null
          if (!f || getComputedStyle(f).display === 'none') return null
          const caja = f.parentElement!.getBoundingClientRect()
          return {
            dentro: f.getBoundingClientRect().bottom <= caja.bottom + 0.5,
            enteros: Math.abs(f.getBoundingClientRect().height / 19 - Math.round(f.getBoundingClientRect().height / 19)) < 0.05,
          }
        })
        if (frase) expect(frase).toEqual({ dentro: true, enteros: true })
        medidas.push(
          JSON.stringify(
            await page.evaluate(() =>
              ['[data-testid="seguir-curso"]', '[data-testid="seguir-barra"]', '[data-testid="seguir-tablero"]', '[data-testid="seguir-inicio"]', '[data-testid="tarjeta-seguir"]'].map((s) => {
                const r = document.querySelector(s)!.getBoundingClientRect()
                return [Math.round(r.y), Math.round(r.height)]
              }),
            ),
          ),
        )
      }
      expect(new Set(medidas).size, `${ancho}: ${medidas.join('\n')}`).toBe(1)
    }
  })

  test('a 360 de ancho: el renglón del curso no se corta y el nombre de cada paso cabe en tres renglones, en figuras y en letras', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await abrirInicioCon(page, ESTADOS.vacio)
    const nombres = [...new Set(ORDEN.flatMap((id) => nombresPosibles(id).slice(1)).map((n) => n.replace(/^Lección \d+ de \d+: /, '')))]
    expect(nombres.some((n) => /C[a-h]?[1-8]|A[a-h][1-8]/.test(n))).toBe(true) // hay jugadas que cambian entre figuras y letras
    const cursosLargos = ORDEN.map((id) => `Tu curso: ${nombresPosibles(id)[0]}`)
    const medidas = await page.evaluate(
      ([ns, cs]) => {
        const nombre = document.querySelector('[data-testid="seguir-paso"]') as HTMLElement
        const curso = document.querySelector('[data-testid="seguir-curso"]') as HTMLElement
        const r = ns.map((n) => {
          nombre.textContent = n
          return {
            n,
            cabe: nombre.scrollHeight <= nombre.clientHeight + 1 && nombre.clientHeight <= 3 * 24 + 1,
          }
        })
        const c = cs.map((n) => {
          curso.textContent = n
          return { n, cabe: curso.scrollWidth <= curso.clientWidth + 1 }
        })
        return [...r, ...c]
      },
      [[...nombres.map((n) => mostrarTexto(n)), ...conLetras(nombres)], cursosLargos] as const,
    )
    expect(medidas.filter((m) => !m.cabe).map((m) => m.n)).toEqual([])
  })
})

/** La frase junto al tablero: cuántos renglones se ven (0 si no sale), si queda dentro de la caja y en renglones enteros. */
const medirFrase = (page: Page) =>
  page.evaluate(() => {
    const f = document.querySelector('[data-testid="seguir-frase"]') as HTMLElement | null
    if (!f || getComputedStyle(f).display === 'none') return { renglones: 0, dentro: true, enteros: true }
    const r = f.getBoundingClientRect()
    const caja = f.parentElement!.getBoundingClientRect()
    return { renglones: Math.round(r.height / 19), dentro: r.bottom <= caja.bottom + 0.5, enteros: Math.abs(r.height / 19 - Math.round(r.height / 19)) < 0.05 }
  })

test.describe('La frase junto al tablero (revisión, 2026-12-09)', () => {
  test('con los nombres más largos, a 390 y a 360: la frase sale en dos renglones o más, o no sale; nunca en uno', async ({ page }) => {
    const vistos: string[] = []
    for (const ancho of [390, 360]) {
      await page.setViewportSize({ width: ancho, height: 800 })
      for (const [id, v] of NOMBRES_LARGOS) {
        await abrirInicioCon(page, enTurno(id, v))
        await expect(page.getByTestId('seguir-paso')).toHaveText(mostrarTexto(obligatorias(nuevoDe(id)).find((x) => x.id === v)!.nombre))
        const f = await medirFrase(page)
        vistos.push(`${ancho} ${v}: ${f.renglones}`)
        expect(f, `${ancho} ${v}`).toMatchObject({ dentro: true, enteros: true })
        expect(f.renglones, `${ancho} ${v}`).not.toBe(1)
      }
    }
    // el peor caso, a 360, se queda sin frase: así la prueba sí mira el muñón que la regla evita
    expect(vistos).toContain('360 valenciana: 0')
  })

  test('se vuelve a medir cuando el nombre cambia de renglones sin que cambie la caja (como cuando carga la letra)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await abrirInicioCon(page, ESTADOS['a-medias'])
    const antes = await medirFrase(page)
    expect(antes.renglones).toBeGreaterThanOrEqual(2)
    // la letra de reemplazo es más angosta que Inter: al llegar Inter, el nombre puede tomar un renglón más
    await page.getByTestId('seguir-paso').evaluate((n) => {
      n.style.letterSpacing = '6px'
    })
    await expect.poll(async () => (await medirFrase(page)).renglones).toBeLessThan(antes.renglones)
    expect(await medirFrase(page)).toMatchObject({ dentro: true, enteros: true })
  })
})

test.describe('Inicio nunca queda en blanco por un dato (nota 2 de la revisión, 2026-12-10)', () => {
  test('con el curso de la Italiana roto (una jugada que no se puede jugar), la tarjeta sale con el tablero del tronco y lleva a La idea', async ({ page }) => {
    const errores: string[] = []
    page.on('pageerror', (e) => errores.push(e.message))
    // el servidor de pruebas da el curso tal cual; aquí se rompe "Bc4" en todo el archivo (el tablero de La idea la juega)
    await page.route(/\/conocimiento\/cursos\/italiana\.json/, async (route) => {
      const r = await route.fetch()
      const cuerpo = (await r.text()).replace(/(\\?")Bc4(\\?")/g, '$1Zz9$2')
      expect(cuerpo).toContain('Zz9')
      await route.fulfill({ response: r, body: cuerpo })
    })
    await abrirInicioCon(page, ESTADOS['un-curso'])
    await expect(page.getByTestId('seguir-curso')).toHaveText('Tu curso: Apertura Italiana')
    await expect(page.getByTestId('fila-jugar')).toBeVisible()
    // el tablero de La idea (tras 3.Bc4) no se pudo calcular: el del tronco del curso, que sale de la base
    await expect(tablero(page)).toHaveAttribute('data-fen', fenTras(troncoDelCurso(nuevoDe('italiana:w'))))
    await expect(tablero(page)).toHaveAttribute('data-orientacion', 'white')
    expect(errores).toEqual([])
    await boton(page).click()
    await expect(page).toHaveURL(new RegExp(`#/curso/${enc('italiana:w')}/leer/idea$`))
  })
})

test.describe('La fila de Jugar (nota 2 de la revisión, 2026-12-10)', () => {
  test('la zona de toque de "Escoger otro bot o color" no pisa el nombre del bot, y sigue midiendo 44 px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await abrirInicioCon(page, ESTADOS.vacio)
    const r = await page.getByTestId('fila-jugar').evaluate((fila) => {
      const nombre = fila.querySelector('.recomendado-nombre')!.getBoundingClientRect()
      const enlace = fila.querySelector('.enlace-fila') as HTMLElement
      const e = enlace.getBoundingClientRect()
      const zona = getComputedStyle(enlace, '::after')
      const toca = (x: number, y: number) => enlace.contains(document.elementFromPoint(x, y))
      return {
        // en el nombre, de arriba abajo: nada lleva a Bots
        nombre: [0.2, 0.5, 0.8, 0.95].map((f) => toca(nombre.left + 10, nombre.top + nombre.height * f)),
        // el enlace se toca en todo su alto y hasta 44 px desde su borde de arriba
        enlace: toca(e.left + 10, e.top + e.height / 2) && toca(e.left + 10, e.top + 40),
        alto: parseFloat(zona.height),
      }
    })
    expect(r).toEqual({ nombre: [false, false, false, false], enlace: true, alto: 44 })
  })
})

test.describe('Para quien no ve la pantalla (revisión, 2026-12-09)', () => {
  test('Inicio tiene su título; el tablero se nombra en la notación de Ajustes; con todo terminado, la barra es de los cursos', async ({ page }) => {
    const [id, v] = NOMBRES_LARGOS[2] // "3...Ac5 y 4...d6 (La Bourdonnais)": un alfil, que cambia entre figuras y letras
    const nombre = obligatorias(nuevoDe(id)).find((x) => x.id === v)!.nombre
    await abrirInicioCon(page, { ...enTurno(id, v), notacion: 'letras' })
    await expect(page.getByRole('heading', { level: 1, name: 'Inicio' })).toBeAttached()
    const [enLetras] = conLetras([nombre])
    expect(enLetras).toContain('Bc5')
    await expect(page.getByTestId('seguir-paso')).toHaveText(enLetras!)
    await expect(page.getByRole('img', { name: enLetras })).toBeVisible()
    await expect(page.getByRole('progressbar', { name: 'Avance del curso' })).toBeVisible()
    await abrirInicioCon(page, ESTADOS.todo)
    await expect(page.getByRole('progressbar', { name: 'Cursos terminados' })).toBeVisible()
  })
})

test.describe('Refuerza, en Aprender', () => {
  /** Una jugada fallada ayer: 3.e5 de la Caro-Kann contra el Avance (una obligatoria). */
  const fallada = () => {
    const c = new Chess()
    for (const s of ['e4', 'c6', 'd4', 'd5']) c.move(s)
    return [
      {
        fen: c.fen().split(' ').slice(0, 4).join(' '),
        esperada: 'e5',
        resultado: 'fallo',
        lugar: 'curso',
        fecha: Date.now() - 86_400_000,
        linea: 'x',
        camino: ['e4', 'c6', 'd4', 'd5'],
      },
    ]
  }

  test('va abajo de los cursos, en las dos pestañas; abre Refuerza y su salida regresa a la pestaña de donde vino', async ({ page }) => {
    await abrirInicioCon(page, { registro: fallada() })
    for (const [pestana, ruta] of [
      ['blancas', '/#/cursos'],
      ['negras', '/#/cursos/negras'],
    ] as const) {
      await page.goto(ruta)
      const tarjeta = page.getByTestId('ir-refuerza')
      await expect(tarjeta).toHaveAttribute('data-n', '1')
      // abajo de la lista de cursos, lo último de la pantalla
      await expect(page.locator('.aprender > *').last()).toHaveAttribute('data-testid', 'ir-refuerza')
      expect((await tarjeta.boundingBox())!.y).toBeGreaterThan((await page.getByTestId('lista-aperturas').boundingBox())!.y)
      await tarjeta.getByRole('link', { name: 'Reforzar' }).click()
      await expect(page).toHaveURL(/#\/refuerza$/)
      await expect(page.getByTestId('jugada-refuerza')).toHaveCount(1)
      // Aprender queda marcado en la barra, y "Aperturas y defensas" regresa a la pestaña de donde vino
      await expect(page.locator('.nav-item.activo')).toHaveText('Aprender')
      await page.getByTestId('volver-refuerza').click()
      await expect(page).toHaveURL(new RegExp(`${ruta.replace('/#', '#')}$`))
      await expect(page.getByTestId(`pestana-${pestana}`)).toHaveAttribute('aria-selected', 'true')
    }
  })
})
