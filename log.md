# Bitácora — chess

Solo crece (nunca se reescribe una entrada vieja). Cada entrada empieza con `## [AAAA-MM-DD] <decisión|cambio|corrida|aprendizaje> | <título>` y dice **qué** cambió, **por qué** (la lógica), **quién** lo decidió y **dónde** quedó (commit, archivo o instructivo).

Para leerla de un vistazo: `grep "^## \[" log.md`.

Los instructivos de cada corrida viven fuera de este repo (en el repo privado de la dirección); aquí se citan por nombre: **MVP** = `2026-10-28_INSTRUCTIVO_mvp.md`, **Limpieza** = `2026-10-28_INSTRUCTIVO_limpieza-visual.md`.

---

## [2026-10-28] cambio | El repo nace vacío
- **Qué:** primer commit (`5be7450`) y la base del proyecto: Vite + React + TypeScript, Vitest y Playwright con dos perfiles, iPhone (WebKit 390×844) y escritorio (Chromium 1440×900) (`7cd2b53`).
- **Por qué:** todo lo que se construya se demuestra con pruebas que corren, en el aparato donde se usa (el iPhone) y en la computadora.
- **Quién:** la corrida MVP, con el instructivo de Carlos.
- **Dónde:** `5be7450`, `7cd2b53`, merge `997c5cb` (T1).

## [2026-10-28] decisión | 1. Chess es para aprender mis aperturas y defensas, no para copiar chess.com
- **Qué:** un sistema para aprender (y que me enseñe) mis aperturas y defensas con sus variaciones.
- **Por qué:** el objetivo final es aprender las líneas; los bots y lo demás son el medio. Ante la duda, gana lo que más ayuda a aprenderlas.
- **Quién:** Carlos.
- **Dónde:** MVP §1; `context/producto.md` §1.

## [2026-10-28] decisión | 2. Para un solo usuario, sin cuentas
- **Qué:** la app es para Carlos (ELO 700 en Rapid), sin cuentas ni servidor.
- **Por qué:** con un usuario sobra todo lo que piden muchos usuarios (rating, trampas, servidor).
- **Quién:** Carlos.
- **Dónde:** MVP §1; `context/producto.md`.

## [2026-10-28] decisión | 3. El MVP empieza contra la computadora; jugar en línea queda fuera
- **Qué:** solo partidas contra bots.
- **Por qué:** es lo más chico que ya sirve. En línea, con rating y control de trampas, es varias veces más grande (principio C2: un MVP no tiene que estar libre de fricción).
- **Quién:** Carlos.
- **Dónde:** MVP §4.1; `context/despues.md`.

## [2026-10-28] decisión | 4. 47 personajes, más densos donde juego
- **Qué:** 1 por nivel de 100 a 400 y de 1600 a 3000; 3 por nivel de 500 a 1000; 2 de 1100 a 1500.
- **Por qué:** la densidad va donde Carlos juega (500–1000), con variedad para practicar contra rivales distintos.
- **Quién:** Carlos.
- **Dónde:** MVP §4.1; `src/bots/personajes.json`.

## [2026-10-28] decisión | 5. El estilo de un personaje son sus aperturas, más un temperamento
- **Qué:** cada bot abre y se defiende con aperturas de la base, y es agresivo, equilibrado o defensivo.
- **Por qué:** es lo único documentado de cómo se distinguen los bots de chess.com, y sirve directo al objetivo: practicar contra distintas defensas.
- **Quién:** Carlos.
- **Dónde:** MVP §4.1 y T17; `specs/motor.md`; `src/bots/libros.ts`, `src/motor/temperamento.ts`.

## [2026-10-28] decisión | 6. El motor no se fija de antemano: se comparan opciones y se reporta
- **Qué:** la corrida comparó motores y escogió Stockfish 19 lite (un hilo) con debilitamiento propio.
- **Por qué:** Carlos quiere saber por qué. Es el único que cubre de 100 a 3000 y corre ligero en el iPhone (Maia no baja de 1100; el `UCI_Elo` de Stockfish no baja de 1320).
- **Quién:** Carlos pidió comparar; la corrida escogió con mediciones.
- **Dónde:** MVP T3; `specs/motor.md`; merge `414b32e`.

## [2026-10-28] decisión | 7. Los ELO son aproximados: se garantiza el orden
- **Qué:** cada nivel le gana al de 200 abajo (medido); que "700" se sienta como su 700 lo valida Carlos jugando.
- **Por qué:** sin datos de personas no se puede anclar el número a chess.com; el orden sí se mide.
- **Quién:** Carlos.
- **Dónde:** MVP §4.5; `specs/motor.md`; calibración en los merges `c708ef7` (T4) y `7238111` (T13).

## [2026-10-28] decisión | 8. Mi guía solo dice QUÉ aprender; la teoría estándar dice CÓMO
- **Qué:** las jugadas, variantes, planes y frecuencias salen de la teoría estándar (con fuente y validada con el motor). Si la guía y la teoría no coinciden, gana la teoría y no se le pregunta a Carlos.
- **Por qué:** Carlos es principiante: no es la fuente de verdad del dominio ni puede confirmar teoría. Eso está estandarizado; para eso está aprendiendo.
- **Quién:** Carlos.
- **Dónde:** MVP Nota 11; `context/producto.md`; `conocimiento/`.

## [2026-10-28] decisión | 9. La base trae también las aperturas más populares para principiantes
- **Qué:** además de las de Carlos, las 1 o 2 más populares de cada lado, con sus variaciones.
- **Por qué:** para conocer lo que se va a encontrar y poder escoger otras. Se escogen con datos o fuentes citadas, no al gusto.
- **Quién:** Carlos.
- **Dónde:** MVP §4.4; `conocimiento/fuentes-aperturas-populares.md`; merge `ea6f83c` (T6).

## [2026-10-28] decisión | 10. Practicar como los cursos de lichess, y además una guía dentro de la partida real
- **Qué:** la lección enseña, luego pregunta "¿qué harías?", con Pista y Respuesta, y se repite hasta acertar. En una partida, la guía dice qué hice después de mi jugada, calla tras la del rival, y Pista y Respuesta salen de la apertura que aprendo; si me desvío, decido si sigo o deshago.
- **Por qué:** así aprendió Carlos. Lo nuevo es aprender en contexto real, con ayuda pedida, sin que el sistema juegue por él.
- **Quién:** Carlos.
- **Dónde:** MVP §4.1; merges `2f762c7` (T8) y `3e6c077` (T9).

## [2026-10-28] decisión | 11. Las ayudas de chess.com, todas opcionales
- **Qué:** reloj (Bala, Relámpago, Rápida y Sin tiempo), barra de ventaja, flechas y estrellas.
- **Por qué:** replicar lo que ya funciona y gusta; al ser opcionales, no estorban a quien no las usa.
- **Quién:** Carlos.
- **Dónde:** MVP T14–T16; merges `b1bc8b6`, `e0cc05a`, `78f36d1`.

## [2026-10-28] decisión | 12. Las estrellas premian jugar sin ayuda
- **Qué:** si gano, 3 sin ayuda, 2 con barra o flechas, 1 con guía, Pista, Respuesta o deshacer; si empato, 2 sin ayuda y 1 con cualquiera; si pierdo, 0. Cuenta la peor ayuda.
- **Por qué:** como chess.com; la guía cuenta como ayuda.
- **Quién:** Carlos.
- **Dónde:** MVP T16 y Nota 2; `src/estrellas/estrellas.ts`.

## [2026-10-28] decisión | 13. Primero el registro de aciertos y fallos; la repetición espaciada al final y apagable
- **Qué:** "Refuerza lo que fallas" sobre un registro por jugada; el repaso con días (1, 3, 7, 14, 30) llegó después, con interruptor.
- **Por qué:** datos antes que mecanismo (C2, C3). Lo experimental, apagable: lo peor que pasa es que no guste y se apague.
- **Quién:** Carlos.
- **Dónde:** MVP Notas 1 y 4; merges `b7891ba` (T12) y `64c7a28` (R7).

## [2026-10-28] decisión | 14. La UI y lo esencial de la UX, como chess.com, sin sus archivos
- **Qué:** la distribución, el orden y los colores de chess.com; nunca su logo, piezas, sonidos, imágenes ni personajes.
- **Por qué:** Carlos valora su orden y sencillez (lichess no es tan amigable). Lo que se reconoce es la distribución; los archivos son de ellos.
- **Quién:** Carlos.
- **Dónde:** MVP regla 4 y Nota 5; `AGENTS.md`; `LICENCIAS.md`.

## [2026-10-28] decisión | 15. Publicar en GitHub Pages desde este repo, hecho público
- **Qué:** la app vive en <https://carlosaguerof.github.io/chess/>, construida desde `main` a la rama `gh-pages` con `npm run publicar`.
- **Por qué:** funcionó bien en otro producto y no cuesta. Un solo repo.
- **Quién:** Carlos.
- **Dónde:** MVP Notas 6 y 8; `scripts/publicar.mjs`; `specs/publicacion.md`.

## [2026-10-28] decisión | 16. Cumplir la licencia GPL
- **Qué:** repo público, `LICENSE` (GPL-3.0-or-later), `LICENCIAS.md` y el enlace "Código fuente y licencias" en la app.
- **Por qué:** Stockfish y chessground son GPL: si la página es pública, el código tiene que estar disponible.
- **Quién:** Carlos.
- **Dónde:** MVP Nota 7; `LICENSE`, `LICENCIAS.md`, `src/pantallas/Licencias.tsx`.

## [2026-10-28] decisión | 17. Commits con el correo privado de GitHub
- **Qué:** en este repo público, `user.email` es la dirección privada que da GitHub.
- **Por qué:** que el correo personal no quede expuesto a quien junta correos de los commits.
- **Quién:** Carlos.
- **Dónde:** MVP Nota 9; `specs/publicacion.md`.

## [2026-10-28] decisión | 18. Corridas largas en Opus 5.5 con esfuerzo alto, sin hora de corte
- **Qué:** las corridas desatendidas usan ese modelo y terminan lo que empiezan.
- **Por qué:** con buen contexto y buen tiempo basta, y consume menos; sin hora de corte no quedan tareas a medias.
- **Quién:** Carlos.
- **Dónde:** MVP Nota 3.

## [2026-10-28] decisión | 19. La corrida casi no pregunta
- **Qué:** antes de preguntar, otro agente intenta destrabar; si es escoger, se aplica la recomendada y cambiar es un paso.
- **Por qué:** las preguntas frenaban corridas sin necesidad; casi siempre se podía seguir.
- **Quién:** Carlos.
- **Dónde:** MVP Nota 12.

## [2026-10-28] decisión | 20. Frecuencias del explorador de lichess: hoy sin ellas
- **Qué:** las frecuencias salen de fuentes citadas; `npm run frecuencias` queda listo para cuando haya un token.
- **Por qué:** el explorador pide credenciales; la app funciona igual sin el dato.
- **Quién:** Carlos.
- **Dónde:** MVP Nota 10; `scripts/frecuencias-explorador.ts`.

## [2026-10-28] decisión | 21. Pantalla limpia, comparada contra una referencia
- **Qué:** reglas de "pantalla limpia" (una pantalla, un propósito; sin párrafos, sin etiquetas de origen, sin inglés ni ECO a la vista, jugadas en un renglón, una sola letra, paso a paso, sin adornos) y cada pantalla se compara contra una captura de referencia.
- **Por qué:** Jugar y Repertorio se veían sucios. La revisión por principios revisaba que se entendiera, no qué tan cargada se ve; la referencia hace visible la diferencia.
- **Quién:** Carlos.
- **Dónde:** Limpieza §3; `specs/ux.md`.

## [2026-10-28] decisión | 22. Personajes con ilustraciones libres de calidad, tres estilos a escoger
- **Qué:** retratos de colecciones libres, originales, con licencia clara; tres estilos en Ajustes. Las imágenes con IA de pago son el plan B.
- **Por qué:** los dibujos hechos en código no llegaban a esa calidad; las colecciones libres sí, sin costo.
- **Quién:** Carlos.
- **Dónde:** Limpieza L1; `specs/personajes.md`.

## [2026-10-28] decisión | 23. Jugar como "Play Bots", sin la estrategia escrita
- **Qué:** cuadrícula de caras por grupo, el escogido en grande con una frase, y abajo Opciones, el color y Jugar.
- **Por qué:** Carlos no quiere leer la estrategia de cada bot: quiere escoger rival por cara y nivel.
- **Quién:** Carlos.
- **Dónde:** Limpieza L2; `specs/personajes.md`.

## [2026-10-28] decisión | 24. Una sola sección "Aperturas y defensas", con favoritas que empiezan en cero
- **Qué:** Aprender, Repertorio y Aperturas se vuelven "Aperturas y defensas" (Mis favoritas / Todas), con un ♡ en cada tarjeta; las favoritas son el repertorio para todo lo demás.
- **Por qué:** un principiante no sabe qué tocar si la pantalla mezcla su guía con otra cosa. Él escoge; nada se presupone.
- **Quién:** Carlos.
- **Dónde:** Limpieza Nota 1; `specs/aprender.md`.

## [2026-10-28] decisión | 25. Usar la app sin perfil; con perfil, guardar el avance (pendiente)
- **Qué:** sin perfil todo sigue en el navegador; un perfil opcional subiría el avance y lo sincronizaría entre aparatos. Falta decidir con qué servicio.
- **Por qué:** hoy todo vive en el navegador y se puede perder; el perfil es opcional (C4) y da algo a cambio.
- **Quién:** Carlos. **Pendiente de él:** con qué servicio.
- **Dónde:** `context/despues.md`.

## [2026-10-28] decisión | 26. Los cambios van a esta bitácora, y los aprendizajes con su lógica
- **Qué:** este `log.md`; cada vuelta cierra con `feedback.md`, `changes.md` y `learning.md`, y las reglas pasan a `specs/`.
- **Por qué:** que los próximos productos ya traigan la lógica de lo que Carlos pidió.
- **Quién:** Carlos.
- **Dónde:** Limpieza Nota 2; `AGENTS.md`.

## [2026-10-28] corrida | MVP: bots por nivel, la base de aperturas, el repertorio y la guía (05:45–13:39)
- **Qué:** la primera corrida desatendida construyó el MVP. Sus commits principales (merges a `main`):
  - `997c5cb` T1 base del proyecto · `482f810` T2 tablero y reglas (chessground + chess.js) · `414b32e` T3 comparación de motores · `c708ef7` T4 motor y niveles 300–1200 · `2124ea2` T5 jugar contra un bot.
  - `ea6f83c` T6 base de aperturas (131 variantes, fuente lichess CC0, validadas con el motor) · `7e6dc12` T7 repertorio y T10 edición · `2f762c7` T8 cursos · `3e6c077` T9 la guía en la partida · `b7891ba` T12 registro y Refuerza.
  - `fc37b17`, `3729dff`, `349d34f` arreglos de los tres pases adversariales de P0 · `729b874` (rama `gh-pages`) primera publicación, desde `a01ec41`.
  - `b1bc8b6` reloj · `78f36d1` estrellas · `e0cc05a` ayudas · `80fa935` temperamento · `36872fe` practicar desde el resumen · `d0efb1f` pantalla Aperturas · `9c4b342` servir en la red de la casa · `5c6e260` sin internet (PWA) · `ff98d58` Mis partidas · `282a427` importar PGN · `6bc98b5` avatares · `a0fdc1c` sonido · `64c7a28` repaso espaciado.
  - `f37398b` T20 revisión de UX · `b674749`, `e3cfe0c`, `2a9d9d6` arreglos de los pases adversariales de P1 · `492634b` y `7238111` T13: los 47 personajes y la calibración de 100 a 3000 · `525a3d3` capturas finales · `b62b5f0` (rama `gh-pages`) segunda publicación.
- **Por qué:** las decisiones 1 a 20 de arriba.
- **Quién:** la corrida (Opus 5.5), con las 12 notas que Carlos agregó durante el día.
- **Dónde:** MVP; `iterations/v1/` (manifiesto y capturas).

## [2026-10-28] corrida | Limpieza visual: Jugar y Aprender como chess.com (14:08–)
- **Qué:** la segunda corrida desatendida rehace Jugar y la sección de aprender, cambia los retratos de los personajes y limpia el resto con la "Pantalla limpia"; Carlos agregó dos notas en el camino (Nota 1: "Aperturas y defensas" con favoritas; Nota 2: esta bitácora y el cierre de la vuelta 1). Cada tarea, en su rama, integrada a `main` con `--no-ff`.
- **Por qué:** las decisiones 21 a 26 de arriba: Carlos probó la app en su iPhone y Jugar y Repertorio se veían sucios comparados con chess.com.
- **Quién:** la corrida (Opus 5.5), con el instructivo de Carlos.
- **Dónde:** Limpieza; `iterations/v2/` (manifiesto y capturas de antes y después).

## [2026-10-28] cambio | L0: capturas de antes de todas las pantallas
- **Qué:** las 19 pantallas, en los dos perfiles, antes de tocar nada; y una prueba que las vuelve a tomar después (`tests/e2e/capturas-v2.spec.ts`, fuera de la suite normal).
- **Por qué:** la "Pantalla limpia" se juzga comparando: sin el antes no hay contra qué medir el después.
- **Quién:** la corrida (Limpieza L0).
- **Dónde:** merge `4c32f64`; `iterations/v2/capturas/antes/`.

## [2026-10-28] cambio | L1: retratos de calidad en tres estilos libres, a escoger en Ajustes
- **Qué:** cada personaje tiene un `aspecto` (edad, piel, peinado, color de pelo, barba, lentes, gorro, ropa y gesto) y se dibuja en el navegador con DiceBear en tres estilos: Ilustrado (ToonHead, CC BY 4.0, el recomendado), Caricatura (Avataaars, libre para uso personal y comercial) y Dibujado a mano (Open Peeps, CC0). Los 47 distintos en cada estilo; seis frases reescritas para que no nombren aperturas, jugadas ni nada en inglés.
- **Por qué:** los dibujos hechos en código no llegaban a la calidad de chess.com; las colecciones libres sí, sin costo y con licencia confirmada en su fuente. El gusto lo escoge Carlos con un toque.
- **Quién:** Carlos pidió (decisión 22); la corrida escogió los estilos y recomendó Ilustrado por ser el más parecido a un retrato de busto ilustrado.
- **Dónde:** merge `d5d02de`; `src/bots/retratos.ts`; `specs/personajes.md`; `LICENCIAS.md`.

## [2026-10-28] cambio | L2: Jugar como "Play Bots"
- **Qué:** una sola pantalla con el escogido en grande y su frase en un globo, la cuadrícula de retratos en Principiante, Intermedio, Avanzado y Maestro con mis estrellas, y abajo, fijos, Opciones (tiempo, guía, mis líneas y ayudas, guardadas al momento), el color en tres botones y Jugar. Entra el último bot con el que jugué. Los grupos de tiempo pasaron a Bala, Relámpago y Rápida.
- **Por qué:** Carlos escoge rival por cara y nivel, no leyendo su estrategia (decisión 23); y nada en inglés (§3).
- **Quién:** Carlos.
- **Dónde:** merge `e8cb6f6`; `src/pantallas/Jugar.tsx`; `specs/ux.md`.

## [2026-10-28] cambio | L3 (Nota 1): "Aperturas y defensas" con Mis favoritas y Todas
- **Qué:** Aprender, Repertorio y Aperturas se vuelven una sola sección en la pestaña Aprender; las favoritas empiezan vacías y son el repertorio para todo lo demás; cada apertura y cada variante se abren paso a paso; el inglés, el ECO y la fuente, solo en "Detalles". Lo guardado se migra sin perder el avance. Exportar e importar, en Más → Tus datos. Agregar o editar líneas sale de la vista.
- **Por qué:** Carlos abrió Aprender y no entendió "mi repertorio": parecía una mezcla de su guía con otra cosa y, como principiante, no sabía qué tocar (decisión 24).
- **Quién:** Carlos (Nota 1).
- **Dónde:** merge `bbd14fa`; `src/aprender/`, `src/pantallas/AperturasYDefensas.tsx`; `specs/aprender.md`.

## [2026-10-28] cambio | L4: limpieza del resto con la "Pantalla limpia"
- **Qué:** Inicio, lección, repaso, partida (con la guía y el resumen), Refuerza, Mis partidas, Más y Ajustes sin párrafos que expliquen, sin etiquetas de origen, sin inglés ni ECO, sin adornos; una sola letra (Inter).
- **Por qué:** la misma vara para toda la app (decisión 21).
- **Quién:** Carlos pidió; la corrida aplicó pantalla por pantalla (tabla en el ESTADO de la corrida).
- **Dónde:** merge `d055411`; `iterations/v2/capturas/despues/`; `specs/ux.md`.

## [2026-10-28] aprendizaje | Al usar React, un efecto de una sola línea puede devolver algo que no es limpieza
- **Qué:** `useEffect(() => window.scrollTo(0, 0), …)` tumbó la app en Chromium: ahí `scrollTo` ya devuelve una promesa y React la trató como función de limpieza.
- **Por qué importa:** pasó en una prueba en la computadora y no en el iPhone; con llaves (`useEffect(() => { … })`) el efecto no devuelve nada.
- **Quién:** la corrida, al probar la L3.
- **Dónde:** `src/App.tsx`; merge `bbd14fa`.

## [2026-10-28] cambio | L7 (Nota 2): esta bitácora, el cierre de la vuelta 1 y las reglas en specs/
- **Qué:** `log.md` con las 26 decisiones, las dos corridas y cada cambio; `iterations/v1/feedback.md`, `changes.md` y `learning.md`; `specs/ux.md` (Pantalla limpia), `specs/aprender.md`, `specs/personajes.md` y `specs/publicacion.md`; `context/producto.md` con el objetivo y el papel de la guía; la regla en `AGENTS.md`.
- **Por qué:** que la lógica de lo que Carlos pide no se quede en el chat y los próximos productos la traigan (decisión 26).
- **Quién:** Carlos (Nota 2).
- **Dónde:** merge `1922ecc`.

## [2026-10-28] cambio | L5: tres pases adversariales sobre la limpieza (21 hallazgos, todos arreglados)
- **Qué:** tres revisores nuevos, uno por pase, compararon cada pantalla antes y después contra la "Pantalla limpia" y las referencias. Pase 1: 9 hallazgos; pase 2: 7; pase 3: 5. Lo más importante que corrigieron: con "Mis favoritas" vacía la guía y el resumen ya no nombraban la apertura (ahora la base la nombra siempre); quedaban etiquetas de origen ("tu repertorio", "de la base", "Tu guía dice"); se había perdido la idea general de cada apertura; dos frases de personajes recordaban a bots de chess.com.
- **Por qué:** al rehacer una pantalla se pierden avisos y datos sin que nadie lo note; un revisor que no hizo el trabajo los encuentra. El tercer pase no terminó en 0 (era el último permitido); sus 5 hallazgos se arreglaron con prueba.
- **Quién:** la corrida (Limpieza L5).
- **Dónde:** commits `ec8b0a2`, `b3c449d` y el de los arreglos del pase 3; las tablas de hallazgos en el ESTADO de la corrida.

## [2026-10-28] aprendizaje | Cuando el repertorio pasa a "lo que el usuario escoge", cada lugar que lo usaba necesita su caso vacío
- **Qué:** al cambiar el repertorio sembrado por favoritas que empiezan vacías, la guía, el resumen y Refuerza siguieron funcionando, pero en silencio: con cero favoritas ya no nombraban la apertura ni ofrecían práctica.
- **Por qué importa:** las pruebas usaban favoritas sembradas y no lo vieron; lo encontraron los pases adversariales. Regla: al cambiar el origen de un dato, probar cada pantalla con ese dato vacío.
- **Quién:** la corrida, en los pases 2 y 3.
- **Dónde:** `tests/unit/aprender.test.ts`; `specs/aprender.md` (regla 8).

## [2026-10-28] cambio | L6: pruebas finales en verde, publicación y comprobación
- **Qué:** sobre `main` `d1d20a2`: `npm test` → 144 de 144; `npm run e2e` → 82 de 82 (iPhone y escritorio). `npm run publicar` subió el sitio a `gh-pages` (`ad94e9d`). Comprobación: la página da 200, el motor sale como `application/wasm`, y Playwright contra la página publicada pasa 6 de 6 (el bot juega, sin internet funciona, y la página ya trae Jugar con los 47 retratos y "Aperturas y defensas": `tests/publicado/limpieza.spec.ts`).
- **Por qué:** solo se publica con todo en verde, y lo publicado se comprueba en la página de verdad (decisión 15; `specs/publicacion.md`).
- **Quién:** autorizado por Carlos en el instructivo de la limpieza (regla 5).
- **Dónde:** <https://carlosaguerof.github.io/chess/>; `gh-pages` `ad94e9d`.

## [2026-10-28] cambio | La página ya no hace zoom al jugar en el iPhone
- **Qué:** jugando contra Brisa en el iPhone, desde la jugada 6 la página se ensanchaba (el tablero cortado a la derecha, la lista de jugadas en un renglón fuera de la pantalla) y Safari cambiaba el zoom solo. Reproducido en WebKit a 390×844 con la partida del reporte (1.e4 e5 2.d3 c6 … 8.exd5): el ancho de la página pasó de 390 a 473 px en 6.Ae2, 660 px en 8.exd5 y 694 px tras la respuesta de Brisa, con el tablero estirado a ese mismo ancho.
- **Causa:** en el celular, la rejilla de la partida tenía una sola columna `1fr`, que no puede medir menos que su contenido más largo. La lista de jugadas va en un renglón (`nowrap`), así que cada jugada ensanchaba la columna, y con ella el tablero (que mide el 100 % de la columna), los botones y la página. Al pasar del ancho de la pantalla, Safari se aleja para que quepa: ese era el "zoom".
- **Arreglo (`src/estilos.css`):** la columna de la partida y la de las lecciones van con `minmax(0, 1fr)`: miden la pantalla y la lista se desliza dentro de su propio espacio, con la última jugada a la vista (eso ya lo hacía `ListaJugadas`). Además, `touch-action: manipulation` en toda la app para que el doble toque (dos casillas tocadas rápido, dos toques a un botón) no haga zoom, sin quitar el zoom con dos dedos; el tablero sigue con `none`. Y letra de 16 px en los campos de texto (hoy no hay; es para que un campo futuro no haga zoom al tocarlo).
- **Por qué así:** se arregla en la causa (lo que empujaba la página) y no tapando el síntoma con `overflow-x: hidden`, que escondería el próximo desborde en vez de mostrarlo en la prueba.
- **Prueba:** `tests/e2e/zoom-iphone.spec.ts` (perfil iPhone): la partida del reporte y una de 40 jugadas, jugadas por toques, y la lección más larga en sus dos fases, con su variante y su apertura; tras cada jugada, el ancho de la página ≤ el de la pantalla y la escala en 1. Sin el arreglo falla en 6.Ae2 (473 > 390). Y `tests/publicado/zoom.spec.ts` lo comprueba en la página publicada. La regla quedó en `specs/ux.md` ("En el iPhone").
- **Quién:** Carlos reportó el bug con su captura; arreglado por la corrida "arreglar zoom".
- **Dónde:** rama `fix/zoom-iphone`, merge a `main`; publicado con `npm run publicar`. La salida de las pruebas y la comprobación de lo publicado, en `00_corridas/chess/2026-10-28_REPORTE_arreglar-zoom.md`.

## [2026-10-28] cambio | El arreglo del zoom, verificado por Carlos en su iPhone
- **Qué:** Carlos jugó en su iPhone real, en la página publicada con el arreglo, y ya no hace zoom ni se corre de lado.
- **Por qué importa:** las pruebas lo comprobaban en WebKit a 390×844; el gesto del doble toque solo se ve en un iPhone de verdad. Con esto, el arreglo queda cerrado.
- **Quién:** Carlos, al día siguiente del arreglo.
- **Dónde:** la entrada anterior; `00_corridas/chess/2026-10-28_REPORTE_arreglar-zoom.md`.

## [2026-10-28] cambio | 1. Aprender ya no tiene "Mis favoritas": "Con blancas" y "Con negras"
- **Qué:** las dos pestañas de Aprender son "Con blancas" y "Con negras", con mis aperturas de ese color. Las favoritas y el ♡ se apagan sin borrarse: quedan detrás de `FAVORITAS_PRENDIDAS` (`src/aprender/interruptores.ts`), para cuando haya varios usuarios. "Que juegue mis líneas", la guía en la partida y el texto de Opciones ("El bot entra a tus aperturas") usan todas mis aperturas. Lo guardado en el navegador (favoritas, avance, repaso) no se toca ni rompe nada al abrir.
- **Por qué:** la app es de un solo usuario y ya sabe cuáles son mis aperturas; escogerlas con un ♡ era un paso de más. Las favoritas sirven cuando cada usuario escoja las suyas.
- **Quién:** Carlos, después de usar la app en su iPhone.
- **Dónde:** rama `feat/ajustes-app`; `src/pantallas/AperturasYDefensas.tsx`, `src/aprender/favoritas.ts` (`misAperturas`, `useMiRepertorio`); `specs/aprender.md`. Pruebas: `tests/e2e/ajustes-app.spec.ts`, `tests/unit/ajustes-app.test.ts`; las de favoritas se saltan con su interruptor apagado y vuelven si se prende.

## [2026-10-28] cambio | 2. Solo mis cursos: las populares de la base se apagan
- **Qué:** Aprender trae los 9 cursos de mi árbol: con blancas, la Italiana, la Alapin, el Avance contra la Caro-Kann y contra la Francesa, la captura contra la Escandinava y "Otras defensas contra 1.e4"; con negras, la Caro-Kann, la Eslava y "...c6 + ...d5 contra lo demás" (sí es un curso: "Otras aperturas de blancas"). Se apagan, sin borrarse, las 5 que agregó la base como populares (decisión 9): Sistema Londres, Gambito de Dama, Siciliana con negras, Escandinava con negras y Gambito de Dama Declinado (`POPULARES_PRENDIDAS`). Qué tocaba cada una:
  - **Aprender:** sus 5 cursos ya no salen ni se abren por su dirección; el avance que tuvieran se queda guardado.
  - **La guía:** ya no sugiere jugadas de ellas (Pista y Respuesta) ni ofrece "Practicar esta línea" de ellas; sí nombra la apertura si la partida entra ahí (p. ej. si el bot abre con el Londres).
  - **"Que juegue mis líneas" y Refuerza:** solo mis cursos.
  - **El Repaso de hoy:** sin cambios en su lógica; como lee mis cursos, una lección aprendida de una popular ya no vuelve (su ficha sigue guardada).
  - **Los libros de los bots:** sin cambios. Ningún bot las usaba "para mí": son el estilo de cada bot (lo que él abre o cómo se defiende) desde la T5, antes de que existieran las populares. Además, que el bot juegue la Siciliana o la Escandinava con negras es justo lo que practico con la Alapin y la captura.
  - **"Otras defensas contra 1.e4"** se queda: es el "otros → Principios" con blancas de mi árbol, no una popular.
- **Por qué:** "solo mis cursos". Las populares estaban para conocer otras opciones; hoy meten ruido en lo que estoy aprendiendo.
- **Quién:** Carlos.
- **Dónde:** `src/aprender/interruptores.ts` (`MIS_APERTURAS` sale de `GUIA`; `POPULARES`), `src/cursos/datos.ts`, `src/guia/guia.ts`; la base (`conocimiento/`) no cambia.

## [2026-10-28] cambio | 3. "Refuerza lo que fallas" muestra solo lo que he fallado
- **Qué:** Refuerza muestra solo las jugadas falladas, de la que más fallo a la que menos (entre iguales, la que fallo más seguido y luego la que llevo más tiempo sin practicar). Ya no salen las que nunca practiqué ni las que nunca fallé. Sin fallos, dice "Aún no hay jugadas falladas." en una línea, y la tarjeta del inicio lo dice también, sin el botón Reforzar.
- **Por qué:** el nombre dice "lo que fallas"; mezclar lo nunca practicado lo volvía otra cosa. Sin botón, la tarjeta del inicio no invita a una pantalla vacía y sigue diciendo qué es (como la del Repaso).
- **Quién:** Carlos pidió; "sin botón" en vez de "botón inactivo", la corrida (se ve más limpio).
- **De paso:** al terminar una ronda de una sola jugada decía "Repasaste 1 jugadas"; ahora, "1 jugada" (con solo lo fallado, las rondas cortas son comunes).
- **Dónde:** `src/registro/refuerza.ts` (`ordenRefuerza`, `jugadasFalladas`), `src/pantallas/Refuerza.tsx`, `src/pantallas/Inicio.tsx`; `tests/unit/refuerza.test.ts`.

## [2026-10-28] cambio | 4. Sin la pantalla "Tus datos": Exportar pasa a Ajustes
- **Qué:** la pantalla "Tus datos" y su entrada en Más se apagan sin borrarse (`TUS_DATOS_PRENDIDA`); la ruta vieja abre el inicio. Exportar pasa a Ajustes con una línea que dice qué trae (la sección final, con Importar, es la entrada de la opción A, abajo).
- **Por qué en Ajustes y no en Mis partidas:** comprobado en el código (`src/repertorio/edicion.ts`, `exportar`): el archivo traía las favoritas, el avance, el registro de jugadas y el repaso, y **no** traía Mis partidas ni los ajustes. No era "solo el historial", así que no iba en Mis partidas.
- **Quién:** Carlos.
- **Dónde:** `src/App.tsx`, `src/pantallas/Ajustes.tsx`; `src/pantallas/Respaldo.tsx` se queda en el repo.

## [2026-10-28] cambio | 5. En Más, "Instalar en el iPhone"
- **Qué:** una guía para dejar la app en la pantalla de inicio con Safari, en los pasos que Carlos hizo: ⋯ junto a la dirección → Share → View More → Add to Home Screen → Open as Web App prendido → Add; el ícono "Aperturas" aparece en la pantalla de inicio. Los botones van en inglés, como los muestra su iPhone, con su explicación en español. Cada paso lleva un dibujo propio hecho en el código (nunca sus capturas: traen sus contactos y el repo es público). Dice que es para iPhone con Safari y que para Android o computadora aún no hay guía. Si la página ya corre como app, en lugar de los pasos dice "Ya la tienes como app". Al final: funciona sin internet después de abrirla una vez, lo que guardas vive en esa app y, para pasar el avance de Safari, Respaldo en Ajustes.
- **El nombre:** "Instalar en el iPhone": dice qué hace y dónde, así que alguien con Android sabe desde el menú que no es para él; en el iPhone, "instalar" ya quiere decir "como app".
- **Chrome en el iPhone:** no llegaron capturas, así que solo va Safari.
- **Por qué:** instalada se abre como una app, sin la barra de Safari, y funciona sin internet.
- **Quién:** Carlos (los pasos y las capturas); el nombre y los dibujos, la corrida.
- **Dónde:** `src/pantallas/Instalar.tsx`, `src/estado/instalada.ts`; `specs/ux.md`.

## [2026-10-29] cambio | Nota 1: "cómo funciona" con un ⓘ en Repaso de hoy y en Refuerza
- **Qué:** un ⓘ junto al título del Repaso de hoy y de Refuerza, en el inicio y en sus pantallas (en el repaso, arriba de la lección). Al tocarlo, un globito con "Ver cómo funciona el Repaso de hoy" o "Ver cómo funciona Refuerza"; al tocar el enlace, una ventana con la explicación en pasos cortos, uno por vista, con Atrás a la izquierda (no en el primero) y Siguiente a la derecha, que en el último dice "Salir". Un toque fuera cierra el globito y la ventana. El último paso de las dos dice que es opcional.
- **Lo que explica sale del código:** el repaso, de `src/repaso/repaso.ts` (por lección, entra al terminarla, 1-3-7-14-30 días sin ayuda, mañana si fallas o pides ayuda, te espera si te atrasas, se apaga en Ajustes); Refuerza, de `src/registro/` (qué se guarda, Pista y Respuesta cuentan como fallo, el orden y desde dónde se practica). Una prueba compara los plazos del texto con `ESCALONES`.
- **Por qué:** ayuda breve y a la mano (N10) sin párrafos en la pantalla (Pantalla limpia).
- **Quién:** Carlos (Nota 1); "Salir" a la derecha en el último paso, interpretado así porque es lo usual.
- **Dónde:** `src/componentes/ComoFunciona.tsx`; `tests/e2e/ajustes-app.spec.ts` (ⓘ → globito → ventana, Siguiente, Atrás, Salir, tocar fuera, en los dos perfiles).

## [2026-10-29] decisión | 4 (opción A): Exportar e Importar juntos en Ajustes, en "Respaldo"
- **Qué:** Importar se queda, junto a Exportar, en una sección "Respaldo" de Ajustes, con tres frases en palabras de usuario: tu avance vive solo en esta app, en este teléfono, sin nube; Exportar guarda todo en un archivo (a iCloud Drive o a Archivos); Importar lo carga de vuelta (después de borrar la app, en un teléfono nuevo o para pasar el avance de Safari a la app instalada). Importar pregunta antes de reemplazar (N5) y dice qué trae el archivo. El archivo ahora sí trae **todo**: avance, registro, repaso, Mis partidas y los ajustes (las estrellas, el estilo, el sonido, el último bot…); un archivo de antes, sin partidas, se sigue leyendo y no borra las que hay. Abierta como app, Exportar ofrece compartir el archivo si el teléfono puede; si no, lo descarga. "Tus datos" sigue fuera.
- **Por qué:** sin importar no había forma de recuperar un respaldo ni de pasar el avance de la pestaña de Safari a la app instalada: en el iPhone son copias separadas. Y "Exportar guarda todo" tenía que ser cierto. Compartir en modo app, porque ahí una descarga puede no dejar el archivo a la mano (no comprobado en un iPhone real).
- **Quién:** Carlos (opción A, por la dirección).
- **Dónde:** `src/componentes/SeccionRespaldo.tsx`, `src/estado/respaldo.ts`, `src/repertorio/edicion.ts`; `tests/e2e/ajustes-app.spec.ts` (exportar baja todo, importar pregunta, modo app descarga o comparte).

## [2026-10-29] aprendizaje | Un nombre de estilo nuevo puede pisar uno viejo sin que ninguna prueba falle
- **Qué:** el globito del ⓘ se llamó `.globo`, igual que el globo con la frase del bot en Jugar, y `.info`, igual que el aviso azul de la lección. Las pruebas pasaban (buscan textos y botones, no cómo se ven); lo vio la revisión de las capturas de después: un triángulo blanco que no era del globito, y el globo del bot habría quedado flotando.
- **Por qué importa:** los estilos de esta app viven en un solo archivo y cualquier nombre se comparte. Regla: antes de crear una clase, buscarla en `src/estilos.css`; y revisar las capturas de después, no solo correr las pruebas.
- **Quién:** la corrida, en la revisión de UX.
- **Dónde:** `.globo-info` e `.info-como` en `src/estilos.css`; la prueba "los estilos nuevos no pisan los de antes" en `tests/e2e/ajustes-app.spec.ts`; `iterations/v2/revision-ux-ajustes.md`.

## [2026-10-29] decisión | Lo que queda para cuando haya más usuarios
- **Qué:** una sección "Cuando haya más usuarios" en `context/despues.md`: lo que se apagó en estos ajustes y cómo se prende (favoritas, cursos populares, "Tus datos"), más lo que Carlos dejó para entonces: el perfil con guardado en la nube (la corrida que se detuvo el 2026-10-28), "Enviar feedback" en Más, la analítica con PostHog, un aviso de cookies y privacidad, y "Escoger tu ruta de aperturas". Nada se construye: solo queda anotado, con su porqué.
- **Por qué:** que no se pierda, y que nada de eso entre al escalón en curso (regla del MVP).
- **Quién:** Carlos, por la dirección.
- **Dónde:** `context/despues.md`.

## [2026-10-29] corrida | Ajustes de la app: pruebas en verde, merge, publicación y comprobación
- **Qué:** `npm test` → 156 de 156; `npm run e2e` → 103 pasaron y 9 se saltaron a propósito (en cada perfil, las 3 de favoritas y "Tus datos", apagadas; y las 3 del zoom en escritorio); `npm run e2e:pages` contra el sitio construido → 9 de 9. Merge `--no-ff` a `main` (`33b9f4e`) y `git push origin main`. `npm run publicar` subió el sitio (`gh-pages` `697c975`); GitHub Pages: `built`. Comprobación: la página da 200, sirve el código nuevo (`assets/index-DYIgBwXH.js`) y `SITIO=https://carlosaguerof.github.io/chess/ npm run e2e:pages` pasa 9 de 9 (con `tests/publicado/ajustes-app.spec.ts`: Aprender por color, el ⓘ, la guía para instalar y Respaldo).
- **Por qué:** solo se publica con todo en verde, y lo publicado se comprueba en la página de verdad (`specs/publicacion.md`).
- **Quién:** autorizado por Carlos en el prompt de la corrida ("Publicar está autorizado con todo en verde").
- **Dónde:** <https://carlosaguerof.github.io/chess/>; el reporte, en `00_corridas/chess/2026-10-28_REPORTE_ajustes-de-la-app.md`.

## [2026-10-29] corrida | Curso piloto de la Caro-Kann (escalón 1), desde las 00:44
- **Qué:** la corrida que hace el escalón 1 con un solo curso completo, la Caro-Kann: corrige la base, cambia la notación a figuras, construye la lección nueva, escribe el curso con el porqué de cada jugada, comprueba los textos con el motor, hace las pantallas, corre los pases adversariales y publica. La vuelta es la v3 (`iterations/v3/manifest.md`); la corrida del perfil que había abierto esa carpeta se detuvo el 2026-10-28 y su manifiesto queda en git.
- **Por qué:** la necesidad de Carlos es aprender sus aperturas comprendiéndolas, no de memoria. Primero un curso completo que él prueba en el iPhone; con lo que diga se ajusta el formato antes de hacer los otros siete (regla del MVP: empezar chico, probar y crecer).
- **Quién:** Carlos aprobó el diseño (A, con el piloto de la Caro-Kann) el 2026-10-29.
- **Dónde:** instructivo **Caro-Kann** = `2026-10-29_INSTRUCTIVO_curso-caro-kann.md`, con el diseño `2026-10-28_DISENO_escalon-1.md` (en el repo de las corridas, fuera de este).

## [2026-10-29] cambio | C1: 43 correcciones de la base, cada una comprobada con el motor
- **Qué:** los planes y las ideas de la base (`scripts/base/definiciones/*.json`, reconstruida con `npm run base`) traían errores de ajedrez y faltantes que hoy se ven en la app. Se corrigieron 43: 15 errores (por ejemplo, la Grünfeld de la Escandinava decía que el alfil tenía varias casillas y solo 7...Ae6 sirve; la Eslava del Cambio decía "desarrolla igual que blancas", que pierde material; el Milner-Barry no es un error sino un gambito legítimo), 25 faltantes (las trampas 4.h4 e6, 7...Dc7 en el Cambio de la Caro-Kann, 7.Axh6 en la Lputian, 8...Dxd4 en la Alapin…) y 3 frases sin fuente que se quitaron. Las líneas no cambiaron.
- **Por qué:** nada se inventa en el ajedrez; lo que la teoría y el motor desmienten no se enseña. Los cursos se escriben sobre esta base.
- **Cómo se comprobó:** 60 comandos del motor (Stockfish 19 lite, profundidad 18; 16 para las amenazas), más chess.js para la estructura de peones y la transposición 1.c4 c6 2.e4 d5. Un hallazgo contra la investigación: esa transposición sí está en la base (el Panov acelerado). La tabla completa, con el antes, el después y cada comando: `iterations/v3/correcciones-de-la-base.md`. La prueba que cuida que no vuelvan: `tests/unit/correcciones-base.test.ts`.
- **Quién:** la investigación del porqué las encontró; la corrida las aplicó y las volvió a comprobar (instructivo Caro-Kann, C1).
- **Dónde:** `scripts/base/definiciones/`, `conocimiento/base.json` y las páginas `conocimiento/<apertura>.md`.

## [2026-10-29] cambio | C2: las jugadas en figuras (♘f3), y en Ajustes, Figuras o Letras
- **Qué:** en toda la app las jugadas se ven en figuras de entrada (♘f3, ♗xc4, ♕d1, `0-0`). En Ajustes, una sección "Notación" con dos opciones, cada una con su ejemplo: **Figuras** (♘f3) y **Letras** (Nf3, la notación formal en inglés, con `O-O`). Nunca las dos juntas. Reemplaza las letras en español (R D T A C) en la pantalla: la lista de jugadas, la guía, los resúmenes, Refuerza, Mis partidas, Aprender (líneas, planes, nombres de variantes) y la lección.
- **Cómo:** por dentro los textos siguen en la notación de las guías de Carlos (R D T A C), así no se reescribe la base; al pintarse pasan por `mostrarTexto` (`src/ajedrez/mostrar.ts`), que cambia solo la letra de la pieza cuando la sigue una casilla ("Af5", "Cbd7", "Txe1") y deja las palabras ("Caro-Kann", "Réti"). La opción se guarda en el navegador (`ajedrez.v1.notacion`) y viaja en el Respaldo.
- **Por qué:** las figuras son universales y fáciles, como en chess.com; las letras en inglés sirven para leer libros y otros sitios. Las dos juntas confunden.
- **Quién:** Carlos (diseño del escalón 1, §6). AGENTS.md y `context/producto.md` ya dicen la regla nueva.
- **Dónde:** `src/ajedrez/mostrar.ts`, `src/pantallas/Ajustes.tsx`; pruebas: `tests/unit/notacion-mostrar.test.ts` (la conversión, en los dos sentidos, sin tocar palabras) y `tests/e2e/c2-notacion.spec.ts` (el cambio en Ajustes se ve en la lista de jugadas y en Aprender, y se recuerda al recargar, en los dos perfiles). Las pruebas que esperaban "Af5" o "Dxf7#" ahora esperan "♗f5" y "♕xf7#".

## [2026-10-29] cambio | C3: la lección nueva, solo para el curso de la Caro-Kann
- **Qué:** una lección nueva (diseño §4) para el curso piloto. Dos vueltas por variante: **Aprender** (te dice la jugada y su porqué; espera a "Siguiente" cuando hay algo que leer) y **Practicar** (pregunta por la meta, sin la jugada; ciclo rápido: la máquina contesta sola a los 0.9 s). Tablero limpio en tu turno; las flechas de la siguiente jugada, apagadas de entrada y con su interruptor en Ajustes. La ayuda en tres escalones: Pista (la idea), Otra pista (la pieza marcada) y Respuesta (la flecha con su porqué; cuenta como fallo para Refuerza y el Repaso). El error se explica (lo que trae el curso, la pieza que deja sin defensa o la meta que no cumple, y si el motor ve que pierde material, lo dice) y se queda con su flecha roja hasta "Reintentar"; la jugada buena de otra línea (la trae la base) sale en azul, sin contar como fallo. "Variante N de M", "Jugada N de M" y la línea en un renglón. Atrás regresa una jugada; Empezar de nuevo pregunta antes. El avance se guarda en el teléfono y se retoma donde te quedaste. Al terminar Aprender, el plan con sus flechas; al terminar Practicar, el resumen (la línea, la idea clave, en qué te equivocaste) con tres salidas. Un espacio fijo de mensajes narra todo y no se quita solo.
- **Lo que se conecta:** cada jugada de Practicar se registra como antes y alimenta Refuerza; cada variante terminada entra al Repaso de hoy. Las variantes del curso son las lecciones de la Caro-Kann para el Repaso, el inicio y "Practicar esta línea". Lo que ya llevaba en el Repaso de las lecciones viejas de la Caro-Kann pasa a la lección nueva de la misma respuesta (una vez, sin borrar nada). Los otros siete cursos siguen con la lección de antes.
- **Por qué:** lo que funciona de lichess (el ciclo rápido, la espera para leer, la explicación del error que no se va) y lo que hacemos mejor (sin marcas que delaten, la ayuda por escalones, la jugada buena que no es roja, el avance guardado, el resumen).
- **Quién:** Carlos (diseño del escalón 1, §4).
- **Dónde:** `src/curso/` (`ciclo.ts`, `datos.ts`, `textos.ts`, `avance.ts`, `flechas.ts`, `tipos.ts`), `src/pantallas/LeccionCurso.tsx`, `src/aprender/migracion.ts`; pruebas: `tests/unit/curso-ciclo.test.ts` y `tests/e2e/c3-leccion.spec.ts` (cada punto, en los dos perfiles).

## [2026-10-29] cambio | C4: el curso de la Caro-Kann, con el porqué de cada jugada
- **Qué:** el contenido del curso piloto (`conocimiento/cursos/caro-kann.json`): La idea, La estructura (Avance y Clásica), 16 variantes (una por respuesta de blancas que trae la base, de la más común a la más rara: el Avance con 4.Cf3, 4.c3, 4.Cc3, 4.h4, 4.g4 y 4.Ce2; la Clásica; el Cambio y el Panov; los Dos Caballos; 2.Cf3 con 3.d3 y con 4.Ce5; 2.c4; 3.f3; 2.d3 y 2.Ac4), cada una con su plan; tres "¿Y si…?" (4...e6 contra 4.h4 y 7...Dc7 en el Cambio, tuyos; 6.h4 en la Bayoneta, del rival); el Repaso con tres reglas y "Lo que tu guía decía distinto"; y un glosario de 13 palabras. Cada jugada mía trae su pregunta por la meta, qué hace, por qué ahora, qué prepara y el cuidado; cada jugada del rival, su frase. Máximo 8 jugadas mías por variante.
- **Las líneas:** salen de la base. Donde la fila de la lista CC0 de lichess se acaba antes, la base trae ahora una `continuacion` con su fuente (Wikibooks, Wikipedia o la mejor del motor), validada como todo: 14 variantes nuevas en `scripts/base/definiciones/caro-kann.json`, 29 jugadas nuevas validadas (ninguna mía pierde más de 1 peón) y los libros de los bots revalidados (ninguna jugada pierde más de 2 peones).
- **Decisión de la corrida:** las lecciones son las respuestas de blancas; mis otras jugadas buenas que trae la base (3...c5 y 4...Cd7) se reconocen dentro de la lección ("buena jugada, pero esta lección enseña otra línea") en lugar de tener lección propia. Agregarlas es un paso (una entrada en `variantes`).
- **Por qué:** la necesidad de Carlos es comprender, no memorizar; nada se inventa: cada jugada sale de la base y cada idea tiene su fuente (guardada en el contenido, no en la app). Los textos son nuestros: ninguno es traducción.
- **Quién:** Carlos (diseño §3 y §5); el contenido, la corrida.
- **Dónde:** `conocimiento/cursos/caro-kann.json`, `scripts/base/definiciones/caro-kann.json` (las `continuacion`), `scripts/construir-base.ts` y `scripts/validar-base.ts` (las leen), `scripts/revisar-curso.ts` (lista lo que no cumple la forma); prueba: `tests/unit/curso-contenido.test.ts`.

## [2026-10-29] cambio | C5: cada afirmación del curso, comprobada con el motor
- **Qué:** 91 comprobaciones (Stockfish 19 lite, profundidad 18; 16 para las amenazas), una por cada "es la mejor", "evita", "pierde" o "es un error" del curso. 89 se sostienen; 2 se corrigieron: en la Bronstein, contra un h4 tardío, solo ...h5 (...h6 es medio peón peor), y en el Panov, 4...dxc4 "es peor" (pierde poco) en vez de "le sirve a blancas". Dos frases sin medida ("lleno de huecos") se cambiaron por lo que dicen las fuentes. Con lo confirmado se agregaron los "por qué no" de 15 jugadas equivocadas conocidas (salen cuando las juegas).
- **Por qué:** nada se inventa en el ajedrez; lo que el motor puede medir, se mide.
- **Quién:** la corrida (instructivo Caro-Kann, C5).
- **Dónde:** `iterations/v3/comprobaciones-del-curso.md` (afirmación, comando, resultado y veredicto); el id de cada comprobación va en el campo `motor` del texto, en `conocimiento/cursos/caro-kann.json`.

## [2026-10-29] cambio | C6: las pantallas del curso, revisadas con la Pantalla limpia
- **Qué:** la tarjeta de la Caro-Kann con su avance ("3 de 16 variantes"); la página del curso con las piezas en orden y su estado (La idea, La estructura, las 16 variantes, Errores y trampas, Repaso), un botón grande "Empezar" o "Seguir: …" y el glosario plegado; las piezas de leer, una página por vista con su tablero y sus marcas; la lista de "¿Y si…?"; y la lección. Capturas de cada pantalla en los dos perfiles (`iterations/v3/capturas/`). La revisión de UX encontró y arregló cuatro cosas: las figuras chicas (ahora un poco más grandes), un peón en e4 que debía estar en e5 en "La estructura", dos flechas de ...c5 que salían de c7 y las pistas que sobraban con la Respuesta a la vista.
- **Por qué:** la vara de todas las pantallas es la Pantalla limpia (`specs/ux.md`), revisada con las capturas en el tamaño del iPhone, no solo con las pruebas en verde.
- **Quién:** Carlos (diseño §7); la revisión, la corrida con la skill `revisar-ux`.
- **Dónde:** `src/pantallas/CursoPagina.tsx`, `src/componentes/Notacion.tsx`; `iterations/v3/revision-ux-curso.md`; pruebas: `tests/e2e/c6-pantallas.spec.ts` y la lección nueva en `tests/e2e/zoom-iphone.spec.ts`.

## [2026-10-29] cambio | C7: tres pases adversariales sobre el curso de la Caro-Kann
- **Qué:** tres revisiones, cada una con un subagente nuevo y solo las seis categorías del instructivo (errores de ajedrez, afirmaciones que el motor no sostiene, textos que delatan la jugada, puntos del diseño §4 que no se cumplen, algo que ya existía y se rompió, texto copiado). Pase 1: 25 hallazgos (8 graves); pase 2: 15 (3 graves); pase 3: 9 (1 grave). Todos se arreglaron. Lo más importante:
  - **El ajedrez:** un caballo de f3 que "cuidaba e4"; un d5 "atacado dos veces" con un solo atacante; un alfil que "se comía" una casilla defendida; una regla del Repaso que regalaba el alfil contra g4; un plan que mandaba el caballo a la casilla de su propio alfil.
  - **Los «¿Y si…?»:** el error "del rival" (6.h4 en la Bayoneta) era su segunda mejor jugada. Pasó a ser un error tuyo (6...h6), y el del rival es ahora 5.Ag2, que pierde un alfil y una torre. **Esto corrige la entrada de C4**, que habla de tres «¿Y si…?» con 6.h4 como error del rival: ahora son cuatro.
  - **Las pistas que delataban:** la de respaldo, armada por el tipo de jugada, daba ideas falsas; ahora cada jugada trae la suya.
  - **Las jugadas buenas:** salían en rojo las que no traía la base. Ahora `buenas` tiene, medida con el motor, toda jugada a 0.2 o menos de la de la lección (91 en 37 posiciones).
  - **La lección:**
    - La Respuesta está a la mano también con un error a la vista.
    - En un «¿Y si…?», el error no dice "esta lección juega…" y el tablero se ve desde tu lado.
    - En el iPhone, la narración tiene altura fija y la ayuda que pides se lleva a la vista.
    - En Practicar, solo "Correcto" (el texto largo se borraba a los 0.9 s).
  - **El Repaso:** las lecciones viejas de la Karpov y la Botvinnik-Carls pasan a la lección de la misma respuesta.
- **Por qué:** nada se inventa en el ajedrez, y las pruebas de forma no ven un texto falso ni una pista que describe la jugada. Cada pase encontró errores en los arreglos del anterior.
- **Quién:** la corrida (instructivo Caro-Kann, C7). Las decisiones que puede cambiar Carlos:
  - Practicar solo dice "Correcto" en lugar de esperar a "Siguiente".
  - La Karpov y la Botvinnik-Carls van a la Clásica y al Avance.
- **Dónde:** `conocimiento/cursos/caro-kann.json`, `src/pantallas/LeccionCurso.tsx`, `src/curso/{ciclo,textos,tipos}.ts`, `src/aprender/migracion.ts`, `src/estilos.css`.
  - Las medidas: `iterations/v3/comprobaciones-del-curso.md` (E-*, P2-*, P3-*).
  - Lo aprendido: `iterations/v3/learning.md` (10 a 20).
  - Las pruebas: `tests/unit/curso-{contenido,ciclo}.test.ts` y `tests/e2e/zoom-iphone.spec.ts`.
  - Los informes de los pases, fuera del repo: `00_corridas/_local/chess/2026-10-29_caro-kann/c7/`.

## [2026-10-29] decisión | C8: el formato de los cursos queda escrito para los otros siete
- **Qué:** `specs/cursos.md` (nuevo) dice cómo se hace un curso del escalón 1, para que la segunda corrida haga los otros siete igual:
  - §1: las seis piezas y el glosario.
  - §2: la lección, con sus dos vueltas, la ayuda en escalones, el error que se queda, las jugadas buenas, el avance guardado y la narración.
  - §3: los textos (los campos de cada jugada, el orden y el largo, sin símbolos, nada se inventa, la fuente de cada idea).
  - §4: dónde vive cada cosa.
  - §5: cómo se comprueba (`revisar-curso`, Vitest, Playwright, el motor y hasta tres pases adversariales).
  
  Lo aprendido en la vuelta (20 puntos, cada uno con su porqué y dónde quedó la regla) está en `iterations/v3/learning.md`.
- **Por qué:** una vuelta se cierra cuando su aprendizaje quedó en las reglas (AGENTS.md). Lo que encontraron los pases (pistas que describen la jugada, `buenas` medidas en cada posición, errores del rival que el motor confirme) es justo lo que la próxima corrida no debe repetir.
- **Quién:** Carlos (instructivo Caro-Kann, C8); la redacción, la corrida.
- **Dónde:** `specs/cursos.md`, `iterations/v3/learning.md`.
- **Una propuesta para Carlos, sin cambiar ninguna regla:** reiniciar la Air antes de una corrida larga con capturas. Esta noche, tras 29 horas encendida, se cayó la pantalla con una captura de WebKit y el perfil iPhone no se pudo correr.

## [2026-10-29] corrida | C9: publicar queda bloqueado (WebKit no arranca en la Air)
- **Qué:** la corrida del curso de la Caro-Kann cierra C0 a C8, integradas a `main`. **No se publicó.** El instructivo pide `npm test` y `npm run e2e` en verde, y el perfil iPhone de `npm run e2e` corre en WebKit, que no arranca desde las 01:54.
- **Las pruebas al cierre** (03:39–03:49, sobre `1fe00b6`):
  - `npm test`: 195 de 195.
  - `npm run e2e -- --project=escritorio`: 66 pasan y 8 se saltan (son del iPhone).
  - El perfil iPhone emulado en Chromium (390×844): 71 pasan y 3 se saltan.
  - `npm run e2e -- --project=iphone`: `browserType.launch: Timeout 180000ms exceeded`.
- **Por qué no arranca:** a las 01:54 se cayó WindowServer (`IOSurface … limit reached`, con una captura de 390×844) y la sesión de Carlos quedó en la pantalla de inicio. Sin sesión gráfica, WebKit no arranca; Chromium sí. Hace falta que Carlos entre con su contraseña.
- **Quién:** la corrida; lo que sigue, Carlos (un paso).
- **Dónde:** `00_corridas/chess/2026-10-29_BLOQUEADO_curso-caro-kann.md`, que trae los pasos para cerrar C9: las pruebas de WebKit, las capturas del iPhone 13 a 16, `npm run publicar` y la comprobación contra la página publicada.

## [2026-10-29] corrida | C9: publicado el curso de la Caro-Kann, con las pruebas del iPhone en WebKit
- **Qué:** Carlos entró a la Air a las 10:57 y WebKit volvió a arrancar. Se cerró C9:
  - `npm test`: 195 de 195 (26 archivos).
  - `npm run e2e`, los dos perfiles, una sola corrida (11:05–11:13): **138 pasan, 12 se saltan, ninguna falla**. iPhone (WebKit): 72 pasan y 3 se saltan; escritorio: 66 pasan y 9 se saltan (las del iPhone y las de favoritas, que se saltan en los dos).
  - Las capturas del iPhone del curso (`iterations/v3/capturas/iphone`, de la 02 a la 19) se rehicieron en WebKit: eran de antes de los arreglos de los pases.
  - Publicado: `npm run publicar` → `gh-pages` `ad36251`, desde `main` `0e86eb9`. Comprobación: `curl -sI` da 200 y el `.wasm` del motor sale como `application/wasm`. `SITIO=https://carlosaguerof.github.io/chess/ npm run e2e:pages`: 11 pasan y 1 se salta (la del zoom, solo del iPhone). Trae una prueba nueva, `tests/publicado/curso-caro-kann.spec.ts`: el curso abre y la lección de la Tal se juega hasta el plan.
  - Ningún mensaje de `IOSurface` en el registro del sistema durante las pruebas.
- **Lo que encontró la revisión de las capturas:** en el plan de la Tal, en el iPhone, el renglón de "El de blancas" se asomaba cortado a la derecha de "Ahora, Practicar". Ya pasaba en las capturas de Chromium del pase 2 y nadie lo vio. Arreglo: el botón va en una franja del color del panel, a todo lo ancho (`ee65b8e`), con su prueba en `tests/e2e/zoom-iphone.spec.ts`, que falla sin el arreglo. Además, las capturas del curso esperan 250 ms, porque la pieza salía a medio camino de su animación.
- **Por qué:** el instructivo pide `npm test` y `npm run e2e` en verde antes de publicar, con el iPhone en WebKit. La pantalla con el renglón cortado es la que Carlos recorre en la prueba de MAÑANA (variante 4).
- **Quién:** Carlos pidió cerrar C9 (`00_corridas/chess/2026-10-29_PROMPT_publicar-curso-caro-kann.md`); la sesión lo hizo.
- **Dónde:** `0e86eb9` (merge de `ee65b8e`, el arreglo, y `198f2e1`, las capturas); lo aprendido, en `iterations/v3/learning.md` (21 y 22), `specs/ux.md` (En el iPhone, regla 5) y `specs/cursos.md` §2; el cierre, en el REPORTE de la corrida, sección "C9, cerrada".

## [2026-10-29] decisión | Correcciones de la Caro-Kann: los 7 comentarios de Carlos en el iPhone, en una corrida
- **Qué:** Carlos recorrió el curso publicado en su iPhone y dejó 7 comentarios (`iterations/v3/feedback.md`). Una corrida los arregla en este orden: C1 coordenadas en los tableros de leer (puntos 1 y 4), C2 Practicar sin ayudas que no pediste (5), C3 "Ver paso a paso" (2 y 3), C4 publicar, C5 las marcas en el tablero (6 y 7, al final y con revisión de la torre), C6 bitácora y reglas, C7 publicar las marcas con el "publica". La vuelta sigue siendo la v3.
- **Por qué:** Aprender le gustó mucho y se protege; Practicar daba pistas que no pidió; el principiante no se imagina las jugadas solo con el texto; y las marcas, "si se hace bien, quedaría increíble; pero si no, lo puede arruinar visualmente".
- **Quién:** Carlos (instructivo `00_corridas/chess/2026-10-29_INSTRUCTIVO_correcciones-caro-kann.md`, con sus Notas 1 a 3: solo la Caro-Kann por ahora; las reglas de las marcas v1.1; la torre es "Air - chess - torre").
- **Dónde:** `iterations/v3/feedback.md`, `iterations/v3/changes.md`; el estado de la corrida, en `00_corridas/chess/2026-10-29_ESTADO_correcciones-caro-kann.md`.

## [2026-10-29] cambio | C1: coordenadas en los tableros de leer de la Caro-Kann
- **Qué:** los tableros de La idea y de La estructura llevan las mismas coordenadas que la lección (a–h y 1–8 dentro de las casillas), volteadas porque el curso es con negras. También el tablero de la ventana del paso a paso (C3).
- **Por qué:** "Los necesito para ubicar mejor lo que dice abajo." (punto 1). El tablero de la lección ya las tenía (punto 4).
- **Quién:** Carlos (feedback); la corrida.
- **Dónde:** `65d8cb4`. `src/componentes/TableroMini.tsx` (`coordenadas`), `src/pantallas/CursoPagina.tsx`; prueba `tests/e2e/correcciones-coordenadas.spec.ts` (falla sin el arreglo). Los tableros de las tarjetas y de los otros cursos no cambian (Nota 1).

## [2026-10-29] cambio | C2: Practicar sin ayudas que no pediste
- **Qué:** en Practicar, en tu turno solo se lee la frase del rival; nada de tu jugada ni la pregunta por la meta. La Pista, si la pides, da la meta en palabras (lo que antes era la pregunta); la segunda marca la pieza, sin más texto. La Respuesta es solo la flecha. Después de tu jugada (correcta o tras la Respuesta) llega la explicación (qué hace, por qué ahora, qué prepara y el cuidado) y la máquina espera a "Siguiente". Aprender y los «¿Y si…?» no cambian.
- **Por qué:** "se supone que es práctica, sin pistas, pero sí te da pistas"; "la explicación de tu jugada, que te la dé hasta que la hagas, para seguir reforzando el entendimiento" (punto 5). Reemplaza la decisión del piloto de "solo Correcto" en Practicar: Carlos escogió la otra opción.
- **Quién:** Carlos (feedback); la corrida. Decisión de la corrida que Carlos puede cambiar: la explicación de Practicar suma el "cuidado", como Aprender.
- **Dónde:** `e166127`. `src/curso/turno.ts` (nuevo), `src/pantallas/LeccionCurso.tsx`; pruebas `tests/unit/correcciones-practicar.test.ts` (los escalones) y `tests/e2e/correcciones-practicar.spec.ts`; se ajustaron `c3-leccion`, `c6-pantallas` y `zoom-iphone`.

## [2026-10-29] cambio | C3: "Ver paso a paso" en La idea, La estructura, el plan y el repaso
- **Qué:** las páginas de leer guardan su texto y suman "Ver paso a paso": una ventana con un paso por vista, Atrás y Siguiente abajo en las esquinas ("Salir" en el último), que se cierra al tocar fuera. Cada paso es una frase y el tablero hace o muestra lo que dice. 21 paso a paso: La idea, las dos estructuras, las dos páginas del Repaso y los 16 planes (en la lección, junto a "Ahora, Practicar").
- **Por qué:** "para alguien principiante… no sé bien seguir la anotación e imaginármelo" (puntos 2 y 3): las dos maneras, el texto y el tablero.
- **Quién:** Carlos (feedback); la corrida escribió las frases a partir del texto de cada página y de cada plan (sin ajedrez nuevo).
- **Dónde:** `a1bd11d`. Datos `pasoAPaso` en `conocimiento/cursos/caro-kann.json`; `src/curso/pasos.ts`, `src/componentes/PasoAPaso.tsx`; pruebas `tests/unit/correcciones-paso-a-paso.test.ts` (cada paso que habla de una jugada la trae, y al revés) y `tests/e2e/correcciones-paso-a-paso.spec.ts`. Lo aprendido: en un plan, "Ad6" lo jugaba el alfil blanco de f4; las jugadas de negras van con "..." en los datos.

## [2026-10-29] corrida | C4: publicadas las correcciones C1 a C3
- **Qué:** una sola corrida completa y publicar. `npm test`: 210 de 210. `npm run e2e` (13:21–13:30): 158 pasan, 12 se saltan, ninguna falla (iPhone en WebKit 82, escritorio 76). `npm run publicar` desde `main` `501d2dd` → `gh-pages` `8343fd9`. Comprobación: `curl -sI` da 200 y el `.wasm` sale como `application/wasm`; `SITIO=https://carlosaguerof.github.io/chess/ npm run e2e:pages`: 15 pasan, 1 se salta (la del zoom en escritorio). Ningún `IOSurface`.
- **Por qué:** el instructivo autoriza publicar C1 a C3 con todo en verde; las marcas esperan el "publica" de la torre.
- **Quién:** la corrida.
- **Dónde:** `501d2dd`; prueba nueva en la página publicada: `tests/publicado/correcciones-caro-kann.spec.ts` (coordenadas, paso a paso y Practicar).

## [2026-10-29] cambio | C5: las marcas en el tablero, integradas con un interruptor apagado
- **Qué:** marcas que ilustran lo que dice cada frase, con las reglas v1.1 que aprobó Carlos (tabla A1–A6 y reglas R1–R8). Van pegadas a su frase en los datos (`rival[k].marcas`, `mias[k].marcasDe`, `plan.marcasDe`, `pasoAPaso.pasos[i].marcas`) y se ven junto con ella: en Aprender (la frase del rival y "Te toca"), después de tu jugada en las dos vueltas, en el plan y en el paso a paso. En Practicar y en los «¿Y si…?», nada antes de tu jugada; la segunda Pista ilumina la pieza y la Respuesta es la flecha. El dibujo es propio: flecha sólida (ahora) o de guiones con punta abierta (plan), la del caballo en L sin doblar encima de una pieza, y casilla iluminada; solo verde y rojo. El ejemplo de Carlos queda tal cual: en "3.e5 le quita la casilla f6 a tu caballo", f6 en rojo y la L roja g8→g6→f6, sin d6; en "Te toca: 3...♗f5", una flecha verde. 42 de 140 jugadas llevan marcas (la lista, en `iterations/v3/marcas-por-jugada.md`), más 46 frases del plan y del paso a paso.
- **Por qué:** "si se hace bien, quedaría increíble; pero si no, lo puede arruinar visualmente" (puntos 6 y 7). Las reglas v1.1 hacen que cada marca salga de su frase y se pueda comprobar con un programa.
- **Cómo se comprobó:** `tests/unit/correcciones-marcas.test.ts`, una prueba por regla (R1 a R8) más dos que salieron de los pases (ninguna L dobla encima de una pieza; ninguna casilla encierra una pieza tuya): 12 de 12, y atrapa a propósito una casilla que la frase no dice (d6), una flecha falsa y un color cambiado. `tests/e2e/correcciones-marcas.spec.ts`: apagado de entrada, el dibujo de Carlos, R7 y el tablero de leer limpio. Capturas de cada frase con marcas en los dos perfiles (86 por perfil, `iterations/v3/capturas/marcas/`, con su índice). Tres pases visuales con subagentes nuevos (11, 9 y 4 hallazgos, ninguno de R1 a R5; todos arreglados).
- **Quién:** Carlos (feedback y reglas v1.1, Nota 2); la torre de chess autorizó una segunda corrida de capturas del iPhone, la última de C5. Decisiones de la corrida que puede cambiar la torre: la A1 de "Te toca" solo en las jugadas clave; sin marca cuando ninguna ruta de la L es limpia o la frase queda escondida en el iPhone.
- **Dónde:** `7ffe98d` (merge de `240665a`), con `MARCAS_NUEVAS_DE_ENTRADA = false` en `src/curso/marcas.ts`. `src/componentes/CapaMarcas.tsx`, `scripts/marcas-por-jugada.ts`. Los pases: `00_corridas/_local/chess/2026-10-29_correcciones/c5-pases-visuales.md`. No se publica sin el "publica" de la torre (C7).

## [2026-10-29] decisión | C6: las reglas de Practicar, del paso a paso y de las marcas, en specs/cursos.md
- **Qué:** `specs/cursos.md` trae ahora las coordenadas en todo tablero del curso (§1), Practicar sin ayudas que no pediste (§2), "Ver paso a paso" (§2.1) y las marcas completas (§2.2: la tabla A1–A6, R1–R8, los tres ejemplos, lo que enseñaron los pases, dónde se ven y cómo se escriben). Lo aprendido, en `iterations/v3/learning.md` (23 a 35) y `iterations/v3/changes.md`.
- **Por qué:** para que los otros siete cursos ya salgan así (Nota 1: por ahora, solo la Caro-Kann), y porque una vuelta se cierra cuando su aprendizaje quedó en las reglas.
- **Quién:** Carlos (instructivo, C6); la redacción, la corrida.
- **Dónde:** `specs/cursos.md`, `iterations/v3/{changes,learning}.md`.

## [2026-10-29] corrida | C7: las marcas tienen el "publica" de la torre, pero publicarlas queda bloqueado (se cayó la pantalla de la Air)
- **Qué:** la torre de chess revisó en el iPhone las capturas de las marcas (la 00, el ejemplo de Carlos, y el paso a paso, de la 58 a la 85) y dijo **"publica"** a las 14:42. Antes pidió un arreglo, que se hizo: en el tablero chico del paso a paso, las flechas de una casilla van más gruesas y con un borde claro (`e42a934`); el tablero de la lección no cambió. Se preparó C7 en `feat/c7-marcas` (`8daa76d`, en `origin`): el interruptor prendido (`MARCAS_NUEVAS_DE_ENTRADA = true`), las pruebas que contaban las flechas de chessground (`c3-leccion`, `correcciones-practicar`) cuentan ahora la capa nueva, y una prueba en la página publicada mira el ejemplo de Carlos. `npm test`: 222 de 222. **En el `npm run e2e` de C7 (empezó a las 14:43:27, con 43 % de memoria libre, sin navegadores sobrantes y 1885 MB de swap), a las 14:45:22 se cayó WindowServer:** el reporte `/Library/Logs/DiagnosticReports/WindowServer-2026-10-29-144525.ips` dice `SIGABRT` en `IOSurfaceDebugTallyAndAbort` ← `iosurface_create_common`, el mismo límite de la noche (C9 del piloto). La sesión de Carlos quedó en la pantalla de inicio y WebKit ya no arranca: tres pruebas del iPhone fallaron en 1 ms. La corrida se detuvo y se avisó a la torre. **No se publicó:** `main` y la página publicada siguen con el interruptor apagado (lo de C4).
- **La decisión de Carlos sobre la A1** (por la torre, 14:38): la flecha verde de tu jugada en "Te toca" se queda **solo en las jugadas clave** (14 de 69: 1...c6, las 2...d5, 3...♗f5, ...h5 contra h4, 4...♗f5 y 6...h6 en la Clásica, ...♗g4). Después de probarlo dirá si hace falta en todos; la pregunta va en el MANANA de la corrida.
- **Por qué:** el instructivo pide publicar solo con todo en verde, y detenerse si aparece `IOSurface`.
- **Quién:** Carlos (la A1); la torre (el "publica" y el arreglo del tablero chico); la corrida. Lo que sigue es de Carlos: entrar a la Air con su contraseña.
- **Dónde:** `feat/c7-marcas` en `origin`; los pasos para cerrar C7, en `00_corridas/chess/2026-10-29_BLOQUEADO_correcciones-caro-kann.md`.
- **Lo aprendido (propuesta, no se cambió ninguna regla):** la corrida de las capturas del iPhone de C5 (14:41) y la suite completa de C7 (14:43) quedaron a dos minutos una de otra; el swap venía de 1.5 a 1.9 GB. Una corrida completa de WebKit justo después de otra con capturas tumbó la pantalla, igual que en la noche. Antes de la suite completa conviene dejar pasar un rato, o reiniciar la Air si el swap pasa de 1.5 GB.

## [2026-10-29] corrida | C7: publicadas las marcas de la Caro-Kann, con el "publica" de la torre
- **Qué:** Carlos entró a la Air (a las 17:43 `/dev/console` volvió a ser suyo) y se retomó C7 desde las pruebas, con los pasos del BLOQUEADO y uno más que pidió la torre: esperar a que la carga bajara de 8 (`uptime`, de 75 a 7.46 a las 17:46). Antes de la corrida: 70 % de memoria libre, sin navegadores sobrantes, swap 127 MB.
  - `npm test`: 222 de 222.
  - `npm run e2e`, una sola vez, los dos perfiles (17:46–17:55): **166 pasan, 12 se saltan, ninguna falla** (iPhone en WebKit 86, escritorio 80).
  - Sin `IOSurface` en el registro y sin reportes de fallo nuevos.
  - Integrado: `eef6ead` (merge de `feat/c7-marcas`, con `MARCAS_NUEVAS_DE_ENTRADA = true`).
  - `npm run publicar` → `gh-pages` `2703309`; a las 17:56:23 la página servía `index-CYetwzx9.js`, el del build.
  - Comprobación: `curl -sI` da 200 y el `.wasm` sale como `application/wasm`. `SITIO=https://carlosaguerof.github.io/chess/ npm run e2e:pages`: 17 pasan y 1 se salta (la del zoom en escritorio). Incluye la prueba nueva del ejemplo de Carlos con las marcas prendidas (f6 roja, la L roja g8→g6→f6, sin d6, y la verde c8→f5), que pasa en los dos perfiles.
- **Por qué:** el instructivo pide publicar las marcas solo con el "publica" de la torre (14:42) y con todo en verde; la caída de las 14:45 lo había dejado bloqueado.
- **Quién:** la torre ("retoma C7", 17:43); la corrida.
- **Dónde:** `eef6ead` en `main`, `gh-pages` `2703309`. Cierra la entrada anterior de C7 (bloqueada) y el BLOQUEADO de la corrida.

## [2026-10-29] cambio | La lección del curso cabe en la pantalla del celular
- **Qué:**
  - En el celular (menos de 900 de ancho), la lección mide lo que se ve de la pantalla: `100dvh`, con `env(safe-area-inset-top)` y `env(safe-area-inset-bottom)`. La narración deja su alto fijo de 200 y toma lo que sobra (140 o más). Solo si no alcanza, el tablero se achica, centrado, hasta 280. La página ya no se desliza; solo en el caso extremo, como el iPhone SE en Safari con sus barras (375×548).
  - La línea de jugadas va en un renglón que se desliza, con la última jugada a la vista. Al final de la Clásica medía tres renglones (77 px) a 360 y 375 de ancho, y con ella el SE no cabía.
  - "Empezar de nuevo" pasa a ser el cuarto botón de la fila, **"Reiniciar"**, con su ícono (una flecha en círculo, dibujada en el código), en el celular y en la computadora. La ventana que confirma ("¿Empezar de nuevo?") no cambia. Se quitó el enlace de abajo.
  - Nota 1 de Carlos (21:35): el resumen también cabe (su texto se desliza en el espacio de la narración y las salidas quedan abajo). Su botón es de tamaño normal y dice solo "Siguiente variante". Los otros tres botones con jugadas en su texto (Seguir, Listo · Sigue y el Siguiente de la lección de antes) llevan el texto en un solo elemento: `.boton` es `inline-flex` y la figura ♘ quedaba como columna aparte.
  - Medido en Chromium (alto de la página contra la ventana, en "Te toca" de la última jugada de la Clásica). Antes: 917/667, 902/740, 906/844, 918/874 y 946/932. Después: la página mide lo mismo que la ventana en las cinco pantallas, también en el resumen. Narración de 140 a 263; tablero de 287 a 430. Con las barras del sistema simuladas (402×874, arriba 62 y abajo 34): tablero 402, narración 157.
  - Pruebas: `npm test` 222 de 222. `npm run e2e`, una sola vez, los dos perfiles (21:57–22:06): **178 pasan, 12 se saltan, ninguna falla** (iPhone en WebKit 92, escritorio 86). Sin `IOSurface` ni reportes nuevos de WindowServer.
  - Lo que ya funcionaba se queda, y lo cuidan sus pruebas en verde: la narración se desliza por dentro; su botón va en la franja a todo lo ancho (C9); la ayuda que pides se lleva a la vista; Pista, Respuesta y Atrás siempre a la vista (ahora también Reiniciar); nada se sale a lo ancho; y la ventana que confirma.
- **Por qué:** Carlos probó la Caro-Kann en su iPhone 16 Pro (402×874, instalada como app) y vio dos barras de scroll: la de la narración, que funciona, y la de la página, que sobraba. La página no cabía en ninguno de los cinco celulares que midió la torre: abajo de los botones iban "Empezar de nuevo" y un margen. Las pruebas de antes miraban que los botones se vieran, no que la página cupiera.
- **Quién:** Carlos (el prompt y la Nota 1); la corrida de la Air.
- **Dónde:** `fix/leccion-cabe-en-pantalla`: `0e28d58` (la prueba y las capturas de antes), `84a42da` (el cambio), `f4acfe0` (las reglas) y `4149810` (las capturas de después). La regla está en `specs/ux.md` (En el iPhone, regla 6, y los botones con jugadas) y en `specs/cursos.md` §2; lo aprendido, en `iterations/v3/learning.md` (37 a 41). Las pruebas: `tests/e2e/leccion-cabe.spec.ts`, `tests/e2e/c3-leccion.spec.ts` (Reiniciar) y `tests/publicado/leccion-cabe.spec.ts`. Las capturas, en `iterations/v3/capturas/correcciones/{iphone,escritorio}/leccion-{antes,despues}-*`. El reporte, en `00_corridas/chess/2026-10-29_REPORTE_leccion-cabe-en-pantalla.md`.

## [2026-10-29] corrida | Publicada la lección que cabe en la pantalla del celular
- **Qué:**
  - Integrado a `main` en `31850c7` (merge `--no-ff` de `fix/leccion-cabe-en-pantalla`).
  - `npm run publicar` subió `gh-pages` `889b170`. A las 22:08:56 la página servía `index-CiQXZ_yd.js`, el del build.
  - Comprobación: `curl -sI` da 200 y el `.wasm` sale como `application/wasm`. `SITIO=https://carlosaguerof.github.io/chess/ npm run e2e:pages -- --project=escritorio`: 9 pasan y 1 se salta (la del zoom, que es del iPhone). Con el iPhone emulado en Chromium (390×844, táctil): 10 de 10. Las dos corridas incluyen la prueba nueva, `tests/publicado/leccion-cabe.spec.ts`: la lección a 402×874, sin scroll de la página y con los cuatro botones a la vista.
- **Por qué en Chromium:** la §6 del prompt y la torre piden WebKit una sola vez (la pantalla de la Air se cae por `IOSurface`), y esa vez ya fue la suite completa (21:57–22:06). La comprobación de la página publicada trae el perfil del iPhone en WebKit; la corrida la hizo en Chromium, con el mismo perfil emulado. Propuesta para la regla: `iterations/v3/learning.md`, n.º 41.
- **Quién:** la corrida de la Air (publicar estaba autorizado en el prompt, con todo en verde).
- **Dónde:** `main` `31850c7`, `gh-pages` `889b170`; el reporte, en `00_corridas/chess/2026-10-29_REPORTE_leccion-cabe-en-pantalla.md`.

## [2026-10-29] cambio | El botón "Seguir" de la página del curso, con jerarquía
- **Qué:**
  - En la página del curso, el botón grande dice **"Seguir"** arriba, con la letra de `grande` (22 px), y abajo el nombre de lo que sigue ("Avance: 4.♘c3 (Van der Wiel)"), en 15 px, de peso normal y en un renglón. Los dos renglones van dentro de un solo elemento hijo del botón (`.boton-seguir` y `.boton-seguir-nombre` en `src/estilos.css`).
  - "Empezar" y "Repasar el curso" no cambian. Tampoco los otros botones, la lección, los otros siete cursos ni la figura ♘.
  - Medido en Chromium a 360 de ancho: el nombre más largo de las 16 variantes, el de la Van der Wiel, mide 208 de los 296 que deja el botón (en letras, "4.Nc3", 208.3). Cabe en 15 px; no hubo que bajar la letra. El botón mide 79.5 de alto a 360.
  - Pruebas: `tests/e2e/boton-seguir.spec.ts`, nueva, en los dos perfiles. Recorre las 16 variantes en curso a 360, 375, 402 y 430: "Seguir" con la letra de `grande`, el nombre chico, de peso normal, en un renglón y dentro del botón, el texto en un solo elemento y sin scroll a lo ancho. También revisa que "Empezar" y "Repasar el curso" sigan igual. Tres pruebas que buscaban el texto "Seguir: …" (`c3-leccion`, `c6-pantallas`, `leccion-cabe`) miran ahora los dos renglones.
  - `npm test`: 222 de 222. `npm run e2e`, una sola vez, los dos perfiles (00:05:22–00:15:12 del 30): **184 pasan, 12 se saltan, ninguna falla** (iPhone en WebKit 95, escritorio 89). Sin `IOSurface` ni reportes nuevos de WindowServer.
- **Por qué:** Carlos vio en su iPhone "Seguir: Avance: 4.♘c3 (Van der Wiel)" todo en 22 px, con "Wiel)" solo en el segundo renglón: se veía pesado. El botón sigue grande porque es la acción principal de la página, pero con jerarquía: la acción, grande; dónde retomo, chico.
- **Quién:** Carlos (el prompt); la corrida de la Air. Una decisión de la corrida: "Seguir" lleva los dos renglones con cualquier cosa que siga (también "La estructura" o "Errores y trampas"), no solo con una variante, para que el botón se vea igual siempre.
- **Dónde:** `fix/boton-seguir`: `fd0607c` (la prueba y las capturas de antes), `b8f4ac3` (el cambio), `ce3fb32` (las reglas) y `c9ec361` (las capturas de después). La regla, en `specs/cursos.md` §1 (la página del curso) y §5; lo aprendido, en `iterations/v3/learning.md` n.º 42. Las capturas, en `iterations/v3/capturas/correcciones/{iphone,escritorio}/boton-seguir-{antes,despues}-*` (las de antes, solo en `escritorio/`, de Chromium). El reporte, en `00_corridas/chess/2026-10-29_REPORTE_boton-seguir.md`.

## [2026-10-29] corrida | Publicado el botón "Seguir" con jerarquía
- **Qué:**
  - Integrado a `main` en `9ca2bf5` (merge `--no-ff` de `fix/boton-seguir`, encima de `origin/main` `526a900`).
  - `npm run publicar` subió `gh-pages` `4b3528c` a las 00:16:34 del 30. A las 00:17:47 la página servía `index-OUHVzM9S.js`, el del build.
  - Comprobación: `curl -sI` da 200 y el `.wasm` sale como `application/wasm`. `SITIO=https://carlosaguerof.github.io/chess/ npm run e2e:pages -- --project=escritorio`: 9 pasan y 1 se salta (la del zoom, que es del iPhone). Con el iPhone emulado en Chromium (390×844, táctil): 10 de 10.
  - Ninguna prueba de la página publicada mira el botón: se revisó aparte, en Chromium, con la Van der Wiel en curso. A 402×874 y a 360×740: "Seguir" en 22 px y "Avance: 4.♘c3 (Van der Wiel)" en 15 px, peso 400, en un renglón (19.5 de alto), el texto en un solo elemento y la página tan ancha como la pantalla.
- **Por qué en Chromium:** el prompt (§5) pide WebKit una sola vez, y esa vez fue la suite completa (00:05–00:15). Es la misma salida que la corrida anterior (`iterations/v3/learning.md` n.º 41).
- **Quién:** la corrida de la Air (publicar estaba autorizado en el prompt, con todo en verde).
- **Dónde:** `main` `9ca2bf5`, `gh-pages` `4b3528c`; el reporte, en `00_corridas/chess/2026-10-29_REPORTE_boton-seguir.md`.

## [2026-10-30] cambio | Saltar a Practicar: el interruptor Aprender | Practicar
- **Qué:**
  - En la lección de la Caro-Kann, la etiqueta de la vuelta en la fila de arriba ("Aprender · Jugada N de M") es ahora un interruptor de dos opciones, **Aprender | Practicar**, con "Jugada N de M" a la derecha. Se ve siempre, en Aprender (también en el plan) y en Practicar. La vuelta en curso va marcada con el color de su chip de antes (`chip-rep` o `chip-base`) y en negritas; la otra, sin fondo y con letra normal.
  - Tocar la otra empieza esa vuelta desde su primera jugada, con su introducción (`empezar(l, vuelta)`), sin preguntar. Tocar la que ya está no hace nada. Lo que se guarda para retomar ("dónde me quedé") toma la vuelta nueva desde el toque.
  - No va en el resumen ni en los «¿Y si…?», que se quedan con su chip "Castígalo". No agrega altura: la fila mide lo que "Jugada N de M"; lo que se toca crece 10 arriba y 10 abajo, dentro del margen del panel.
  - El avance ya funcionaba sin cambios: la página del curso cuenta `terminada`, no `aprendida`, y al terminar Practicar la variante entra al Repaso (`marcarLeccion`) y cada jugada se registra (`registrarPasoCurso`). Lo revisa la prueba nueva con la Fantasía, solo en Practicar: "1 de 16 variantes", "Hecha", el Repaso de mañana y dos jugadas en el registro. No cambió `avance.ts` ni `ciclo.ts`, así que no hubo Vitest nuevo.
  - Los otros siete cursos, las marcas y los botones de abajo no cambian.
  - Pruebas: `npm test` 222 de 222. En Chromium: la prueba nueva y `leccion-cabe` en las cinco pantallas, el escritorio completo (96 pasan, 9 se saltan) y las pruebas de la lección con el iPhone emulado (102 pasan, 3 se saltan). `npm run e2e`, una sola vez, los dos perfiles (00:42:23–00:52:40): **198 pasan, 12 se saltan, ninguna falla** (iPhone en WebKit 102, escritorio 96). Sin `IOSurface` ni reportes nuevos de WindowServer.
- **Por qué:** Carlos quería saltar directo a Practicar, por ejemplo con una variante que ya aprendió; hasta hoy solo llegaba terminando Aprender. Sin preguntar, porque son pocas jugadas y volver es otro toque.
- **Quién:** Carlos (el prompt, con el diseño ya decidido); la corrida de la Air. Una decisión de la corrida: la vuelta marcada lleva negritas, además de su color, porque con Practicar marcado el gris de `chip-base` casi no se distinguía de la otra opción (`iterations/v3/learning.md` n.º 43).
- **Dónde:** `feat/saltar-a-practicar`: `7f74731` (la prueba y las capturas de antes), `17b7e25` (el cambio), `a8d5f0d` (la regla) y `195cd4c` (las capturas de después). La regla, en `specs/cursos.md` §2 ("Saltar de una vuelta a la otra") y §5; lo aprendido, en `iterations/v3/learning.md` n.º 43 y 44. La prueba: `tests/e2e/saltar-a-practicar.spec.ts`. Las capturas, en `iterations/v3/capturas/correcciones/{iphone,escritorio}/saltar-{antes,despues}-*` (las de antes, solo en `escritorio/`, de Chromium). El reporte, en `00_corridas/chess/2026-10-30_REPORTE_saltar-a-practicar.md`.

## [2026-10-30] corrida | Publicado el interruptor Aprender | Practicar
- **Qué:**
  - Integrado a `main` en `8d70d68` (merge `--no-ff` de `feat/saltar-a-practicar`, encima de `origin/main` `0cdec0c`).
  - `npm run publicar` subió `gh-pages` `93d0ae3` a las 00:53:52 del 30. A las 00:54:18 la página servía `index-CML2fesy.js`, el del build.
  - Comprobación: `curl -sI` da 200 y el `.wasm` sale como `application/wasm`. `SITIO=https://carlosaguerof.github.io/chess/ npm run e2e:pages -- --project=escritorio`: 9 pasan y 1 se salta (la del zoom, que es del iPhone). Con el iPhone emulado en Chromium (390×844, táctil): 10 de 10.
  - Ninguna prueba de la página publicada mira el interruptor: se revisó aparte, en Chromium (escritorio y el iPhone emulado), con la Tal en la jugada 3 de Aprender. A 402×874 y a 360×740: el interruptor a la vista y marcado en Aprender; "Practicar" lleva a la introducción de Practicar en "Jugada 1 de 4" y, con "Empezar", al primer turno sin marcas; "Aprender" regresa a la jugada 1. La página mide lo mismo que la pantalla (874 y 740) y la fila, 19 a 20.
- **Por qué en Chromium:** el prompt (§5) pide WebKit una sola vez, y esa vez fue la suite completa (00:42–00:52). Es la misma salida que las dos corridas anteriores (`iterations/v3/learning.md` n.º 41).
- **Quién:** la corrida de la Air (publicar estaba autorizado en el prompt, con todo en verde).
- **Dónde:** `main` `8d70d68`, `gh-pages` `93d0ae3`; el reporte, en `00_corridas/chess/2026-10-30_REPORTE_saltar-a-practicar.md`.

## [2026-10-30] decisión | Las marcas, v1.3: lo del rival antes de tu jugada, lo tuyo después
- **El criterio de Carlos, en sus palabras:** "Quiero entender lo que hace mi rival y deducir yo mi jugada." "Cuando me indican directamente qué tengo que mover, no comprendo tanto: simplemente hago caso. Cuando no me lo dicen, tengo que esforzarme en comprender la situación, y si no la entiendo, leo la notación, solo la del movimiento que me toca." Y a las 00:40 y 00:45, sobre lo publicado: "en Practicar no se dan pistas que no pedí".
- **Qué cambió:**
  - **Antes de tu jugada, solo lo del rival.** En Aprender, "Te toca" ya no lleva marcas tuyas: la flecha de tu jugada (A1) sale solo con la Respuesta, como en Practicar. En Practicar, antes de jugar, nada.
  - **Después de tu jugada, lo tuyo,** con las frases que se leen después (en Practicar, también "qué hace": ahí sale la verde g4→d1 de 6...♗g4 en el Cambio).
  - **Lo pegado no se marca** (R8), salvo la casilla vacía que te quitan (A5).
  - **A7, nueva:** el plan o la amenaza del rival, en rojo punteado, una flecha por paso, hasta dos ("lleva el otro caballo a f4 para seguir persiguiendo a tu alfil de g6": e2→f4 y f4→g6).
  - **R7 creció:** mientras dura la línea, ninguna marca apunta a una jugada tuya que viene (misma pieza, misma casilla), en Aprender y en Practicar; en el plan del final, sí. Y en Practicar, la explicación de después no muestra una frase que nombre o describa una jugada que la línea todavía te va a pedir (el caso de Carlos: la Van der Wiel, 3...♗f5 y "Después vas a jugar ...e6"). Aprender no cambia.
  - **Los datos de la Caro-Kann:** se quitaron 14 A1, 21 A2 (pegadas), 13 A4 (12 pegadas y la de 7.♘f3, que pasó a A7) y 3 A3 (las que adelantaban en toda línea donde salen); 2 A2 del paso a paso pasaron a A3 (dicen un plan); se agregaron 23 A7, 10 A4 y 1 A6. La lista de lo pegado de la torre se confirmó con un programa y salió más larga: 35. Se reescribieron 7 frases del rival para nombrar su casilla, sin cambiar lo que dicen. 14 frases llevan `describe`. La lista completa, en el reporte.
  - **Dos pases visuales** con subagentes nuevos, solo contra la v1.3 y sus seis ejemplos, sobre las capturas de cada momento que cambió (`iterations/v3/capturas/marcas-v1.3/`). Ninguno encontró una regla rota. El 1 encontró tres cosas que se leían mal (la ruta de 7.♘f3 encimada, la L del plan de 4.c3 sobre la flecha de la dama y una marca del paso a paso sin su frase); se arreglaron (`89d7b36`) y una prueba nueva revisa que no vuelvan. El 2, ninguna nueva de gravedad alta.
- **Por qué:** dos objetivos que se equilibran: que aprender sea llevadero (el tablero ayuda a ver la situación) y que comprenda, no que obedezca (el tablero no da la respuesta: la da el texto, o la Pista y la Respuesta si las pides).
- **Quién:** Carlos (el criterio, las dos dudas "1A" y "A", y lo de las 00:40 y 00:45); la torre (las reglas v1.3, `00_corridas/chess/2026-10-29_REGLAS_marcas.md`); la corrida de la Air.
- **Dónde:** `feat/marcas-v1.3`. Las reglas completas, en `specs/cursos.md` §2.2 (y §2 y §3: lo que no adelanta en Practicar). El código: `src/curso/marcas.ts`, `src/curso/adelantar.ts` (nuevo), `src/curso/turno.ts`, `src/componentes/CapaMarcas.tsx`. Las pruebas: `tests/unit/correcciones-marcas.test.ts` (R1 a R8, los seis ejemplos y los errores metidos a propósito) y `tests/e2e/correcciones-marcas.spec.ts`. La lista, `iterations/v3/marcas-por-jugada.md`; las capturas, `iterations/v3/capturas/marcas-v1.3/`. Lo aprendido, `iterations/v3/learning.md` n.º 45 a 50 y 53.

## [2026-10-30] cambio | Tres errores de pantalla: el texto debajo de "Siguiente", la barra de inicio y la hora, y las coordenadas de la página del curso
- **Qué:**
  - **Debajo de "Siguiente" ya no se asoma texto.** En la captura de Carlos (la Van der Wiel, 3...♗f5), entre el botón y el borde de abajo de la narración se veía cortado "…detrás de tus peones, como en la Francesa". La causa: la franja del botón (C9) se pegaba con `bottom: 0`, y `sticky` se pega dentro del relleno del cuadro que se desliza (10 px); por ahí pasaba el texto. Ahora la franja baja esos 10 y los cubre con su propio relleno.
  - **Nada queda debajo de la barra de abajo ni detrás de la hora.** La barra (Inicio, Jugar, Aprender, Más) medía `--alto-nav` más la barra de inicio del iPhone, pero el espacio de abajo del contenido y el menú "Más" no la sumaban: "Palabras del curso" quedaba tapado, y lo último de 7 de 15 pantallas, 10 px debajo de la barra. Ahora la suman, en todas las pantallas con la barra. Arriba va una franja fija del color del fondo, del alto de la hora; el contenido empieza abajo de ella y el escogido de Jugar se pega debajo. La lección y la partida no cambian (ya las contaban).
  - **El tablero de arriba de la página del curso lleva coordenadas,** volteadas para negras, como los de leer. Las miniaturas de las tarjetas de Aprender se quedan sin ellas.
- **Por qué:** lo vio Carlos en su iPhone (00:36, 00:44 y 00:55). Ninguna prueba lo veía: la de C9 miraba a los lados del botón, no debajo, y Playwright no trae los `env()` de las barras del sistema.
- **Cómo se comprobó:** tres pruebas que fallan sin el arreglo (`4d7d75f`) y pasan con él (`a36cc5d`): `tests/e2e/zoom-iphone.spec.ts` (C9, en las cinco pantallas de `leccion-cabe`: fallaban las 5), `tests/e2e/barras-del-sistema.spec.ts` (nueva: un estilo de prueba fija `--seguro-arriba` y `--seguro-abajo` en 62 y 34; fallaban 9 de 17) y `tests/e2e/correcciones-coordenadas.spec.ts`. La suite completa en Chromium, los dos perfiles: 226 pasan, 34 se saltan.
- **Quién:** Carlos (el prompt, puntos 8, 9 y 10); la torre (la causa del punto 9, confirmada); la corrida de la Air.
- **Dónde:** `src/estilos.css` (las variables `--seguro-arriba` y `--seguro-abajo`, `.contenido`, `.menu-mas`, `.franja-arriba`, `.narracion-pie`), `src/componentes/Marco.tsx`, `src/pantallas/CursoPagina.tsx`. Las reglas: `specs/ux.md` (En el iPhone, reglas 5 y 7) y `specs/cursos.md` §1. Lo aprendido: `iterations/v3/learning.md` n.º 51 y 52.

## [2026-10-30] decisión | S1: en el interruptor Aprender | Practicar, la vuelta en curso siempre en verde
- **Qué:** la opción escogida del interruptor va siempre en verde (`chip-rep`) y en negritas, sea Aprender o Practicar; la otra, en gris (sin fondo, con el texto apagado). Antes, Practicar escogido iba en gris (`chip-base`). El chip "Castígalo" de los «¿Y si…?» no cambia.
- **Por qué:** Carlos lo probó en su iPhone: "Prefiero que Practicar se ponga en verde cuando esté seleccionado y que Aprender se ponga un gris. Así como Aprender está en verde cuando está activo y Practicar está en gris." El verde dice "aquí estás", no qué vuelta es. Con Practicar en gris, las dos opciones casi no se distinguían (`iterations/v3/learning.md` n.º 43; las negritas eran un parche).
- **Quién:** Carlos (por la torre, "S1", en la misma rama y la misma publicación que las marcas v1.3); la corrida de la Air.
- **Dónde:** `VUELTAS` en `src/pantallas/LeccionCurso.tsx` y `.vueltas` en `src/estilos.css`. La regla, en `specs/cursos.md` §2 ("Saltar de una vuelta a la otra"). La prueba, `tests/e2e/saltar-a-practicar.spec.ts`: con cada vuelta escogida, su fondo y su color son los de `chip-rep`, en negritas, y la otra va sin fondo y gris; fallaba antes del cambio (`21a740e`). Las capturas de la fila, en `iterations/v3/capturas/marcas-v1.3/{iphone,escritorio}/*-s1-interruptor-*.png`.

## [2026-10-30] decisión | La revisión de la torre de las marcas v1.3: lo tuyo desde lejos o saltando también, y la punteada de una casilla que se lee
- **Qué:**
  - **Decisión 1, las tres puntas en d4 del plan de 4.c3 (la roja de ♘f3, la de la dama y la verde de c5):** se quedan. Es la idea del plan, la pelea por d4, y cabe en R2.
  - **Decisión 2, lo tuyo desde lejos o saltando:** la tabla v1.3 dice que la A2 se marca después de tu jugada, así que esas frases llevan su flecha. Se agregaron 15 A2: en las frases que se leen después de jugar (en Practicar, también "qué hace") y en el paso a paso ("Tu dama ataca el peón de b2", "Desde ahí tu alfil ataca a la torre de h1", "Desde ahí tu alfil sigue mirando a e4 y a c2" (solo g6→c2, que pasa por e4: dos flechas en la misma diagonal iban una encima de otra), los caballos que atacan o cuidan d4, d5 y e5, la dama que defiende d5, y "...♘c6: vas contra d4" del Bronstein). Cada una con R1, R4, R7 y R8: "Atacas el peón de d5 con el caballo" (4...♘f6 en el 2.c4) no la lleva, porque 5...♘xd5 viene después. Tres "por qué" se reescribieron para nombrar al alfil (R1), sin cambiar lo que dicen.
  - **La punteada de una casilla se lee como flecha.** En el ejemplo 5 de Carlos (h4→h5) se veía una "V" chica: sus rayas caían sobre la pieza, donde casi no se ven, y la punta tapaba el resto. Ahora sale del borde entre las dos casillas, con la punta más chica: se ven dos o tres rayas y la punta en la casilla de llegada (la recta pasa un poco del centro; la diagonal llega antes, para no chocar con otra punta). Las demás flechas no cambian; la casilla roja que se ve café se queda.
  - **Arreglado de paso:** `Flecha` cambiaba la ruta que le pasa la capa, y en desarrollo React dibuja dos veces; las capturas 01–82 muestran las punteadas largas un poco más afuera de su pieza que la app publicada (`iterations/v3/learning.md` n.º 56).
- **Por qué:** la torre revisó las capturas de la primera vuelta y los dos pases visuales; el ejemplo 5 es el que dibujó Carlos, "así que no es menor". Lo demás de la revisión quedó como estaba (el índice, los ejemplos, S1, las quitadas, las A7 y los tres arreglos de pantalla), incluidas las 4 jugadas de Practicar sin explicación, que la torre le dirá a Carlos.
- **Quién:** la torre ("Air - chess - torre"), con las reglas v1.3 de Carlos; la corrida de la Air.
- **Dónde:** `b400573` (las A2, el dibujo y sus pruebas) y `c0af644` (las capturas de la segunda vuelta, desde la 83, en `iterations/v3/capturas/marcas-v1.3/`, con su sección en `indice.md` y `cambios-2.json`). Las reglas: `specs/cursos.md` §2.2. Lo aprendido: `iterations/v3/learning.md` n.º 55 y 56.

## [2026-10-30] corrida | Publicadas las marcas v1.3, Practicar sin pistas, los tres errores de pantalla y S1
- **Qué:**
  - La torre revisó dos vueltas de capturas (Chromium) y dijo **"publica"**. En la primera tomó dos decisiones: (1) A, las tres puntas en d4 se quedan; (2) B, lo tuyo desde lejos o saltando entra en esta corrida. También pidió arreglar la punteada de una casilla. La segunda vuelta le pareció bien.
  - Antes de WebKit (02:53): `/dev/console` de `carlosaguerof`, 50 % de memoria libre, carga 1.63, sin WebKit ni Chromium sobrantes, sin WindowServer nuevo desde el reinicio de las 23:04.
  - `npm run e2e`, una sola vez, los dos perfiles (02:53:16–03:03:48): **226 pasan, 34 se saltan, ninguna falla** (iPhone en WebKit: 127 pasan y 3 se saltan; escritorio: 99 y 31). Después: 0 renglones de `IOSurface` en `log show --last 30m` y ningún `WindowServer-*.ips` nuevo; 39 % libre.
  - `npm test`: 235 de 235. Integrado a `main` en `ec90fac` (merge `--no-ff` de `feat/marcas-v1.3` encima de `origin/main` `ad72f10`).
  - `npm run publicar` → `gh-pages` `08028e5` (03:04:54–03:05:01). A las 03:05:36 la página servía `index-CeANqJK6.js`, el del build.
  - Comprobación: `curl -sI` da 200 y el `.wasm` sale como `application/wasm`. `SITIO=https://carlosaguerof.github.io/chess/ npm run e2e:pages`, en Chromium (escritorio y el iPhone emulado, 390×844, táctil): **25 pasan, 1 se salta** (la del zoom en escritorio). Incluye las pruebas nuevas de la página publicada:
    - el ejemplo de Carlos, sin la verde de 3...♗f5;
    - la A7 de 7.h4;
    - Practicar sin ...e6 después de 3...♗f5;
    - las coordenadas de la página del curso.
- **Por qué la comprobación fue en Chromium:** la §5 del prompt pide WebKit una sola vez, y esa vez fue la suite completa, como en las corridas anteriores (`iterations/v3/learning.md` n.º 41).
- **Quién:** la torre ("publica", 02:52); la corrida de la Air.
- **Dónde:** `main` `ec90fac`, `gh-pages` `08028e5`. El reporte, en `00_corridas/chess/2026-10-30_REPORTE_marcas-v1.3.md`.

## [2026-10-30] cambio | Las pruebas completas en GitHub, no en la Air
- **Qué:**
  - `.github/workflows/pruebas.yml`: `npm test` y `npm run e2e`, los dos perfiles, en una máquina de GitHub nueva en cada corrida, sobre la rama que se diga (`gh workflow run pruebas.yml -f rama=<rama>`). Se lanza a mano, no corre en cada push, no usa secretos, no hace commits y no publica. Al final, aunque falle, sube `test-results/` y solo las capturas que esa corrida rehízo.
  - Máquina: `macos-latest` (macOS 26 arm64, M1 de 3 núcleos, 7 GB), con Node 26.12.1, el de la Air. Gratis: la documentación de GitHub dice que los ejecutores estándar son gratis e ilimitados en repos públicos, y la API da `billable` 0 ms en las tres corridas.
  - Corridas (todas: 226 pasan, 34 se saltan, 0 fallan; iPhone en WebKit 127 y 3, escritorio 99 y 31; `npm test` 235 de 235):
    - [`41042070927`](https://github.com/carlosaguerof/chess/actions/runs/41042070927), `main` `7995874`: 13 min 4 s (`e2e` 12.0 min).
    - [`41042074419`](https://github.com/carlosaguerof/chess/actions/runs/41042074419), `main` `7995874`: 17 min 42 s (`e2e` 16.2 min).
    - [`41044447367`](https://github.com/carlosaguerof/chess/actions/runs/41044447367), `feat/marcas-v1.3` `28de5f9`: 13 min 10 s (`e2e` 12.2 min). Es para comprobar que sirve para otra rama; el registro muestra que bajó ese commit.
  - El mismo resultado de la Air en la publicación de las marcas v1.3 (226, 34, 0 y 235 de 235): `main` no cambió de pruebas desde entonces.
  - El artefacto se bajó con `gh run download` en las dos de `main`: 243 capturas, 122 del iPhone, 38 MB.
- **Por qué:** las pruebas del perfil del iPhone en WebKit sacan muchas capturas y van llenando el WindowServer de la Air. Ya tiró la pantalla dos veces (n.º 15 y 36). Reiniciar lo vacía, pero cierra las sesiones y el Remote Control, y la Air se queda en la contraseña de FileVault. Una máquina de GitHub se tira al acabar: si algo se llena, no le pasa nada a la Air.
- **Quién:** Carlos (el prompt `00_corridas/chess/2026-10-30_PROMPT_pruebas-en-github.md`); la corrida "pruebas en GitHub" en la Air. Lo que decidió la corrida: Node exacto (26.12.1), `timeout-minutes: 60`, 14 días de artefacto, subir solo lo rehecho, `DEBUG=pw:browser` para que el registro muestre el navegador, y la tercera corrida sobre otra rama.
- **Dónde:** `.github/workflows/pruebas.yml`, en `main` desde `7995874`. Cómo se usa: `AGENTS.md`. La regla de publicar: `specs/publicacion.md`. Lo aprendido y la respuesta al n.º 41: `iterations/v3/learning.md` n.º 57 a 61. El reporte, en `00_corridas/chess/2026-10-30_REPORTE_pruebas-en-github.md`.

## [2026-10-30] cambio | "Ver qué pasa": las alternativas de la explicación, en el tablero (V1)
- **Qué:**
  - Cuando la explicación del momento trae una frase de "¿y si…?", el pie lleva **"Ver qué pasa"** (secundario, a la izquierda) y el botón principal (a la derecha). Abre la misma ventana del "Ver paso a paso": el título es la frase, el primer paso es la posición de la que habla, un paso por jugada, las jugadas de los dos lados se juegan, y el último dice la consecuencia. Al cerrar, la lección sigue igual, sin contar como fallo ni como ayuda.
  - **El inventario:** 97 frases de `porque`, `prepara`, `cuidado` y `errores`; **43 con "Ver" y 54 sin él** (27 explican la jugada, 18 son un plan, 4 se juegan enseguida en la línea y 5 no tienen una consecuencia que se enseñe). **Ninguna consecuencia se cayó con el motor.**
  - **En Practicar:** sale solo con las frases que se muestran, y no sale si su línea contiene una jugada que la línea todavía me va a pedir (misma pieza, misma casilla), ni, con un error a la vista, si una jugada del rival cae en la casilla que falta. Lo decide el código línea por línea: 31 "Ver" salen en las dos vueltas, 10 solo en Aprender, y 2 en Practicar solo en la Bayoneta.
  - **Dos frases con "Ver" en un momento** van una tras otra en la misma ventana, con "Frase 1 de 2" arriba, y la ventana mide la más larga para que los botones no se muevan. Si la segunda sigue la línea de la primera, continúa desde ahí.
  - Dos cambios en el dibujo, para que dos flechas no se lean juntas: una L no llega por detrás de la flecha que sale de su casilla (`puntosDeFlechas`), y una marca puede fijar la esquina de su L (`por`). Se compararon todas las rutas de la lección y de los paso a paso antes y después: solo cambian las que se buscaba.
- **Por qué:** Carlos, probando la Caro-Kann en su iPhone: "Lo leo y no lo veo." Una frase de "¿y si…?" le pide imaginar varias jugadas. Es la misma razón del "Ver paso a paso" (§2.1): para el principiante, el tablero tiene que hacer lo que dice el texto.
- **Cómo se comprobó:** cada línea es legal con chess.js; cada consecuencia, con Stockfish (73 comprobaciones nuevas, ids `V-…`) y, lo que el motor no mide, con chess.js en la prueba. Un pase con un subagente nuevo revisó el inventario (20 hallazgos: la Francesa, que sí lleva "Ver"; "casi un peón", que no salía en mi línea; y dos textos y un "Ver" que delataban en Practicar). Dos pases visuales con subagentes nuevos revisaron las capturas (17 y 6 hallazgos). Lo que no se tocó, con su porqué, está en el reporte.
  - **La frase de Carlos cambió** (la torre, al revisar): en 4...h5 de la Tal, "Si juegas ...e6 ahora, siguen…" pasó a "Con ...e6 en vez de ...h5, siguen…", porque chocaba con "Ahora sí puedes seguir con ...e6", la frase de abajo. Lo demás de la frase, su `ver` y su regla en Practicar no cambiaron.
- **Quién:** Carlos (el prompt); la torre (la frase de 4...h5 y mandar la corrida final a GitHub, en lugar de WebKit en la Air); la corrida de la Air. Las decisiones de la corrida, en el reporte.
- **Dónde:** `feat/ver-que-pasa`: `de4e941`, `8290b97`, `e553bb5`, `885ef71`, `c502657` y `79e68f0`. La regla, en `specs/cursos.md` §2.3. El código: `src/curso/ver.ts` y `BotonVerQuePasa` en `src/componentes/PasoAPaso.tsx`. Los datos: `ver` y `verErrores` en `conocimiento/cursos/caro-kann.json`. Las pruebas: `tests/unit/ver-que-pasa.test.ts`, `tests/e2e/ver-que-pasa.spec.ts` y `tests/publicado/correcciones-caro-kann.spec.ts`. El inventario: `iterations/v3/ver-que-pasa-inventario.md` y `iterations/v3/ver-que-pasa-sin-ver.json`. El motor: `iterations/v3/comprobaciones-del-curso.md`. Las capturas: `iterations/v3/capturas/ver-que-pasa/`. Lo aprendido: `iterations/v3/learning.md` n.º 62 a 67 y 69 a 71.

## [2026-10-30] cambio | Las marcas de "Siguen…" al final de una línea (V2)
- **Qué:** las frases de plan de la última jugada de una línea llevan sus flechas verdes punteadas (A3): 6...e6 de la Tal (c6→c5 y b8→c6), 6...♘c6 del 4.c3 (d8→b6 y c5→d4), 10...e6 de la Clásica (g8→f6 y d8→c7) y, porque la encontró el programa, 7...♗xf7 de la Bayoneta (b8→d7 y g8→f6). Quedan sin marca "Siguen el enroque y la presión sobre d4" (Panov), que no nombra ni pieza ni casilla, y "Sigue una partida sin damas" (R1).
- **Por qué:** son planes para después de la línea: R7 ya no las detiene, y las reglas v1.3 piden su A3. Lo vio la corrida de las marcas v1.3 (decisión 18 de su reporte) y no lo hizo.
- **R4 creció:** `llega` daba por bueno b8→c6 con el peón todavía en c6, porque el caballo "apoya" esa casilla. Ahora las A3 de un "Siguen…" se juegan en su orden, la segunda con la primera hecha, y la prueba atrapa el orden al revés.
- **Quién:** Carlos (el prompt); la corrida de la Air (la búsqueda con un programa).
- **Dónde:** `b1c2b03` (la prueba, que falla sin las marcas) y `5dc6fcc` (las marcas). La regla, en `specs/cursos.md` §2.2 (R4 y lo que enseñaron los pases). `iterations/v3/marcas-por-jugada.md`, regenerado. Lo aprendido: `iterations/v3/learning.md` n.º 68.

## [2026-10-30] cambio | La acción principal va a la derecha (V3)
- **Qué:** en el pie de la narración, el botón principal ("Siguiente", "Empezar", "Reintentar", "Ahora, Practicar") va pegado a la derecha, solo o con uno secundario a su izquierda. No cambia su alto, ni lo que hace, ni la altura del pie. Solo, mide lo de siempre (140); junto a "Ver qué pasa" crece a la mitad del pie, como en el plan. Las salidas del resumen van a todo lo ancho, una debajo de otra: no hay ningún botón principal solo a la izquierda en la lección.
- **Por qué:** Carlos, en su iPhone: "Siguiente debería ir a la derecha, no a la izquierda." Es donde ya estaba en la ventana del paso a paso.
- **Quién:** Carlos (el prompt); la corrida de la Air.
- **Dónde:** `f38d14b` (la prueba, que falla sin el arreglo) y `c9c8a31` (`.narracion-pie`, `src/estilos.css`). La regla, en `specs/ux.md`. La prueba: `tests/e2e/ver-que-pasa.spec.ts`.

## [2026-10-30] corrida | Publicados "Ver qué pasa", las marcas de "Siguen…" y el botón principal a la derecha
- **Qué:**
  - La torre revisó el índice, el inventario y cinco capturas, y dijo **"publica"**, con un cambio de texto (la frase de 4...h5 de la Tal: "Con ...e6 en vez de ...h5, siguen…") y la corrida final en GitHub. Sus otras decisiones: los puntos 1, 3, 4 y 5 del aviso de la corrida y la baja del pie se quedan como están.
  - Con el cambio: `npm test` 256 de 256; Playwright en Chromium, los dos perfiles (el iPhone emulado): **249 pasan, 39 se saltan, ninguna falla**.
  - `origin/main` (`ea5b8e3`) se mezcló en la rama (`4c521f4`). Sus únicos conflictos fueron `log.md` y `learning.md`, que crecieron de los dos lados: se quedaron ambos, y lo aprendido de esta corrida pasó a ser del n.º 62 al 71.
  - **La corrida final, en GitHub:** [`41052532777`](https://github.com/carlosaguerof/chess/actions/runs/41052532777), sobre `feat/ver-que-pasa` `4c521f4`, 18 min (`e2e` 16.7 min): `npm test` 256 de 256; `npm run e2e`, los dos perfiles, con el iPhone en WebKit: **249 pasan, 39 se saltan, ninguna falla**.
  - Integrado a `main` en `8334c8c` (merge `--no-ff` encima de `origin/main`). `npm run publicar` → `gh-pages` `dc1f9e1` (06:22:45). A las 06:23:16 la página servía `index-DaWgOspI.js`, el del build.
  - Comprobación: `curl -sI` da 200 y el `.wasm` sale como `application/wasm`. `SITIO=https://carlosaguerof.github.io/chess/ npm run e2e:pages`, en Chromium (escritorio y el iPhone emulado, 390×844, táctil): **27 pasan, 1 se salta** (la del zoom en escritorio). Incluye el caso nuevo de la Tal.
- **Por qué en GitHub y no en la Air:** la regla nueva de `specs/publicacion.md`. WebKit no corrió en la Air, y la medición de `ioclasscount` que había pedido la torre ya no aplica.
- **Las capturas del iPhone del artefacto no se subieron al repo,** por indicación de la torre. Las de `iterations/v3/capturas/ver-que-pasa/iphone/` son de Chromium.
- **Quién:** la torre ("publica"); la corrida de la Air.
- **Dónde:** `main` `8334c8c`, `gh-pages` `dc1f9e1`. El reporte, en `00_corridas/chess/2026-10-30_REPORTE_ver-que-pasa.md`.

## [2026-10-30] cambio | El botón se llama "Ver qué pasaría"
- **Qué:**
  - El texto visible del botón pasó de "Ver qué pasa" a **"Ver qué pasaría"**, con "Siguiente" y con "Reintentar" (`src/componentes/PasoAPaso.tsx`). También cambiaron los comentarios y títulos de prueba en `src/` y `tests/`, y `specs/cursos.md` y `specs/ux.md`; §2.3 deja la razón con las palabras de Carlos, para los otros siete cursos.
  - Se quedan como estaban los identificadores internos (`ver-que-pasa`, `src/curso/ver.ts`, `BotonVerQuePasa`), `scripts/` y los nombres de archivo. No se reescribieron ni las entradas viejas de esta bitácora ni las capturas viejas.
  - Pruebas nuevas: el texto exacto en `tests/e2e/ver-que-pasa.spec.ts` y `tests/publicado/correcciones-caro-kann.spec.ts`; y que el nombre cabe, con "Siguiente" y con "Reintentar", a 390×844 y a 375×667. La de la página publicada guarda la captura del pie.
- **Por qué:** Carlos lo probó en su iPhone: "no se entiende a menos que leas el texto y luego te lo preguntes", y propuso "Ver qué pasaría" o "Qué pasaría". Lo que se ve no es lo que sigue en la partida, sino lo que pasaría con otra cosa: el presente suena a lo que sigue, y el condicional dice que es un supuesto. El botón mide la mitad del pie y no parte el renglón, así que un nombre más largo se podía salir sin que nada fallara: por eso la prueba.
- **Cómo se comprobó:**
  - Corrida final en GitHub, [`41100866910`](https://github.com/carlosaguerof/chess/actions/runs/41100866910), sobre `feat/ver-que-pasaria` `c6888f5`, 18 min de trabajo (26 con la espera de máquina): `npm test` 256 de 256; `npm run e2e`, con el iPhone en WebKit: **253 pasan, 39 se saltan, ninguna falla**.
  - **Cuánto cabe, en WebKit:** el nombre mide 122.2 px. A 390×844 tiene 151 por dentro (sobran 28.8) y a 375×667, 144 (sobran 21.8). No hizo falta ajustar nada. Con "Siguiente" y con "Reintentar" mide lo mismo.
  - A las 12:09:54 la página ya servía el build nuevo; `curl -sI` da 200, el `.wasm` sale como `application/wasm`, y el bundle publicado trae "Ver qué pasaría" y ya no el nombre viejo.
- **Quién:** Carlos (la queja y las dos propuestas); la torre (escogió "Ver qué pasaría"); la corrida de la Air.
- **Dónde:** `feat/ver-que-pasaria` `c6888f5`, merge a `main` `4eefe14`, `gh-pages` `576cf34`. El reporte, en `00_corridas/chess/2026-10-30_REPORTE_ver-que-pasaria.md`.

## [2026-10-30] cambio | La página publicada se comprueba en GitHub, con el iPhone en WebKit
- **Qué:**
  - Workflow nuevo, `.github/workflows/pagina-publicada.yml`: se lanza a mano y corre `SITIO=https://carlosaguerof.github.io/chess/ npm run e2e:pages`, los dos perfiles, con las pruebas de `main`, en `macos-latest`. Sin secretos, solo lectura y sin commits. Sube `test-results-publicado/` aunque falle, 14 días. Su `timeout-minutes` es 50: 14 pruebas por 2 perfiles a 90 s cada una, más la instalación, para que el corte nunca le gane a las pruebas.
  - `playwright.publicado.config.ts` ahora guarda el `trace` de lo que falle: sin eso no había con qué diagnosticar.
  - `specs/publicacion.md` y `AGENTS.md` dicen dónde corre y cómo se lanza.
- **Por qué:** WebKit revisaba el código antes de publicar, pero no la página publicada: `npm run e2e:pages` corría en Chromium en la Air (`iterations/v3/learning.md` n.º 41 y 58). Ahora el perfil del iPhone corre en WebKit sin tocar la Air.
- **Cómo se comprobó:** su primera corrida, [`41104631717`](https://github.com/carlosaguerof/chess/actions/runs/41104631717), probó la parte A ya publicada, con las pruebas de `main` `d42a733`, en 2 min: **27 pasan, 1 se salta** (la del zoom en escritorio), **ninguna falla**. El registro confirma que el perfil `iphone` arrancó `webkit-2370` y `escritorio`, Chromium. La captura del pie en WebKit se revisó a ojo: el nombre se lee entero y los dos botones se ven bien. El registro público no trae nada privado.
- **No se republicó:** no cambia la app. No se lanzó `pruebas.yml` para esta rama: lo que cambia no lo toca esa suite, y lo prueba la primera corrida del workflow.
- **Quién:** la torre (el prompt, que responde a los n.º 41 y 58); la corrida de la Air (el `trace` y el `timeout-minutes`).
- **Dónde:** `chore/pagina-publicada` `338ed64`, merge a `main` `d42a733`. Lo aprendido, en `iterations/v3/learning.md` n.º 73 a 77.

## [2026-10-30] cambio | "Ver qué pasaría" va junto a su frase
- **Qué:**
  - Cada frase con "Ver" lleva su botón justo después de su punto final, en el mismo renglón, y la frase que sigue continúa después del botón. Con un error, igual, dentro del cuadro rojo. El pie queda solo con el principal; `dos-botones` sigue solo en el plan, con "Ver paso a paso".
  - Dos frases con "Ver" en un momento: dos botones, y cada uno abre su ventana, con su frase de título y desde su propia posición. Se acabaron "Frase 1 de 2" y el juntar frases: fuera `juntar`, `pasosYaVistos`, `PasoLeer.titulo` y `.titulos-paso`.
  - El aspecto es `.enlace-chico` con `.enlace-ver`: sin relleno de alto para que el renglón no crezca, `nowrap`, y una zona de toque de 44 en `::after`. Se separa con un espacio de medio eme: con un margen, al bajar de renglón quedaba sangrado. Lo que se ve de cada botón manda sobre la zona del otro, y el pie (`position: relative; z-index: 2`) sobre todo.
  - Ninguna frase cambió: `explicacionDespues` no se tocó y `tramosDe` corta su salida. Se quedan el nombre, el testid `ver-que-pasa`, las 43 frases, la ventana, sus pasos, las marcas y las reglas de Practicar. `verDespues` devuelve una lista.
- **Por qué:** Carlos, en su iPhone: "Está al mismo nivel que Siguiente. [...] Preferiría que esté dentro del cuadro de texto de la explicación, más pequeño y justo al final que se menciona eso que pudiera pasar". El pie es para seguir. El botón deja de competir con "Siguiente" y queda pegado a la frase de la que habla: quien lee lo encuentra justo ahí, y quien va rápido lo pasa de largo. La regla queda en `specs/ux.md` y en `specs/cursos.md` §2.3, para los otros siete cursos.
- **Cómo se comprobó:**
  - La foto de los textos y de las frases con "Ver", de `b2c1a9f` contra este cambio: 196 momentos y 90 frases, idénticas byte por byte. En Practicar, 23 después de jugar y 12 en errores, con su huella en la prueba.
  - En la Air, solo Chromium: `npm test` y Playwright en los dos perfiles, con el iPhone emulado. Cada protección del CSS se quitó una por una y su prueba falló.
  - **Medidas, en Chromium:** contraste de 8.65:1 sobre el panel y 7.5:1 en el cuadro rojo, así que el verde se queda. El botón mide 99.3 de ancho, no se parte y cabe a 375. El renglón no crece. Zona de toque: 44 libre; 39 o 40 justo arriba del pie; de 30 a 36 con dos botones uno sobre otro (solo en la ...♕c7 del Cambio).
- **Quién:** Carlos (la queja y el diseño); la torre (el prompt y su revisión); la corrida de la Air (la separación con medio eme y las capas de la zona de toque).
- **Dónde:** rama `feat/ver-en-la-frase`. Lo aprendido, en `iterations/v3/learning.md` n.º 78 a 84. El reporte, en `00_corridas/chess/2026-10-30_REPORTE_ver-en-la-frase.md`.

## [2026-10-30] corrida | Publicado "Ver qué pasaría" junto a su frase
- **Qué:** integrado a `main` en `d3c7541` (merge `--no-ff` encima de `b2c1a9f`) y publicado con `npm run publicar` en `gh-pages` `6df9677`, después del "publica" de la torre.
- **Las corridas finales, en GitHub:**
  - [`41146088896`](https://github.com/carlosaguerof/chess/actions/runs/41146088896), sobre `d255357`: 266 pasan, 40 se saltan, 2 fallan, las dos con "no se ve el tablero", en escritorio. Una es `t15-ayudas`, que este cambio no toca. El `trace` muestra la página sana y `boundingBox` vacío un instante. No se reprodujo en la Air y la causa exacta no está verificada. `centroCasilla` ahora mide otra vez, hasta un segundo (`87b538e`).
  - [`41148352918`](https://github.com/carlosaguerof/chess/actions/runs/41148352918), sobre `87b538e`: 267 pasan, 40 se saltan, 1 falla: `t14-reloj`, en WebKit, por tiempos de la prueba. No se tocó.
  - [`41150424377`](https://github.com/carlosaguerof/chess/actions/runs/41150424377), sobre el mismo `87b538e`, 16 min (`e2e` 14.4 min): `npm test` 259 de 259; `npm run e2e`, los dos perfiles, con el iPhone en WebKit (`webkit-2370`): **268 pasan, 40 se saltan, ninguna falla**.
- **Medidas en WebKit** (`medidas.json` de esa corrida): iguales a las de Chromium. El contraste, 8.65:1 y 7.5:1. El botón mide 99.3, va en un renglón y cabe a 390 y a 375. El renglón no crece. Zona de toque: 44 libre; 39 junto al pie; de 30 a 35 en la ...♕c7 del Cambio.
- **Comprobación de lo publicado:** la página servía `index-CbCqBTUe.js`, el del build, desde las 18:47:09. `curl -sI` da 200 y el `.wasm` sale como `application/wasm`. [`41152047906`](https://github.com/carlosaguerof/chess/actions/runs/41152047906), `pagina-publicada.yml`, 2.5 min: **27 pasan, 1 se salta** (la del zoom en escritorio), ninguna falla. Se revisó a ojo la captura en WebKit: el botón va debajo de su frase, en la orilla del texto, y el pie trae solo "Siguiente".
- **Por qué esta entrada va aparte:** los números de las corridas y el `gh-pages` se conocen después del merge, y las entradas de la bitácora no se reescriben.
- **Quién:** la torre ("publica", y aceptó la zona de toque junto al pie y en el Cambio, y el verde en el cuadro rojo); la corrida de la Air.
- **Dónde:** `main` `d3c7541`, `gh-pages` `6df9677`. Lo aprendido, n.º 85 y 86 de `iterations/v3/learning.md`. El reporte, en `00_corridas/chess/2026-10-30_REPORTE_ver-en-la-frase.md`.

## [2026-10-31] cambio | Lo tuyo se dice en segunda persona o nombrando la pieza

- **Qué cambió:** 21 textos de `conocimiento/cursos/caro-kann.json`: 9 de la lista de la torre, 8 lugares del pase (7 frases distintas) y 4 lugares de su revisión (3 frases: los "lo" o "la" sin la pieza en pantalla). Ni una marca, línea, `describe`, `motor` ni `fuente`. La regla, en `specs/cursos.md` §3; los pases adversariales de §5 pasan de seis a siete categorías; y `t14-reloj` deja de depender de atrapar un segundo, con otras dos esperas iguales (`1:00` y `5:00` en `l2-jugar`).
- **Por qué:** Carlos, en su iPhone, en la Bronstein, Aprender, después de 4...e6: "Lo que no entendí fue "…tendrá g6." Como habla en tercera persona, parece que se refiere al rival." Lo tuyo en tercera persona y sin nombrar la pieza se lee como del rival. De "Tu alfil de c8 ya está afuera." dijo "Eso no se me hizo mal. Se entiende.": la primera versión del prompt pedía más de lo que él quería, y ganó la corregida. `t14-reloj` tumbó una corrida final (`iterations/v3/learning.md` n.º 86).
- **Una decisión de la corrida:** la frase 7 de la lista, "Si blancas echa a tu alfil con f3, vuelve a g6.", dejaba la explicación de 4...♗e4 en 42 palabras, y el límite es 40. La prueba no se relajó y no se tocó otra frase: quedó "Si f3 echa a tu alfil, vuelve a g6.", 9 palabras, las mismas que antes, con la forma de la frase 4.
- **Quién:** Carlos, la regla y qué frases no se tocan; la torre, la lista, "tendrás g6" en vez de "tu alfil tendrá g6", la frase 7 y los "lo" o "la" que cambian y los que se quedan; un subagente nuevo, el pase; la corrida de la Air, lo demás.
- **Dónde:** la rama `fix/frases-que-se-entienden`; lo aprendido, n.º 87 a 90 de `iterations/v3/learning.md`; las palabras de Carlos, n.º 10 a 12 de `iterations/v3/feedback.md`; la idea de "Enviar feedback", en `context/despues.md`, sin construir nada.

## [2026-11-01] cambio | Un segundo curso de la Caro-Kann, por estructuras

- **Qué cambió:** en Aprender, pestaña negras, salen dos tarjetas: "Defensa Caro-Kann", igual que hoy, y "Caro-Kann por estructuras", nueva. El curso nuevo enseña las mismas 16 líneas con otra organización: El mapa ("¿qué pasó con el peón de e4?"), cuatro estructuras (la Cadena, el Cambio, la Clásica y la Tensión), La base con 4 lecciones, Las que más te van a salir con 4, Errores y trampas con 2, el Repaso, y 8 opcionales al final, que no cuentan para terminar el curso. Dos páginas nuevas (el Cambio y la Tensión), cinco términos nuevos en el glosario y una frase nueva al abrir cada introducción. `conocimiento/cursos/caro-kann.json` no cambió ni un byte contra `e15a964` (`cmp`).
- **Por qué:** Carlos, tomando el curso: "Lo que quiero es que la base e idea general me quede sumamente clara. No tener que aprenderme de memoria cada variante posible." "Siento que no se explica así en el curso, sino como lecciones aisladas." "Que lo hagan en un curso nuevo, para yo poder compararlos." Dos cursos dejan comparar sin perder el que ya usa. La regla de obligatorio y opcional queda **en prueba** en `specs/cursos.md` §6: solo la usa este curso, y los otros siete esperan a que Carlos elija.
- **Cómo:** una capa con lo que cambia (`conocimiento/cursos/caro-kann-estructuras.json`), que `componerCurso` (`src/curso/capas.ts`) une con el curso actual: explicaciones, planes, fuentes y glosario no se copian. Sus fichas de Repaso son las del curso actual (`fichasDe`), y en `cursos()` va sin lecciones: una línea tiene una sola ficha. El avance va aparte. Sin `secciones`, la página se ve como siempre.
- **Decisiones de la corrida, para la revisión de la torre:** "Nadie cambia peones" en vez de "Nadie cambia", porque en Dos Caballos sí se cambian un alfil y un caballo; "y blancas retomó con una pieza" en el mapa, porque las dos de fuera del mapa también capturan en e4; "con una torre en b8" en la ruptura del Cambio, porque sin preparar pierde un peón; `key` en la página del curso, porque al pasar de un curso al otro conservaba el avance del anterior; las pruebas de contenido corren sobre los dos cursos con un proyecto de Vitest, sin re-sangrar seis archivos; y un fallo en Practicar de una opcional se registra como cualquier otro: alimenta Refuerza y regresa la ficha de esa línea si ya existía, sin crear una.
- **Lo que decidió la torre al revisar:** aprobó esos cambios, y pidió cuatro ajustes solo en la capa: el plan del Cambio con la torre en b8, "para que tu alfil tenga h7" en la idea de la Clásica, un párrafo de La idea del Repaso con el plan de cada estructura, y "Primero sacas tus piezas y enrocas." en la página del Cambio. Para eso `componerCurso` cambia partes de la `idea` y del plan de una lección, con la misma regla. "clavas" y los puntos 4.h4 y 4.g4 del Repaso se quedan: son la red, a propósito.
- **Pendiente para el curso actual:** su plan del Cambio pide ...b5 sin la torre, y "para que tenga h7" sigue en su idea de la Clásica. `caro-kann.json` no cambió en esta corrida.
- **Quién:** Carlos, la necesidad y que fueran dos cursos; la torre, la organización, los nombres y la regla de obligatorio y opcional; un subagente nuevo, tres vueltas del pase; la corrida de la Air, lo demás.
- **Dónde:** rama `feat/curso-por-estructuras`. Las reglas, `specs/cursos.md` §6. Lo aprendido, n.º 91 a 101 de `iterations/v3/learning.md`. Las palabras de Carlos, n.º 13 a 15 de `iterations/v3/feedback.md`. Las comprobaciones del motor, `T-…` y `C-…` en `iterations/v3/comprobaciones-del-curso.md`. El Progreso gamificado, estacionado en `context/despues.md`. El reporte, en `00_corridas/chess/2026-11-01_REPORTE_curso-por-estructuras.md`.

## [2026-11-01] corrida | Publicado el curso por estructuras

- **Qué:** integrado a `main` en `1baf424` (merge `--no-ff` encima de `e15a964`, con el árbol idéntico al probado) y publicado con `npm run publicar` en `gh-pages` `f98f8e2`, después del "publica" de la torre. Después, `f66177f` corrigió una prueba de la página publicada; el sitio no cambió.
- **La corrida final, en GitHub:** [`41378863182`](https://github.com/carlosaguerof/chess/actions/runs/41378863182), sobre `dc22b86`, 19.2 min (`e2e` 17.9 min): `npm test` 385 de 385; `npm run e2e`, los dos perfiles, con el iPhone en WebKit (`webkit-2370`): **316 pasan, 40 se saltan, 0 fallan.** Su encabezado dice `e15a964` porque el flujo se lanza desde `main`; el registro de "Baja la rama" da `dc22b86`.
- **Comprobación de lo publicado:** la página servía `index-Dj0rvtQm.js`, el del build. `curl -sI` da 200 y el `.wasm` sale como `application/wasm`. "Caro-Kann por estructuras" está en el bundle publicado.
- **Las pruebas contra la página publicada:** [`41380664696`](https://github.com/carlosaguerof/chess/actions/runs/41380664696), con las pruebas de `1baf424`: 27 pasan, 1 se salta, 2 fallan. Las dos fallas son la misma línea, en los dos perfiles: `tests/publicado/ajustes-app.spec.ts` esperaba 3 tarjetas en negras, y el `trace` mostró las 4, en su orden. La app estaba bien; la prueba se quedó vieja, porque esa carpeta no corre con `npm test` ni con `npm run e2e` (`iterations/v3/learning.md` n.º 102). Se corrigió, pasó contra la página en Chromium y se relanzó: [`41381030685`](https://github.com/carlosaguerof/chess/actions/runs/41381030685), con las pruebas de `f66177f`, 2.1 min: **29 pasan, 1 se salta, 0 fallan,** con el iPhone en WebKit. Las dos tarjetas salen en los dos perfiles.
- **Por qué esta entrada va aparte:** los números de las corridas y el `gh-pages` se conocen después del merge, y las entradas de la bitácora no se reescriben.
- **Quién:** la torre ("publica", condicionado a sus cuatro ajustes y a un subagente nuevo); la corrida de la Air.
- **Dónde:** `main` al cerrar esta entrada, `gh-pages` `f98f8e2`. El reporte, en `00_corridas/chess/2026-11-01_REPORTE_curso-por-estructuras.md`.

## [2026-11-25] decisión | El formato por estructuras, para los otros siete cursos

- **Qué cambió:** "Caro-Kann por estructuras" deja de estar en prueba. Su formato (el mapa, una lección por estructura, las que más salen y lo demás como opcional) es el de los otros siete cursos. `specs/cursos.md` §6 y `specs/aprender.md` lo dicen. La regla de obligatorio y opcional vale para todos, y sus cortes (5 % y 2 %) se miden de nuevo en cada curso: si ahí no caen en un salto de los datos, la corrida los usa igual, lo anota y se lo dice a Carlos al final. La app no cambia: las dos tarjetas siguen.
- **Por qué:** Carlos pidió este curso para que "la base e idea general me quede sumamente clara" sin memorizar cada variante, y para compararlo con el de antes (`iterations/v3/feedback.md` n.º 13 a 15). Lo comparó y contestó (A) (n.º 16). Lo de medir los cortes en cada curso es de la sesión: se escogieron con los datos de la Caro-Kann y no se han probado en otro (§6, "Sus límites").
- **Los siete cursos:** Italiana (13 variantes en la base), Alapin (8), Avance contra la Caro-Kann (7), Avance contra la Francesa (7), la captura contra la Escandinava (10), Eslava (13) y ...c6 + ...d5 contra lo demás (8): 66 variantes. "Otras defensas contra 1.e4" tiene tarjeta en la app, pero el diseño del escalón 1 (§1) la deja sin curso: es de principios.
- **Lo que falta decidir:** qué pasa con la tarjeta "Defensa Caro-Kann" y en qué orden se hacen los siete. Mientras tanto, los dos textos pendientes del curso de antes (el plan del Cambio sin la torre en b8 y "para que tenga h7") siguen ahí.
- **Quién:** Carlos, el (A); la sesión del 25 de noviembre, el registro y la regla de medir los cortes en cada curso.
- **Dónde:** la rama `docs/formato-por-estructuras`.

## [2026-11-25] decisión | No detenerse en lo reversible: la tarjeta de antes y el orden de los siete

- **Qué se decidió:** las dos preguntas que seguían abiertas después del formato por estructuras. **1. Una sola Caro-Kann:** se quita la tarjeta de antes; en Con negras queda la de estructuras, con el nombre "Defensa Caro-Kann". **2. Los siete cursos, a la vez,** en una sola corrida con varios workers, sin esperar la prueba de Carlos en el iPhone entre uno y otro, con un gate: si el formato falla en un curso, primero se entiende por qué, y luego se considera no hacerlo así y se busca cómo sí funciona. Su prueba en el iPhone va al final.
- **Por qué:** Carlos, en la sesión "Air - chess": "No pares hasta terminar con todo lo que falte. Aplica el workflow OW-EO y aplica la regla de no detenerse en nada que sea reversible, y en el caso de este repo todo es reversible, entonces no te detengas hasta terminar todo lo pendiente." Con eso, el orchestrator tomó la opción recomendada de las dos: (A) quitar la tarjeta de antes, porque Carlos ya había elegido el formato y dos tarjetas de lo mismo confunden; y (A) los siete uno por uno, en el orden de las partidas reales. Después Carlos contestó él mismo: "1. A. 2. B pon gate de Que si falla pues primero entiendas por qué y luego se considere que no lo hagan así y encuentren como sí funciona." La 1 quedó igual; la 2 cambió a B, con su gate.
- **Quién:** Carlos decidió las dos: la 1, A (la recomendada), y la 2, B con su gate (no la recomendada A). El orchestrator ("Air - chess") propuso las opciones y escribió las corridas.
- **Cómo se cambia:** la 1 es reversible en el código: quitar la Caro-Kann de `CURSO_QUE_QUEDA` (`src/curso/queda.ts`) y regresar la segunda tarjeta en `cursos()` (`src/cursos/datos.ts`) vuelve a las dos tarjetas, cada una con su avance, porque nada guardado se reescribió. La 2 la cambia Carlos en "Air - chess" antes de la corrida de los siete.
- **Dónde:** las palabras de Carlos, n.º 17 y 18 de `iterations/v3/feedback.md`. La 1, en la entrada siguiente.

## [2026-11-25] cambio | Una sola Caro-Kann: la de estructuras

- **Qué cambió:** en Aprender, Con negras, queda una sola Caro-Kann: la primera tarjeta, "Defensa Caro-Kann", abre el curso por estructuras. Las tarjetas de negras pasan de 4 a 3. La dirección del curso de antes (su página, cada línea, cada pieza de leer, Errores y trampas, y `#/leccion/caro-kann:b/<n>` de "Practicar esta línea" y del resumen de una lección) lleva a lo mismo en el que queda, sin dejar la vieja en el historial; lo que ya no existe ahí (dos «¿Y si…?» de la Bayoneta) lleva a su página. Una lección aprendida o terminada en el curso de antes sale así en el que queda; las piezas de leer y dónde me quedé no se pasan. El Repaso muestra el plan del que queda (el Cambio, con la torre en b8). El curso por estructuras se llama "Defensa Caro-Kann" en pantalla; su id y la clave de su avance no cambian.
- **Los textos:** "vuelve a g6" era un error de hecho en dos lugares que se ven en el curso que queda: en la Bayoneta ("Si f3 lo echa, tu alfil va a g6.", las mismas 9 palabras) y en el «¿Y si…?» de la Tal ("El alfil se retira a g6."): el alfil venía de f5 y e4, nunca estuvo en g6. "para que tenga h7" ya lo corregía la capa en la idea de la Clásica y en el Repaso del curso; no queda ninguno a la vista. De paso, los scripts del inventario dicen "Ver qué pasaría".
- **Por qué:** Carlos eligió el formato por estructuras y quitó la tarjeta de antes (entrada anterior). El avance se junta al leer, sin reescribir lo guardado, para que sea reversible y un Respaldo viejo siga sirviendo.
- **Cómo:** `src/curso/queda.ts` (`CURSO_QUE_QUEDA`: el curso de antes y el que queda), `caminoQueQueda` en `src/curso/datos.ts` y la redirección en `src/App.tsx`, `leerAvance` en `src/curso/avance.ts` (junta al leer; `cambiar` escribe solo lo de su curso), la tarjeta en `src/pantallas/AperturasYDefensas.tsx` y `cursos()` en `src/cursos/datos.ts`, que deja de sumar la segunda tarjeta y toma el plan del que queda. La regla, en `specs/cursos.md` §6, "El curso que queda".
- **El pase adversarial** (un subagente nuevo, las siete categorías, con foco en lo que ya existía): encontró un tipo que tumbaba `npm run build`, el plan del Cambio sin la torre en el Repaso y un instante en blanco al redirigir; los tres se corrigieron. También vio que las 8 opcionales ya no entran al Repaso por "Practicar esta línea" (antes se abrían en el curso de antes, donde todas contaban); lo que se hizo con eso va en la entrada siguiente.
- **Las pruebas:** `npm test` en verde, sin relajar ninguna de contenido. 54 pruebas de pantalla abrían el curso de antes por su dirección: las de la mecánica de la lección pasaron al que queda, y las que medían su estructura ("de 16", "1 de 4") se reescribieron (`iterations/v3/learning.md` n.º 105). En la Air, en Chromium: Playwright completo y `tests/publicado/` contra la app servida en local, en verde. La corrida completa en GitHub no se pudo lanzar: el token de `gh` de la Air ya no tiene permiso para lanzar flujos (HTTP 403); queda en el reporte.
- **Quién:** Carlos, la decisión; el orchestrator ("Air - chess"), el prompt; la corrida de la Air, lo demás.
- **Dónde:** la rama `feat/una-sola-caro-kann`. Lo aprendido, n.º 103 a 106 de `iterations/v3/learning.md`. El reporte, en `00_corridas/chess/2026-11-25_REPORTE_una-sola-caro-kann.md`.

## [2026-11-25] cambio | Las lecciones opcionales, fuera del Repaso y de Refuerza

- **Qué cambió:** las 8 lecciones opcionales de la Caro-Kann no salen en el Repaso de hoy, aunque tengan ficha, ni entran por "Practicar esta línea". Refuerza, de la Caro-Kann, usa solo las líneas de las 8 obligatorias: deja de mostrar 37 jugadas (de 214 a 177), **23 de opcionales y 14 de líneas de la base que no son lección del curso** (Karpov, Karpov moderna, Karpov-Kaspárov, Panov-Mieses, Maróczy, 3...c5 de Botvinnik-Carls y 3.♘d2 ...dxe4). Una jugada que una opcional comparte con una obligatoria sigue saliendo. **Nada se borra:** la ficha, lo aprendido y el registro se quedan en el teléfono y en el Respaldo; solo dejan de salir. La guía en la partida y los bots no cambian. La ayuda ⓘ del Repaso y de Refuerza lo dice en una frase.
- **Por qué:** Carlos lo pidió en su orden para dividir el curso (pendientes de la Caro-Kann, n.º 8, "Su orden", punto 2: "que solo lo obligatorio salga en Repaso y Refuerza"), pero ese día también dijo "Todavía no hagamos cambios. Primero entender bien la situación." Con su (A) por el formato por estructuras y su "no te detengas en nada que sea reversible", el orchestrator lo aplica ahora, con lo que la torre había dejado decidido para ese paso: las fichas de las opcionales no se borran, solo dejan de salir, y Refuerza usa solo las líneas de las lecciones obligatorias. **Se le confirma a Carlos al final, con las 14 jugadas que no son de opcionales:** no se cambió el comportamiento, va a su confirmación.
- **Cómo:** una sola condición, `esLeccionOpcional` (`src/curso/datos.ts`): una lección es opcional si está en la sección opcional de su curso, sea cual sea el curso. El Repaso la usa al marcar `opcional` en `cursos()` (`paraHoy` no las saca) y Refuerza en `soloObligatorias` (Inicio y Refuerza). Los cursos nuevos usan esa función, no una propia. Se revierte quitando el filtro de `paraHoy` y `soloObligatorias` de Inicio y Refuerza: nada guardado cambió.
- **Quién:** Carlos, la orden; el orchestrator ("Air - chess"), aplicarla ahora; dos revisiones de un evaluator, los ajustes (una sola condición, las 37 jugadas, la ayuda ⓘ y esta entrada aparte); la corrida de la Air, lo demás.
- **Dónde:** la rama `feat/una-sola-caro-kann`. La regla, `specs/cursos.md` §6, "El curso que queda", y `specs/aprender.md` regla 8. Lo aprendido, n.º 107 de `iterations/v3/learning.md`.


## [2026-11-25] cambio | El curso de la Alapin contra la Siciliana, por estructuras

- **Qué cambió:** la tarjeta "Alapin contra la Siciliana" (Aprender, con blancas) abre el curso nuevo (`siciliana:w`, `conocimiento/cursos/alapin.json`), con las seis piezas, `secciones` y la `estructura` de cada lección, y la lección nueva (`LeccionCurso`) con todo lo de la Caro-Kann. **El mapa:** ¿qué pasó con tu peón de e4? El aislado, La cadena y Los dos peones del centro (lo que más sale, sin lección, con su plan); el gambito, como excepción. **6 lecciones de 8 variantes:** el Ataque Stoltz y la Heidenfeld se separaban por una jugada tuya (4.Cf3) y pasaron a `buenas`. **2 obligatorias** (La base: Cambio Central y 2...Cf6 3.e5 Cd5 4.d4) y **4 opcionales** (Línea Moderna, 4...Cc6, 4...g6 y el Gambito). Las seis líneas, en la base como `alapin-curso-*`, con su continuación y su fuente. Lo guardado de las 8 lecciones viejas se muda a la nueva de la misma línea (`LECCIONES_ALAPIN`, `migrarAlCursoAlapin`). El plan del final de Aprender dice "El de negras" cuando juegas con blancas.
- **Por qué:** Carlos eligió el formato por estructuras para los siete cursos ("A", 2026-11-25) y pidió hacerlos a la vez, con un gate ("2. B"). Lo que debe sentir: que entiende qué pasa en el centro y qué plan toca, sin memorizar cada variante.
- **El gate:** el del mapa (un evaluator independiente) lo dejó "después de corregir cuatro cosas": los dos peones del centro sin plan, el gambito que no era forma, el orden del aislado ("primero el caballo de g1"; "si te clavan, rompe la clavada") y los datos (32 partidas con 2.c3 en 600–1000: la base del aislado se justifica por la transposición desde 2...Cc6). Además, la mejor del motor en el Cambio Central (7.Cc3) deshacía el aislado: la lección enseña 7.Ae2. Todo, con su evidencia, en `iterations/v4/mapa-alapin.md`.
- **Los pases adversariales:** tres, cada uno con un subagente nuevo: 15, 6 y 11 hallazgos, todos corregidos. Los más serios: "♗xc6+ descubre el ataque de tu dama" era falso (quita al defensor con jaque), una introducción decía que 3.d4 defiende e4, frases y nombres de lección que delataban tu jugada en Practicar, y tres flechas de caballo que se leían como otra cosa.
- **Las pruebas:** `npm test` 466 de 466; Playwright completo en escritorio (Chromium) 149 pasan y 0 fallan. Falta la corrida completa en GitHub: la llave de la Air da 403 al lanzarla.
- **Quién:** Carlos, el formato y la regla de una lección por respuesta del rival; el orchestrator ("Air - chess"), el prompt, sus notas y el gate; la corrida de la Air (worker de la Alapin), el mapa, el curso y las pruebas.
- **Dónde:** la rama `feat/curso-alapin`. El mapa y su tabla, `iterations/v4/mapa-alapin.md`; el motor, `iterations/v4/comprobaciones-alapin.md`; las marcas y "Ver qué pasaría", `iterations/v4/marcas-por-jugada-alapin.md` y `ver-que-pasa-*-alapin.*`; la regla, `specs/cursos.md` §6 (la Alapin); lo aprendido, `iterations/v4/learning.md`. El reporte, `00_corridas/chess/2026-11-25_REPORTE_curso-alapin.md`.
## [2026-11-25] cambio | Los cursos del Avance contra la Caro-Kann y contra la Francesa, por estructuras

- **Qué cambió:** las tarjetas "Contra la Caro-Kann" y "Contra la Francesa" de Con blancas abren ahora sus cursos por estructuras (`caro-kann:w` y `francesa:w`), con el mismo id y en su lugar. Los dos se ordenan por una pregunta, **¿qué pasó con d4, la base de tu cadena?**, con dos formas compartidas (la cadena entera y la base sola) y, en la Francesa, una tercera (la cadena cerrada). **Contra la Caro-Kann, 2 lecciones** (3...Af5 4.c3 y 3...c5), las dos en La base. **Contra la Francesa, 3 obligatorias** (4...cxd4 y la Paulsen en La base; 5...Db6, la línea principal, en "Las que más te van a salir") **y 4 opcionales** (Lputian, Euwe, Wade y el cambio de alfil). Las respuestas de 5 % o más sin lección van en la página del mapa, con su plan en una frase. Las fichas de Repaso de las lecciones viejas que siguen con otra base pasan a la nueva (`migrarAlCursoAvance`); lo guardado de las que dejaron de ser lección no se borra: deja de salir (`esLeccionOpcional` y `soloObligatorias`, de main). Al final de Aprender, el plan del rival dice «El de negras:» cuando juegas con blancas. **También cambió el texto de cuatro planes de la base de la Francesa** (`avance-c3`, `paulsen`, `lputian` y `euwe`, en `scripts/base/definiciones/francesa.json`), porque contradecían lo que el curso enseña con el motor (notas 6 y 12): la guía en la partida, que muestra esos planes, ya dice el texto nuevo. Ninguna jugada de la base cambió.
- **Por qué:** Carlos eligió el formato por estructuras para los otros siete cursos ("A", 2026-11-25) y pidió hacerlos a la vez ("2. B"). Contra la Caro-Kann, 6 de las 7 lecciones de antes eran tu cuarta jugada: la regla "una sola jugada tuya por posición" (`specs/cursos.md` §1) deja 4.c3, y tus otras cuartas jugadas van en "buenas" (el motor no las separa: 0.2 o menos). Cada plan y cada regla se probaron con el motor donde aparecen y contra las respuestas más jugadas; cuando una regla fallaba en alguna posición, la frase dice dónde vale. Así cambiaron tres jugadas: Cbd2 en el plan del 3...c5 (con ...Db6, Cc3 pierde d4), Ca4 antes de h4 con la dama en b6, y Cxb3 contra ...Cb3.
- **Quién:** Carlos, el formato y hacerlo a la vez; el orchestrator ("Air - chess"), los dos gates del mapa y las notas 1 a 12 (una sola jugada tuya por posición, cómo se prueba un plan, las respuestas sin lección, la frecuencia en su posición, el filtro común de opcionales); el worker, los mapas, los textos, las comprobaciones y las pruebas; dos pases adversariales por curso, con subagentes nuevos.
- **Pendiente de Carlos:** si tus otras cuartas jugadas contra la Caro-Kann (4.Cf3, 4.Cc3, 4.h4, 4.g4, 4.Ce2) vuelven como lecciones opcionales o se quedan como "buenas".
- **Dónde:** la rama `feat/curso-avance`. Los cursos, `conocimiento/cursos/avance-caro-kann.json` y `avance-francesa.json`; los mapas, las comprobaciones y las listas generadas, en `iterations/v4/`; la regla, `specs/cursos.md` §6, "Los cursos del Avance…"; lo aprendido, `iterations/v4/learning.md`.

## [2026-11-25] cambio | Los cursos de la Eslava y de ...c6 + ...d5 contra lo demás, por estructuras

- **Qué cambió:** las tarjetas "Defensa Eslava" (`eslava:b`) y "Otras aperturas de blancas" (`otros-negras:b`, el "...c6 + ...d5 contra lo demás" de la guía de Carlos) abren ahora su curso por estructuras, y cada curso lleva el nombre de su tarjeta, con las seis piezas, `secciones` y `estructura` (`specs/cursos.md` §6). **La Eslava:** tres preguntas en fila (¿blancas cambió en d5?, ¿ya jugó e3?, si tomaste en c4, ¿alcanzó a jugar a4?) y cuatro formas: el Cambio, la Tensión, la Checa y la Pelea del lado de dama. 11 lecciones: 4 en La base (la Checa, la Tranquila, el Cambio y 3.Cc3) y 7 opcionales; tres «¿Y si…?». **...c6 + ...d5:** una pregunta (¿qué peón de blancas ataca tu peón de d5?) y tres formas: el Centro libre, la Anglo-Eslava y la Eslava por transposición. 8 lecciones, todas desde la primera jugada: 2 en La base, 4 en "Las que más te van a salir" y 2 opcionales; dos «¿Y si…?».
- **Por qué:** el formato que Carlos eligió para los otros siete cursos (2026-11-25, "A"; entrada de arriba): entender qué pasa en el centro y qué plan toca, sin memorizar cada variante.
- **Cómo:** continuaciones `curso-*` en la base (`scripts/base/definiciones/eslava.json` y `otros-negras.json`, con su fuente; `validar-base` y `validar-libros` sin fallas); los dos cursos en `conocimiento/cursos/`; lo guardado de antes se muda a la lección nueva de la misma línea (`migrarAlCursoEslava`, `src/aprender/migracion.ts`; no se borra nada); las opcionales no entran al Repaso ni a Refuerza; las pruebas de contenido corren sobre cualquier curso (`scripts/archivos-del-curso.ts` y un proyecto de Vitest por curso), con la Caro-Kann igual que antes. Las pruebas de pantalla que usaban la Eslava como "lección de antes" usan ahora "Otras defensas contra 1.e4".
- **Decisiones:** 11 lecciones de la Eslava y no 13 (la Semieslava y la Defensa de la Clavada son otras jugadas tuyas en la misma posición: quedan como buena jugada, por la regla de una sola jugada tuya por posición); la Checa a La base por el gate (su "0 %" era "sin datos"); la Bird por 3.e3 (la mejor de blancas), y la página del Centro libre dice qué hacer contra 3.g3; los planes de la base de la Tranquila y del Cambio llevan su condición ("con ...e6 ya jugado"); "contra d3, ...e5" se dice solo para la Húngara, donde se probó (nota 10 del orchestrator). Las etiquetas del mapa no escriben tu jugada ("Tomas en c4 y lo defiendes", sin "...b5"), y la guía en partida, con empate de frecuencia, muestra la línea que es lección de un curso y, si lo son las dos, la que vino por el mismo orden de jugadas (`ayudaEnMiTurno`, `src/guia/guia.ts`; contra 1.g3 salía el plan de otra variante): las dos, decisión del orchestrator al leer el reporte. Después de la revisión final: la Húngara enseña 3...Cf6, como la Réti con 2.g3 (llegaban a la misma posición con jugadas distintas), con una prueba para todos los cursos (`tests/unit/una-jugada-por-posicion.test.ts`); el mapa de la Eslava, más corto; la etiqueta de la Checa sin tu jugada; el plan del Geller contra 8.axb5; la regla del 2 % con su condición n ≥ 10 (`specs/cursos.md` §6, «La Eslava y Otras aperturas de blancas»).
- **Quién:** Carlos, el formato y la regla de obligatorio y opcional; el orchestrator ("Air - chess"), el prompt, sus notas 1 a 12 y las dos revisiones del mapa; la corrida de la Air (`feat/curso-eslava`), los mapas, los textos, las comprobaciones y las pruebas.
- **Dónde:** rama `feat/curso-eslava`. Los mapas y sus tablas: `iterations/v4/mapa-eslava.md` y `mapa-otros-negras.md`; el motor: `iterations/v4/comprobaciones-*.md`; lo aprendido: `iterations/v4/learning.md` y `specs/cursos.md` §6, «La Eslava y Otras aperturas de blancas».

## [2026-11-25] cambio | El curso de la Italiana, por estructuras

- **Qué cambió:** la tarjeta de la Italiana (con blancas) abre el curso nuevo, con el formato que Carlos eligió (`specs/cursos.md` §6): La idea, La estructura (el mapa y una página por forma), La base, Las que más te van a salir, Errores y trampas, Repaso del curso y Opcional. **El mapa:** ¿qué pasó con el peón de e5 de negras? Centro cerrado, Centro ideal o Centro abierto, y la regla que decide con blancas: primero mira si atacan una pieza tuya; si el caballo de negras ya ataca tu e4 desde f6, d3; si juega pasivo, d4 de inmediato. **8 lecciones** (de las 13 variantes de la base): 6 obligatorias y 2 opcionales; cuatro «¿Y si…?». Siete variantes nuevas en la base (`curso-…`, con su continuación validada) y los planes de la base que el curso desmintió, corregidos. Lo guardado de las lecciones viejas pasa a la nueva de la misma línea (`migrarAlCursoItaliana`). El plan del final dice "El de negras:" cuando juegas con blancas.
- **Por qué:** Carlos eligió el formato por estructuras para los siete cursos ("A", 2026-11-25) y pidió hacerlos a la vez, con su gate ("2. B"). Lo que debe sentir al terminar: que entiende qué pasa en el centro y qué plan toca, sin memorizar cada variante.
- **El gate:** el formato no cuadró tal cual en tres cosas, y cada una se resolvió con evidencia: (1) cinco variantes de la base son otra jugada tuya, no una respuesta del rival: van como "buena jugada" (§1; nota 3 del orchestrator); (2) con blancas la forma la decides tú: el mapa da la regla, medida en seis posiciones; (3) los planes se probaron en cada posición de cada lección contra las dos respuestas más jugadas del rival, y nueve pedían una condición (el caballo de d4 atacado dos veces, ...Cg4 con la torre en e1, ...d5 contra 4.d3, y otras). El Centro ideal dura poco, y su página lo dice. El mapa pasó dos vueltas de revisión con un evaluator independiente.
- **Quién:** Carlos, el formato y "2. B"; el orchestrator ("Air - chess"), el prompt, las notas 1 a 11 y las dos revisiones del mapa; la corrida de la Italiana, el mapa, los textos, las pruebas y las decisiones de detalle (en su reporte).
- **Dónde:** la rama `feat/curso-italiana`. El mapa y su tabla: `iterations/v4/mapa-italiana.md`; el motor: `iterations/v4/comprobaciones-italiana.md`; lo aprendido: `iterations/v4/learning.md`, "La Italiana"; la regla: `specs/cursos.md` §6, "La Italiana" y "Para todos los cursos nuevos". El reporte, en `00_corridas/chess/2026-11-25_REPORTE_curso-italiana.md`.

## [2026-11-25] corrida | Tres pases adversariales sobre el curso de la Italiana
Tres subagentes nuevos, uno tras otro, revisaron los textos, las marcas, los planes del curso y los de la base (las 13 variantes de la Italiana, también las viejas): 32, 18 y 16 hallazgos. **Qué cambió:** Practicar ya no adelanta jugadas de blancas escritas sin número (`src/curso/adelantar.ts`, el mismo arreglo de las ramas de la Alapin, el Avance y la Escandinava; los avances de peón van en `describe`). Los planes dicen qué hacer cuando atacan tu alfil o tu dama (...Ce5, ...Ca5, ...Cb4, ...d5, ...Ag4) y en qué orden, cada respuesta medida con el motor (`Z-*` y `Y-*` en `iterations/v4/comprobaciones-italiana.md`); las reglas del Repaso dicen dónde valen; 4.Cc3 entra en las buenas contra 3...Ac5 y 3...Cf6. **Por qué:** un plan que dice "enroca" perdía una pieza contra una jugada que no es la más jugada, pero sí natural; y la corrección de uno de esos planes (la Húngara) perdía otra, que encontró el pase siguiente. **Se quedan, para Carlos:** que las introducciones nombren la forma del centro y que las preguntas de Practicar describan la idea de la jugada. Lo decidió la corrida (regla de no detenerse en lo reversible). Commits `fd94fc8`, `5b60243` y el de este cierre; los tres informes, fuera del repo (en la carpeta de la corrida).

## [2026-11-25] cambio | La Italiana después de su revisión final, unida con los cursos del Avance
- **Qué cambió:** la rama une `origin/main` con los cursos del Avance (`e443cfe`; 17 choques, resueltos conservando lo de las dos: los archivos de revisión de cada curso quedan en `ARCHIVOS_VER` y `LISTA_DE_MARCAS`, la forma de `main`, y `scripts/archivos-del-curso.ts` se fue). Lo que pidió la revisión final (`00_corridas/chess/2026-11-25_REVISION_rama-curso-italiana.md`): contra ...Cg4 antes de enrocar, d4, y la regla de h3 dice "con su alfil en c5" (sin él, h3 sí sirve); los 12 "si el rival hace X, tú haz Y" llevan su "Ver qué pasaría"; en la Rousseau, "al paso" solo tras ...d5; la condición de Cc3 en La Bourdonnais (antes y después de d5); la cifra de partidas del mapa (las que llegan a 3.Ac4: 4,240 y 20,103); siete variantes nuevas, no ocho. Tres pruebas de `main` se ajustaron para que valgan también con la Italiana (su error del rival al final; su paso a paso de La idea; el ejemplo de "apertura sin curso por estructuras" pasa a la Siciliana).
- **Por qué:** la revisión final (evaluator independiente) dijo "entra después de corregir tres cosas"; el orchestrator lo pidió con la unión.
- **Quién:** el orchestrator ("Air - chess") y su evaluator; la corrida de la Italiana.
- **Dónde:** la rama `feat/curso-italiana`; las medidas nuevas, `W-*` en `iterations/v4/comprobaciones-italiana.md`. No se tocó el Respaldo viejo (hallazgo 5): va en una corrida aparte, para todos los cursos.

## [2026-11-25] cambio | El curso de la captura contra la Escandinava, por estructuras

- **Qué cambió:** la tarjeta "Contra la Escandinava" abre el curso nuevo (`conocimiento/cursos/escandinava.json`, registrado en `CURSOS_NUEVOS`): La idea, La estructura (El mapa y una página por entrada: la clavada, la dama en casa, el jaque y el centro grande), 8 lecciones en tres secciones (La base: Clásica, Valenciana y Gipslis; Las que más te van a salir: Lasker; Opcional: Bronstein, Schiller-Pytel, Marshall y Richter), cuatro «¿Y si…?» (uno tuyo y tres de negras), el Repaso con "Lo que tu guía decía distinto" y el glosario. Cada lección con las dos vueltas, las marcas v1.3, "Ver paso a paso" y "Ver qué pasaría". La base suma 8 variantes `curso-*` (lado blancas) con su continuación y su fuente; las de antes conservan sus jugadas, y cinco ajustaron su plan (abajo). Lo guardado de las lecciones viejas pasa a la lección nueva de la misma línea (`migrarAlCursoEscandinava`).
- **Por qué:** es el formato que Carlos eligió para los siete cursos (`specs/cursos.md` §6). La pregunta del mapa no es de peones, porque en esta apertura los peones del centro casi no cambian entre líneas: es a dónde se fue la dama cuando la atacaste (§6, «La captura contra la Escandinava»).
- **Quién decidió:** Carlos, el formato y "1. A / 2. B" con su gate; el orchestrator, las notas 1 a 8 (una sola jugada tuya por posición, por eso la Grünfeld y la Transposición Panov no son lecciones; los jaques como entrada del mapa sin lección; cómo se mide un plan); el worker, la pregunta del mapa, las líneas (Wikibooks, Wikipedia o la mejor del motor) y los textos. El gate del mapa corrigió cuatro reglas antes de que llegaran a la app.
- **Lo que corrigieron las revisiones:** la segunda vuelta del gate, tres reglas que perdían material con otra jugada natural del rival en el tablero (ahora con su condición: "salvo con un caballo de negras en c6", "con tu caballo en f3", "con tu caballo en c3"); el plan de la Valenciana sin "o a f4"; cada lección medida en su posición de la base. Tres pases adversariales con subagentes nuevos (14, 12 y 9 hallazgos; el tercero, dos reglas más con dos señales a la vez: ...Ag4 con tu alfil en c4 y ...c6, y ...Cc6 después de ...Axf3): errores de ajedrez ("la dama por un caballo" era por caballo y alfil; "la torre defiende d4" con el alfil tapando; "la vuelves a atacar" con la dama en e6), preguntas que dejaban una sola casilla, y el centro, que se usaba para c4. Los planes de cinco variantes de antes de la base se alinearon con el curso, porque la guía en partida los muestra. Y, para todos los cursos con blancas, el plan del final de Aprender dice "El de negras:" (nota del orchestrator).
- **La revisión final de la rama** ("entra después de corregir dos cosas chicas"): la regla 3 del Repaso sin la excepción del alfil en c4; los números viejos de una prueba; el jaque sin regla contra ...Dg5 y ...Dg6 (8.6 % de las partidas del curso). Las reglas quedan cortas, con su idea en una frase, y cada excepción va en la página de su forma con su «Ver qué pasaría»: las páginas de leer pueden llevarlo desde ahora (`ver` en `PaginaLeer`). Los comandos del motor se repiten desde el repo con `scripts/motor-consulta.mjs`.
- **La segunda revisión** ("entra después de corregir una frase del Repaso"): la regla 3 recupera su alcance (con la dama en a5 o en d8); la excepción de la clavada no va con tu alfil en b5; la de la dama en casa dice su motivo (con su peón en c6, primero Ae3); las ventanas de las páginas empiezan en su posición.
- **Dónde:** la rama `feat/curso-escandinava`; el mapa y su tabla en `iterations/v4/mapa-escandinava.md`; el motor en `iterations/v4/comprobaciones-escandinava.md`; las pruebas en `tests/unit/curso-escandinava.test.ts` y `tests/e2e/curso-escandinava.spec.ts`.

## [2026-11-25] cambio | La Alapin después de sus dos revisiones, unida con los otros seis cursos

- **Qué cambió:** la página de Los dos peones del centro, su paso a paso y la regla 3 del Repaso dicen "primero atiendes lo que ataque tu e4": contra un peón en d5, avanzas a e5 si su peón está en e6 y si no, cambias; contra un caballo, d5 si su caballo de dama ya está en c6, salvo con tu alfil en d3 y su peón en e6; si no, lo defiendes con una pieza. Las frecuencias dicen "en más de la mitad de las partidas" (no "casi siempre"). La lección de 2...Cf6 se llama "2...Cf6: Smith-Morra Rehusado" y las etiquetas de la página dicen lo que hizo el rival. Los dos «¿Y si…?» de errores tuyos terminan en segunda persona. Las comprobaciones del motor se repiten desde el repo con `scripts/motor-comprobar.ts`, y sus salidas son las de ese script.
- **Por qué:** la revisión final de la rama encontró que "primero el caballo de g1" perdía tu e4 (de 91 a 113) cuando un peón del rival lo ataca desde d5 sin ...e6: un pase había quitado "si no, lo cambias" y el plan no se volvió a medir (`iterations/v4/learning.md`, Alapin n.º 10). d5 contra el caballo pierde 142 con tu alfil en d3 y su peón en e6. Con blancas, el nombre de la lección se ve en Practicar antes de tu jugada (n.º 11). La segunda revisión ("entra así") pidió llevar la excepción al Repaso y al paso a paso, esta entrada y las salidas con el script nuevo; tres huecos de antes, sin partidas en el conteo (la dama del rival en b6, la clavada del caballo que defiende, un alfil que también ataca e4), quedan dichos como riesgos en el reporte de la corrida.
- **Las uniones con `main`:** cuatro (el Avance, la Eslava, la Italiana y la Escandinava), sin forzar nada y conservando lo de las dos ramas. La Alapin entra en la lista común de proyectos de Vitest, en la migración y en la lista de marcas; las validaciones solo suman. Una prueba del Avance suponía que la Siciliana no tenía curso por estructuras: ahora mide todas las aperturas que no lo tienen.
- **Las pruebas (la Air, con el candado), sobre la unión con la Escandinava:** `npm test` 864 pasan y 0 fallan; Playwright completo en escritorio (Chromium) 238 pasan y 0 fallan. Falta la corrida completa en GitHub (la llave de la Air da 403).
- **Quién:** las dos revisiones independientes las lanzó el orchestrator ("Air - chess"); las correcciones, la corrida de la Air.
- **Dónde:** la rama `feat/curso-alapin`; `conocimiento/cursos/alapin.json`, `iterations/v4/comprobaciones-alapin.md` (filas `Z-*`), `scripts/motor-comprobar.ts`, `specs/cursos.md` §6 (la Alapin).

## [2026-11-25] cambio | Un Respaldo viejo no pierde el Repaso

- **Qué cambió:** al importar un Respaldo, se aplican las tablas de todas las mudanzas de lecciones (`pasarTodas`, en `importar`, `src/repertorio/edicion.ts`): la de la Caro-Kann y las de los siete cursos nuevos. Al abrir la app corren igual que antes, una vez cada una (`migrarTodo`, que ahora usa `src/main.tsx`). Nada se borra.
- **Por qué:** cada migración corre una sola vez, con su marca (`modelo-<curso>`). Un Respaldo hecho antes de una actualización trae los ids viejos, y al importarlo después la marca ya estaba puesta: esas lecciones quedaban guardadas pero dejaban de salir en el Repaso. Lo señalaron las revisiones finales del Avance (hallazgo 1), la Eslava (3), la Italiana (5), la Escandinava (5) y la Alapin (6), y ya pasaba con la Caro-Kann. Las mudanzas son idempotentes (solo mudan si la lección nueva no tiene nada), así que aplicarlas a lo importado no duplica: la prueba lo comprueba, y también que ningún id viejo de una tabla es hoy una lección de algún curso (si lo fuera, mudarlo al importar movería algo vigente).
- **Las pruebas:** `tests/unit/lo-guardado.test.ts`, una por curso (las ocho tablas): un Respaldo con los ids viejos, importado después de la migración, deja el Repaso de hoy, lo guardado y el avance igual que si se hubiera migrado al abrir. Dos pruebas de `edicion.test.ts` usaban un id de antes del piloto como si fuera de hoy: ahora usan el de hoy, y la de un Respaldo de la versión 1 espera también la mudanza.
- **Quién:** el orchestrator ("Air - chess"), el prompt del cierre; la corrida del cierre, el código y las pruebas.
- **Dónde:** la rama `feat/cierre-cursos`, commit `c7b130f`; la regla, `specs/cursos.md` §4 ("Lo guardado de antes") y `specs/aprender.md` regla 9.

## [2026-11-25] cambio | El avance de las lecciones viejas, una sola regla

- **Qué cambió:** en los siete cursos que dejaron la lección de antes el 2026-11-25 (`CURSOS_DE_LA_LECCION_DE_ANTES`, `src/curso/avance.ts`), una lección que esa pantalla marcó hecha sale "Hecha" en la variante nueva de la misma línea, y cuenta en "N de M" si es obligatoria. Se junta al leer el avance (`leerAvance`), como ya hacía la Caro-Kann con su curso de antes: no se escribe nada, y lo del curso nuevo gana.
- **Por qué:** los prompts pedían que "lo que Carlos lleve en el Repaso y en el avance de las lecciones viejas pasa a la lección nueva de la misma línea", y los cursos no lo hicieron igual: todos mudaban el `progreso` (la marca de "hecha" de la lección de antes) a su id nuevo, pero ninguno lo mostraba en la tarjeta ni en la página, que leen otro avance (`curso:<curso>`). La revisión de la Alapin (8c): su tarjeta diría "0 de 2" aunque Carlos hubiera hecho las lecciones viejas. **Lo que la lección de antes guardaba:** solo "hecha", con su fecha; no si estaba aprendida (en una vuelta o en las dos). Por eso solo se pasa "terminada", y "aprendida" no se inventa. **Sin contar dos veces:** es una marca por variante; si la termino también en el curso nuevo, sigue siendo una. Una lección vieja de otra jugada mía con la misma respuesta del rival (la Stoltz y la Heidenfeld en la Alapin; la Semieslava y la Clavada en la Eslava) ya se había mudado a la de su respuesta, como en el Repaso: cuenta ahí si esa no tenía nada.
- **La Caro-Kann no cambia:** pasó al piloto el 2026-10-29 y ahí se decidió que su avance empezara en cero (C3); el piloto ya guarda lo suyo. Para que también cuente, basta con agregarla a `CURSOS_DE_LA_LECCION_DE_ANTES`.
- **Las pruebas:** `tests/unit/lo-guardado.test.ts`: en cada curso, lo hecho antes sale terminado en su variante nueva, "N de M" cuenta solo las obligatorias, no cuenta dos veces, no se guarda, sirve también después de importar un Respaldo, y la Caro-Kann queda en cero.
- **Quién:** el orchestrator, el prompt; la corrida del cierre, la regla (una sola, para los siete) y el código.
- **Dónde:** commit `c7b130f`; `specs/cursos.md` §4.

## [2026-11-25] cambio | En Practicar, el nombre de la lección no adelanta tu jugada

- **Qué cambió:** doce lecciones cambiaron de nombre. Escribían una jugada tuya que la línea te va a pedir: en la Italiana, "Dos Caballos: 4.d3" → "Dos Caballos: 3...Cf6", "3...Ac5 4.c3 d6 (La Bourdonnais)" → "3...Ac5 y 4...d6 (La Bourdonnais)" y "3...Ac5 4.c3 Cf6 (Giuoco Pianissimo)" → "3...Ac5 y 4...Cf6 (Giuoco Pianissimo)"; contra la Caro-Kann con blancas, "3...Af5 4.c3" → "3...Af5"; en Otras aperturas de blancas, "Réti: 2.c4 c6 3.b3" → "Réti: 2.c4 y 3.b3", "Inglesa: 1.c4 c6 2.Cc3" → "Inglesa: 1.c4 y 2.Cc3", "Inglesa: 2.Cf3 d5 3.g3" → "Inglesa: 2.Cf3 y 3.g3" y "Inglesa: 2.Cf3 d5 3.e3" → "Inglesa: 2.Cf3 y 3.e3". O nombraban una forma del mapa que defines tú: en la Caro-Kann, "Clásica: 3.Cc3" → "3.Cc3" (la Clásica es "tú lo capturaste en e4"); en la Eslava, "Checa: 5.a4" → "5.a4", "Checa: 9.De2 (Sämisch)" → "5.a4 y 9.De2 (Sämisch)" y "Checa: 6.Ce5 (Carlsbad)" → "5.a4 y 6.Ce5 (Carlsbad)" (la Checa es "si tomaste en c4, ¿alcanzó a jugar a4?"). El nombre dice ahora lo que hizo el rival.
- **Por qué:** el nombre se ve arriba toda la vuelta de Practicar, antes de cada jugada tuya. En la Alapin, "2...Cf6: La cadena" decía antes de 3.e5 que ibas a avanzar (revisión de la Alapin, hallazgo 4, ya corregido en ese curso). La regla de §2 ("en Practicar no se dan pistas que no pedí", Carlos, 2026-10-30) vale también para el nombre. **Lo que se queda:** un nombre de apertura que no es una forma del mapa (Giuoco Pianissimo, Alekhine): solo lo lee como pista quien ya sabe la teoría. Las introducciones ("Estás en la Clásica") no se tocaron: Practicar abre con `INTRO_PRACTICAR`. La estructura de cada lección solo se ve en la página del curso.
- **Las pruebas:** `tests/unit/nombres-en-practicar.test.ts` recorre todos los cursos: un programa lee las jugadas que escribe cada nombre (con su color y su número, también "2.c4 c6", donde c6 es de negras) y las compara con las tuyas de la línea; y una lista por curso de las formas que define tu jugada (`FORMAS_QUE_DEFINES_TU`, con la frase del mapa que lo dice). La prueba atrapa los doce nombres de antes y el de la Alapin. Las listas generadas que traen los nombres se rehicieron (`sh scripts/listas-generadas.sh`, nuevo, rehace todas).
- **Quién:** el orchestrator, el prompt; la corrida del cierre, qué nombres cambiar y cómo (la regla: lo que hizo el rival).
- **Dónde:** commit `c4426b8`; `specs/cursos.md` §2, punto 6.

## [2026-11-25] cambio | Playwright no prueba el servidor de otra copia

- **Qué cambió:** fuera de CI, cada copia del repo levanta su servidor de pruebas en su propio puerto (del 5200 al 5899, sacado de su carpeta) y nunca reutiliza uno que no levantó ella: si el puerto ya está ocupado, Playwright se detiene y lo dice. En CI (GitHub) no cambia nada: el 5174 y `reuseExistingServer`, como antes. `PUERTO_PRUEBAS=<n>` lo fija a mano. `npm run dev` sigue en el 5174.
- **Por qué:** con el 5174 fijo y `reuseExistingServer`, con varias copias a la vez una podía probar el servidor de otra sin aviso (revisión de la Escandinava, hallazgo 9; `iterations/v4/learning.md`). Comprobado: con un servidor ajeno en el puerto de la copia, Playwright se detuvo con "is already used"; sin él, levantó el suyo.
- **Quién:** el orchestrator, el prompt; la corrida del cierre, el cambio.
- **Dónde:** commit `98c4a2a`; `playwright.config.ts` y `AGENTS.md`.

## [2026-11-25] cambio | Las pruebas que se saltaban en los cursos nuevos

- **Qué cambió:** las pruebas que solo corrían en la Caro-Kann tienen ahora su versión general, que corre en cada curso con sus propias jugadas: el ciclo de la lección y el registro que alimenta Refuerza y el Repaso (`curso-ciclo`, que ahora corre en los nueve proyectos de cursos), la Pista, la Respuesta, la explicación de después y "Aprender no cambia" (`correcciones-practicar`), la R6 de las marcas ("una L no se lee junto con otra flecha") y la regla del paso a paso, que ya decía "en todo curso" pero se saltaba (`correcciones-marcas`). Y en pantalla, `tests/e2e/correcciones-todos-los-cursos.spec.ts`: las coordenadas (C1), Practicar sin ayudas que no pediste (C2), "Ver paso a paso" (C3) y R7 (ninguna marca en tu turno de Practicar), en los siete cursos nuevos.
- **Por qué:** la revisión de la Eslava (hallazgo 10) contó 76 pruebas que se saltaban en los cursos nuevos, entre ellas la R6 y todo `curso-ciclo`, y los `correcciones-*.spec.ts` no se habían extendido.
- **Lo que sigue saltándose, y por qué:** lo que mide jugadas, textos o ejemplos concretos de la Caro-Kann (la Tal, los seis ejemplos de referencia de las marcas, las consecuencias de sus «Ver qué pasaría» medidas con chess.js, la página de la estructura del Avance) y la prueba que mete errores a propósito en los datos de la Caro-Kann para ver que las reglas los atrapan (prueba al revisor, no al curso). Cada uno tiene ya su versión general o la regla corre en todos; las consecuencias de "Ver qué pasaría" de cada curso las miden sus propias pruebas. Los `correcciones-*.spec.ts` siguen en la Caro-Kann: sus capturas y sus ejemplos son de ella.
- **Quién:** el orchestrator, el prompt; la corrida del cierre, qué se generaliza y qué no.
- **Dónde:** commit `e8f0d8f`; `specs/cursos.md` §5.

## [2026-11-25] cambio | La tabla de obligatorio y opcional sale de datos del repo

- **Qué cambió:** los números con que se decidió qué lección es obligatoria y cuál opcional están en el repo, un archivo chico por curso (`conocimiento/frecuencias/<curso>.json`, 48 KB los siete): cada lección y cada forma del mapa, por banda, con su `n`, y lo demás que usa la regla del curso (las respuestas frecuentes sin lección, el gate de la Checa, la transposición de la Alapin). Salen del conteo de partidas de lichess (CC0, `LICENCIAS.md`) con `node scripts/frecuencias-cursos.mjs`, que usa un script por curso (`scripts/frecuencias/`) con el método de su mapa; cada archivo guarda el `sha256` del conteo. Las pruebas de los siete cursos leen de ahí, comprueban que cada lección tiene su fila y ninguna sobra, y aplican la regla de §6 sobre esos números.
- **Por qué:** varias pruebas comparaban la tabla con números escritos a mano, y los conteos vivían fuera del repo: una prueba podía pasar con números viejos (revisiones de la Escandinava, hallazgo 2, y de la Italiana, 10).
- **Lo que encontró rehacerlos:** la prueba del Avance contra la Caro-Kann usaba para 3...c5 su medida en la posición (21.8 % y 29.5 %), no la de la regla (su parte de tus partidas: 19.8 % y 27.6 %), y para 3...Af5 decía "sin datos" cuando hay 31.6 % y 49.1 %; el mapa de la Italiana decía 41.7 % donde el valor es 41.649 % (redondeado dos veces: ahora 41.6, también en su `fuenteFrecuencia`); dos filas del mapa de la Escandinava eran sumas de filas ya redondeadas (10.4 → 10.5) o de otro denominador (19.6 → 20.0), y faltaba una fila sin lección de 1.3 % (con ella, las entradas suman 100 %); el mapa de la Alapin decía "sin datos" para 2...d6 y 2...e6 en 600–1000, que tienen 3 partidas cada una; y el Centro libre de Otras aperturas de blancas bajó de 33.8 % a 32.7 % en 1000–1400 porque la Húngara pasó a 3...Cf6 después del mapa. Lo que una prueba tenía en 0 con `n` 0 es `null` ("sin datos"). **Ninguna lección cambió de sección.** Los mapas de la Italiana y de Otras aperturas de blancas llevan una nota; los demás se quedan como se midieron.
- **Cómo se hizo:** cinco subagentes, uno por curso o par de cursos, en paralelo, cada uno con el método de su worker (sus scripts, de solo lectura, en `00_corridas/_local/chess/curso-*/`); cada uno comprobó que el archivo sale idéntico al rehacerlo y que la prueba falla si se pone un número viejo a mano. Sin el método exacto (la raíz, el libro, hasta qué jugada se mide la forma) los números no salían: por eso hay un script por curso y no uno común.
- **Quién:** el orchestrator, el prompt; la corrida del cierre, la forma del archivo, el script común y la revisión; los subagentes, cada script y su prueba.
- **Dónde:** commit `94791e3`; `conocimiento/frecuencias/README.md`; `specs/cursos.md` §6, «La regla de obligatorio y opcional».

## [2026-11-25] cambio | Se cierra la vuelta 4

- **Qué cambió:** `iterations/v4/manifest.md` con la tabla completa de los cursos (rama, mapa, revisiones y su merge a `main`); `iterations/v4/changes.md`, qué cambió en la app, en palabras de Carlos; `iterations/v4/learning.md`, numerado de corrido (35) y sin repetirse: lo que varios cursos aprendieron por separado va una vez; `iterations/v3/manifest.md`, la línea de cierre del piloto. En `specs/cursos.md`, una sección nueva en §6, «Para todos los cursos», con las 21 reglas que dejaron los siete cursos (las notas del orchestrator y los gates de los mapas: cómo se prueba un plan, las señales combinadas, una jugada por posición, la respuesta frecuente sin lección, las formas que de verdad hay, el filtro común de opcionales…), y lo que dejó de ser exacto: "solo en la Caro-Kann" en §2.2, §2.3 y el encabezado (los ocho cursos tienen las correcciones), "los dos cursos de la Caro-Kann" en §5, lo guardado de antes en §4 y el nombre de la lección en §2. En `specs/aprender.md`, qué cursos tienen opcionales y el Respaldo viejo. En `AGENTS.md`, el puerto de Playwright.
- **Por qué:** "una vuelta se cierra cuando su aprendizaje quedó en las reglas" (`AGENTS.md`). Cada aprendizaje de `learning.md` que es regla para todos dice dónde quedó en `specs/`.
- **Las pruebas, sobre la punta de esta rama (la Air, con el candado):** `npx tsc -b` sin errores; `npm test`, 1129 pasan, 0 fallan y 266 se saltan (38 por cada curso nuevo, todas de jugadas o ejemplos de la Caro-Kann, con su versión general corriendo); Playwright completo en escritorio (Chromium), en el reporte. **Falta la corrida completa en GitHub** (los dos perfiles): la llave de la Air da 403 al lanzarla.
- **Lo que queda para Carlos:** recorrer los siete cursos en el iPhone y contestar sus preguntas (lecciones para lo que más sale sin lección, las cuartas jugadas del Avance, los jaques de la Escandinava), y publicar cuando lo pida.
- **Quién:** el orchestrator ("Air - chess"), el prompt; la corrida del cierre, lo demás; un pase adversarial con un subagente nuevo, sobre lo guardado.
- **Dónde:** la rama `feat/cierre-cursos`; el reporte, `00_corridas/chess/2026-11-25_REPORTE_cierre-cursos.md`.

## [2026-11-25] corrida | El pase adversarial sobre lo guardado

- **Qué encontró** (un subagente nuevo, sin las conclusiones de la corrida, en solo lectura): lo guardado está a salvo; ningún curso borra, duplica ni cuenta dos veces una lección hecha ni una ficha del Repaso, importar dos veces no cambia nada y exportar → importar → exportar da los mismos bytes con un archivo al día. Seis hallazgos, ninguno alto. **Uno era de esta rama:** el Repaso reconoce los fallos de una lección por su nombre, y "Clásica: 3.Cc3", ya publicada, cambió a "3.Cc3": un fallo guardado con el nombre de antes ya no regresaba la ficha al escalón 1 (lo comprobó con una prueba). **Otro, de la regla del avance:** la Francesa no mudaba sus cuatro opcionales y los demás cursos sí, así que lo hecho en una opcional vieja contaba en unos cursos y en otros no.
- **Qué cambió:** las lecciones renombradas guardan sus nombres de antes (`NOMBRES_DE_ANTES` en `src/curso/datos.ts`, `nombresAntes` en la lección) y el Repaso los reconoce (`fichaDe`); la Francesa muda también la Lputian, la Euwe, la Wade y el cambio de alfil (su ficha sigue sin salir en el Repaso, porque son opcionales); los comentarios de la migración que decían "el avance empieza en cero" dicen lo de hoy. Pruebas en `tests/unit/lo-guardado.test.ts` y `curso-avance.test.ts`.
- **Lo que se queda, con su porqué:** dos lecciones se llaman "3.Cc3" (la Caro-Kann y la Eslava), sin efecto en los datos porque el Repaso también compara la posición; cuando dos lecciones viejas van a la misma nueva, la ficha nueva puede heredar lo hecho de una y el calendario de la otra (ya pasaba al abrir la app en `main`; nada se pierde); y la página del curso abierta no se refresca sola al importar un Respaldo (de antes).
- **Quién:** el subagente, la revisión; la corrida del cierre, los arreglos.
- **Dónde:** la rama `feat/cierre-cursos`; el detalle, en el reporte del cierre.

## [2026-11-25] cambio | El cierre de los cursos después de su revisión: lo guardado, medido contra lo publicado

- **Qué cambió:** (1) **Los nombres publicados:** el Repaso reconoce los fallos guardados con el nombre que tenía cada lección en la versión publicada (`main` `1baf424`, gh-pages `f98f8e2`): en los siete cursos, el de la variante de la base de cada lección vieja que se muda y de la misma variante; en la Caro-Kann, el de su curso piloto y el de sus lecciones de antes. Salen de `node scripts/nombres-publicados.ts` a `src/curso/nombres-de-antes.json` (65 lecciones, 75 nombres), y `nombresDeAntes` (`src/curso/datos.ts`) los junta con los que cambiaron en `main`. Prueba del camino publicado → hoy con un fallo en el registro, para cada lección vieja de las ocho tablas y cada nombre publicado: la ficha regresa al escalón 1; con el nombre de otra lección, no. (2) **El avance de varias a una:** solo sale "Hecha" si la lección vieja es la misma línea que la nueva (`esOtraJugada`: una es el principio de la otra). La Semieslava, la Clavada, la Stoltz y la Heidenfeld mudan su ficha, pero su `progreso` queda marcado (`otraJugada`, `marcarOtraJugada`, al abrir y al importar) y no cuenta. (3) **`modelo-avance` sube a 2**, para que la tabla nueva de la Francesa corra en las copias que ya abrieron `main`. (4) **"Giuoco Pianissimo" sale del nombre** ("3...Ac5 y 4...Cf6"), y **"Alekhine: 5.e3" pasa a "5.e3"**: los dos son sinónimos de una forma que defines tú (el Centro cerrado, con d3; la Pelea del lado de dama, que antes se llamaba "la Alekhine"). La prueba de los nombres compara también con los sinónimos de cada forma. (5) La cabecera de `scripts/frecuencias/comun.mjs` y el README de `conocimiento/frecuencias/` dicen que el conteo vive fuera del repo y cómo se rehace.
- **Por qué:** la revisión de la rama (`00_corridas/chess/2026-11-25_REVISION_cierre-cursos.md`; un evaluator con Fable y `/code-review high`): "entra así a main; antes de publicar, el punto 2". Lo que hay en el teléfono es lo publicado, no `main`; el cierre había cuidado solo los nombres que cambió ese día (11 de 12 nunca llegaron al teléfono), y de 74 fichas con lección, 50 ya no reconocían un fallo guardado (27 obligatorias). El orchestrator pidió corregir los cinco puntos antes de integrar.
- **Lo que no cambia:** la regla del avance (los siete cuentan lo de antes; la Caro-Kann empieza en cero) va a las preguntas de Carlos del final. Las copias que ya abrieron `main` y mudaron una de esas cuatro lecciones antes de este cambio no tienen la marca: ahí sí sale "Hecha" (nunca se publicó; no es el teléfono).
- **Quién:** la revisión, el evaluator y `/code-review`; el orchestrator ("Air - chess"), qué corregir; la corrida del cierre, cómo.
- **Dónde:** la rama `feat/cierre-cursos`; `specs/cursos.md` §2 (punto 6) y §4; lo aprendido, n.º 36 a 39 de `iterations/v4/learning.md`.

## [2026-11-25] corrida | Publicados una sola Caro-Kann y los siete cursos

- **Qué:** publicado `main` `fe9d41c` con `npm run publicar` en `gh-pages` `e534fc4` (encima de `f98f8e2`, que venía de `main` `1baf424`). Entra una sola Caro-Kann (la de estructuras, con el nombre "Defensa Caro-Kann"), los siete cursos nuevos (Avance contra la Caro-Kann y contra la Francesa, Eslava, Otras aperturas de blancas, Italiana, captura contra la Escandinava y Alapin) y lo común a todos (lo guardado, los nombres, las pruebas). Se publicó desde un clon nuevo, no desde la copia principal.
- **La corrida final, en GitHub:** [`45667100239`](https://github.com/carlosaguerof/chess/actions/runs/45667100239), sobre `fe9d41c`, 31.5 min: `npm test` 88 de 88 archivos (1149 pruebas pasan, 266 se saltan, de 1415); `npm run e2e`, los dos perfiles, con el iPhone en WebKit (`webkit-2370`) y el escritorio en Chromium (`chromium-1248`): **564 pasan, 40 se saltan, 0 fallan** (604). Fue la primera corrida que lanzó la llave de la Air después de recibir permiso para lanzar flujos.
- **Comprobación de lo publicado:** `curl -sI https://carlosaguerof.github.io/chess/` da 200 y `motor/stockfish-19-lite-single.wasm` sale como `application/wasm`. La página sirve `assets/index-S8g-GqZJ.js`, idéntico byte a byte al del build. El bundle trae los nombres de las tarjetas de los siete cursos y no trae "Caro-Kann por estructuras". Como varios de esos nombres ya estaban en el bundle de antes (`index-Dj0rvtQm.js`, por la base de aperturas), se compararon también las claves de los cursos: `caro-kann:w`, `francesa:w`, `eslava:b`, `otros-negras:b`, `italiana:w`, `escandinava:w` y `siciliana:w` no estaban antes y ahora sí.
- **Las pruebas contra la página publicada:** [`45672793631`](https://github.com/carlosaguerof/chess/actions/runs/45672793631), con las pruebas de `fe9d41c`, 2.2 min: **29 pasan, 1 se salta, 0 fallan,** con el iPhone en WebKit. No hubo que corregir ninguna prueba de `tests/publicado/`: la de una sola Caro-Kann ya venía en `main`.
- **Por qué esta entrada va aparte:** los números de las corridas y el `gh-pages` se conocen después de publicar, y las entradas de la bitácora no se reescriben.
- **Quién:** Carlos, en la sesión "Air - chess" (2026-11-25): "No pares hasta terminar con todo lo que falte. Aplica el workflow OW-EO y aplica la regla de no detenerse en nada que sea reversible, y en el caso de este repo todo es reversible, entonces no te detengas hasta terminar todo lo pendiente." y "1. A. 2. B pon gate de Que si falla pues primero entiendas por qué y luego se considere que no lo hagan así y encuentren como sí funciona." El orchestrator ("Air - chess") lo tomó como su "sí" para publicar después de la revisión, y escribió la corrida; la sesión que publica la ejecutó.
- **Dónde:** `gh-pages` `e534fc4`; el instructivo, `00_corridas/chess/2026-11-25_PROMPT_publicar-cursos.md`; el reporte, `00_corridas/chess/2026-11-25_REPORTE_publicar-cursos.md`.

## [2026-11-25] cambio | Lecciones para lo que más te sale y no tenía lección: los jaques de la Escandinava y los dos peones del centro de la Alapin

- **Qué decidió Carlos** (en la sesión "Air - chess", sobre las preguntas del final de la vuelta 4): "D1 A." "D2 A." "D3 A." D1 A: agregarles lección. D2 A: lo que cuenta en el Repaso y en el avance se queda como está (las opcionales fuera del Repaso y de Refuerza; lo de las lecciones de antes cuenta en los siete cursos; la Checa en La base de la Eslava; la Alapin con sus obligatorias por la regla). D3 A: tus jugadas alternativas siguen como "buena jugada", sin lección. Y su instrucción de fondo: "No pares hasta terminar con todo lo que falte… no detenerse en nada que sea reversible", con su gate: "si falla pues primero entiendas por qué y luego se considere que no lo hagan así y encuentren como sí funciona".
- **Qué cambió:** cuatro lecciones nuevas, cada una con su variante en la base (`curso-jaque-e5`, `curso-jaque-e6`, `alapin-curso-centro-cc6`, `alapin-curso-centro-d6`). Contra la Escandinava, "El jaque en e5: 4...Ag4" (La base) y "El jaque en e6: 4...Cc6" (Las que más te van a salir): el curso pasa de 4 a 6 obligatorias. En la Alapin, "2...Cc6, con ...e6" (La base) y "2...d6, con ...g6" (una sección nueva, Las que más te van a salir): de 2 a 4 obligatorias. La página del jaque y la de Los dos peones del centro conservan su regla y dicen que ya tienen lecciones; el mapa de la Alapin ya no dice "no tiene lección". "Peones doblados" entra al glosario de la Escandinava.
- **Por qué esas líneas:** salen de las partidas del curso (lichess CC0): la respuesta más jugada en cada jugada del rival; donde las partidas no distinguen (5...Dg6 con 5 partidas contra 4 de 5...Cb4) o ya no hay, la mejor del motor; y en la Alapin, tras 5.Cf3, 5...Cf6 (empata con 5...d5, que sacaría la lección de su forma). Tus jugadas son las de la página de cada forma; donde el motor ve otra mejor sin que la de la página pierda material (6.d5 contra el caballo de c6, con 6.Cc3 mejor), la lección enseña la de la página y la mejor sale en azul. Su lugar, por la regla de §6 con los números rehechos por su script: 4...Ag4 6.1 % y 4.4 %; 4...Cc6 3.6 % y 4.3 %; 2...Cc6 43.8 % y 42.2 %; 2...d6 16.1 % (n 89). Ninguna lección de antes cambió de sección; cambiaron tres números de la Alapin que citaban sus textos (la transposición al Cambio Central, La cadena y 4...Cc6), porque el script juega lo del curso en las posiciones nuevas.
- **Cómo se comprobó:** cada jugada, plan y "pierde" con el motor (ids `J2-…` y `D-…`), y en cada posición de las lecciones donde mueve el rival, sus dos respuestas más jugadas (`node scripts/senales-leccion.mjs`, ids `S-…`): ninguna jugada que toca pierde material. Tres pases adversariales con un subagente nuevo cada uno: el 1 encontró nueve cosas (un conteo de material, una frase que en Practicar adelantaba 5.Cc3, el plan de la base del jaque en e6, la razón de ...c6, tres introducciones), el 2 ninguna de ajedrez ni de motor y siete de método y coherencia (el criterio del jaque en e6 dicho como es, una frase que anunciaba el enroque, el glosario, marcas), y el 3 ninguna grave (el error Cf3 en los dos jaques, la excepción que conserva la forma escrita en la regla, "columna e", una frase falsa de un «Ver qué pasaría»). Todo se corrigió. `npm test` y Playwright en Chromium, en verde; la corrida completa en GitHub, en el reporte.
- **Lo que no cambia:** las otras lecciones y los otros cursos, lo guardado (Repaso, Refuerza, avance, Respaldo), la guía en partida (suma los planes de las cuatro variantes nuevas, que dicen lo mismo que sus lecciones) y los bots (sus libros suman esas líneas; `validar-libros`: ninguna jugada pierde más de 200).
- **Quién:** Carlos, la decisión; el orchestrator ("Air - chess"), el prompt; la corrida de las lecciones, lo demás; los pases, tres subagentes nuevos.
- **Dónde:** la rama `feat/lecciones-de-lo-frecuente`; `specs/cursos.md` §6, n.º 4, 15 y 22, y los apartados de la Alapin y la Escandinava; `iterations/v4/mapa-escandinava.md` y `mapa-alapin.md` (al final); lo aprendido, n.º 40 a 46 de `iterations/v4/learning.md`; el reporte, `00_corridas/chess/2026-11-25_REPORTE_lecciones-de-lo-frecuente.md`.

## [2026-11-26] cambio | Las lecciones de lo frecuente, después de su revisión

- **Qué cambió** (los ajustes que pidió el orchestrator sobre la revisión independiente, `00_corridas/chess/2026-11-26_REVISION_lecciones-de-lo-frecuente.md`, verdict "entra así"): (1) en el jaque en e5, contra 8...Dc6 la jugada es Ab5, que la clava contra su rey (f5 perdía la torre de h1): lo dicen el plan, la frase de 8.f4 con su «Ver qué pasaría» y el plan de la base; (2) en el jaque en e6, "tu peón de c2 está seguro" y "tu torre puede ir a e1" llevan su condición: mientras su dama no ataque también c2 (con ...Df5, Te1 lo regala); (3) las dos lecciones de la Alapin se miden en la jugada que las nombra (4...e6: 8.3 %, n 31; 5...g6: 2.7 %, n 7), como las de la Escandinava, y "2...d6, con ...g6" se queda obligatoria por el gate, como la Checa, porque es la única que enseña defender e4 con una pieza; (4) en 5.d4 del jaque en e5, si su dama sale de la columna e, Axg4 gana el alfil (con su «Ver qué pasaría»); la regla de las dos lecciones del jaque avisa que con la dama en e5, contra ...Cc6, va Cf3; las comprobaciones que faltaban de "una jugada antes del final"; y el orden de `learning.md`.
- **Por qué:** lo pidió el orchestrator ("Air - chess"), sobre la revisión; la decisión del gate es suya, como en la Checa, que Carlos aceptó en D2 A.
- **Cómo se comprobó:** cada cambio con el motor (`J2-e5-dc6`, `J2-e5-axg4`, `J2-e6-df5`, `J2-e5-plan-b`, `D-cc6-plan-b`); `npm test` en verde.
- **Quién:** la revisión, un evaluator; el orchestrator, qué ajustar; la corrida de las lecciones, cómo.
- **Dónde:** la rama `feat/lecciones-de-lo-frecuente`; `specs/cursos.md` §6, n.º 22, y el apartado de la Alapin; `iterations/v4/mapa-alapin.md`; lo aprendido, n.º 47 y 48 de `iterations/v4/learning.md`.

## [2026-11-26] cambio | Tres frases de cursos publicados, corregidas por su motivo

- **Qué cambió** (la revisión independiente de las correcciones ya publicadas, `00_corridas/chess/2026-11-26_REVISION_correcciones-publicadas.md`; el orchestrator pidió hacerlo en esta rama): (S1) Escandinava, La clavada: la excepción contra ...Ag4 con un caballo de negras en c6 decía "juegas d5, no h3"; d5 solo sirve con tu alfil de c1 en d2, que tapa la columna d. Ahora dice: con el alfil en d2, d5; con un alfil en d3 o en f4, Ab5; con tus alfiles en otras casillas, h3. (I1, I2) Italiana: "con su alfil en c5, nunca h3 contra un caballo en g4" pasa a "con un alfil que mira a f2 (desde c5, b6 o a7)", y dice que ya enrocado y con tu torre en f1, h3 sí sirve (página, Repaso, dos reglas de lección, los cuatro planes de la base, el mapa y `specs/`); el plan de la Dos Caballos con 4.d3 pone h3 primero, antes de Ab3 y Cbd2. (I3) En Practicar, el cuidado de 5.c3 en esa lección ya no anuncia el enroque (`describe`). (E1) Eslava, el plan del Gambito Geller: contra 10.Cg5, primero ...Ab7, y contra 11.Dh5, ...g6; ...Cd7 y ...Ae7 perdían material (también el plan de la base).
- **Por qué:** cada frase decía la casilla donde se había medido y no el motivo; la revisión las midió en las otras casillas naturales. Sin partidas reales en esas posiciones: no se despublica.
- **Cómo se comprobó:** cada frase como queda escrita, en cada casilla de sus piezas (`V3-cl-*`, `W2-ng4-*`, `W2-d3-plan`, `O-ge-cg5`); `npm test` en verde.
- **Quién:** la revisión, un evaluator; el orchestrator ("Air - chess"), qué corregir y dónde; la corrida de las lecciones, cómo.
- **Dónde:** la rama `feat/lecciones-de-lo-frecuente`; `specs/cursos.md` (la Italiana); `iterations/v4/mapa-italiana.md`; las comprobaciones de los tres cursos; lo aprendido, n.º 49 de `iterations/v4/learning.md`.

## [2026-11-26] corrida | Publicadas las lecciones de lo frecuente

- **Qué:** publicado `main` `35bbad8` con `npm run publicar` en `gh-pages` `3c4a4d0` (encima de `e534fc4`, que venía de `main` `fe9d41c`). Entran las cuatro lecciones nuevas que Carlos pidió ("D1 A"): contra la Escandinava, "El jaque en e5: 4...Ag4" y "El jaque en e6: 4...Cc6"; en la Alapin, "2...Cc6, con ...e6" y "2...d6, con ...g6"; y las tres frases corregidas de la Escandinava, la Italiana y la Eslava. Se publicó desde un clon nuevo, no desde la copia principal.
- **La corrida final, en GitHub:** [`45779527427`](https://github.com/carlosaguerof/chess/actions/runs/45779527427), sobre `35bbad8`, 34.5 min: `npm test` 88 de 88 archivos (1157 pruebas pasan, 266 se saltan, de 1423); `npm run e2e`, los dos perfiles, con el iPhone en WebKit (`webkit-2370`) y el escritorio en Chromium (`chromium-1248`): **570 pasan, 40 se saltan, 0 fallan** (610).
- **Comprobación de lo publicado:** `curl -sI https://carlosaguerof.github.io/chess/` da 200 y `motor/stockfish-19-lite-single.wasm` sale como `application/wasm`. La página sirve `assets/index-3se3YERP.js`, idéntico byte a byte al del build. El bundle trae los nombres de las cuatro lecciones, que no estaban en el de antes (`index-S8g-GqZJ.js`).
- **Las pruebas contra la página publicada:** [`45784569002`](https://github.com/carlosaguerof/chess/actions/runs/45784569002), con las pruebas de `35bbad8`, 2.4 min: **29 pasan, 1 se salta, 0 fallan,** con el iPhone en WebKit. No hubo que corregir ninguna prueba de `tests/publicado/`: ninguna cuenta las lecciones de la Escandinava ni de la Alapin.
- **Por qué esta entrada va aparte:** los números de las corridas y el `gh-pages` se conocen después de publicar, y las entradas de la bitácora no se reescriben.
- **Quién:** Carlos, en la sesión "Air - chess" (2026-11-25): "No pares hasta terminar con todo lo que falte. Aplica el workflow OW-EO y aplica la regla de no detenerse en nada que sea reversible, y en el caso de este repo todo es reversible, entonces no te detengas hasta terminar todo lo pendiente." y "1. A. 2. B pon gate de Que si falla pues primero entiendas por qué y luego se considere que no lo hagan así y encuentren como sí funciona." El orchestrator ("Air - chess") lo tomó como su "sí" para publicar después de la revisión, y escribió la corrida; la sesión que publica la ejecutó.
- **Dónde:** `gh-pages` `3c4a4d0`; el instructivo, `00_corridas/chess/2026-11-26_PROMPT_publicar-lecciones.md`; el reporte, `00_corridas/chess/2026-11-26_REPORTE_publicar-lecciones.md`.

## [2026-11-26] cambio | Las reglas, por su motivo (la segunda revisión)

- **Qué cambió** (la revisión de lo corregido, `00_corridas/chess/2026-11-26_REVISION_lecciones-de-lo-frecuente-2.md`, verdict "entra así"; el orchestrator pidió los pendientes en la rama `fix/reglas-por-su-motivo`, que sale de `eccfc9a`): (1) Italiana, el caballo en g4 con un alfil que mira a f2: "si no has enrocado, enroca; con tu torre en f1, h3 (si negras lo apoya con ...h5 y su rey sigue en el centro, no lo tomes); con tu torre en e1, regrésala a f1, o a e2 si tu caballo ya está en f1", en la página, el Repaso, las dos reglas, los dos cuidados de Practicar (con `describe` del enroque), los cuatro planes de la base, el mapa y `specs/`; "antes de enrocar, d4" perdía uno o dos peones con tu caballo ya en d2. (2) Escandinava, la excepción de La clavada por su motivo: con un caballo de negras en c6, contra ...Ag4, no h3; Ab5 lo clava (no pierde material en ninguna casilla de tu alfil), y con tu alfil de c1 en d2, d5 es todavía mejor; con tu alfil ya en b5, h3. (3) Italiana, el plan de la Dos Caballos con 4.d3, en el orden de la página y de la principal: Ab3, Cbd2 y h3. (4) Eslava, Geller: contra 8.Cg5 sin cambiar antes en b5, ...Ae7; tras el cambio, ...Ab7 y contra Dh5, ...g6.
- **Por qué:** las reglas que enumeran casillas fallaban en la casilla que no se midió; por su motivo quedan más cortas y sin excepciones que pierdan material.
- **Cómo se comprobó:** `W3-ng4-*`, `W3-d3-plan`, `V4-cl-ab5` y `O-ge-cg5-directo` en las comprobaciones de cada curso; `npm test` en verde.
- **Quién:** la revisión, un evaluator; el orchestrator ("Air - chess"), qué corregir; la corrida de las lecciones, cómo.
- **Dónde:** la rama `fix/reglas-por-su-motivo`; `specs/cursos.md` (la Italiana); `iterations/v4/mapa-italiana.md`; lo aprendido, n.º 50 de `iterations/v4/learning.md`.

## [2026-11-26] cambio | Las reglas, por su motivo: lo que encontró su revisión

- **Qué cambió** (la revisión de `fix/reglas-por-su-motivo`, `00_corridas/chess/2026-11-26_REVISION_reglas-por-su-motivo.md`, verdict "entra después de corregir dos frases"): (N1) Escandinava, La clavada: "Clava ese caballo con Ab5, y si negras enroca largo, cámbialo en c6"; se quitó "si tu alfil ya lo clava desde b5, h3 sí sirve", que invitaba a perder d4. (N2) Eslava, Geller: con tu alfil en e7, si su caballo sigue en g5, tómalo antes de retomar en b5 (retomar perdía una torre), y tras 8.Cg5 Ae7 9.h4, ...h6; en el curso y en la base. (N4) Italiana: la regla del caballo en g4, corta y por su motivo, "h3 solo con tu torre en f1; si no está ahí, llévala", y remite a la regla 1 ("si atacan una pieza tuya, primero eso") en vez de repetirla. (N5) se quitó el "(o a e2)" repetido de un plan de la base. (N6) el mapa de la Escandinava dice lo mismo que la página. (N7) la entrada anterior decía que el plan de la Dos Caballos con 4.d3 iba "en el orden de la página y de la principal": va en el de la página (Ab3, Cbd2 y h3); la lección principal juega Ab3 y h3, y deja Cbd2 para su plan. N3 (un peón de negras en a6 contra Ab5) no se toca, por decisión del orchestrator.
- **Por qué:** cada corrección había abierto un caso nuevo con la jugada siguiente del rival; las reglas, cortas y por su motivo, sin sumar casos que no se juegan.
- **Cómo se comprobó:** `V5-cl-axc6`, `O-ge-cg5-axg5` y las filas `W3-ng4-*`; `npm test` en verde.
- **Quién:** la revisión, un evaluator; el orchestrator ("Air - chess"), qué corregir; la corrida de las lecciones, cómo.
- **Dónde:** la rama `fix/reglas-por-su-motivo`; `specs/cursos.md` (la Italiana); los mapas de la Escandinava y la Italiana; lo aprendido, n.º 51 de `iterations/v4/learning.md`.

## [2026-11-26] corrida | Publicadas las reglas por su motivo

- **Qué:** publicado `main` `4615f2c` con `npm run publicar` en `gh-pages` `d5a1f1a` (encima de `3c4a4d0`, que venía de `main` `35bbad8`). Entran las reglas de la Italiana (contra el caballo en g4: "h3 solo con tu torre en f1; si no está ahí, llévala"), la Escandinava (la clavada: "Clava ese caballo con Ab5, y si negras enroca largo, cámbialo en c6") y la Eslava (el Gambito Geller: ...Axg5 antes de retomar en b5, y ...h6 contra h4), cortas y por su motivo, después de sus dos revisiones. Se publicó desde un clon nuevo, no desde la copia principal.
- **La corrida final, en GitHub:** [`45799039815`](https://github.com/carlosaguerof/chess/actions/runs/45799039815), sobre `4615f2c`, 32.9 min: `npm test` 88 de 88 archivos (1157 pruebas pasan, 266 se saltan, de 1423); `npm run e2e`, los dos perfiles, con el iPhone en WebKit (`webkit-2370`) y el escritorio en Chromium (`chromium-1248`): **570 pasan, 40 se saltan, 0 fallan** (610). Antes ya había pasado sobre la punta de la rama, [`45789647086`](https://github.com/carlosaguerof/chess/actions/runs/45789647086).
- **Comprobación de lo publicado:** `curl -sI https://carlosaguerof.github.io/chess/` da 200 y `motor/stockfish-19-lite-single.wasm` sale como `application/wasm`. La página sirve `assets/index-CUgjMsYE.js`, idéntico byte a byte al del build. El bundle trae "si negras enroca largo, cámbialo en c6" y "h3 solo con tu torre en f1", que no estaban en el de antes (`index-3se3YERP.js`).
- **Las pruebas contra la página publicada:** [`45804479706`](https://github.com/carlosaguerof/chess/actions/runs/45804479706), con las pruebas de `4615f2c`, 2.0 min: **29 pasan, 1 se salta, 0 fallan,** con el iPhone en WebKit. No hubo que corregir ninguna prueba de `tests/publicado/`.
- **Por qué esta entrada va aparte:** los números de las corridas y el `gh-pages` se conocen después de publicar, y las entradas de la bitácora no se reescriben.
- **Quién:** Carlos, en la sesión "Air - chess" (2026-11-25): "No pares hasta terminar con todo lo que falte. Aplica el workflow OW-EO y aplica la regla de no detenerse en nada que sea reversible, y en el caso de este repo todo es reversible, entonces no te detengas hasta terminar todo lo pendiente." y "1. A. 2. B pon gate de Que si falla pues primero entiendas por qué y luego se considere que no lo hagan así y encuentren como sí funciona." El orchestrator ("Air - chess") lo tomó como su "sí" para publicar después de la revisión, y escribió la corrida; la sesión que publica la ejecutó.
- **Dónde:** `gh-pages` `d5a1f1a`; el instructivo, `00_corridas/chess/2026-11-26_PROMPT_publicar-reglas.md`; el reporte, `00_corridas/chess/2026-11-26_REPORTE_publicar-reglas.md`.

## [2026-11-26] decisión | El MVP de "Seguir": la vuelta 5 y el análisis del orden

- **Qué se decidió:** abrir la vuelta 5 (`iterations/v5/manifest.md`) con el MVP de un botón **"Seguir"** que lleva a lo siguiente que toca. Escalón 1: "Seguir" en un orden fijo de todos los cursos, solo lo obligatorio, sin el Repaso. Escalón 2: el Repaso dentro del mismo camino. Escalón 3: el camino visual tipo Duolingo. Parking lot: rachas y puntos, avisos, las lecciones opcionales dentro del camino, unir Repaso y Refuerza, las partidas guiadas. Los pasos del escalón 1: (1) el análisis del orden, (2) la regla escrita en `specs/`, (3) construir, con pruebas, revisión y publicación, (4) Carlos lo prueba en el iPhone.
- **Por qué:** la necesidad es quitar la fricción de decidir qué sigue. Carlos, en la conversación de arranque del MVP (sesión "Air - chess", 2026-11-25 y 26): "1. Quitarme fricción. Aunque hoy sean un par de clicks, me genera fricción cognitiva el decidir si hacer el repaso, el refuerzo (que no me quedan claras las diferencias entre uno y otro) o continuar con el curso. Eso me frena, me dispersa, es fricción para iniciar y continuar. 2. Yo, en mi iPhone, en la web app que ya tenemos. No se en que momento del día, no se en que frecuencia, es parte de la intención. Que simplemente en cualquier momento que se me antoje pueda abrir la app y darle a algunas lecciones según mi ánimo. 3. Sí, ya me serviría eso." A cuándo arrancar contestó "1 A." (2026-11-26): el análisis ya, en paralelo; se construye cuando él haya decidido el orden.
- **El análisis (paso 1):** `iterations/v5/analisis-orden.md`. Recomienda un curso completo antes del siguiente (la hipótesis de Carlos: la evidencia sobre intercalar es de ejemplos cortos que se confunden, no de temas completos, y la mezcla y el espaciado llegan con el Repaso del escalón 2) y este orden: Caro-Kann, Italiana, Avance contra la Caro-Kann, Avance contra la Francesa, Alapin, Escandinava, Eslava, Otras aperturas de blancas y Otras defensas contra 1.e4; con la pregunta (A) ese orden / (B) alternando colores. Los datos son partidas de lichess de jugadores de su nivel, no las de Carlos. Pasó por un pase adversarial con un subagente nuevo.
- **Quién:** Carlos decidió el MVP y "1 A"; el orchestrator ("Air - chess") escribió la corrida (`00_corridas/chess/2026-11-26_PROMPT_analisis-orden.md`); el worker hizo el análisis. Falta la decisión de Carlos sobre el orden, y dónde va el botón.
- **Dónde:** la rama `docs/v5-orden-de-cursos`; el reporte, `00_corridas/chess/2026-11-26_REPORTE_analisis-orden.md`.

## [2026-11-26] cambio | "Seguir": la regla y el botón arriba en Inicio (vuelta 5, escalón 1)

- **Qué cambió:** un botón grande **"Seguir"**, lo primero de Inicio, que lleva a lo siguiente que toca de los nueve cursos, un curso completo antes del siguiente, en el orden que escogió Carlos: Defensa Caro-Kann, Apertura Italiana, Contra la Caro-Kann, Contra la Francesa, Contra la Siciliana, Contra la Escandinava, Defensa Eslava, Otras aperturas de blancas y Otras defensas contra 1.e4. Dice el curso y el paso; un toque y caes ahí. Dentro del curso en turno, lo mismo que el "Seguir" de su página: la lección a medias o lo primero pendiente; en Otras defensas contra 1.e4, la fallada de la sesión o la primera sin hacer, con su número ("Lección 1 de 8: Defensa Pirc"), sin el nombre de la lección, que dice jugadas tuyas. Con los nueve terminados dice "Repasar" y lleva al Repaso de hoy. Solo lee lo guardado. Jugar pasa de verde a gris: "Seguir" es la acción principal de Inicio. También se corrigieron los cinco hallazgos bajos de la revisión del análisis (`context/despues.md`, `iterations/v5/manifest.md`, `iterations/v5/analisis-orden.md`).
- **Por qué:** quitar la fricción de decidir qué sigue (`iterations/v5/manifest.md`). El orden, por el análisis (opción A): primero lo que más te sale y, del 3 al 9, las familias de cursos que se parecen. Un curso completo antes del siguiente porque la evidencia sobre intercalar es de ejemplos cortos, no de temas completos; el espaciado llega con el Repaso del escalón 2. Jugar a gris, porque dos botones verdes grandes son dos acciones principales ("Pantalla limpia", regla 1); lo encontró el pase adversarial.
- **Cómo se comprobó:** `tests/unit/seguir.test.ts` (24 pruebas: el orden, cada caso, lo guardado dañado y que nada se escribe) y `tests/e2e/seguir.spec.ts` (7, en Chromium en la Air); `npm test` y `npm run build` en verde; la suite de Chromium completa en la Air, 276 pasan y 0 fallan. Un pase adversarial con un subagente nuevo, y lo corregido. La corrida completa en GitHub, sobre la punta: en el reporte.
- **Quién:** Carlos escogió el orden ("Adelante con el orden de la tabla", sesión "Air - chess", 2026-11-26). El orchestrator ("Air - chess") eligió dónde va el botón (la recomendada, sin respuesta de Carlos) y escribió la corrida. El worker decidió dónde va la regla, qué hace con todo terminado y, con el pase, Jugar en gris y el número de lección.
- **Dónde:** la rama `feat/seguir`; la regla, `specs/aprender.md`, "Seguir"; `specs/ux.md` (Inicio y la regla 1 de la "Pantalla limpia"); el código, `src/curso/seguir.ts`, `src/cursos/sesion.ts` y `src/pantallas/Inicio.tsx`; las capturas, `iterations/v5/capturas/`; lo aprendido, `iterations/v5/learning.md`; el instructivo, `00_corridas/chess/2026-11-26_PROMPT_seguir.md`; el reporte, `00_corridas/chess/2026-11-26_REPORTE_seguir.md`.

## [2026-11-26] corrida | Publicado el botón "Seguir"

- **Qué:** publicado `main` `943317d` con `npm run publicar` en `gh-pages` `502d25e` (encima de `d5a1f1a`, que venía de `main` `4615f2c`). Entra el botón **"Seguir"** arriba en Inicio, que lleva a lo siguiente obligatorio de los nueve cursos en el orden que eligió Carlos, y "Jugar" pasa a gris; después de su revisión (`00_corridas/chess/2026-11-26_REVISION_seguir.md`, "entra así"). Se publicó desde un clon nuevo, no desde la copia principal.
- **La corrida final, en GitHub:** [`45885370783`](https://github.com/carlosaguerof/chess/actions/runs/45885370783), sobre `943317d`, 48.4 min: `npm test` 89 de 89 archivos (1181 pruebas pasan, 266 se saltan, de 1447); `npm run e2e`, los dos perfiles, con el iPhone en WebKit (`webkit-2370`) y el escritorio en Chromium (`chromium-1248`): **584 pasan, 40 se saltan, 0 fallan** (624). Antes ya había pasado sobre la punta de la rama, [`45881149606`](https://github.com/carlosaguerof/chess/actions/runs/45881149606).
- **Comprobación de lo publicado:** `curl -sI https://carlosaguerof.github.io/chess/` da 200 y `motor/stockfish-19-lite-single.wasm` sale como `application/wasm`. La página sirve `assets/index-iCM3B4-x.js`, idéntico byte a byte al del build (SHA-256 `fae55790…`). El bundle trae "Terminaste los nueve cursos" y sigue trayendo "El jaque en e5".
- **Las pruebas contra la página publicada:** [`45891474395`](https://github.com/carlosaguerof/chess/actions/runs/45891474395), con las pruebas de `943317d`, 2.5 min: **29 pasan, 1 se salta, 0 fallan,** con el iPhone en WebKit. No hubo que corregir ninguna prueba de `tests/publicado/` (ninguna depende del color de "Jugar" ni de lo que cambió en Inicio; `tests/e2e/_util.ts` no cambió).
- **Por qué esta entrada va aparte:** los números de las corridas y el `gh-pages` se conocen después de publicar, y las entradas de la bitácora no se reescriben.
- **Quién:** Carlos, en la sesión "Air - chess": el plan del escalón 1 tenía como paso 3 "Construir: el botón y su lógica, con pruebas, revisión independiente y publicación"; contestó "1 A." y "Adelante con el orden de la tabla." (2026-11-26), y antes, el 2026-11-25, para este repo: "no te detengas hasta terminar todo lo pendiente". El orchestrator le avisó que lo publicaría después de la revisión y que se detendría si él lo pedía; no lo pidió. El orchestrator ("Air - chess") lo tomó como su "sí" y escribió la corrida; la sesión que publica la ejecutó.
- **Dónde:** `gh-pages` `502d25e`; el instructivo, `00_corridas/chess/2026-11-26_PROMPT_publicar-seguir.md`; el reporte, `00_corridas/chess/2026-11-26_REPORTE_publicar-seguir.md`.

## [2026-11-28] cambio | La estructura de la Caro-Kann: arriba la idea, el detalle en el paso a paso, desde la partida real; y las marcas v1.4

- **Lo que dijo Carlos** (en su iPhone, al llegar con "Seguir" a La estructura; sesión "Air - chess", 2026-11-28): "Estoy en la estructura y mi primer insight es que toda la explicación casi no me sirve, sino me sirve más bien verla junto con el paso a paso. Entonces, quizás yo pondría en toda esa descripción solo la idea general de esa lección y el paso a paso verlo con el botón, toda la descripción detallada, que son 5 lecciones. La verdad, la 3 y 4, no me acuerdo si las 5, casi no las entendí. Entiendo que está simplificado y se quitan todas las piezas que no sean peones, pero aún así no lo entiendo del todo. De repente ya no existen 2 peones, 1 y 1 de cada jugador, no entiendo por qué. Y no es amigable seguir esas lecciones para alguien que nunca ha escuchado de ese tema." Y sobre las marcas, a la pregunta del orchestrator: **"A"** (solo en el paso a paso, la pieza que la frase nombra se ilumina y cada captura lleva su flecha; máximo dos marcas nuevas por frase).
- **Qué cambió:** las cinco páginas de La estructura de la Caro-Kann (El mapa, La Cadena, El Cambio, La Clásica, La Tensión). Arriba, solo la idea en una o dos frases, con la posición real de la lección (todas las piezas). El paso a paso parte de la posición inicial, juega la partida de la lección con cada captura vista y dicha ("Blancas toma tu peón de d5 con su peón de e4: 3.exd5"), y después un paso dice "Quitamos las demás piezas para ver solo los peones"; de ahí sigue todo el detalle que antes estaba arriba (tus peones y los suyos, la base, la ruptura, la casilla clave, a qué forma lleva). El Mapa dice qué es una estructura de peones y por qué sirve; cada término se explica la primera vez o se cambia por palabras simples. En el código, un paso puede pasar a solo peones y a ilustración (`soloPeones` e `ilustrativo` por paso, `src/curso/pasos.ts`, `src/componentes/PasoAPaso.tsx`). Las marcas v1.4: A8 (la pieza nombrada, solo el borde) y A9 (la flecha de una captura), solo en el paso a paso, con sus reglas y pruebas; los datos, solo en esta sección.
- **Por qué:** la página explicaba con palabras lo que Carlos necesitaba ver, y el tablero de solo peones arrancaba ya formado, así que las capturas (3.exd5 cxd5 en El Cambio) no se veían. La Cadena y la Clásica salen de las páginas del curso de antes (`{ "de": 0 }` y `{ "de": 1 }`): el cambio va en la capa del curso por estructuras, y las páginas de origen no cambian (decisión del worker: la lección de donde vienen no se rompe, y el curso de antes sigue como base de la capa).
- **Cómo se comprobó:** `npm test` (89 archivos, 1233 pruebas) y `npm run build` en verde; pruebas nuevas: ningún peón ni pieza desaparece sin una captura en ese paso, cada término explicado la primera vez, cada paso a paso parte de la posición inicial y juega la línea de su lección, y las reglas v1.4. Playwright en Chromium en la Air, la suite completa. Un pase adversarial (un subagente que lo leyó como quien nunca oyó del tema: 35 hallazgos, los de ajedrez y de términos corregidos) y un pase visual contra la v1.4 en las capturas del iPhone (12 hallazgos; corregidos los que cargaban el tablero). La corrida completa en GitHub, sobre la punta: en el reporte.
- **Quién:** Carlos (lo que pide y la opción "A" de las marcas); el orchestrator ("Air - chess") escribió la corrida; el worker decidió dónde va el cambio, el texto de cada paso y, con los pases, lo corregido.
- **Dónde:** la rama `fix/estructura-caro-kann`; los datos, `conocimiento/cursos/caro-kann-estructuras.json`; la regla, `specs/cursos.md` §2.1 ("La estructura, de la partida real a los peones") y §2.2 (v1.4), y `00_corridas/chess/2026-10-29_REGLAS_marcas.md` (sección v1.4); las capturas de antes y después, `iterations/v5/capturas/estructura-caro-kann/`; las palabras de Carlos, `iterations/v5/feedback.md`; lo aprendido, `iterations/v5/learning.md` n.º 8 a 17; el instructivo, `00_corridas/chess/2026-11-28_PROMPT_estructura-caro-kann.md`; el reporte, `00_corridas/chess/2026-11-28_REPORTE_estructura-caro-kann.md`.

## [2026-11-28] cambio | La estructura de la Caro-Kann: lo que encontró su revisión

- **Qué cambió:** en La Clásica, "9.Ad3" y "9...Axd3" van en dos pasos: el alfil blanco se veía desaparecer de f1 sin llegar a d3. La prueba "ningún peón ni pieza desaparece sin una captura" ahora mide también por casilla (lo capturado se vio ahí en el paso anterior), y pasó en los 86 pasos. La regla v1.4 dice lo que hace el código (la A8, solo el borde, sin relleno) en `specs/cursos.md`, en `2026-10-29_REGLAS_marcas.md` y en `src/curso/tipos.ts`. Regresa la casilla b8 (A6) en El Cambio. El texto de arriba de El Cambio dice "tu peón de b", que es el que avanzan los pasos. En el tablero chico, los números y las letras van encima de las marcas (el borde de h5 y h6 tapaba sus números).
- **Por qué:** la revisión de la rama, `00_corridas/chess/2026-11-28_REVISION_estructura-caro-kann.md` ("entra después de corregir el paso 11 de La Clásica", hallazgos 1, 2, 5, 6, 7 y 8).
- **Quién:** el evaluator de la revisión lo encontró; el orchestrator ("Air - chess") decidió corregirlo; el worker lo corrigió.
- **Dónde:** la rama `fix/estructura-caro-kann`; `iterations/v5/learning.md` n.º 18; el reporte, `00_corridas/chess/2026-11-28_REPORTE_estructura-caro-kann.md`.

## [2026-11-28] corrida | Publicada La estructura de la Caro-Kann

- **Qué:** publicado `main` `5e49445` con `npm run publicar` en `gh-pages` `51c7ef8` (encima de `502d25e`, que venía de `main` `943317d`). Entra La estructura de la Caro-Kann con la idea arriba y el detalle en el paso a paso, desde la posición real y con cada captura a la vista, y las marcas v1.4 en el paso a paso; después de sus dos revisiones (`00_corridas/chess/2026-11-28_REVISION_estructura-caro-kann*.md`, la segunda: "entra así"). Se publicó desde un clon nuevo, no desde la copia principal.
- **La corrida final, en GitHub:** [`46189921903`](https://github.com/carlosaguerof/chess/actions/runs/46189921903), sobre `5e49445`, 33.5 min: `npm test` 89 de 89 archivos (1233 pruebas pasan, 274 se saltan, de 1507); `npm run e2e`, los dos perfiles, con el iPhone en WebKit (`webkit-2370`) y el escritorio en Chromium (`chromium-1248`): **584 pasan, 40 se saltan, 0 fallan** (624). Antes ya había pasado sobre la punta de la rama, [`46186567901`](https://github.com/carlosaguerof/chess/actions/runs/46186567901).
- **Comprobación de lo publicado:** `curl -sI https://carlosaguerof.github.io/chess/` da 200 y `motor/stockfish-19-lite-single.wasm` sale como `application/wasm`. La página sirve `assets/index-DYB4p1y5.js`, idéntico byte a byte al del build (SHA-256 `3659dd44…`). El bundle trae "Quitamos las demás piezas para ver solo los peones." y sigue trayendo "Terminaste los nueve cursos".
- **Las pruebas contra la página publicada:** [`46192877219`](https://github.com/carlosaguerof/chess/actions/runs/46192877219), con las pruebas de `5e49445`, 2.5 min: **29 pasan, 1 se salta, 0 fallan,** con el iPhone en WebKit. No hubo que corregir ninguna prueba de `tests/publicado/`.
- **Por qué esta entrada va aparte:** los números de las corridas y el `gh-pages` se conocen después de publicar, y las entradas de la bitácora no se reescriben.
- **Quién:** Carlos, en la sesión "Air - chess" (2026-11-28): reportó que La estructura no se entendía ("toda la explicación casi no me sirve, sino me sirve más bien verla junto con el paso a paso… De repente ya no existen 2 peones… no entiendo por qué") y eligió "A" para las marcas. El orchestrator le dijo "Después va su revisión independiente, la integro y la publico", y Carlos no pidió detenerse; antes, el 2026-11-25, para este repo: "no te detengas hasta terminar todo lo pendiente" ("todo es reversible"). El orchestrator ("Air - chess") lo tomó como su "sí" y escribió la corrida; la sesión que publica la ejecutó.
- **Dónde:** `gh-pages` `51c7ef8`; el instructivo, `00_corridas/chess/2026-11-28_PROMPT_publicar-estructura.md`; el reporte, `00_corridas/chess/2026-11-28_REPORTE_publicar-estructura.md`.

## [2026-12-05] cambio | PostHog y "Enviar un comentario": qué usa Carlos de verdad, y un comentario desde cualquier pantalla con lo que había en ella

- **Lo que dijo Carlos** (sesión "Air - chess"). El 2026-12-04, al ver que la app no mide nada: "No tenemos PostHog activado? Ahí te podrías dar cuenta de que uso. Eso sería lo ideal. Hay que hacerlo si aún no está." El 2026-12-05, con tres capturas de otra app como referencia: "Te mando fotos de referencia. Me gustaría tener algo así. Que en cualquier momento pueda mandar un comentario de feedback y se quede registrado en que exacto momento lo puse es decir que esté claro qué era lo que yo veía en pantalla". Y: "Ya avanza con eso de posthog y poderte dejar comentarios."
- **Qué cambió:** PostHog con la receta de la dirección: visitas a cada pantalla (también al cambiar de `#/…`), autocaptura y grabaciones, sin identificar a nadie; lo de `localhost`, interno. "Enviar un comentario": en Más donde está la barra de abajo; un ícono gris arriba a la derecha en las dos lecciones y la partida; y encima de cualquier diálogo abierto. La caja se abre encima, y cada comentario llega a PostHog como un evento `comentario_enviado` con la pantalla, lo que había en ella (curso, lección, jugada, FEN, jugadas, reloj…), los ajustes, la versión, el tamaño, una foto de la pantalla y el enlace a la grabación de ese momento. Se guarda en el teléfono al tocar "Enviar" y se borra solo cuando PostHog contesta. Con la caja abierta, la partida y las lecciones esperan. Sin llave, no aparece. La llave pública va en `vite.config.ts` y entra solo al build de publicar.
- **Por qué sale del parking lot** (`context/despues.md` decía "medir el uso tiene sentido con más de un usuario"): Carlos lo pidió para saber qué usa él, y los comentarios son el canal de su feedback al probar cada escalón: acortan la vuelta de probar y corregir. El aviso de cookies se queda en el parking lot: el único usuario es Carlos, que pidió la medición, y no se identifica a nadie.
- **Cómo se comprobó:** `npm test` y `npm run build` en verde; pruebas nuevas con un PostHog de mentira (`tests/e2e/comentarios.spec.ts`, `tests/unit/comentarios.test.ts`): desde Inicio, la página de un curso, el paso a paso, una lección a media línea y una partida; sin internet (también tras cerrar la app); con PostHog caído; sin llave. `tests/publicado/` corta y cuenta cualquier petición a PostHog. Una sola prueba real desde `localhost` (autorizada por el orchestrator): el comentario llegó completo, con su foto y ligado a una grabación que sí quedó en el proyecto. Un pase adversarial con un subagente nuevo (2 hallazgos graves y 7 medianos, corregidos los que dejaban perder un comentario o no dejaban comentar). La corrida completa en GitHub, sobre la punta: en el reporte.
- **Quién:** Carlos (lo que pide y que no espere la ventana); el orchestrator ("Air - chess") creó el proyecto de PostHog y escribió la corrida; el worker decidió dónde va la llave, dónde se abre en cada pantalla, que la partida se detenga con la caja abierta, la foto y la cola de pendientes, y con el pase, lo corregido.
- **Dónde:** la rama `feat/posthog-comentarios`; las reglas, `specs/analitica.md` (nuevo), `specs/ux.md` ("Enviar un comentario") y `specs/publicacion.md` ("La llave de PostHog"); el código, `src/analitica/`, `src/comentarios/` y `src/componentes/Comentario.tsx`; las capturas, `iterations/v5/capturas/comentarios/`; las palabras de Carlos, `iterations/v5/feedback.md`; lo aprendido, `iterations/v5/learning.md` n.º 19 a 24; el instructivo, `00_corridas/chess/2026-12-05_PROMPT_posthog-y-comentarios.md`; el reporte, `00_corridas/chess/2026-12-05_REPORTE_posthog-y-comentarios.md`.

## [2026-12-05] cambio | PostHog y "Enviar un comentario": la ronda de correcciones de su revisión

- **Qué cambió:**
  1. **Un comentario sale una vez y no pierde su foto.** Mientras la caja lo arma y lo manda, los reintentos de fondo no lo tocan. Cada copia lleva su número, y al llegar una se borran las guardadas con número igual o menor (`9438f20`, `c8b5423`).
  2. **La cola no deja sin espacio al avance.** Su tope baja de 1.2 M a 250 000 caracteres (`9438f20`).
  3. **Solo un 413 quita la foto.** Otro rechazo se cuenta, se espacia 25 s y a los 5 se deja de intentar. El aviso lo dice (`9438f20`, `c8b5423`).
  4. **La foto y el aviso.** La foto nunca muestra el aviso, y `foto_tarde_ms` dice si se tomó tarde. El aviso de un comentario anterior no sale encima de la caja siguiente ni en lugar de su aviso; si esa caja se cierra sin enviar, sí sale (`9438f20`, `c8b5423`).
  5. **El paso a la vista, como dato** en La idea, La estructura, el Repaso, Errores y trampas y el paso a paso (`ecc5986`).
  6. **`npm run casa` construye sin la llave** (`e3c4892`).
  7. **Lo escrito.** "Código fuente y licencias" dice que la app mide su uso y graba las visitas. `specs/analitica.md` suma la llave en cualquier build de producción, los campos tapados en la grabación y que los comentarios son texto de cualquiera. `AGENTS.md` dice cuál es la única llave (`3d8518e`).
- **Por qué:** la revisión de dos capas (`00_corridas/chess/2026-12-05_REVISION_posthog-y-comentarios.md`). El evaluator dijo "entra así", y la revisión de código encontró dos cosas de peso: un comentario podía llegar dos veces o perder su foto, y la cola podía quitarle espacio al avance, que se guarda sin avisar si falla. El orchestrator pidió corregirlas, con los detalles, en la nota 3 del instructivo.
- **Lo escogido:**
  - En el punto 2, **bajar el tope, no mover la cola a IndexedDB.** Es un cambio chico que se prueba en Node, y una foto que no cabe deja su comentario completo, con el texto.
  - En el punto 6, **`casa` va sin llave, no se marca `.local` como interno.** Así no le llega nada a PostHog, ni siquiera marcado, y no hay que tocar el filtro del proyecto.
- **Cómo se comprobó:**
  - `npm test`: 1250 pasan y 274 se saltan. `npm run build` trae la llave, y el build de `casa` no.
  - Playwright en Chromium, en la Air, con el candado. La suite completa dio 287 pasan, 36 se saltan y 1 falla: una prueba de tiempo (casilla marcada en 130.8 ms contra 100), corrida mientras el pase adversarial usaba la máquina; sola, pasó. Después del pase se corrieron sus archivos.
  - Cada prueba nueva se corrió también con su arreglo quitado, y falló.
  - Un pase adversarial con un subagente nuevo, solo sobre lo cambiado. Encontró 4 cosas; las 4 quedaron corregidas en `c8b5423`, con su prueba.
  - La corrida completa en GitHub, sobre la punta: en el reporte. No se mandó nada al PostHog real.
- **Quién:** el orchestrator ("Air - chess") pidió la ronda y escogió la línea en "Código fuente y licencias" (la opción B del evaluator). El worker escogió cómo corregir el punto 2 y el punto 6.
- **Dónde:**
  - La rama `feat/posthog-comentarios`.
  - Las reglas: `specs/analitica.md`, `specs/ux.md` ("Enviar un comentario") y `specs/publicacion.md`.
  - Lo aprendido: `iterations/v5/learning.md`, n.º 25 a 29.
  - El reporte: `00_corridas/chess/2026-12-05_REPORTE-correcciones_posthog-y-comentarios.md`.

## [2026-12-05] cambio | PostHog y "Enviar un comentario": la última ronda, por la segunda revisión

- **Qué cambió:**
  1. **Dos pestañas no se pisan los comentarios.** Cada envío va con un candado entre pestañas (`navigator.locks`; sin él, el de la pestaña). En lo guardado, la marca de quién lo tiene (`tomado`, 3 min) evita que otra pestaña lo mande a medias (`909ed58`, `846e9b9`).
  2. **Con el teléfono lleno, un rechazo respeta su tope y su espera.** Cuenta la versión de la memoria cuando trae más rechazos (`909ed58`).
  3. **Un envío lento no sale dos veces.** La caja no lo corta a los 8 s: espera hasta 60 s, el aviso dice "Está tardando…" y luego lo que pasó (`909ed58`, `1220d00`).
  4. **Lo rechazado 5 veces no se queda para siempre.** Cada versión de la app lleva su cuenta, y con una nueva se vuelve a intentar. El quinto aviso dice que se intentará con la próxima versión (`909ed58`, `846e9b9`).
  5. **El resultado de un comentario anterior no se pierde.** Si terminó mal mientras salía otro, se dice ("Tu comentario anterior…"); los avisos van en fila (`1220d00`, `846e9b9`).
  6. **Los detalles:**
     - El aviso "rechazado" va con borde ámbar.
     - El ícono de la barra ya no sale en la foto.
     - Atrás con la caja abierta la cierra y guarda el borrador.
     - Los pendientes salen después de cargar la app (`1220d00`).
     - El ícono sobre los diálogos ya no vigila todo el documento: cada fondo de diálogo avisa con `ref={marcarDialogo}` (`11ab3ac`).
     - Pruebas nuevas: la foto tardía mirando la foto, `errores_hechos`, La idea y el Repaso (`fc019e3`).
  7. **La frase de "Código fuente y licencias", sin el nombre de Carlos** (nota 5): "…le llega a quien hace esta app, con lo que había en la pantalla." Regla nueva: Pantalla limpia n.º 10 (`765b462`).
- **Por qué:** la segunda vuelta de revisión (`00_corridas/chess/2026-12-05_REVISION-2_posthog-y-comentarios.md`). El evaluator dijo "entra así"; la revisión de código encontró dos fallas con dos pestañas o con el teléfono lleno, y varios detalles. El orchestrator pidió corregirlo todo en una ronda corta (nota 4). La frase la pidió Carlos: "No pongas mi nombre".
- **Lo escogido:**
  - **Dos pestañas:** el candado del navegador y, además, la marca en lo guardado. Así funciona también en un Safari sin `navigator.locks`.
  - **El borrador vive en la memoria de la app,** no en el teléfono. Sirve para Atrás y para deslizar en Safari, que es el caso pedido.
  - **Diálogos:** un `ref` en cada fondo, no un vigilante. Una prueba exige el `ref` en cada fondo de diálogo nuevo.
- **Una falla que no venía en la revisión:** un pedido de mandar que llegaba justo al cerrarse una vuelta de envíos se perdía (`909ed58`; `learning.md` n.º 32).
- **Cómo se comprobó:**
  - `npm test`: 92 archivos, 1264 pasan y 274 se saltan. `npm run build`, en verde.
  - Cada prueba nueva se corrió con su arreglo quitado, y falló.
  - Un pase adversarial con un subagente nuevo, sobre `16dfdaf..fc019e3`. Encontró 4 fallas; las 4 quedaron corregidas en `846e9b9`, con su prueba.
  - Playwright en Chromium, en la Air, con el candado, sobre `765b462`: **293 pasan, 36 se saltan, 0 fallan** (12.4 min).
  - La corrida de GitHub sobre la punta: en el reporte.
  - No se mandó nada al PostHog real.
- **Corrige la entrada anterior** ("la ronda de correcciones de su revisión"). Ahí dice que Chromium dio 287 pasan y 1 falla; esa corrida fue sobre `c35198c`. Sobre la punta de entonces, `16dfdaf`, dio **288 pasan, 36 se saltan y 0 fallan**, y GitHub [`47567056583`](https://github.com/carlosaguerof/chess/actions/runs/47567056583) dio 608 pasan y 0 fallan. Las entradas viejas no se reescriben: la corrección va aquí.
- **Quién:** Carlos (la frase, sin su nombre); el orchestrator ("Air - chess") pidió la ronda; el worker escogió cómo resolver lo de las dos pestañas, el borrador y los diálogos.
- **Dónde:**
  - La rama `feat/posthog-comentarios`.
  - Las reglas: `specs/analitica.md`, `specs/ux.md` ("Enviar un comentario" y Pantalla limpia n.º 10) y `specs/motor.md` (una referencia corre una línea).
  - Lo aprendido: `iterations/v5/learning.md`, n.º 30 a 38.
  - El reporte: `00_corridas/chess/2026-12-05_REPORTE-ronda3_posthog-y-comentarios.md`.

## [2026-12-05] corrida | Publicados PostHog y «Enviar un comentario»

- **Qué:** integrada `feat/posthog-comentarios` (`f126290`, después de sus tres revisiones: `00_corridas/chess/2026-12-05_REVISION*_posthog-y-comentarios.md`, las tres "entra así") a `main` con `--no-ff` en `987eecf`, y publicado `987eecf` con `npm run publicar` en `gh-pages` `a06f778` (encima de `51c7ef8`). Entran PostHog (visitas a cada pantalla, autocaptura y grabaciones, al proyecto `chess`, id `793136`) y "Enviar un comentario" desde cualquier pantalla. Se publicó desde un clon nuevo, sin `VITE_PUBLIC_POSTHOG_*` en la terminal, para que el build use la llave de `vite.config.ts`.
- **La corrida final, en GitHub:** [`47580315517`](https://github.com/carlosaguerof/chess/actions/runs/47580315517), sobre `987eecf` (el commit del merge, en su registro), 36 min: `npm test` 92 de 92 archivos (1264 pruebas pasan, 274 se saltan, de 1538); `npm run e2e`, los dos perfiles, con el iPhone en WebKit (`webkit-2370`) y el escritorio en Chromium (`chromium-1248`): **618 pasan, 40 se saltan, 0 fallan**. Antes ya había pasado sobre la punta de la rama, [`47574760495`](https://github.com/carlosaguerof/chess/actions/runs/47574760495).
- **Comprobación de lo publicado:** `curl -sI https://carlosaguerof.github.io/chess/` da 200 y `motor/stockfish-19-lite-single.wasm` sale como `application/wasm`. La página sirve `assets/index-DEAUOBRI.js`, idéntico byte a byte al del build (SHA-256 `c947844ac6256db7…`). El bundle trae la llave del proyecto `chess` (1 vez, y ninguna otra llave `phc_`), "Enviar un comentario", "le llega a quien hace esta app", y sigue trayendo "Terminaste los nueve cursos". La pantalla de licencias no trae "Carlos" en ningún texto.
- **Las pruebas contra la página publicada:** [`47583736831`](https://github.com/carlosaguerof/chess/actions/runs/47583736831), con las pruebas de `987eecf`, 2 min: **31 pasan, 1 se salta, 0 fallan,** con el iPhone en WebKit. Cortan toda petición a PostHog (`tests/publicado/sin-posthog.spec.ts` pasó en los dos perfiles): no cuentan como visitas. No hubo que corregir ninguna prueba de `tests/publicado/`. Nadie abrió la página publicada en un navegador: la primera prueba de verdad es la de Carlos en su iPhone.
- **Lo que queda abierto:** los dos avisos de la tercera revisión ("Está tardando…" sin mirar si se guardó, y la espera sin tope del candado entre pestañas) y sus detalles bajos van a una ronda corta en la ventana del miércoles (`…_REVISION-3_…`, "Cómo lo pesó el orchestrator").
- **Por qué esta entrada va aparte:** los números de las corridas y el `gh-pages` se conocen después de publicar, y las entradas de la bitácora no se reescriben.
- **Quién:** Carlos, en la sesión "Air - chess" (2026-12-05): "Ya avanza con eso de posthog y poderte dejar comentarios. Lo demás sí que espere a la ventana acordada". El orchestrator le dijo "Lo publico sin preguntarte, como con la Caro-Kann, para que ya puedas dejarme comentarios desde el iPhone. Si prefieres revisarlo antes, dímelo", y Carlos no pidió detenerse. Para la frase de "Código fuente y licencias" eligió "A", y luego: "No pongas mi nombre. 'Le llega a Carlos'. Pon algo más genérico." El orchestrator ("Air - chess") lo tomó como su "sí" y escribió la corrida; la sesión que publica la ejecutó.
- **Dónde:** `gh-pages` `a06f778`; el instructivo, `00_corridas/chess/2026-12-05_PROMPT_publicar-posthog-y-comentarios.md`; el reporte, `00_corridas/chess/2026-12-05_REPORTE_publicar-posthog-y-comentarios.md`.

## [2026-12-04] decisión | Cuándo se deja de corregir una regla: solo lo que sale en las partidas o en el libro

- **Lo que dijo Carlos** (sesión "Air - chess", 2026-12-04, a la pregunta abierta de `iterations/v4/learning.md` n.º 50 y 51): "lo más lógico es que sea la opción A, solo corregir lo que salga en partidas reales o en la línea de la teoría. No veo utilidad en tener en cuenta otras cosas."
- **Qué cambió:** la regla, en `specs/cursos.md` §6 («Cuándo se deja de corregir una regla»): un hallazgo del motor en una posición que no sale en las partidas contadas ni en la línea del libro se anota y no cambia la regla; una regla que crece se reduce a su idea. La primera reducida, el plan de la lección del Gambito Geller (Eslava): de 62 palabras y cuatro "si" a "Si blancas cambia en b5, primero ...Cxc3 y retomas en b5 con tu peón de c. Después, contra Cg5, ...Ab7; contra Dh5, ...g6; y sacas tus piezas y enrocas." Lo mismo en el plan de la base (`curso-geller`), que lee la guía en partida.
- **Por qué:** cada revisión encontraba otra posición donde el plan perdía material, y el plan crecía con casos que no salen en las partidas de Carlos ni en el libro (8.Cg5 sin cambiar antes en b5). La lección del Geller tiene 0 partidas contadas; manda el libro (8.axb5 Cxc3 9.bxc3 cxb5 10.Cg5). Se quedó lo que sale ahí, medido con el motor como antes (`O-ge-axb5`, `O-ge-a6`, `O-ge-cg5`, `E-ge-w8`); lo de 8.Cg5 directo (`O-ge-cg5-directo`, `O-ge-cg5-axg5`) salió del texto y quedó anotado. El paso a paso de la lección ya enseñaba solo lo que se queda.
- **Las otras reglas largas** (tres o más "si" o más de 50 palabras: ocho planes, dos de la Italiana y seis de los dos Avances) no se tocaron: van en el reporte para decidir después.
- **Quién:** Carlos eligió la (A); el orchestrator ("Air - chess") la pasó a la corrida como su nota 1; el worker la escribió y redujo el plan.
- **Dónde:** la rama `fix/estructura-siete-cursos`; `specs/cursos.md` §6; `conocimiento/cursos/eslava.json` (variante `geller`, `plan`); `scripts/base/definiciones/eslava.json` y `conocimiento/base.json`, `conocimiento/eslava.md` (`npm run base`); lo anotado, `iterations/v4/comprobaciones-eslava.md` («El plan del Gambito Geller, reducido a su idea»); el reporte, `00_corridas/chess/2026-12-04_REPORTE_estructura-siete-cursos.md`.

## [2026-12-04] cambio | La estructura de los otros siete cursos: de la partida real a los peones, como en la Caro-Kann

- **Lo que dijo Carlos** (sesión "Air - chess", 2026-12-04, sobre La estructura de la Caro-Kann publicada el 2026-11-28): "Sí me funcionó. Aplícalo a los otros 7." Las seis preguntas de su prueba en el iPhone no las contestó una por una; el orchestrator las leyó como (A), y así quedó anotado, como lectura suya (`iterations/v5/feedback.md`).
- **Qué cambió:** las 29 páginas de La estructura de la Italiana, los dos Avances, la Alapin, la Escandinava, la Eslava y Otras aperturas de blancas siguen §2.1 de `specs/cursos.md`: arriba, solo la idea (45 palabras o menos) y la posición real de la lección con todas las piezas; el paso a paso parte de la posición inicial y juega la partida de la lección, y ninguna pieza desaparece sin un paso que juegue y diga la captura; después, "Quitamos las demás piezas para ver solo los peones." donde ayuda; cada término se explica la primera vez; y las marcas v1.4 (la pieza nombrada con su borde, cada captura con su flecha), solo en el paso a paso. Nada de lo que enseñaba cada página se perdió: cambió dónde se dice. La Escandinava, además: sus ocho «Ver qué pasaría» de página pasaron al paso a paso, y su Repaso dejó de mandar a ellos.
- **Cómo se revisó:** las pruebas de la regla para los ocho cursos (`tests/unit/estructura-de-la-partida.test.ts`, con la lección de cada página, y la tabla de términos de cada curso); un pase adversarial por curso, con un subagente nuevo que leyó como principiante, y un pase visual por curso sobre las capturas a 390 de ancho, contra las reglas v1.4. Lo que encontraron se corrigió en los datos, curso por curso (un commit de cada pase por curso). Lo que pedía código (el aviso «Es una ilustración» en dos renglones, la punta de las flechas A2 y A4 sobre la pieza, el marco que se sale en la fila 1, el «0-0» que se parte) no se tocó: va en el reporte.
- **Por qué:** es lo que Carlos pidió, con la regla que ya le funcionó en la Caro-Kann. Lo aprendido: `iterations/v5/learning.md` n.º 59 a 66; lo propio de cada curso, en `specs/cursos.md` §2.1 («Lo propio de cada curso»).
- **Quién:** Carlos lo pidió; el orchestrator ("Air - chess") escribió el prompt; el worker lo hizo, con subagentes de redacción, adversariales, visuales y de corrección.
- **Dónde:** la rama `fix/estructura-siete-cursos` (sin integrar a `main` ni publicar); `conocimiento/cursos/*.json` (`piezas.estructura`); las listas de marcas `iterations/v4/marcas-por-jugada-*.md` y lo medido en `iterations/v4/comprobaciones-*.md`; las capturas de antes y después en `iterations/v5/capturas/estructura-siete-cursos/`; el reporte, `00_corridas/chess/2026-12-04_REPORTE_estructura-siete-cursos.md`.

## [2026-12-09] cambio | Inicio, la opción E: la tarjeta «Seguir aprendiendo», Jugar en una fila chica y Refuerza en Aprender

- **Lo que dijo Carlos** (sesión "Air - chess", 2026-12-04), después de usar "Seguir" en su iPhone: "En general la idea y el funcionamiento me gusta. Lo he usado y me sirve. Lo que creo que podría mejorar es el UI. Mándame este mockup en 4 opciones más y te digo cuál." A las tres preguntas del orchestrator: "1. B. Y no dice seguir que cosa? O sea no hace referencia a que es la sección de cursos o de aprender etc."; "2. [...] uso principalmente los curso y repaso. Refuerza no me gusta mucho, me distrae. Jugar está bien, pero la app su enfoque principal no es el juego, sino aprender jugadas y aperturas. Para jugar no tiene caso "competir" con lo que ya existe y funciona (chess.com y lichess)."; "3. A." (el avance del curso en el que va). Con la quinta opción armada con eso: "Escojo opción E". Tal cual, en `iterations/v5/feedback.md`.
- **Qué cambió:** Inicio, de arriba abajo: **la tarjeta "Seguir aprendiendo"** ("Tu curso: <curso>", la barra de su avance con "Paso N de M" a su derecha, un tablero de 128 px con la lección que toca, desde tu lado y con la última jugada marcada, su nombre y la primera frase de su introducción, y el botón verde grande "Seguir aprendiendo"); **el Repaso de hoy**, igual; y **Jugar en una fila chica** (el retrato de 52 px, "Brisa 700", "Escoger otro bot o color" y "Jugar" gris), con la partida en curso justo arriba. **Refuerza sale de Inicio** y va a Aprender, abajo de los cursos, en las dos pestañas; su pantalla lleva "← Aperturas y defensas" y Aprender queda marcado en la barra. Con los nueve terminados, la tarjeta dice "Terminaste los nueve cursos" y "Repasar", y el "Repasar" de la tarjeta del Repaso baja a gris.
- **Por qué así:** el botón "Seguir" de tres renglones no decía de qué era; la tarjeta lo dice con el curso, cuánto va y qué lección sigue, y deja un solo botón verde grande. Jugar baja al final porque la app es para aprender. Las decisiones del worker (todas reversibles): la posición de una lección es la de la jugada numerada más adelantada de su nombre (una prueba la ata a los datos); la cuenta va junto a la barra porque junto al curso no cabe a 390 de ancho; el nombre puede tomar tres renglones y la frase los renglones enteros que sobren (`iterations/v5/learning.md` n.º 39 a 41).
- **El pase adversarial** (un subagente nuevo, sobre las capturas de después a 390): una alta, dos "Repasar" verdes con todo terminado (corregida, `edbcc26`), y "Escoger otro bot o color" parecía subtítulo (corregido). Lo demás que vio quedó como estaba porque lo fija la opción E o es de antes, con su porqué en el reporte.
- **Cómo se comprobó:** `npm test` (92 archivos) y `npm run build` en verde; en la Air, la suite de Playwright completa en Chromium (295 pasan) y las pruebas de Inicio después de la corrección; las nuevas, en `tests/unit/seguir.test.ts` y `tests/e2e/seguir.spec.ts`. La corrida completa en GitHub, en el reporte.
- **Quién:** Carlos escogió la opción E; el orchestrator ("Air - chess") escribió la corrida (`00_corridas/chess/2026-12-04_PROMPT_inicio-opcion-e.md`); el worker la construyó y decidió lo de arriba.
- **Dónde:** la rama `feat/inicio-e`; las reglas, `specs/aprender.md` ("Refuerza" y "Seguir", punto 1 y 4), `specs/ux.md` (Inicio en "Jugar contra un bot", el ⓘ y "Un mockup se construye con el texto más largo de verdad") y `specs/analitica.md` (el texto del botón); el código, `src/curso/seguir.ts` (`tarjetaSeguir`), `src/pantallas/Inicio.tsx`, `src/componentes/TarjetaRefuerza.tsx` y `src/estilos.css`; las capturas, `iterations/v5/capturas/inicio-e/`; el reporte, `00_corridas/chess/2026-12-04_REPORTE_inicio-opcion-e.md`.

## [2026-12-09] cambio | Inicio, la opción E: las correcciones de la revisión independiente

- **Qué cambió:** (1) la frase junto al tablero se vuelve a medir cuando cambia el alto de "Lección" o del nombre, o cuando carga la letra; (2) si junto al tablero caben menos de dos renglones de frase, no sale; (3) la salida de Refuerza y la de la página de una apertura usan una sola regla, `volverAAprender` (`src/aprender/volver.ts`), que con las favoritas prendidas también regresa a "Todas"; (4) "Terminaste los nueve cursos" sale del mismo número que "9 de 9" (`textoTerminaste`); (5) para quien no ve la pantalla, el tablero se nombra en la notación de Ajustes, la barra con todo terminado se llama "Cursos terminados" e Inicio tiene un título oculto, "Inicio"; (6) `specs/aprender.md` cita la prueba de capturas de la opción E.
- **Por qué:** la revisión de la rama (capa 1, el evaluator, "entra así"; capa 2, `/code-review high`) encontró que la frase se medía con la letra de reemplazo y no se volvía a medir al llegar Inter (la caja tiene alto fijo y su `ResizeObserver` no se entera), y que con un nombre de tres renglones la frase quedaba en un solo renglón con «…». Lo demás eran detalles baratos. El orchestrator ("Air - chess") los pasó a corrección en la nota 1 del instructivo.
- **Cómo se comprobó:** cada arreglo con su prueba (`tests/e2e/seguir.spec.ts`, "La frase junto al tablero" y "Para quien no ve la pantalla"; `tests/unit/seguir.test.ts` y `tests/unit/volver.test.ts`). Las tres pruebas de pantalla fallaron al quitarles su arreglo y pasan con él. `npm test` (93 archivos) y `npm run build` en verde; en la Air, las pruebas de Inicio, Refuerza, Aprender y la partida en Chromium (38 pasan). Las capturas del peor caso, a 390 y a 360, en `iterations/v5/capturas/inicio-e/despues/peor-caso/`. Aprendizajes n.º 42 y 43 en `iterations/v5/learning.md`.
- **Quién:** la revisión, el evaluator y `/code-review`; lo que se corrige, el orchestrator; el worker lo hizo.
- **Dónde:** la rama `feat/inicio-e`, `ca9d24d` (código y pruebas) y el commit de docs que sigue; el reporte, `00_corridas/chess/2026-12-09_REPORTE-correcciones_inicio-opcion-e.md`.

## [2026-12-09] cambio | El Repaso del curso, fácil de leer y sin referencias a la guía

- **Qué cambió:**
  1. **Ningún texto que se vea cita la guía de Carlos.** La página 2 del Repaso del curso, "Lo que tu guía decía distinto", ahora se llama "Ideas que se confunden" en siete cursos y "Lo que completa el plan" en la Escandinava. Cada punto se dice por sí solo y en positivo, sin «frases» de la guía entre comillas. En la Italiana se quitó «Desarrollo natural, enroque corto», que solo tenía sentido contra la guía. En la base también se quitaron "(el plan de tu guía)", del plan de la Panov, y "Tu guía lo dice claro", de la idea de "Otras defensas contra 1.e4". Las dos se ven en la app.
  2. **El Repaso y La idea se leen de un vistazo.** Cada bloque va con su título en su renglón ("La pregunta", "El plan según la estructura", "Tres reglas"). Las reglas van numeradas, una por renglón, y los planes, uno por estructura, con su nombre en negritas. Las frases van cortas, sin cadenas de punto y coma ni paréntesis largos. En La idea solo cambiaron tres párrafos: Caro-Kann, Alapin y "Otras aperturas de blancas".
  3. **La pantalla pinta títulos y listas dentro del texto de un curso** (`src/curso/bloques.ts`, en `CursoPagina.tsx`): `## `, `1. `, `- ` y `**…**`. Un renglón sin marca es un párrafo, como antes.
  4. **Las pruebas:** `tests/unit/textos-de-leer.test.ts` (los bloques, y que no vuelvan las listas en línea ni las etiquetas pegadas) y `tests/unit/comentarios-ronda3.test.ts`, donde la del nombre (Pantalla limpia n.º 10) se extiende a los cursos y a la base y se junta con la de la guía (Nota 1 del orchestrator). En pantalla, `tests/e2e/sin-referencias-guia.spec.ts`. Las capturas de antes y de después, a 390: `iterations/v5/capturas/sin-referencias-guia/`.
- **Por qué:** Carlos, en la sesión "Air - chess", el 2026-12-05, con la captura de la página 2 del Repaso del curso de la Caro-Kann: "Nota: 'lo que la guía decía'... no se hace referencia a eso. Mi guía inicial no tiene que estar eeferenciada aquí. Ninguna referencia va a aquí. Si alguien lo ve, no tiene idea de que se está diciendo." Y con las dos páginas: "Nota: todo ese texto está muy 'sucio'. No es agradable a la vista leerlo." Quien abre la app no conoce la guía, y la teoría de la base es la fuente de verdad (AGENTS.md).
- **Lo que no cambió:** lo que se enseña. Cada texto reescrito dice lo mismo que el de antes, y el pase adversarial lo comparó punto por punto. Tampoco cambiaron La estructura, que la rehace otra sesión, ni los datos que no se ven (`fuenteFrecuencia`, la `nota` de cada curso), que pueden nombrar la guía. Ninguna pantalla los lee, y una prueba lo comprueba.
- **Quién:** Carlos pidió las dos notas. El orchestrator escogió, sin preguntar, que lo que enseña la página 2 se quedara como idea común, y que se arreglara La idea si tenía los mismos problemas. El worker escogió el formato de las marcas y los títulos. Todo eso se puede cambiar.
- **Dónde:** rama `fix/sin-referencias-guia`. Las reglas, en `specs/cursos.md` §1.1 y en la regla 10 de `specs/ux.md`. Los aprendizajes, en `iterations/v5/learning.md` n.º 45 a 51. El instructivo, `00_corridas/chess/2026-12-05_PROMPT_sin-referencias-a-la-guia.md`, y el reporte, `00_corridas/chess/2026-12-05_REPORTE_sin-referencias-a-la-guia.md`.

## [2026-12-09] cambio | «Enviar un comentario»: los detalles de la tercera revisión

- **Qué:** los ocho detalles que dejó la tercera revisión (`00_corridas/chess/2026-12-05_REVISION-3_posthog-y-comentarios.md`), en la rama `fix/comentarios-detalles`:
  1. «Está tardando…» dice «guardado en el teléfono» solo si lo está; si no, «el teléfono no dejó guardar tu comentario», con borde ámbar (`433121c`).
  2. La caja espera su turno en el candado entre pestañas a lo más 40 s (`ESPERA_CANDADO`). Si otra pestaña lo tiene más tiempo, el comentario se guarda completo, se da por pendiente y el aviso termina; si el turno llega tarde, no manda nada (`433121c`, `70c1acc`).
  3. La foto es idéntica a lo que se veía: el ícono se esconde con `visibility: hidden` en la copia, en lugar de quitarse, y el reloj del rival ya no se recorre (`3b7be2a`).
  4. Las fotos de muestra del iPhone (`iterations/v5/capturas/comentarios/iphone/foto-*.jpg`) se rehicieron con la corrida de GitHub `48479219979` y ya no muestran el ícono.
  5. `pantalla_nombre` dice «Lección del curso» también en `#/leccion/<curso>` de un curso nuevo (`d7ccba8`).
  6. Las tres variables de PostHog del build van juntas (`variablesPosthog` en `vite.config.ts`): si la llave viene de la terminal, el servidor y el número del proyecto también (`7561d08`).
  7. La partida y las lecciones solo se enteran de si la caja está abierta; los cambios del aviso no las vuelven a pintar (`0a78dbc`).
  8. El tope de la cola se cumple: sin fotos, si todavía no cabe, a los más viejos se les quitan los datos de más (nunca el texto ni la hora; `datos_estado` lo dice). Si ni así cabe, se guarda igual y `specs/analitica.md` lo dice. Con el teléfono lleno, no se recorta (`d0d1b6f`, `70c1acc`).
- **Por qué:** la tercera revisión marcó el 1 y el 2 como importantes (avisos que podían decir algo falso o no terminar) y los demás como detalles. Se publicó antes y se corrigen en esta ronda corta (la decisión del orchestrator, en esa revisión).
- **Lo escogido:**
  - El tope del candado es más largo que el peor reintento de fondo de otra pestaña (dos intentos de 15 s si el primero fue un 413), para que dos pestañas despiertas no hagan rendirse a la caja. El pase adversarial encontró que el primer tope (30 s) quedaba justo en ese caso.
  - Al rendirse, la copia completa se guarda fuera del candado. El riesgo es el mismo que ya tenía la copia que se guarda al tocar «Enviar», y está escrito en `specs/analitica.md`, punto 6.
  - Recortar los datos es solo para cumplir el tope. Con el teléfono lleno, la copia completa sigue en la memoria de la app, como antes. Una prueba de la ronda anterior lo pidió.
- **Cómo se comprobó:**
  - Una prueba por punto (`tests/unit/comentarios-detalles.test.ts`, `tests/unit/posthog-variables.test.ts`, `tests/unit/comentarios.test.ts` y `tests/e2e/comentarios.spec.ts`). Cada una se corrió con su arreglo quitado y falló.
  - La prueba de la foto compara la foto con una captura de la pantalla, en cuadritos de unos 8 puntos. En Chromium da 7.9 en el reloj del rival con el arreglo y 23.1 sin él. En el iPhone (WebKit, GitHub) da 5.4. La lección no se recorría ni antes (3.5 con el arreglo y sin él).
  - `npm test` y `npm run build`, en verde.
  - Chromium en la Air, con el candado, sobre `70c1acc`: **294 pasan, 36 se saltan, 0 fallan** (12.7 min).
  - El pase adversarial (un subagente nuevo, solo sobre lo que cambió) encontró 5 detalles. Se corrigieron 3 en `70c1acc`, se documentó uno (lo que se guarda fuera del candado) y el último (el margen de la prueba de la foto en WebKit) lo resolvió la corrida de GitHub.
  - GitHub, sobre `8f05fc4` (la punta con todo el código; después solo cambian documentos y las fotos): [`48479219979`](https://github.com/carlosaguerof/chess/actions/runs/48479219979). `npm test`: 94 archivos, 1279 pasan y 274 se saltan. `npm run e2e`, los dos perfiles (`webkit-2370`, `chromium-1248`): **620 pasan, 40 se saltan, 0 fallan** (38.8 min).
  - No se mandó nada al PostHog real.
- **Quién:** el orchestrator («Air - chess») pidió la ronda con la tercera revisión; el worker escogió los topes y cómo recortar.
- **Dónde:**
  - Las reglas: `specs/analitica.md` (puntos 3, 6 y 7, y la tabla del evento), `specs/ux.md` (el aviso) y `specs/publicacion.md` (las tres variables van juntas).
  - Lo aprendido: `iterations/v5/learning.md`, n.º 52 a 58. Van después de los n.º 39 a 51 de `feat/inicio-e` y `fix/sin-referencias-guia`, que se integran antes (nota 1 del orchestrator; renumerados al integrar).
  - El reporte: `00_corridas/chess/2026-12-09_REPORTE_comentarios-detalles.md`.

## [2026-12-10] cambio | Inicio, la opción E: Inicio nunca queda en blanco por un dato (segunda revisión)

- **Qué cambió:** si el tablero de la tarjeta "Seguir aprendiendo" no se puede calcular (una jugada que no se puede jugar, una lección que ya no está), sale el del tronco del curso o ninguno; la tarjeta y su botón salen igual (`tableroConRespaldo`, `src/curso/seguir.ts`). `primeraFrase` corta con `frasesDe`, como la lección; `tipo` entra en las dependencias del efecto de `TextoDelPaso`; los 44 px de toque de "Escoger otro bot o color" crecen solo hacia abajo y ya no pisan el nombre del bot; `specs/aprender.md` y el comentario de `TextoDelPaso` dicen que el «…» puede caer a media palabra.
- **Por qué:** la segunda revisión ("entra así") notó que la tarjeta recalcula el tablero en cada Inicio sin red de seguridad, y esta noche entra La estructura de los siete cursos, que cambia los tableros de La idea y La estructura. El orchestrator lo pasó a una ronda corta (nota 2 del instructivo).
- **Cómo se comprobó:** una prueba recorre los 71 pasos de los ocho cursos y exige su tarjeta y su tablero sin caer en el respaldo; pasa con los datos de hoy y con los de `origin/fix/estructura-siete-cursos` (`1238c66`), en una copia aparte. Otra rompe el curso de la Italiana en el servidor de pruebas y ve que Inicio sale entero, con el tablero del tronco. La de la zona de toque toca el nombre del bot en cuatro alturas. Las dos de pantalla fallan al quitarles su arreglo. `npm test` (93 archivos) y `npm run build` en verde; en Chromium, las pruebas de Inicio (25 pasan). Aprendizaje n.º 44.
- **Quién:** la revisión (evaluator y `/code-review high`); el orchestrator ("Air - chess"), la nota 2; el worker lo hizo.
- **Dónde:** la rama `feat/inicio-e`, `bb5b95c` (código y pruebas) y el commit de docs que sigue; el reporte, `00_corridas/chess/2026-12-10_REPORTE-correcciones-2_inicio-opcion-e.md`.

## [2026-12-10] cambio | La estructura de los otros siete cursos: lo que pidió la revisión

- **Qué cambió:**
  - **El plan del Geller** dice "tras ese cambio, contra Cg5, ...Ab7". Ya no se lee también tras 8.Cg5 directo, donde ...Ab7 pierde. Cambió en la lección, en la base y en `eslava.md`.
  - **Avance contra la Francesa:** la captura al paso vale cada vez que empujas tu peón de b dos casillas, sin el "justo después".
  - **Avance contra la Caro-Kann y contra la Francesa:** el peón de e4 que acaba de mover ya no lleva borde (v1.4).
  - **Frases que hablaban de lo que el tablero no muestra:**
    - la Italiana juega 3...Cf6 cuando lo dice;
    - la segunda jugada de la Francesa va con su regreso;
    - la casilla clave de la Alapin y de la Francesa dice qué pieza estaba ahí;
    - el cierre del Cambio en la Eslava ya no habla de torres que no se ven.
  - **Otras aperturas de blancas:** "Lo mejor es…" en vez de "El motor prefiere…".
  - **Pruebas:** salió la que no podía fallar. El paso que quita las piezas ya no puede jugar ni regresar. "La base…" al inicio de una frase cuenta como el término.
  - **`specs/cursos.md` §2.1:**
    - ahora dice de 14 a 36 pasos (antes, de 13 a 34);
    - el nombre de una forma, como "la Pelea del lado de dama", se conserva si se explica la primera vez;
    - suma los aprendizajes 59, 61 y 62.
- **Por qué:** la revisión del 2026-12-10 (`00_corridas/chess/2026-12-10_REVISION_estructura-siete-cursos.md`) dijo "entra así", con todo de severidad baja. El orchestrator pidió esta ronda corta en su nota 5.
- **Quién:** el evaluator y `/code-review high` lo encontraron; el orchestrator lo pidió; el worker lo hizo.
- **Dónde:** la rama `fix/estructura-siete-cursos`, commits 8dcf859, a98290f, 749482f, 7501071, 778ab60, e8f1f5d y 1238c66. El reporte es `00_corridas/chess/2026-12-10_REPORTE-correcciones_estructura-siete-cursos.md`.

## [2026-12-10] corrida | Publicada la ventana del 9 de diciembre: Inicio E, el Repaso sin la guía, los detalles de los comentarios y La estructura de los siete cursos

- **Qué:** cuatro ramas, ya revisadas, integradas con `--no-ff` en `integrar/ventana-2026-12-09`, en este orden: `feat/inicio-e` (`758ae24`, merge `54c9e50`), `fix/sin-referencias-guia` (`042b869`, merge `cb5e4f2`), `fix/comentarios-detalles` (`afd4fac`, merge `2aa7291`) y `fix/estructura-siete-cursos` (`40a9fee`, merge `364faef`). `main` avanzó de `f04d46c` a `364faef` sin `--force`, y `364faef` se publicó con `npm run publicar` en `gh-pages` `0ed1f82` (encima de `a06f778`), desde un clon nuevo y sin `VITE_PUBLIC_POSTHOG_*` en la terminal. Las revisiones: `00_corridas/chess/2026-12-09_REVISION_inicio-opcion-e.md`, `…_REVISION-2_inicio-opcion-e.md`, `2026-12-09_REVISION_sin-referencias-a-la-guia.md`, `2026-12-09_REVISION_comentarios-detalles.md` y `2026-12-10_REVISION_estructura-siete-cursos.md`.
- **Los choques:**
  - `log.md` y `iterations/v5/feedback.md`: se quedaron las entradas de las dos ramas, en orden de fecha; ningún renglón de ninguna se perdió (comparado con `git diff` contra cada lado).
  - `iterations/v5/learning.md`: todos los aprendizajes, renumerados en el orden de integración (tabla abajo), con sus citas corregidas en `log.md`, `specs/cursos.md`, `specs/analitica.md` y `AGENTS.md`.
  - `conocimiento/cursos/escandinava.json`, el renglón del Repaso sobre las excepciones de las reglas 2 y 3: el texto de `fix/estructura-siete-cursos` ("…están en el paso a paso de las páginas de la clavada y de la dama en casa.") con el formato de `fix/sin-referencias-guia` (títulos y lista numerada). Fue el único curso donde las dos ramas tocaron la misma pieza: en los demás, La estructura es la de la rama 4 y el Repaso y La idea los de la rama 2, tal cual.
  - `iterations/v4/marcas-por-jugada-italiana.md`: rehecha con `scripts/listas-generadas.sh`; las demás listas salieron iguales. `npm run base` dejó `conocimiento/base.json` igual.
  - No hubo que arreglar nada por la mezcla.
- **La renumeración de `iterations/v5/learning.md`:**

  | Rama | Antes | Ahora |
  |---|---|---|
  | `feat/inicio-e` | 39 a 44 | 39 a 44 |
  | `fix/sin-referencias-guia` | 39 a 45 | 45 a 51 |
  | `fix/comentarios-detalles` | 42 a 48 | 52 a 58 |
  | `fix/estructura-siete-cursos` | 39 a 46 | 59 a 66 |

- **En la Air, sobre la mezcla:** `npm test` 97 de 97 archivos (1364 pasan, 267 se saltan); `npm run build` sin error; Playwright en Chromium, 312 pasan, 36 se saltan, 0 fallan (13 min). Las capturas viejas que la suite rehízo se regresaron con `git restore`.
- **La corrida final, en GitHub:** [`48499143369`](https://github.com/carlosaguerof/chess/actions/runs/48499143369), sobre `364faef` (en su registro, paso "Baja la rama"), 37 min: `npm test` 97 de 97 archivos (1364 pasan, 267 se saltan); `npm run e2e`, los dos perfiles (iPhone en WebKit `webkit-2370`, escritorio en Chromium `chromium-1248`): **656 pasan, 40 se saltan, 0 fallan**.
- **Comprobación de lo publicado:** `curl -sI https://carlosaguerof.github.io/chess/` da 200 y `motor/stockfish-19-lite-single.wasm` sale como `application/wasm`. La página sirve `assets/index-BSygorF-.js`, idéntico byte a byte al del build (SHA-256 `2659c8a3dadd628a…`). El bundle trae "Seguir aprendiendo", "Ideas que se confunden", "Quitamos las demás piezas para ver solo los peones." y "Enviar un comentario"; la llave del proyecto `chess` una vez y ninguna otra llave `phc_`; y no trae "Lo que tu guía decía distinto".
- **Las pruebas contra la página publicada:** [`48504985570`](https://github.com/carlosaguerof/chess/actions/runs/48504985570), con las pruebas de `364faef`, 8 min: **31 pasan, 1 se salta, 0 fallan**, con el iPhone en WebKit; `tests/publicado/sin-posthog.spec.ts` pasó en los dos perfiles. No hubo que corregir ninguna prueba de `tests/publicado/`. Nadie abrió la página publicada en un navegador.
- **Por qué esta entrada va aparte:** los números de las corridas y el `gh-pages` se conocen después de publicar, y las entradas de la bitácora no se reescriben.
- **Quién:** Carlos pidió lo que se publica: "Sí me funcionó. Aplícalo a los otros 7." (La estructura); "Escojo opción E" (Inicio); "Mi guía inicial no tiene que estar referenciada aquí" y "todo ese texto está muy «sucio»" (el Repaso del curso); y los detalles de "Enviar un comentario" (2026-12-05). Para este repo dijo el 2026-11-25 "no te detengas hasta terminar todo lo pendiente" ("todo es reversible"), y el 2026-12-05, sobre la ventana: "Lo demás sí que espere a la ventana acordada". El 2026-12-09 a las 22:02 el orchestrator le escribió "Cuando entregue cada sesión, la reviso, la corrijo y la publico", y Carlos no pidió detenerse. El orchestrator ("Air - chess") lo tomó como su "sí" y escribió la corrida; la sesión que publica la ejecutó.
- **Dónde:** `main` `364faef`; `gh-pages` `0ed1f82`; el instructivo, `00_corridas/chess/2026-12-10_PROMPT_integrar-ventana-1.md`; el reporte, `00_corridas/chess/2026-12-10_REPORTE_integrar-ventana-1.md`.
