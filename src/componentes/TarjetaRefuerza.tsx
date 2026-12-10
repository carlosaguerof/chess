import { repertorioCompleto } from '../aprender/favoritas.ts'
import { soloObligatorias } from '../curso/datos.ts'
import { leerRegistro } from '../registro/almacen-registro.ts'
import { jugadasFalladas } from '../registro/refuerza.ts'
import { COMO_FUNCIONA_REFUERZA, Info } from './ComoFunciona.tsx'

/**
 * "Refuerza lo que fallas": su tarjeta, con su ⓘ y sus dos estados (con jugadas falladas, "Reforzar"; sin ellas, lo dice
 * en una línea y no lleva botón). Vive en Aprender, abajo de los cursos, desde la opción E de Inicio (Carlos,
 * 2026-12-04: "Refuerza no me gusta mucho, me distrae"); antes iba en Inicio.
 */
export function TarjetaRefuerza() {
  const falladas = jugadasFalladas(soloObligatorias(repertorioCompleto()), leerRegistro()).length
  return falladas > 0 ? (
    <div className="tarjeta tarjeta-enlace" data-testid="ir-refuerza" data-n={falladas}>
      <div>
        <span className="titulo-info">
          <strong>Refuerza lo que fallas</strong>
          <Info explicacion={COMO_FUNCIONA_REFUERZA} />
        </span>
        <span className="apagado">Las jugadas que más fallas</span>
      </div>
      <a className="boton secundario chico abre-tarjeta" href="#/refuerza">
        Reforzar
      </a>
    </div>
  ) : (
    <div className="tarjeta tarjeta-enlace" data-testid="ir-refuerza" data-n={0}>
      <div>
        <span className="titulo-info">
          <strong>Refuerza lo que fallas</strong>
          <Info explicacion={COMO_FUNCIONA_REFUERZA} />
        </span>
        <span className="apagado">Aún no hay jugadas falladas.</span>
      </div>
    </div>
  )
}
