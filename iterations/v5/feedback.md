# Feedback de la vuelta 5

## 2026-11-28 — La estructura de la Caro-Kann (en el iPhone, después de "Seguir")

Carlos estaba probando "Seguir" en su iPhone. "Seguir" lo llevó a la Defensa Caro-Kann, a la sección **La estructura** (cinco páginas: El mapa, La Cadena, El Cambio, La Clásica y La Tensión). Dijo, en la sesión "Air - chess":

> Estoy en la estructura y mi primer insight es que toda la explicación casi no me sirve, sino me sirve más bien verla junto con el paso a paso. Entonces, quizás yo pondría en toda esa descripción solo la idea general de esa lección y el paso a paso verlo con el botón, toda la descripción detallada, que son 5 lecciones. La verdad, la 3 y 4, no me acuerdo si las 5, casi no las entendí. Entiendo que está simplificado y se quitan todas las piezas que no sean peones, pero aún así no lo entiendo del todo. De repente ya no existen 2 peones, 1 y 1 de cada jugador, no entiendo por qué. Y no es amigable seguir esas lecciones para alguien que nunca ha escuchado de ese tema.

Lo que pide, en tres puntos (su criterio, como lo escribió el orchestrator en el prompt de la corrida, `00_corridas/chess/2026-11-28_PROMPT_estructura-caro-kann.md` §1):
1. En la página, solo la idea general. La descripción detallada se va al paso a paso, que se ve con el botón.
2. Que se entienda cómo se llega a la estructura: ningún peón ni pieza desaparece sin un paso que muestre la captura y la diga en palabras.
3. Amigable para alguien que nunca ha oído del tema: qué es una estructura de peones y por qué importa, y cada término explicado la primera vez que sale, o cambiado por palabras simples.

## 2026-11-28 12:50 — Las marcas en el paso a paso: "A"

El orchestrator le preguntó por qué el paso a paso casi no usa señales, le explicó las reglas v1.3 y le dio dos opciones. Su respuesta: **"A"**. Es esta:

> **(A)** Solo en el paso a paso, cuando una frase nombra peones o piezas, se iluminan (verde los tuyos, rojo los del rival), y cada captura lleva su flecha de quién toma a quién. Se mantiene el máximo de dos marcas nuevas por frase.

Quedó como las reglas v1.4 (`specs/cursos.md` §2.2).

## 2026-12-04 — "No tenemos PostHog activado?"

En la sesión "Air - chess", al ver que la app no mide nada:

> No tenemos PostHog activado? Ahí te podrías dar cuenta de que uso. Eso sería lo ideal. Hay que hacerlo si aún no está.

## 2026-12-05 — Un comentario desde cualquier pantalla

En la sesión "Air - chess", con tres capturas de otra app como referencia (una de sudoku; no van al repo, que es público):

> Te mando fotos de referencia. Me gustaría tener algo así. Que en cualquier momento pueda mandar un comentario de feedback y se quede registrado en que exacto momento lo puse es decir que esté claro qué era lo que yo veía en pantalla

Y para que no esperara la ventana de trabajo de la semana:

> Ya avanza con eso de posthog y poderte dejar comentarios. Lo demás sí que espere a la ventana acordada

Quedó como "Enviar un comentario" (`specs/ux.md`) y la analítica con PostHog (`specs/analitica.md`).

## 2026-12-04 — Inicio: "Escojo opción E"

Carlos probó "Seguir" en su iPhone y dijo, en la sesión "Air - chess":

> En general la idea y el funcionamiento me gusta. Lo he usado y me sirve. Lo que creo que podría mejorar es el UI. Mándame este mockup en 4 opciones más y te digo cuál.

El orchestrator le mandó cuatro opciones y tres preguntas. Sus respuestas, tal cual:

> 1. B. Y no dice seguir que cosa? O sea no hace referencia a que es la sección de cursos o de aprender etc.
> 2. [...] uso principalmente los curso y repaso. Refuerza no me gusta mucho, me distrae. Jugar está bien, pero la app su enfoque principal no es el juego, sino aprender jugadas y aperturas. Para jugar no tiene caso "competir" con lo que ya existe y funciona (chess.com y lichess).
> 3. A.

(La pregunta 1 era "¿qué no te encantó?" y la B, "«Seguir» no dice bien qué sigue: «2.Bc4» solo". La 3 era "¿qué avance quieres ver en Inicio?" y la A, "el del curso en el que voy".) Con eso, el orchestrator armó una quinta opción, la E, y Carlos contestó:

> Escojo opción E

Quedó como la tarjeta "Seguir aprendiendo" (`specs/aprender.md`, "Seguir", punto 1), Jugar en una fila chica al final de Inicio (`specs/ux.md`, "Jugar contra un bot", paso 1) y Refuerza en Aprender, abajo de los cursos (`specs/aprender.md`, "Refuerza").

## 2026-12-04 — La estructura de los otros siete cursos: "Aplícalo a los otros 7"

En la sesión "Air - chess", cuando el orchestrator le recordó los cambios de La estructura de la Caro-Kann (publicada el 2026-11-28) y le preguntó si se aplicaban a los otros siete cursos:

> Sí me funcionó. Aplícalo a los otros 7.

No contestó una por una las preguntas de la prueba en su iPhone (`00_corridas/chess/2026-11-28_REPORTE_estructura-caro-kann.md`, "Para el iPhone de Carlos", y la tarea de Todoist). **Lectura del orchestrator, no palabras de Carlos:** las tomó como (A) en todas, que es dejar todo como en la Caro-Kann: se entiende por qué falta un peón de cada lado; el largo del paso a paso está bien; las marcas ayudan; queda claro qué es una estructura de peones; el cuadro de la pieza nombrada va **solo con el borde**; y las letras y números del tablero chico siguen **encima de las piezas**.

Quedó en `specs/cursos.md` §2.1 ("La estructura, de la partida real a los peones", ahora para los ocho cursos).

## 2026-12-05 — El Repaso del curso: "no se hace referencia a eso" y "muy «sucio»"

En la sesión "Air - chess", con una captura de la página 2 del Repaso del curso de la Caro-Kann ("Lo que tu guía decía distinto", con «Sacas tu alfil malo»: … y «En el Avance blancas ataca el flanco de rey»: …):

> Nota: "lo que la guía decía"... no se hace referencia a eso. Mi guía inicial no tiene que estar eeferenciada aquí. Ninguna referencia va a aquí. Si alguien lo ve, no tiene idea de que se está diciendo.

Y, dos minutos después, con las capturas de las dos páginas del Repaso del curso de la Caro-Kann ("Lo que te llevas" y "Lo que tu guía decía distinto"):

> Nota: todo ese texto está muy "sucio". No es agradable a la vista leerlo.

Quedó como `specs/cursos.md` §1.1 (cómo se escribe un texto de leer) y la regla 10 de la "Pantalla limpia" (`specs/ux.md`), que ya decía lo del nombre y ahora también lo de la guía.
