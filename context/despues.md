# Lo que no entra en el MVP (queda para después)

Decidido el 2026-10-28. Se anota para no perderlo; nada de esto se construye en la v1.

- Chat de los bots.
- Comentario de cada jugada fuera de la apertura.
- Cuentas de usuario; jugar en línea.
- Compartir el repertorio con otra persona.
- Importar estudios o PGN: se construyó en la v1 (R3) y salió de la vista con la Nota 1 de la limpieza, junto con agregar líneas jugándolas y editarlas (el analizador de PGN sigue en el código y en sus pruebas).
- **Perfil opcional** (decisión 25, pendiente de Carlos): usar la app sin perfil como hoy; con perfil, subir el avance y sincronizarlo entre aparatos. Falta escoger el servicio.
- Análisis de la partida con el motor.
- Táctica (problemas).
- Repetición espaciada con escalones de días (1, 3, 7, 14, 30): la T12 se cambió por "Refuerza lo que fallas" (nota 1). La repetición espaciada vuelve como R7, la última tarea de la cola, con un interruptor para apagarla (nota 4). Si no llega a construirse en esta vuelta, queda aquí.

## Cuando haya más usuarios

Anotado el 2026-10-29 (ajustes de la app; `log.md`). Hoy la app es de un solo usuario, Carlos. Nada de esto se construye ahora: queda aquí, con su porqué, para cuando la use más gente.

**Lo que se apagó en los ajustes de la app.** No se borró: el código, sus datos y sus pruebas siguen en el repo. Se prende en `src/aprender/interruptores.ts`, cambiando el interruptor a `true` y volviendo a construir; sus pruebas, que hoy se saltan, vuelven a correr solas.
- **Las favoritas y el ♡** (`FAVORITAS_PRENDIDAS`): Aprender vuelve a "Mis favoritas / Todas" y las favoritas vuelven a ser el repertorio de la guía y de "Que juegue mis líneas". *Por qué esperan:* sirven cuando cada usuario escoge sus aperturas; con uno solo, la app ya sabe cuáles son.
- **Los cursos populares para principiantes** (`POPULARES_PRENDIDAS`): Sistema Londres, Gambito de Dama, Siciliana con negras, Escandinava con negras y Gambito de Dama Declinado (decisión 9). *Por qué esperan:* para quien aún no tiene su ruta; hoy meten ruido.
- **La pantalla "Tus datos"** (`TUS_DATOS_PRENDIDA`): Exportar e Importar ya viven en Ajustes → Respaldo; la pantalla aparte no hace falta.

**Lo que Carlos dejó para entonces:**
- **El perfil y el inicio de sesión, con guardado en la nube.** La corrida se detuvo el 2026-10-28 (`iterations/v3/manifest.md`). El proyecto `chess` de Supabase sigue ahí, con la tabla `progreso` vacía (comprobado el 2026-10-29: 0 filas). *Por qué espera:* con un solo usuario, Respaldo cubre pasar el avance de un aparato a otro.
- **"Enviar feedback" para otros usuarios:** opciones de un toque sacadas del feedback que Carlos ya da ("No se entiende la explicación", "No se entienden las marcas visuales", "Hay un error"; las definitivas, por definir) e imágenes o videos subidos a mano (plan B: "entre menos necesitemos pedirle al usuario, mejor"; Carlos, 2026-10-31). *Por qué espera:* hoy el feedback es Carlos mismo. **Lo de Carlos ya está desde la vuelta 5** (2026-12-05): "Enviar un comentario", con texto y la foto de la pantalla tomada sola, llega a PostHog (`specs/ux.md`, `specs/analitica.md`).
- **Un aviso de cookies y privacidad** que separe lo básico (lo que la app necesita para funcionar) de la analítica. *Por qué espera:* desde la vuelta 5 hay analítica (PostHog), pero el único que usa la app es Carlos, y él la pidió; no se identifica a nadie y los comentarios son suyos. Hace falta cuando la use alguien más (sale de aquí junto con "el perfil y el inicio de sesión" o con los cursos populares).
- **"Escoger tu ruta de aperturas":** una parte didáctica que le explique al usuario qué aperturas y defensas puede escoger como principiante, con sus ventajas y desventajas; él escoge su ruta y de ahí le aparecen sus cursos. Es lo que Carlos hizo a mano con sus guías (`input/`). *Por qué espera:* Carlos ya tiene su ruta; es para los que vengan. Se apoyaría en las populares y en `conocimiento/fuentes-aperturas-populares.md`.

## Ideas de Carlos, estacionadas

Anotado el 2026-11-01, copiado de `00_corridas/chess/2026-10-29_PENDIENTES_torre-chess.md`. Solo se anota; no se construye nada.

- **El Progreso más gamificado (2026-10-31).** "Idea para después": los cursos en un orden lógico de aprendizaje, con una UX/UI tipo camino, como Duolingo o Candy Crush. Por ver: el orden, cómo entran el reforzamiento de fallos y el aprendizaje espaciado, cuántas lecciones lleva cada "bolita", y si el usuario que no quiera seguir el orden del producto puede explorar el catálogo y escoger lo que quiere aprender, como hoy. Parte de lo que ya existe (Refuerza y el Repaso de hoy) y del orden que Carlos preguntó el 31; ese orden entre cursos sigue sin definirse. Solo se inspira en la idea del camino: nada de sus archivos ni su marca.
  - **Abierto con la vuelta 5 (2026-11-26):** el orden de los cursos y el camino ya no esperan. Carlos los abrió como MVP de "Seguir" (`iterations/v5/manifest.md`): el escalón 1, un botón "Seguir" con un orden fijo de los cursos (Carlos escogió el orden el 2026-11-26), se construye ahora; la regla, en `specs/aprender.md`, "Seguir". **Siguen después:** el Repaso dentro del camino (escalón 2) y el camino visual tipo Duolingo (escalón 3); y en su parking lot, rachas y puntos, avisos, las opcionales dentro del camino y unir Repaso y Refuerza. Explorar el catálogo y escoger lo que quieres aprender, como hoy, sigue igual: Aprender no cambia.
  - **Insumo de la torre, como maestro (2026-10-31; criterio propio, sin probar):** el orden depende del objetivo, el tiempo y el ritmo del alumno, así que un solo orden fijo no le sirve a todos. Se liga con "Escoger tu ruta" (arriba). Para Carlos: una respuesta por color primero (Caro-Kann e Italiana), luego Eslava y Alapin, y lo demás solo si sus partidas lo piden. Esto cambia el orden que la torre le dio antes, que ponía la Eslava antes que la Italiana.
