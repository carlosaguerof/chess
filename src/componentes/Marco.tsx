import { useEffect, useState, type ReactNode } from 'react'
import { IconoCasa, IconoJugar, IconoLibro, IconoMas } from './Iconos.tsx'
import { abrirComentario, hayComentarios } from '../comentarios/caja.ts'

export interface EntradaMenu {
  ruta: string
  nombre: string
  icono: ReactNode
}

/** Las secciones de la app. Se agregan conforme existen (C2: nada que no esté en el MVP). */
export const SECCIONES: EntradaMenu[] = [
  { ruta: '/', nombre: 'Inicio', icono: <IconoCasa /> },
  { ruta: '/bots', nombre: 'Jugar', icono: <IconoJugar /> },
  { ruta: '/cursos', nombre: 'Aprender', icono: <IconoLibro /> },
]

/** Lo secundario va en el menú "Más" (nota 5). */
export interface EntradaMas {
  nombre: string
  href?: string
  ruta?: string
  externo?: boolean
}

export function Marco(props: { actual: string; secciones: EntradaMenu[]; mas: EntradaMas[]; children: ReactNode }) {
  const [abierto, setAbierto] = useState(false)
  // al cambiar de pantalla (también con "atrás" del navegador), el menú se cierra
  useEffect(() => setAbierto(false), [props.actual])
  const activo = (r: string) => (r === '/' ? props.actual === '/' : props.actual.startsWith(r) || (r === '/cursos' && (props.actual.startsWith('/curso') || props.actual.startsWith('/refuerza'))))
  return (
    <div className="marco">
      {/* arriba, del alto de la hora del iPhone: lo que se desliza no se ve detrás de ella (2026-10-30) */}
      <div className="franja-arriba" aria-hidden="true" data-testid="franja-arriba" />
      <nav className="navegacion" aria-label="Secciones">
        <a className="marca" href="#/">
          <span className="marca-pieza">♞</span>
          <span className="marca-texto">Mis aperturas</span>
        </a>
        {props.secciones.map((s) => (
          <a key={s.ruta} href={'#' + s.ruta} className={`nav-item ${activo(s.ruta) ? 'activo' : ''}`} aria-current={activo(s.ruta) ? 'page' : undefined}>
            {s.icono}
            <span>{s.nombre}</span>
          </a>
        ))}
        <button type="button" className="nav-item" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} aria-haspopup="menu">
          <IconoMas />
          <span>Más</span>
        </button>
      </nav>
      {abierto && (
        <div className="menu-mas-fondo" onClick={() => setAbierto(false)}>
          <div className="menu-mas" role="menu" onClick={(e) => e.stopPropagation()}>
            {props.mas.map((m) => (
              <a
                key={m.nombre}
                role="menuitem"
                href={m.href ?? '#' + m.ruta}
                target={m.externo ? '_blank' : undefined}
                rel={m.externo ? 'noreferrer' : undefined}
                onClick={() => setAbierto(false)}
              >
                {m.nombre}
              </a>
            ))}
            {/* "Enviar un comentario", al final, aparte: sin llave de PostHog no aparece (specs/ux.md) */}
            {hayComentarios() && (
              <button
                type="button"
                role="menuitem"
                className="menu-mas-comentario"
                onClick={() => {
                  setAbierto(false)
                  abrirComentario('mas')
                }}
                data-testid="mas-comentario"
              >
                Enviar un comentario
              </button>
            )}
          </div>
        </div>
      )}
      <main className="contenido">{props.children}</main>
    </div>
  )
}
