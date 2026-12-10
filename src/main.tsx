import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import './estilos.css'
import { App } from './App.tsx'
import { migrarTodo } from './aprender/migracion.ts'
import { iniciarAnalitica } from './analitica/posthog.ts'
import { iniciarComentarios } from './comentarios/caja.ts'
import { CajaComentario } from './componentes/Comentario.tsx'

// Nota 1: lo guardado pasa al modelo de favoritas, y lo de las lecciones viejas a las nuevas (cada una, una sola vez)
migrarTodo()

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <App />
    {/* "Enviar un comentario": la caja va encima de cualquier pantalla (specs/analitica.md) */}
    <CajaComentario />
  </StrictMode>,
)

// PostHog y los comentarios pendientes, después de cargar: nunca frenan ni rompen la app (specs/analitica.md)
iniciarAnalitica()
iniciarComentarios()

// R1: en la app construida, el service worker guarda lo que se usa para que funcione sin internet
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).catch(() => undefined)
  })
}
