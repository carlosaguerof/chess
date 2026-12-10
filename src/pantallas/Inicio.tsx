import { useLayoutEffect, useRef, useState } from 'react'
import { botParaJugar, personajePorId } from '../bots/personajes.ts'
import { Avatar } from '../componentes/Avatar.tsx'
import { Dialogo } from '../componentes/Dialogo.tsx'
import { TableroMini } from '../componentes/TableroMini.tsx'
import { empezarPartida, partidaEnCurso } from '../partida/usePartidaBot.ts'
import { navegar } from '../ruta.ts'
import { leerProgreso } from '../repertorio/estado.ts'
import { cursos } from '../cursos/datos.ts'
import { leerRegistro } from '../registro/almacen-registro.ts'
import { dia, leerRepaso, minutos, paraHoy, repasoActivo, sumarDias } from '../repaso/repaso.ts'
import { COMO_FUNCIONA_REPASO, Info } from '../componentes/ComoFunciona.tsx'
import { Texto } from '../componentes/Notacion.tsx'
import { tarjetaSeguir, textoTerminaste, type TarjetaSeguir } from '../curso/seguir.ts'
import { mostrarTexto } from '../ajedrez/mostrar.ts'

/**
 * Inicio, la opción E (Carlos, 2026-12-04: "Escojo opción E"; `specs/aprender.md`, "Seguir"). De arriba abajo: la
 * tarjeta "Seguir aprendiendo" (el curso en el que voy, su avance y la lección que toca, con su tablero), el Repaso de
 * hoy y, al final, Jugar en una fila chica. Refuerza vive en Aprender, abajo de los cursos.
 */
export function Inicio() {
  // L4: el último bot con el que jugué (Brisa, 700, la primera vez), igual que en Jugar
  const bot = botParaJugar()
  const enCurso = partidaEnCurso()
  const rival = personajePorId(enCurso?.botId)
  const [confirmar, setConfirmar] = useState(false)
  // lo siguiente que toca de los cursos, en el orden que escogió Carlos (`specs/aprender.md`, "Seguir"); solo lee
  const sigue = tarjetaSeguir()
  // R7: el repaso de hoy (si el interruptor está prendido)
  const repaso = (() => {
    if (!repasoActivo()) return null
    const lecciones = cursos().flatMap((c) => c.lecciones)
    const hechas = leerProgreso()
    const registro = leerRegistro()
    const hoy = paraHoy(leerRepaso(), hechas, lecciones, dia(), registro)
    const manana = paraHoy(leerRepaso(), hechas, lecciones, sumarDias(dia(), 1), registro).length
    return { n: hoy.length, min: minutos(hoy), manana, aprendidas: lecciones.some((l) => !l.opcional && hechas[l.id]) }
  })()
  const jugar = () => {
    empezarPartida(bot.id, 'w')
    navegar('/partida')
  }
  return (
    <div className="inicio">
      {/* un título para quien no ve la pantalla (VoiceOver lista los títulos); a la vista, la tarjeta ya dice dónde estás */}
      <h1 className="solo-lectores">Inicio</h1>
      <SeguirAprendiendo sigue={sigue} />
      {repaso &&
        (repaso.n > 0 ? (
          <div className="tarjeta tarjeta-enlace repaso-hoy" data-testid="repaso-hoy" data-n={repaso.n}>
            <div>
              <span className="titulo-info">
                <strong>
                  Repaso de hoy: {repaso.n} {repaso.n === 1 ? 'línea' : 'líneas'}, unos {repaso.min} {repaso.min === 1 ? 'minuto' : 'minutos'}
                </strong>
                <Info explicacion={COMO_FUNCIONA_REPASO} />
              </span>
            </div>
            {/* con los nueve cursos terminados, el botón grande de la tarjeta ya lleva aquí: este baja a gris ("Pantalla limpia", regla 1) */}
            <a className={`boton ${sigue.fin ? 'secundario' : 'primario'} chico abre-tarjeta`} href="#/repaso" data-testid="repasar-tarjeta">
              Repasar
            </a>
          </div>
        ) : (
          <div className="tarjeta repaso-hoy" data-testid="repaso-hoy" data-n={0}>
            <span className="titulo-info">
              <strong>{repaso.aprendidas ? 'Repaso de hoy: listo' : 'Repaso de hoy'}</strong>
              <Info explicacion={COMO_FUNCIONA_REPASO} />
            </span>
            <span className="apagado">{repaso.aprendidas ? `Mañana ${repaso.manana === 1 ? 'toca 1 línea' : `tocan ${repaso.manana} líneas`}.` : 'Aquí vuelven las lecciones que termines.'}</span>
          </div>
        ))}
      {enCurso && rival && (
        <a className="tarjeta en-curso" href="#/partida" data-testid="partida-en-curso">
          <Avatar personaje={rival} tam={40} />
          <div>
            <strong>Partida en curso contra {rival.nombre}</strong>
            <span className="apagado">{Math.ceil(enCurso.jugadas.length / 2)} jugadas</span>
          </div>
          <span className="boton primario chico">Continuar</span>
        </a>
      )}
      {/* Jugar, en una fila chica al final: la app es para aprender (Carlos, 2026-12-04: "su enfoque principal no es el juego") */}
      <section className="tarjeta recomendado" aria-label="Jugar" data-testid="fila-jugar">
        <Avatar personaje={bot} tam={52} />
        <div className="recomendado-texto">
          <strong className="recomendado-nombre">
            {bot.nombre} <span className="nivel">{bot.elo}</span>
          </strong>
          <a className="enlace-fila" href="#/bots">
            Escoger otro bot o color
          </a>
        </div>
        <button type="button" className="boton secundario" data-testid="jugar-recomendado" onClick={() => (enCurso ? setConfirmar(true) : jugar())}>
          Jugar
        </button>
      </section>
      {confirmar && (
        <Dialogo
          titulo="¿Empezar otra partida?"
          confirmar="Empezar otra"
          peligro
          onConfirmar={() => {
            setConfirmar(false)
            jugar()
          }}
          onCancelar={() => setConfirmar(false)}
        >
          Tienes una partida en curso contra {rival?.nombre}. Si empiezas otra, esa se pierde.
        </Dialogo>
      )}
    </div>
  )
}

/**
 * La tarjeta "Seguir aprendiendo", la primera de Inicio: "Tu curso: <nombre>" y "Paso N de M", la barra de lo hecho, el
 * tablero chico con la lección que toca y el botón verde grande, el único de Inicio ("Pantalla limpia", regla 1). Su
 * renglón, su barra y su tablero tienen alto fijo: nada brinca cuando cambia el paso.
 */
function SeguirAprendiendo({ sigue }: { sigue: TarjetaSeguir }) {
  if (sigue.fin)
    return (
      <section className="tarjeta seguir-tarjeta" aria-label="Seguir aprendiendo" data-testid="tarjeta-seguir" data-fin="">
        <span className="seguir-curso" data-testid="seguir-curso">
          {textoTerminaste(sigue.cursos)}
        </span>
        <Avance hechos={sigue.cursos} m={sigue.cursos} texto={`${sigue.cursos} de ${sigue.cursos}`} etiqueta="Cursos terminados" />
        <button type="button" className="boton primario grande" onClick={() => navegar(sigue.url)} data-testid="seguir-inicio" data-curso="">
          Repasar
        </button>
      </section>
    )
  return (
    <section className="tarjeta seguir-tarjeta" aria-label="Seguir aprendiendo" data-testid="tarjeta-seguir" data-curso={sigue.cursoId}>
      <span className="seguir-curso" data-testid="seguir-curso">
        Tu curso: {sigue.curso}
      </span>
      <Avance hechos={sigue.hechos} m={sigue.m} texto={`${sigue.cuenta} ${sigue.n} de ${sigue.m}`} etiqueta="Avance del curso" />
      <div className="seguir-paso">
        {/* sin tablero solo si un dato no dejó calcularlo: el texto toma el ancho y el bloque conserva su alto */}
        {sigue.tablero && (
          <div className="seguir-tablero">
            <TableroMini fen={sigue.tablero.fen} orientacion={sigue.tablero.orientacion} ultima={sigue.tablero.ultima} testid="seguir-tablero" etiqueta={mostrarTexto(sigue.nombre)} />
          </div>
        )}
        <TextoDelPaso tipo={sigue.tipo} nombre={sigue.nombre} frase={sigue.frase} />
      </div>
      <button type="button" className="boton primario grande" onClick={() => navegar(sigue.url)} data-testid="seguir-inicio" data-curso={sigue.cursoId}>
        Seguir aprendiendo
      </button>
    </section>
  )
}

/**
 * El avance del curso: la barra (los pasos hechos entre los que cuentan, verde sobre gris) y, a su derecha, "Paso N de
 * M". Va en el renglón de la barra y no en el del curso: "Tu curso: Otras defensas contra 1.e4" y la cuenta no caben
 * juntos a 390 de ancho.
 */
function Avance({ hechos, m, texto, etiqueta }: { hechos: number; m: number; texto: string; etiqueta: string }) {
  const pct = m > 0 ? (hechos / m) * 100 : 0
  return (
    <div className="seguir-avance">
      <div className="seguir-barra" role="progressbar" aria-label={etiqueta} aria-valuemin={0} aria-valuemax={m} aria-valuenow={hechos} data-testid="seguir-barra" data-hechos={hechos} data-m={m}>
        <div className="seguir-barra-lleno" style={{ width: `${pct}%` }} />
      </div>
      <span className="seguir-cuenta" data-testid="seguir-cuenta">
        {texto}
      </span>
    </div>
  )
}

/** Lo que mide un renglón de la frase (`.seguir-frase`, en `src/estilos.css`). */
const RENGLON_FRASE = 19
/** Con menos renglones libres que estos, la frase no sale: un solo renglón con «…» no dice de qué trata (revisión, 2026-12-09). */
const MINIMO_FRASE = 2

/**
 * Al lado del tablero: "Lección", el nombre del paso (hasta tres renglones) y la frase de qué trata, en los renglones
 * enteros que quepan en el alto del tablero; si caben menos de dos, sin frase. Así el bloque nunca crece y la frase no
 * se corta a la mitad de un renglón: el último renglón termina en «…», que puede caer a media palabra (`line-clamp`).
 *
 * Se mide al pintar y otra vez cuando cambia el alto de "Lección" o del nombre (otra notación, otro ancho) o cuando
 * termina de cargar una letra: la primera vez que se abre la app, Inter llega después y el nombre puede cambiar de
 * renglones sin que la caja, de alto fijo, cambie de tamaño (revisión, 2026-12-09).
 */
function TextoDelPaso({ tipo, nombre, frase }: { tipo: 'leccion' | 'pieza'; nombre: string; frase?: string }) {
  const caja = useRef<HTMLDivElement>(null)
  const parrafo = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const c = caja.current
    const f = parrafo.current
    if (!c || !f) return
    const antes: HTMLElement[] = []
    for (let e = c.firstElementChild; e && e !== f; e = e.nextElementSibling) antes.push(e as HTMLElement)
    const medir = () => {
      // lo que ocupan "Lección" y el nombre, cada uno con su separación (`gap`, 4 px)
      const usado = antes.reduce((suma, e) => suma + e.offsetHeight + 4, 0)
      const caben = Math.max(0, Math.floor((c.clientHeight - usado) / RENGLON_FRASE))
      const renglones = caben >= MINIMO_FRASE ? caben : 0
      f.style.webkitLineClamp = String(renglones)
      f.style.display = renglones === 0 ? 'none' : ''
      f.dataset.renglones = String(renglones)
    }
    medir()
    const obs = new ResizeObserver(medir)
    obs.observe(c)
    for (const e of antes) obs.observe(e)
    const letras = document.fonts
    let vivo = true
    letras?.ready.then(() => vivo && medir())
    letras?.addEventListener('loadingdone', medir)
    return () => {
      vivo = false
      obs.disconnect()
      letras?.removeEventListener('loadingdone', medir)
    }
  }, [tipo, nombre, frase])
  return (
    <div className="seguir-texto" ref={caja}>
      {tipo === 'leccion' && <span className="seguir-tipo">Lección</span>}
      <strong className="seguir-nombre" data-testid="seguir-paso">
        <Texto t={nombre} />
      </strong>
      {frase && (
        <span className="seguir-frase" data-testid="seguir-frase" ref={parrafo}>
          <Texto t={frase} />
        </span>
      )}
    </div>
  )
}
