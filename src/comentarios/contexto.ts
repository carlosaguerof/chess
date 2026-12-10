import { useEffect, useState } from 'react'
import { versionApp } from './version.ts'
import { leerRuta } from '../ruta.ts'
import { notacion } from '../ajedrez/mostrar.ts'
import { flechasPrendidas } from '../curso/flechas.ts'
import { marcasNuevas } from '../curso/marcas.ts'
import { sonidoPrendido } from '../sonido/sonido.ts'
import { repasoActivo } from '../repaso/repaso.ts'
import { estiloRetratos } from '../bots/retratos.ts'
import { abiertaComoApp } from '../estado/instalada.ts'
import { cursoNuevo } from '../curso/datos.ts'

/**
 * Lo que había en pantalla cuando Carlos abrió "Enviar un comentario" (specs/analitica.md): la pantalla, lo que mostraba
 * (el curso, la lección y su paso, el lado, la posición y las jugadas), el menú o diálogo abierto, los ajustes que
 * cambian lo que se ve, la versión de la app y el tamaño de la pantalla.
 */

/** Lo que una pantalla dice de sí misma: el curso, la lección, la posición… (cada pantalla escoge). */
export type DatosPantalla = Record<string, string | number | boolean | null | undefined | string[]>

/**
 * Lo que dice cada parte de la pantalla, en el orden en que aparecieron: la pantalla y, encima, lo que se abra sobre
 * ella (el paso a paso dice en qué paso va). Al juntarse, lo de encima gana.
 */
const capas = new Map<{ orden: number }, DatosPantalla>()
/** El orden de pintada: la pantalla se pinta antes que lo que abre encima (sus efectos corren al revés, por eso no se usan). */
let pintadas = 0

/**
 * Una pantalla (o un diálogo) con algo que contar lo deja aquí en cada pintada. Al irse, lo quita.
 */
export function usePantallaParaComentario(datos: DatosPantalla): void {
  const [clave] = useState(() => ({ orden: pintadas++ }))
  useEffect(() => {
    capas.set(clave, datos)
  })
  useEffect(() => () => void capas.delete(clave), [clave])
}

/** Todo lo que dicen las partes de la pantalla en este momento. */
export function datosDeLaPantalla(): DatosPantalla {
  const orden = [...capas.entries()].sort(([a], [b]) => a.orden - b.orden).map(([, d]) => d)
  return Object.assign({}, ...orden) as DatosPantalla
}

/** El nombre de la pantalla, como lo ve Carlos, según su dirección. */
export function nombreDePantalla(partes: string[]): string {
  const [a, b, c, d] = partes
  if (!a) return 'Inicio'
  if (a === 'bots' || a === 'bot') return 'Jugar'
  if (a === 'partida') return 'Partida'
  if (a === 'cursos' || a === 'repertorio' || a === 'aperturas' || a === 'apertura') return 'Aprender'
  if (a === 'curso' && c === 'linea') return 'Lección del curso'
  if (a === 'curso' && c === 'leer') return `Curso: ${d ?? 'idea'}`
  if (a === 'curso' && c === 'errores') return 'Errores y trampas'
  if (a === 'curso' && c !== undefined) return 'Variante'
  if (a === 'curso' && b) return 'Página del curso'
  // `#/leccion/<curso>/<n>` de un curso nuevo es la misma pantalla que `#/curso/…/linea/…` (App.tsx): el mismo nombre
  if (a === 'leccion' && b && cursoNuevo(b)) return 'Lección del curso'
  if (a === 'leccion') return 'Lección'
  if (a === 'repaso') return 'Repaso de hoy'
  if (a === 'refuerza') return 'Refuerza lo que fallas'
  if (a === 'historial') return 'Mis partidas'
  if (a === 'ajustes') return 'Ajustes'
  if (a === 'instalar') return 'Instalar en el iPhone'
  if (a === 'licencias') return 'Código fuente y licencias'
  if (a === 'datos') return 'Tus datos'
  return a
}

/** Los diálogos y menús abiertos (su nombre), sin contar la caja del comentario ni el menú "Más". */
function abiertos(): string[] {
  try {
    return Array.from(document.querySelectorAll('[role="dialog"], [role="menu"]'))
      // el menú "Más" no cuenta: de ahí se abrió la caja, y se cierra al tocar
      .filter((e) => !e.closest('[data-comentario], .menu-mas-fondo'))
      .map((e) => e.getAttribute('aria-label') || e.getAttribute('role') || 'diálogo')
  } catch {
    return []
  }
}

/** Una fecha con la hora de aquí (no en UTC): "2026-12-05T13:45:12-06:00". */
export function fechaLocal(d = new Date()): string {
  const dos = (n: number) => String(Math.abs(n)).padStart(2, '0')
  const off = -d.getTimezoneOffset()
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}${off >= 0 ? '+' : '-'}${dos(Math.trunc(off / 60))}:${dos(off % 60)}`
}

/** El commit con que se construyó la app: lo pone vite.config.ts (`define`); en los guiones de Node no existe. */

const seguro = <T,>(f: () => T, porDefecto: T): T => {
  try {
    return f()
  } catch {
    return porDefecto
  }
}

/** El momento completo, tomado justo al abrir la caja (antes de que se vea). */
export interface Momento {
  /** cuándo se abrió la caja */
  abierto_en: string
  pantalla_ruta: string
  pantalla_nombre: string
  abierto_desde: 'mas' | 'barra' | 'dialogo'
  dialogo_abierto: string[]
  datos: DatosPantalla
  ajustes: Record<string, string | boolean>
  version: string
  pantalla_ancho: number
  pantalla_alto: number
  pixeles_por_punto: number
  como_app: boolean
}

export function tomarMomento(desde: 'mas' | 'barra' | 'dialogo'): Momento {
  const ruta = leerRuta()
  return {
    abierto_en: fechaLocal(),
    pantalla_ruta: '#' + ruta.camino + (ruta.consulta.toString() ? '?' + ruta.consulta.toString() : ''),
    pantalla_nombre: nombreDePantalla(ruta.partes.map((p) => seguro(() => decodeURIComponent(p), p))),
    abierto_desde: desde,
    dialogo_abierto: abiertos(),
    datos: datosDeLaPantalla(),
    ajustes: {
      notacion: seguro(() => notacion(), 'figuras'),
      flechas: seguro(() => flechasPrendidas(), false),
      marcas_nuevas: seguro(() => marcasNuevas(), false),
      sonido: seguro(() => sonidoPrendido(), false),
      repaso: seguro(() => repasoActivo(), false),
      estilo_personajes: seguro(() => estiloRetratos(), ''),
    },
    version: versionApp(),
    pantalla_ancho: window.innerWidth,
    pantalla_alto: window.innerHeight,
    pixeles_por_punto: window.devicePixelRatio || 1,
    como_app: seguro(() => abiertaComoApp(), false),
  }
}
