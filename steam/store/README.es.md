# Todo el papeleo que pide Steam

Textos, respuestas, imágenes y listas para el camino al lanzamiento. Empieza por **[`CHECKLIST.es.md`](CHECKLIST.es.md)**. Ahí dice qué archivo necesitas cada día.

In English: [`README.md`](README.md). Cómo entra el programa en Steam: [`../README.md`](../README.md), en inglés.

## Cómo usarlo en el teléfono

- **`.txt`** es para pegar: el archivo entero y nada más. Ábrelo en GitHub y toca los dos cuadritos encimados. Si no los ves: **Raw**, deja el dedo sobre el texto, seleccionar todo, copiar.
- **`.md`** es para leer. Lo que se pega de ahí está detrás de un `>`, en un recuadro gris o entre dos líneas.
- **[CORCHETES]** quieren decir: aquí falta algo, llénalo. Nada entre corchetes sale publicado. La única excepción son los dos archivos `about`. Ahí los corchetes son el formato de Steam y se quedan.
- **`es`** es español de Latinoamérica, **`en`** es inglés.
- **`zh`, `ja` y `pt`** (chino, japonés, portugués) quedaron de una versión vieja del juego. No pegues nada de ahí. Otros idiomas vienen después, quizá.
- Steamworks está en inglés. Por eso los nombres de botones y casillas aparecen en inglés.

## Qué hay en cada carpeta

**`page/`** · la página de la tienda

| Archivo | Va en |
|---|---|
| `short.*.txt` | Description > Short Description |
| `about.*.txt` | Description > About This Game |
| `short-variants.md` | tres versiones de la descripción corta, en orden y con lo que miden (en inglés, con los textos en los dos idiomas) |
| `fields.*.md` | lemas, de dónde sale cada número, una línea para quienes transmiten, etiquetas, vecinos, género, funciones, idiomas, accesibilidad, las tres imágenes del texto |

**`forms/`** · preguntas con casillas

| Archivo | Va en |
|---|---|
| `content-survey.*.md` | Content Survey. También las respuestas para IARC, por si vendes en otra tienda |
| `mature.*.txt` | solo si alguien de la revisión pide una descripción |
| `ai.*.txt` | Content Survey > IA generativa. Steam lo muestra en la página |
| `ai-notes.*.md` | qué incluye el texto de IA, una frase más para después, respuestas para los comentarios |
| `system-requirements.*.md` | System Requirements. Todavía son suposiciones |
| `legal.*.md` | contacto de soporte, nombres, líneas legales, por qué no hay EULA, revisar el título |
| `privacy.*.txt` | tu página web, o una tienda que lo pida |
| `prices.*.md` | precio, precios por región, descuento, impuestos, cuánto queda |
| `reviewer-notes.*.txt` | notas para la segunda revisión. Se pega la de inglés, la de español es para ti |

**`art/`** · imágenes y video

| Archivo | Para |
|---|---|
| `pictures/` | todas las imágenes de la página y de la biblioteca, terminadas. Su `README.md` dice cuál va en qué casilla (en inglés) |
| `logo/` | el nombre del juego como imagen, para prensa y publicaciones |
| `screenshots.*.md` | las ocho capturas: qué se ve, en qué orden, cómo se llaman los archivos |
| `trailer.*.md` | el tráiler: unos 80 segundos del juego real, con palabras en los dos idiomas |
| `capsule-brief.*.md` | no hace falta, a menos que quieras que una persona vuelva a pintar la portada |

**`launch/`** · contarlo

| Archivo | Cuándo |
|---|---|
| `posts.*.md` | desde el día que sale la página |
| `devlogs.*.md` | la página, la demo, dos semanas antes del lanzamiento |
| `mails.*.md` | 4 de mayo y mediados de junio |
| `press-kit.*.md` | antes del primer correo |
| `announcement.*.txt` | el día del lanzamiento. La primera línea es el título |

## Si algo cambia en el juego

El juego todavía se está armando. A la izquierda, lo que cambia. A la derecha, los archivos que hablan de eso, en los dos idiomas.

| Qué cambia | Mira aquí |
|---|---|
| Cuántas lámparas, trucos, calcomanías, reglas de la casa, series de luces, tarifas, hazañas, finales o frases dormida hay | `page/about`, `page/short-variants`, `page/fields` sección 2, `forms/reviewer-notes`, `forms/prices`, `art/screenshots`, `launch/press-kit`, `launch/announcement`, `launch/mails`, `launch/posts` |
| Los watts, o el número de noches y rondas | los mismos archivos y `launch/devlogs` |
| Cuánto dura una partida | `page/about`, `page/short-variants`, `page/fields`, `forms/prices`, `launch/press-kit`, `launch/announcement`, `launch/mails`, `launch/posts`, las dos listas, paso 3 |
| Una regla: qué quiere decir una mentira, el interruptor, el Apagón | `page/short`, `page/about`, `page/fields`, `forms/reviewer-notes`, todo lo de `launch/`, `art/screenshots` |
| Algo ya no está: Las luces de hoy, las noches sin fin, la boca que se dibuja, las siete escenas | `page/about`, `page/fields`, todo `forms/` menos los precios, `art/screenshots`, todo lo de `launch/`, las dos listas, paso 8 |
| Logros | `page/fields` sección 7, `forms/reviewer-notes`, `launch/press-kit`, las dos listas, paso 7 |
| Opciones, teclas, guardado, conectarse a internet | `page/fields` secciones 7 y 9, `forms/reviewer-notes`, `forms/privacy`, `forms/legal`, `forms/system-requirements`, `launch/press-kit` |
| Algo nuevo que destella, que da miedo o que suena a casino | `forms/content-survey`, `forms/mature`, `forms/reviewer-notes` |
| Una frase de ella | `forms/content-survey`, `launch/press-kit`, `launch/posts`, `launch/devlogs`, `art/screenshots` |
| Dónde termina la demo, o qué pasa al juego completo | las dos listas, paso 8, `forms/privacy`, `launch/mails` números del 1 al 3, `launch/devlogs` números 2 y 3, `launch/posts` números del 7 al 10, `launch/announcement` |
| Fecha de lanzamiento, fecha de la demo | las dos listas, todo lo de `launch/` |
| Precio, descuento | las dos listas, `forms/prices`, todo lo de `launch/` |
| Un idioma nuevo | `page/fields` sección 8, `about` y `short` nuevos, los textos de 54 logros, capturas, tráiler, y donde se nombran los idiomas: `forms/reviewer-notes`, `launch/press-kit`, `launch/mails`, `launch/announcement` |
| Tipografías o instrumentos | `forms/legal` sección 3, `forms/ai-notes`, `launch/press-kit` |
| Cualquier cosa sobre IA | `forms/ai`, `forms/ai-notes`, `forms/reviewer-notes`, `launch/mails`, `launch/press-kit`, `launch/posts` |

## Lo que falta comprobar

Está en un solo lugar, en inglés: **VERIFY BEFORE RELEASE**, al principio de [`CHECKLIST.md`](CHECKLIST.md#verify-before-release). Le toca a quien arma el juego. Lo que te toca a ti está en [`CHECKLIST.es.md`](CHECKLIST.es.md), con la marca **TÚ**.
