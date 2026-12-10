# UX: los flujos como los vivo (specs)

> Base: los principios de producto de la dirección (Nielsen + Maister + lo de Carlos) y `context/producto.md` §2. Cada pantalla: una acción principal clara, pocas opciones a la vista, textos cortos; lo secundario en un menú (MVP, nota 5). Revisado con la skill `revisar-ux` al cerrar cada tarea con pantallas, **con la "Pantalla limpia" como vara**.

## Pantalla limpia (la vara para todas las pantallas)

Decidida por Carlos el 2026-10-28 (Limpieza §3; decisión 21 de `log.md`). Manda sobre lo que el MVP decía del inglés y el ECO.

1. **Una pantalla, un propósito,** con una acción principal clara. Si a una pantalla le entra una acción principal nueva, la de antes baja a secundaria (gris), en su lugar y de su tamaño: dos botones verdes grandes son dos acciones principales (Inicio con "Seguir", vuelta 5, `iterations/v5/learning.md` n.º 4).
2. **Sin párrafos que expliquen la app.** Como mucho, un subtítulo corto.
3. **Sin etiquetas sobre de dónde sale cada cosa** ("de tu guía", "en tu repertorio", "redactado por la IA", la fuente) en las vistas principales. Si hace falta, van en un "Detalles" que no estorbe.
4. **Sin nombres en inglés ni códigos ECO,** salvo en ese "Detalles" de Aperturas y defensas, y en la guía "Instalar en el iPhone", donde los botones van como los muestra el iPhone de Carlos (en inglés), con su explicación en español.
5. **Las jugadas en un renglón normal** ("1.e4 c6 2.d4 d5 3.e5 ♗f5", en la notación que escogí en Ajustes), no una píldora por media jugada. La excepción es la lista de jugadas de una partida, como en chess.com.
6. **Un solo tipo de letra** en la interfaz (Inter). Nada de letra de código; los relojes usan cifras de ancho fijo de la misma Inter.
7. **Se abre paso a paso:** primero una lista corta; el detalle, al tocar.
8. **Sin puntitos, flechitas ni triangulitos de adorno.** Cada elemento a la vista se tiene que ganar su lugar. (Se quedan los que dicen algo: los puntos que se mueven mientras el bot piensa, que son la señal de N1, y los botones de avanzar y regresar.)
9. **Se compara contra la referencia:** cada pantalla, junto a su captura de chess.com (si hay) o contra cómo resuelve chess.com algo parecido. Si al lado se ve más cargada, no está lista. Las capturas de chess.com **no entran a este repo** (es público): se quedan en el repo privado de la dirección.
10. **Ningún texto que se vea en la app lleva el nombre de Carlos ni cita su guía** (Carlos, 2026-12-05: "No pongas mi nombre. 'Le llega a Carlos'. Pon algo más genérico."; y del Repaso del curso, el mismo día: "Mi guía inicial no tiene que estar referenciada aquí. Ninguna referencia va a aquí. Si alguien lo ve, no tiene idea de que se está diciendo."). La página es pública: se dice "quien hace esta app". Quien abre la app no conoce la guía: ni "tu guía", ni sus frases entre comillas; una idea se dice por sí sola, con lo que dice la teoría (`specs/cursos.md` §1.1). Las pruebas, en `tests/unit/comentarios-ronda3.test.ts`: una busca el nombre en los textos del código; otra, el nombre y las citas de la guía en los textos de los cursos que se ven y en los planes de la base; otra, que ninguna pantalla lea los datos que no se muestran. Esos datos sí pueden nombrarla: `fuenteFrecuencia` ("guía de Carlos…", en `conocimiento/base.json` y en los cursos) y la `nota` de cada curso. Los comentarios del código tampoco cuentan. En pantalla, `tests/e2e/sin-referencias-guia.spec.ts`.

**Al reescribir una pantalla:** antes de tirar la vieja, se listan sus arreglos de UX (avisos, confirmaciones, salidas, datos) y se confirma que la nueva los trae, o se anota por qué se quitó.

**Un mockup se construye con el texto más largo de verdad,** no con el del dibujo (Inicio, opción E, 2026-12-09, `iterations/v5/learning.md` n.º 39): una prueba pone cada texto posible (cada curso, cada lección, en figuras y en letras) a 360 de ancho y mide que quepa. Lo que tiene que quedarse quieto (una tarjeta que cambia de contenido) tiene alto fijo, y lo de adentro se acomoda en renglones enteros.

**Los estilos viven en un solo archivo** (`src/estilos.css`): antes de crear una clase, se busca ahí, porque un nombre repetido pisa al viejo sin que falle ninguna prueba (pasó con `.globo` e `.info`, 2026-10-29). La revisión mira las capturas de después, no solo el verde de las pruebas.

**Un botón con jugadas en su texto lleva el texto en un solo elemento** (`<span>`). `.boton` es `inline-flex`: cada trozo del texto (las letras, la figura ♘ de `<Texto>`, lo demás) sería una columna aparte, separada por el `gap` ("Siguiente variante: Avance: 4." · "♘" · "c3 (Van der Wiel)", Nota 1 del 2026-10-29). Y un botón dice lo justo: el de la siguiente variante, "Siguiente variante"; su nombre se ve al abrirla.

**La acción principal va a la derecha** (2026-10-30, Carlos en su iPhone: "Siguiente debería ir a la derecha, no a la izquierda"). En el pie de la narración de la lección, el botón principal ("Siguiente", "Empezar", "Reintentar", "Ahora, Practicar") va pegado a la derecha, solo o, en el plan, con "Ver paso a paso" a su izquierda. Es lo que ya hacía la ventana del paso a paso, con Siguiente abajo a la derecha. El pie no cambia de alto ni el botón de tamaño. Las salidas del resumen van una debajo de otra, a todo lo ancho: ahí no hay izquierda ni derecha. La prueba: `tests/e2e/ver-que-pasa.spec.ts`.

**Un botón que habla de una frase va pegado a esa frase; el pie es para seguir** (2026-10-30, Carlos en su iPhone, de "Ver qué pasaría" junto a "Siguiente": "Preferiría que esté dentro del cuadro de texto de la explicación, más pequeño y justo al final que se menciona eso que pudiera pasar"). En el pie compite con la acción principal, y hay que recordar a qué se refiere; junto a su frase lo encuentra quien lee, y quien va rápido lo pasa de largo. Si queda debajo del scroll, está bien. **Va en el renglón, como un enlace chico (`.enlace-chico`):** nunca se parte, y si no cabe baja entero. Su zona de toque mide 44 de alto sin que el renglón crezca (`::after`), salvo lo que le quiten el pie u otro botón en el renglón de al lado: el pie manda, y tocar la acción principal nunca lo abre. Dentro de un cuadro de color se mide el contraste: con menos de 4.5:1, lleva el color del texto de ese cuadro, subrayado. La regla completa: `specs/cursos.md` §2.3.

**Lo que a Carlos le gusta y se protege:** lo ordenado y sencillo de chess.com; la ventana de tiempo (tres grupos de tres y "Sin tiempo"); la lista limpia de todas las aperturas.

## En el iPhone: nunca zoom ni la página corrida de lado

Desde el bug del 2026-10-28 (`log.md`): jugando, la lista de jugadas en un renglón ensanchaba la página y Safari se alejaba solo.

1. **Todo cabe en el ancho de la pantalla, siempre.** Lo que crece a lo ancho (la lista de jugadas) se desliza dentro de su propio espacio. Las columnas de las rejillas van con `minmax(0, 1fr)`, no con `1fr`: con `1fr` la columna crece con su contenido más largo y arrastra al tablero y a la página.
2. **El doble toque no hace zoom** (`touch-action: manipulation` en toda la app; el tablero, `none`). El zoom con dos dedos se queda: sirve para ver de cerca.
3. **Los campos de texto, con letra de 16 px o más:** con menos, Safari hace zoom al tocarlos.
4. **La prueba:** `tests/e2e/zoom-iphone.spec.ts`, en el perfil del iPhone: tras cada jugada, el ancho de la página no pasa del de la pantalla y la escala sigue en 1. Una pantalla nueva con tablero entra a esa prueba.
5. **Un botón fijo sobre un texto que se desliza va en una franja a todo lo ancho,** del color del panel. Si solo el botón tapa el texto, el renglón de abajo se asoma cortado a su lado (el plan de la Tal, C9, 2026-10-29). **La franja llega hasta el borde de abajo del cuadro que se desliza:** pegada en `bottom: 0`, se quedaba arriba del relleno de abajo del cuadro (10 px), y por ahí se asomaba cortado el texto que pasa debajo del botón ("…detrás de tus peones, como en la Francesa", en el iPhone de Carlos, 2026-10-30). Baja lo que mide ese relleno (`bottom` y `margin-bottom` negativos) y lo cubre con el suyo. La prueba, en el mismo archivo, en las cinco pantallas de la regla 6.
6. **La lección del curso mide lo que se ve de la pantalla, sin el scroll de la página** (2026-10-29; Carlos, en su iPhone 16 Pro: "dos barras de scroll", la de la narración se queda y la de la página sobra). Usa el alto visible de verdad (`100dvh`) menos las barras del sistema (`env(safe-area-inset-top)` y `env(safe-area-inset-bottom)`), igual en la app instalada y en Safari. **La narración toma el alto que sobra,** con un mínimo de 140 (unas tres líneas más su botón), y se desliza por dentro. **Solo si con 140 no cabe, el tablero se achica,** centrado, sin bajar de 280; si ni así cabe (Safari con sus barras en un iPhone SE, el celular de lado), la página se desliza. Lo que crecería a lo alto no le quita espacio: la línea de jugadas va en un renglón que se desliza, con la última jugada a la vista, y el resumen usa el espacio de la narración, con sus salidas abajo. La prueba: `tests/e2e/leccion-cabe.spec.ts`, en cinco pantallas (375×667, 360×740, 390×844, 402×874 y 430×932) y en los momentos más altos de la lección.
7. **Las barras del sistema cuentan en toda pantalla con la barra de abajo** (2026-10-30; Carlos: "Palabras del curso" quedaba tapado por Inicio, Jugar, Aprender, Más, y al deslizar el texto pasaba detrás de la hora). En la app instalada, la barra de inicio del iPhone mide `env(safe-area-inset-bottom)` (34 en el iPhone 16 Pro) y la hora, `env(safe-area-inset-top)` (62). **Lo que se mide con una se mide con la otra:** si la barra de abajo mide `--alto-nav` más la barra de inicio, el espacio de abajo del contenido y el menú "Más" también la suman. **Arriba va una franja fija del color del fondo, del alto de la hora,** encima de lo que se desliza, y el contenido empieza abajo de ella; lo que se pega arriba al deslizar (el escogido de Jugar) se pega debajo de ella. La lección y la partida ya las contaban. Las dos medidas viven en dos variables (`--seguro-arriba` y `--seguro-abajo`, en `src/estilos.css`): Playwright no trae los env(), y un estilo de prueba las fija. La prueba: `tests/e2e/barras-del-sistema.spec.ts`, en cada pantalla con la barra, con la página hasta abajo.

## Jugar contra un bot

| Paso | Qué veo | Qué pasa al tocar | Elevador (N1) |
|---|---|---|---|
| 1. Inicio | Arriba de todo, la tarjeta **Seguir aprendiendo**, que lleva a lo siguiente que toca de los cursos (`specs/aprender.md`, "Seguir"); debajo, el Repaso de hoy. **Jugar va al final, en una fila chica** (la opción E, Carlos, 2026-12-04: "la app su enfoque principal no es el juego, sino aprender jugadas y aperturas"): el retrato del último bot con el que jugué (52 px; Brisa, 700, la primera vez), su nombre y su nivel, debajo el enlace "Escoger otro bot o color", y a la derecha el botón gris **Jugar**, de tamaño normal. Sin la frase del bot. Si tengo una partida a medias, justo arriba de esa fila: "Partida en curso contra X · **Continuar**". | **Jugar** empieza la partida al instante (si hay una a medias, primero pregunta). | El botón se hunde al tocarlo; la partida aparece de inmediato. |
| 2. Jugar ("Play Bots") | Arriba, el escogido en grande con un globo con su frase, su nombre y su nivel (fijo al bajar). En medio, la cuadrícula de retratos (5 por fila en el celular) en Principiante, Intermedio, Avanzado y Maestro, con mis estrellas bajo cada uno y el escogido con borde verde. Abajo y fijos: **Opciones** (con el tiempo escogido), el color en tres botones (blancas, al azar, negras) y **Jugar**. Sin aperturas, códigos ni inglés. | Un retrato cambia el de arriba. Opciones abre una hoja con el tiempo, la guía, "Que juegue mis líneas" y las ayudas, que se guardan al momento. **Jugar** empieza con ese bot, color y tiempo. | Todo cambia al instante. |
| 3. La partida | Arriba el rival (retrato, nombre, nivel); el tablero; abajo yo; la lista de jugadas siempre visible (al lado en la computadora, debajo en el celular); Deshacer, Voltear, Ayudas y Rendirse. Arriba a la izquierda, salir al inicio (la partida se guarda). | Toco una pieza: se marca al instante con sus casillas posibles. Juego. | Turno del bot: "<Nombre> está pensando" con puntos que se mueven, de 0.4 a 1.2 s. Primera vez: "Preparando a <Nombre>" mientras carga el motor. Si el motor no carga: qué pasó y qué hacer, con **Reintentar** (N9). |
| 4. Deshacer | — | Regresa mi última jugada y la respuesta del bot. | Inmediato. |
| 5. Rendirse | — | Pregunta: "¿Rendirte?". **Rendirme** / Seguir jugando. | — |
| 6. Final | Un aviso: Ganaste / Perdiste / Tablas, y cómo; las estrellas; con la guía, hasta dónde seguí mi línea y "Practicar esta línea". Dos salidas: **Revancha** y **Otro bot**. Se puede cerrar para ver el tablero final. | — | — |
| 7. Recargar o cerrar | — | Al volver, la partida sigue donde iba (C1). | — |

Toques del inicio a mi primera jugada (C4): **Jugar** (1), tocar la pieza (2), tocar la casilla (3).

## Aprender

La sección "Aperturas y defensas": `specs/aprender.md`.

## "Cómo funciona": el ⓘ (ayuda breve, N10)

Decidido por Carlos el 2026-10-29 (Nota 1 de los ajustes de la app). Así se explica una función sin poner párrafos en la pantalla.

1. **Un ⓘ junto al título,** donde aparece la función (en su tarjeta y en su pantalla). Hoy: Repaso de hoy (su tarjeta, en Inicio) y Refuerza lo que fallas (su tarjeta, en Aprender).
2. **Al tocarlo, un globito chico** junto al ícono, con un solo enlace: "Ver cómo funciona …". Un toque fuera lo cierra. El ⓘ dentro de una tarjeta que se toca no abre la tarjeta.
3. **Al tocar el enlace, una ventana encima** con la explicación **en pasos cortos, uno por vista**, en palabras de usuario. Abajo, en las esquinas: **Atrás** a la izquierda (no en el primer paso) y **Siguiente** a la derecha, que en el último dice **"Salir"** y cierra. En medio, "2 de 5". Un toque fuera (o Esc) la cierra.
4. **Lo que dice sale del código** y una prueba lo compara (los plazos del repaso contra `ESCALONES`). Si la función es opcional, un paso lo dice: "úsalo si te sirve, como gustes".
5. Código: `src/componentes/ComoFunciona.tsx`. Prueba: `tests/e2e/ajustes-app.spec.ts`.

## Instalar en el iPhone

Decidido por Carlos el 2026-10-28 (punto 5 de los ajustes de la app). En Más → "Instalar en el iPhone".

1. **Dice para qué es:** iPhone con Safari; para Android o computadora aún no hay guía.
2. **Los pasos de Safari,** tal como los hizo Carlos: ⋯ junto a la dirección → Share → View More → Add to Home Screen → Open as Web App prendido → Add; el ícono aparece en la pantalla de inicio. Cada paso, con un **dibujo propio, simple, hecho en el código**: nunca capturas de su teléfono (traen sus contactos y el repo es público).
3. **Si ya corre como app** (`display-mode: standalone` o `navigator.standalone`), en lugar de los pasos: "Ya la tienes como app".
4. **Una línea al final:** funciona sin internet después de abrirla una vez; lo que guardas vive en esa app (Safari y la app instalada son copias separadas) y el avance se pasa con Respaldo en Ajustes.
5. Chrome en el iPhone: solo si llegan capturas de Carlos. Código: `src/pantallas/Instalar.tsx`.

## Respaldo (Ajustes)

Decidido por Carlos el 2026-10-29 (opción A del punto 4). Exportar e Importar juntos, en Ajustes → "Respaldo", con tres frases: el avance vive solo en esta app, en este teléfono, sin nube; Exportar guarda todo en un archivo (a iCloud Drive o a Archivos); Importar lo carga de vuelta (después de borrar la app, en un teléfono nuevo o para pasar el avance de Safari a la app instalada). **Importar reemplaza:** antes pregunta y dice qué trae el archivo (N5); un archivo ajeno dice qué pasó, sin preguntar (N9). Abierta como app, Exportar ofrece compartir el archivo si el teléfono puede; si no, lo descarga. Código: `src/componentes/SeccionRespaldo.tsx`, `src/estado/respaldo.ts`.

## "Enviar un comentario"

Desde la vuelta 5 (2026-12-05; Carlos: "Que en cualquier momento pueda mandar un comentario de feedback y se quede registrado en que exacto momento lo puse"). Lo que queda con cada comentario y a dónde va: `specs/analitica.md`.

1. **Dónde se abre, sin un botón nuevo que compita con la acción principal** (Pantalla limpia, regla 1):
   - **Con la barra de abajo** (Inicio, Jugar, Aprender, la página de un curso, el Repaso, Refuerza, Ajustes…): **Más → "Enviar un comentario"**, el último del menú, separado por una línea. Dos toques.
   - **En la lección del curso, la lección de práctica y la partida** (cubren toda la pantalla, sin barra de abajo): **un ícono gris de globo de diálogo arriba a la derecha**, del color de "salir", sin texto. Un toque. Ahí no hay "Más", y el menú de ayudas de la partida es de la partida, no de la app. Es del tamaño de "salir" y del mismo gris, para no competir con el tablero ni con los botones de abajo.
   - **Con un diálogo abierto** (el paso a paso, las ayudas o el fin de la partida, una confirmación, las opciones de Jugar): la barra de arriba y "Más" quedan debajo de lo oscuro, así que el mismo ícono gris sale **arriba a la derecha, encima de lo oscuro**. Un toque, y el comentario dice qué diálogo era. Al cerrar el diálogo, se va. **Un diálogo nuevo** lleva en su fondo `ref={marcarDialogo}` (`src/comentarios/dialogos.ts`): así avisa al abrirse y al cerrarse, sin vigilar toda la página (una prueba lo exige).
   - Capturas: `iterations/v5/capturas/comentarios/` (`escritorio/` a 1440, `chromium-390/` y `iphone/` a 390).
2. **La caja se abre encima,** sin cambiar de pantalla: "Enviar un comentario", la línea "Se guarda junto con lo que tenías en pantalla.", el cuadro "¿Qué viste?" con su contador (hasta 500), el botón verde "Enviar" (gris hasta que hay texto) y la X. En el teléfono va arriba, para que el teclado no tape "Enviar"; en la computadora, al centro.
3. **Cerrar:** la X, Esc, o tocar afuera si el cuadro está vacío (con texto, tocar afuera no lo borra). Esc cierra solo la caja: el diálogo de abajo sigue. Al cerrar o enviar se queda todo donde estaba: la lección en su jugada, la partida en su posición, el paso a paso en su paso. Al tocar "Enviar", la caja se cierra de una vez: no se espera a que llegue. **Si cambias de pantalla con la caja abierta** (Atrás, o deslizar hacia atrás en Safari), la caja se cierra, porque era de la pantalla de antes, y lo escrito se queda como borrador: la próxima vez que la abras, ahí está, y el comentario va con la pantalla de ese momento. El borrador vive mientras la app esté abierta; la X y Esc lo descartan.
4. **La partida y las lecciones se detienen con la caja abierta:** el reloj no corre, el bot no juega y el rival de la lección no contesta, como al salir de la app. Al cerrar la caja siguen. Un comentario no cuesta tiempo de la partida.
5. **El aviso, arriba:** "Enviando tu comentario…"; si PostHog tarda más de 8 s, "Está tardando: tu comentario ya está guardado en el teléfono y saldrá en cuanto se pueda." (el envío no se corta). Dice "guardado" solo si lo está; si el teléfono no dejó guardarlo, "Está tardando, y el teléfono no dejó guardar tu comentario: se seguirá intentando mientras la app esté abierta.", con el borde ámbar (2026-12-09). Si otra pestaña de la app tiene el candado de los envíos más de 40 s, la caja deja de esperar y el aviso dice que se guardó y se enviará solo (`specs/analitica.md`, punto 6). Luego, 5 segundos, "Comentario enviado." o, si no llegó, que se guardó y se enviará solo; si PostHog lo rechazó, que se quedó guardado y se intentará unas veces más, o, al quinto rechazo, que se volverá a intentar con la próxima versión de la app. Lo que no llegó lleva el borde ámbar; el verde es solo para "enviado". Nunca dice "enviado" si no llegó. No recibe toques (lo de debajo sigue funcionando) y se va al cambiar de pantalla.
   - **Es del último comentario y nunca sale encima de una caja abierta:** si abres otra caja mientras el anterior se manda, su resultado espera, y sale si la cierras sin enviar.
   - **Lo de un comentario anterior no se pierde:** si mandas otro mientras el anterior sale, y el anterior termina mal, se dice ("Tu comentario anterior…", con borde ámbar), se queda sus 5 segundos y después sale lo del último; si fueron varios, uno tras otro. Lo que todavía no se ha dicho sale también si cambias de pantalla. Si el anterior llegó, no se dice nada.
6. **Sin la llave de PostHog no aparece** (ni en Más ni el ícono): no se ofrece lo que no puede llegar.
7. Código: `src/componentes/Comentario.tsx`, `src/comentarios/`. Pruebas: `tests/e2e/comentarios.spec.ts`.
