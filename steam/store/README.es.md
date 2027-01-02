# Todo el papeleo que pide Steam

Textos, respuestas, imágenes y listas para el camino al lanzamiento. Empieza por **[`CHECKLIST.es.md`](CHECKLIST.es.md)**. Ahí dice qué hacer cada día y con qué archivo.

In English: [`README.md`](README.md). Cómo entra el programa en Steam: [`../README.md`](../README.md), en inglés.

## Cómo usarlo en el teléfono

- **`.txt`** es para pegar: el archivo entero y nada más. Ábrelo en GitHub y toca los dos cuadritos encimados. Si no los ves: **Raw**, deja el dedo sobre el texto, seleccionar todo, copiar.
- **`.md`** es para leer. Lo que se pega de ahí lleva una raya gris a la izquierda, está en un recuadro gris o va entre dos líneas largas.
- **[CORCHETES]** quieren decir: aquí falta algo, llénalo. No publiques nada que esté entre corchetes. La única excepción son los dos archivos `about`: ahí los corchetes son el formato de Steam y se quedan.
- **`es`** es español de Latinoamérica, **`en`** es inglés.
- **`zh`, `ja` y `pt`** (chino, japonés, portugués) quedaron de una versión vieja del juego. Déjalos como están y no pegues nada de ahí.
- Steamworks, el sitio donde se llena todo esto, está en inglés. Por eso los botones y las casillas aparecen aquí con su nombre en inglés.

## Qué hay en cada carpeta

**`page/`** · la página de la tienda

| Archivo | Va en |
|---|---|
| `short.*.txt` | Description > Short Description |
| `about.*.txt` | Description > About This Game |
| `short-variants.md` | tres versiones de la descripción corta, para escoger una |
| `fields.*.md` | etiquetas, género, funciones, idiomas, accesibilidad y las tres imágenes del texto. También los lemas, respuestas para streamers y de dónde sale cada número de la página |

**`forms/`** · respuestas para los formularios de Steam

| Archivo | Va en |
|---|---|
| `content-survey.*.md` | Content Survey. También las respuestas para IARC, la clasificación por edad de otras tiendas |
| `mature.*.txt` | solo si alguien de la revisión pide una descripción |
| `ai.*.txt` | Content Survey > IA generativa. Steam lo muestra en la página |
| `ai-notes.*.md` | en ningún lado. Qué incluye el texto de IA, una frase más para después, respuestas para los comentarios |
| `system-requirements.*.md` | System Requirements. Todavía son suposiciones |
| `legal.*.md` | contacto de soporte, nombres, líneas legales. También, cómo revisar que el título esté libre |
| `privacy.*.txt` | tu página web, o una tienda que lo pida |
| `prices.*.md` | precio, precios por región, descuento. También los impuestos y cuánto te queda |
| `reviewer-notes.*.txt` | notas para la segunda revisión. Se pega la de inglés. La de español es para ti |

**`art/`** · imágenes y tráiler

| Archivo | Para |
|---|---|
| `pictures/` | todas las imágenes de la página y de la biblioteca, terminadas. Su `README.md` dice cuál va en qué casilla (en inglés) |
| `logo/` | el nombre del juego como imagen, para prensa y publicaciones |
| `screenshots.*.md` | las ocho capturas: qué se ve, en qué orden, cómo se llaman los archivos |
| `trailer.*.md` | el tráiler, 95 segundos del juego de verdad, y cuatro películas cortas para teléfonos |
| `capsule-brief.*.md` | solo si quieres que una persona vuelva a pintar la portada |

**`launch/`** · contárselo a la gente

| Archivo | Cuándo |
|---|---|
| `posts.*.md` | desde el día que sale la página |
| `devlogs.*.md` | la página, la demo, dos semanas antes del lanzamiento |
| `mails.*.md` | 4 de mayo y mediados de junio |
| `press-kit.*.md` | antes del primer correo |
| `announcement.*.txt` | el día del lanzamiento. La primera línea es el título |

## Si algo cambia en el juego

Para quien arma el juego. Tú te puedes saltar esta tabla.

El juego todavía se está armando. A la izquierda, lo que cambia. A la derecha, los archivos que hablan de eso, en los dos idiomas.

| Qué cambia | Mira aquí |
|---|---|
| Cuántas lámparas, trucos, calcomanías, reglas de la casa, series de luces, tarifas, hazañas, finales o frases dormida hay | `page/about`, `page/fields` secciones 2 y 4, `forms/reviewer-notes`, `forms/prices`, `art/screenshots`, `launch/press-kit`, `launch/announcement`, `launch/mails`, `launch/posts` |
| Los watts, o el número de noches y rondas | los mismos archivos y `launch/devlogs` |
| Cuánto dura una partida | `page/about`, `page/fields`, `forms/prices`, `launch/press-kit`, `launch/announcement`, `launch/mails`, `launch/posts`, las dos listas, paso 3 |
| Una regla: qué quiere decir una mentira, el interruptor, el Apagón | `page/short`, `page/short-variants`, `page/about`, `page/fields`, `forms/reviewer-notes`, todo lo de `launch/`, `art/screenshots` |
| Algo ya no está: Las luces de hoy, las noches sin fin, "Solo cartas", la boca que se dibuja, las siete escenas | `page/about`, `page/fields`, todo `forms/` menos los precios, `art/screenshots`, todo lo de `launch/`, las dos listas, paso 8 |
| Logros | `page/fields` sección 7, `forms/reviewer-notes`, `launch/press-kit`, las dos listas, paso 7 |
| Opciones, teclas, opciones de inicio, guardado, conectarse a internet | `page/fields` secciones 7 y 9, `forms/reviewer-notes`, `forms/privacy`, `forms/legal`, `forms/system-requirements`, `forms/ai-notes`, `launch/press-kit`, `launch/posts` número 8 |
| Algo nuevo que destella, que da miedo o que suena a casino | `forms/content-survey`, `forms/mature`, `forms/reviewer-notes` |
| Una frase de ella | `page/about`, `forms/content-survey`, `launch/press-kit`, `launch/posts`, `launch/devlogs`, `art/screenshots` |
| Dónde termina la demo, o qué pasa al juego completo | las dos listas, paso 8, `forms/privacy`, `launch/mails` números del 1 al 3, `launch/devlogs` números 2 y 3, `launch/posts` números del 7 al 10, `launch/announcement` |
| Fecha de lanzamiento, fecha de la demo | las dos listas, todo lo de `launch/` |
| Precio, descuento | las dos listas, `forms/prices`, todo lo de `launch/` |
| Un idioma nuevo | `page/fields` sección 8, `about` y `short` nuevos, los textos de 54 logros, capturas, tráiler, y donde se nombran los idiomas: `page/about`, `forms/reviewer-notes`, `launch/press-kit`, `launch/mails`, `launch/announcement` |
| Tipografías o instrumentos | `forms/legal` sección 3, `forms/ai-notes`, `launch/press-kit` |
| Cualquier cosa sobre IA | `forms/ai`, `forms/ai-notes`, `forms/content-survey`, `forms/reviewer-notes`, `launch/mails`, `launch/press-kit`, `launch/posts` |

Lo que falta probar en el programa terminado está en inglés: **VERIFY BEFORE RELEASE**, al final de [`CHECKLIST.md`](CHECKLIST.md#verify-before-release).
