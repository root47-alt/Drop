# Página de la tienda: todos los demás campos

Para llenar la página del juego en Steam. Ve de arriba abajo. Los dos textos grandes están en `short.es.txt` y `about.es.txt`; aquí está todo lo demás.

Todos los números se contaron en los archivos del juego el 28 de diciembre de 2026. Lo que nadie ha visto todavía en una PC de verdad o dentro de Steam está en un solo lugar: **VERIFY BEFORE RELEASE**, al principio de `../CHECKLIST.md`.

La sección 5 nombra otros juegos. Es para ti. No la copies nunca a la página: Valve lo prohíbe, y la buena educación también.

---

## 1. Nombre y lemas

**Nombre:** `MOTH GIRL BLACKOUT`, igual en todos los idiomas. La carta mala se llama el Apagón en español y *the Blackout* en inglés. El título no se traduce.

**Lema** (tráiler, prensa, perfiles):

> Con la luz prendida, un encanto. A oscuras, la verdad.

**El segundo,** cuando se habla de las reglas:

> Sigue a la mentirosa.

Ninguno va en las imágenes de portada. Valve solo permite ahí el dibujo, el nombre y un subtítulo oficial.

---

## 2. Los datos de la página y de dónde salen

| En la página | De dónde sale |
|---|---|
| 71 lámparas, 12 trucos, 8 calcomanías, 16 reglas de la casa, 7 series de luces, 8 tarifas, 40 hazañas, 14 finales | contado en `src/rules/`, un archivo para cada cosa |
| Siete noches, ocho sóquets, 60 watts en la primera noche y 120,000 en la séptima | `src/rules/night.ts`. Una noche tiene cuatro rondas |
| Seis imágenes y un Apagón. Cuatro partes de ella, y algunas mienten | `src/rules/dealing.ts` y `slips.ts` |
| Cada hazaña trae una cosa, y ahí se queda | 30 lámparas, 4 trucos y 6 series de luces. Las otras 41 lámparas, 8 trucos y una serie están desde la primera partida |
| Una regla de la casa cada noche desde la tercera, y eliges entre dos | con la primera tarifa. Desde la segunda, cada noche tiene dos, incluso la primera |
| Una partida, de 20 a 30 minutos | el plan en `docs/GAME.md`. Nadie ha jugado con reloj todavía, por eso está en la lista VERIFY |
| La siguiente partida trae cartas nuevas y otras lámparas | `src/table/flow.ts`. Solo tu primera partida de todas y Las luces de hoy tienen cartas fijas |
| Le dibujas una boca nueva y la usa hasta que termina la semana | `src/content/visits.ts`, cuarta noche. Pasa una sola vez, la primera vez que llegas ahí. En la colección puedes dejársela puesta para siempre |
| Todo lo que dice dormida es verdad | 109 frases en `src/content/mumbles.ts`, escritas con esa regla |
| Las luces de hoy: las mismas cartas para todo el mundo, una vez al día | `src/rules/daily.ts`. Las cartas salen de la fecha, y solo cuenta el primer intento |
| Nadie te apura | en las reglas no hay ningún reloj, cada decisión espera |
| Tiene 26 años | su credencial en la primera escena, `src/content/idcard.ts` |
| Toda la música se hizo para este juego | `docs/AUDIO.md` |

---

## 3. Una línea para quienes transmiten

> Se puede transmitir completo: sin desnudos, sin canciones con derechos de otra gente y sin reloj mientras lees el chat. El chat puede dibujarle la boca. Que lo piense bien.

Respuestas por si preguntan:

- **¿Dónde pongo la cámara?** En el borde izquierdo, a media altura, entre el papel con la noche y la libreta. Cabe una quinta parte del ancho. Desde la tercera noche cuelga una regla de la casa debajo de ese papel y queda menos lugar; con dos reglas, nada. Las cuatro esquinas están ocupadas. Lo que siempre funciona: haz un poco más chica la imagen del juego en tu programa para transmitir.
- **¿Qué va a querer hacer mi chat?** Dibujarle la boca. Eso pasa una sola vez, la primera vez que llegas a la cuarta noche, así que no llegues sin tu chat. La usa hasta que termina la semana, también en la última imagen. Decide antes qué haces con las ideas del chat. Y cuando salga el Apagón, que vote: "¡Mía!" o "¡Tuya!". El juego no se conecta con el chat.
- **¿Y si tengo que parar?** El juego guarda después de cada decisión. La partida te espera en "Continuar".
- **¿Puedo ganar dinero con mis videos?** Sí. El permiso está escrito en `../launch/press-kit.es.md`.
- **Para ti:** si algún día publicas la banda sonora, pide a la distribuidora que deje apagado el Content ID. Si no, a quienes transmiten les van a reclamar una música que prometimos libre.

---

## 4. Etiquetas, de mayor a menor peso

Edit Store Page > Basic Info > Tags > Tag Wizard. Las primeras cinco describen el juego. Algunos filtros solo leen las primeras 15. Cuando Steam busca juegos parecidos, una etiqueta poco usada pesa más que una muy usada. La demo toma las etiquetas del juego.

| # | Etiqueta | Por qué |
|---|---|---|
| 1 | Juegos de cartas (Card Game) | Es lo que haces. |
| 2 | Roguelite | Partidas de siete noches. Pierdes, empiezas otra vez, y lo que ganaste se queda. |
| 3 | Estrategia (Strategy) | Contar, parar a tiempo, colgar las lámparas en buen orden. |
| 4 | Comedia (Comedy) | La promesa. Muchos vecinos se venden como terror; este no. |
| 5 | Anime | Es lo que se ve en la primera imagen. |
| 6 | Rejugabilidad (Replay Value) | Partidas, 40 hazañas, 8 tarifas, noches sin fin. |
| 7 | Adorables (Cute) | Con la luz prendida. |
| 8 | Por turnos (Turn-Based) | Nada se mueve hasta que tú te mueves. |
| 9 | Finales múltiples (Multiple Endings) | Son 14, uno al final de cada partida. |
| 10 | Roguelike | El mismo estante con su nombre de antes. Mucha gente busca esta palabra. |
| 11 | Psicológicos (Psychological) | Te miente en la cara. Llega a quien juega cosas más oscuras sin usar la palabra terror. |
| 12 | Administración de recursos (Resource Management) | Un frasco de polvo y cuatro lámparas que quieres. |
| 13 | Sobrenatural (Supernatural) | Polilla, 26 años. Se usa menos que "Fantasía" y por eso pesa más. |
| 14 | Humor negro (Dark Humor) | Su mejor amiga es un murciélago que se la quiere comer. Nunca cancela. |
| 15 | Casuales (Casual) | Las reglas caben en un cómic de cinco páginas. |
| 16 | Mesa (Tabletop) | Pasas la semana en la misma mesa. |
| 17 | Estilizados (Stylized) | Línea de tinta, color plano. |
| 18 | 2D | Es cierto y sirve de filtro. |
| 19 | Atmosféricos (Atmospheric) | Un cuarto a las 3 de la mañana, con la luz que tú cuelgues. |
| 20 | Un jugador (Singleplayer) | La lleva todo el mundo, por eso va al final. |

De reserva, por si Valve o tú sacan alguna: **Las elecciones importan** (Choices Matter: de cómo juegas depende en qué imagen termina la partida) y **Generación procesal** (Procedural Generation: cartas, lámparas y reglas de la casa salen en otro orden cada vez).

---

## 5. Los vecinos (para ti, no para la página)

Leído en sus páginas públicas el 28 de diciembre de 2026. "En común" = cuántas de sus 20 etiquetas están en nuestra lista. "Letras" = lo que mide su descripción corta en inglés. La nuestra tiene 277 en inglés y 271 en español.

| Juego | Sus etiquetas más fuertes | En común | Letras |
|---|---|---|---|
| Demon Bluff | Strategy, Social Deduction, Card Game, Roguelike, Puzzle | 11 | 219 |
| Balatro | Card Game, Roguelike, Roguelike Deckbuilder, Deckbuilding, Singleplayer | 9 | 187 |
| CloverPit | Gambling, Roguelike, Roguelite, Psychological Horror, Strategy | 8 | 91 |
| Luck be a Landlord | Roguelike Deckbuilder, Deckbuilding, Roguelite, Strategy, Procedural Generation | 7 | 196 |
| Nubby's Number Factory | Roguelike, Strategy, Surreal, Arcade, Singleplayer | 7 | 221 |
| Needy Streamer Overload | Psychological Horror, Anime, Visual Novel, Sexual Content, Cute | 7 | 201 |
| Drunken Goddess Reflux | Gambling, Anime, Demons, Multiple Endings, Indie | 7 | 255 |
| Buckshot Roulette | Multiplayer, Gambling, Dark, Horror, First-Person | 5 | 111 |

Cuánto cuestan y desde qué edad son, para el precio (`../forms/prices.es.md`) y las clasificaciones (`../forms/content-survey.es.md`):

| Juego | Precio completo, en dólares | Brasil | Alemania |
|---|---|---|---|
| Demon Bluff | todavía no sale | 10 | 6 |
| Balatro | 14.99 | L | 0 |
| CloverPit | 9.99 | 14 | 16 |
| Luck be a Landlord | 9.99 | L | 6 |
| Nubby's Number Factory | 4.99 | 10 | 12 |
| Needy Streamer Overload | 15.99 | 14 | 16 |
| Drunken Goddess Reflux | 4.99 | 12 | 16 |
| Buckshot Roulette | 2.99 | 14 | 16 |

Lo que se aprende: el estante es el de los roguelites de cartas, y casi toda nuestra lista es la suya. Lo otro, Anime, Adorables y Comedia, es lo que hace que alguien se detenga ahí. En esta fila nadie más tiene una mentirosa con cara.

**Las que dejamos afuera a propósito**

- **Construcción de barajas, Constructor de barajas roguelike (Deckbuilding, Roguelike Deckbuilder).** Cuatro de estos ocho llevan una o las dos, y la gente las va a esperar. Pero aquí no hay baraja que armar: las doce imágenes son siempre las mismas, y lo que crece es la serie de ocho lámparas. Si alguien pregunta: "Armas una serie de luces, no una baraja." Los jugadores pueden agregarla después del lanzamiento. Entonces déjala: también la llevan juegos sin una sola carta.
- **Apuestas (Gambling).** Da tentación, la llevan cinco de estos ocho. Pero aquí nadie apuesta dinero y la encuesta de contenido dice eso. Página y encuesta tienen que coincidir.
- **Terror psicológico, Terror.** Aquí hay minutos raros y nada de terror. Quien venga buscando miedo va a dejar una mala reseña, y va a tener razón.
- **Dibujados a mano (Hand-drawn).** Las imágenes se hicieron con herramientas de IA y la página lo dice unas líneas más abajo. Esa etiqueta sería mentira. Tampoco uses la frase en ningún texto.
- **Combate con cartas.** Nadie tiene puntos de vida. Ella se duerme.
- **Novelas visuales, Buena trama.** Son siete escenas de medio minuto. El juego son las cartas.
- **Deducción social.** La gente espera jugar contra otras personas.
- **Contenido sexual, Desnudos.** No hay.
- **Simulador de citas, Romance.** Coquetea, casi siempre con las lámparas. No hay citas ni rutas.
- **Protagonista femenina.** Juegas como tú. A Lumi le encantaría ser la protagonista.

Los jugadores pueden agregar etiquetas después del lanzamiento. Si una está mal, se quita en la página: el "+" junto a las etiquetas y luego la banderita.

**Palabras que no van en la página, ni en los posts, ni en el texto de prensa:** nombres de otros juegos (tampoco "Old Maid", el viejo juego de cartas del que sale este), nada de beber (ella se marea de luz), "dibujado a mano" ni "artesanal", promesas (actualizaciones, idiomas, consolas) ni elogios que nadie ha dicho.

---

## 6. Género

Principal: **Estrategia**. Además: **Casual**, **Indie**. Dos de los vecinos usan los mismos tres. "Aventura" no: la historia es la parte más chica.

---

## 7. Funciones

Marca solo lo que funciona en la versión que subes. Quien revisa prueba cada casilla.

- [ ] **Un jugador:** sí.
- [ ] **Logros de Steam:** sí, cuando los 54 existan en Steamworks con nombre, texto e imagen en los dos idiomas y hayas visto saltar uno en un Steam de verdad.
- [ ] **Steam Cloud:** solo cuando una partida haya pasado de una computadora a otra.
- [ ] **Control:** "Completa" solo si todo el juego se puede usar desde Steam sin mouse: cartas, tienda de Watt, la boca, salir. Si funciona a medias: "Parcial". Si nadie lo probó: vacío. Es lo que más fácil falla.
- **Préstamo familiar:** Steam lo pone solo.
- **Deja vacío:** cromos (Trading Cards; un juego nuevo todavía no puede tenerlos), marcadores (Las luces de hoy no tienen), Workshop, Remote Play Together, subtítulos descriptivos (nadie habla), HDR, realidad virtual.

---

## 8. Idiomas

| Idioma | Interfaz | Voces | Subtítulos |
|---|---|---|---|
| Inglés | sí | no | no |
| Español - Latinoamérica | sí | no | no |

- Nadie habla, así que no hay nada que subtitular. Muchos juegos de puro texto marcan también "Subtítulos". Si quien revisa lo pide, márcalo.
- En esta tabla **no** marques "Español - España". Es una entrada aparte, y el texto dice *tú, cobija, clóset* y *foco*.
- Los **textos de la página** son otra cosa: pega los de español en "Spanish - Latin America" y otra vez en "Spanish - Spain". En noviembre de 2026 cerca del 4.7% de la gente en Steam tenía el español de España y el 0.9% el de Latinoamérica. Suponemos que muchos de los primeros viven en Latinoamérica. Valve no lo dice.
- Por lo mismo, el juego arranca en español con los dos ajustes (Steam los llama `latam` y `spanish`).
- Cada idioma nuevo pide: una fila aquí, los dos textos grandes, las imágenes que tienen palabras y los 54 logros. Un idioma a medias se queda fuera de la lista, y también fuera del menú del juego.

---

## 9. Asistente de accesibilidad (opcional, dos minutos, la gente busca por esto)

Sí, después de mirar la versión final:
- Custom Volume Controls (volumen por separado para música, sonidos, la voz de ella y el cuarto)
- Camera Comfort (las sacudidas se pueden apagar; otro interruptor suaviza los destellos)
- Playable without Quick Time Events (sin botones contra reloj)
- Playable at Your Own Pace (a tu ritmo)
- Mouse Only Option (solo con mouse)
- Keyboard Only Option (solo con teclado: donde se dibuja, las flechas eligen una boca ya hecha)

Quizá:
- Color Alternatives (no depende de los colores). Ningún color está solo: una mentira es una onda y una verdad es una carta negra, y cada lámpara que tienta a una parte de ella tiene un letrerito con esa parte. Antes mira la mesa con un filtro de daltonismo.
- Stereo Sound (sonido estéreo). Las lámparas suenan de izquierda a derecha. Antes escúchalo con audífonos.
- Touch Only Option (solo con pantalla táctil), después de una partida entera así.

No: Adjustable Difficulty (dificultad ajustable; las tarifas solo la suben, y hay que ganarlas), Save Anytime (Valve habla de guardar también a mano; el nuestro guarda solo después de cada decisión), Adjustable Text Size (tamaño del texto), Narrated Game Menus (menús narrados), Captions (subtítulos descriptivos), Playable without Vision (jugable sin ver).

---

## 10. Las tres imágenes dentro de "Acerca de este juego"

Pestaña Description > Upload Custom Image. 1170 píxeles de ancho, menos de 5 MB cada una y 15 MB en total, animaciones de 12 segundos como máximo. La línea `[img]{STEAM_APP_IMAGE}/extras/…[/img]` marca el lugar en el texto. Ese código se ve en otras páginas, pero los documentos de Valve no lo explican: si la vista previa lo muestra como texto, borra la línea y mete ahí la imagen subida con el botón. Si en vez de una imagen fija subes una animación, el nombre termina distinto (`.gif`, `.webm`, `.mp4`): cambia también el final en los dos textos.

**BUILD** Salen del juego en marcha, recortadas para que no quede ninguna palabra. Así un solo archivo sirve para los dos idiomas.

**01_point** (imagen fija o animación de 6 segundos)
Su cara, su abanico de cartas oscuras y sus manos. En dos cartas cuelgan papelitos, uno de los ojos y otro de las alas. El puntero va a la carta de la mentirosa.
Texto alternativo: *Lumi, una mujer con alas de polilla y antenas rosadas de plumas, sostiene un abanico de cartas oscuras. En dos de ellas cuelgan papelitos. Sonríe de más.*

**02_lights** (animación de 6 segundos)
Baja el interruptor. Las lámparas se prenden de golpe, una tras otra, el número debajo de sus manos crece hasta seis cifras y ella se tapa los ojos.
Texto alternativo: *Ocho lámparas colgadas destellan una tras otra. Un número amarillo crece sobre la mesa y Lumi se tapa los ojos con las dos manos.*

**03_mouth** (animación de 6 segundos, la mejor de las tres)
Su cara, muy cerca, con los ojos cerrados y sin boca. La punta de un labial negro traza una línea chueca. Un ojo se abre un poquito para revisar.
Texto alternativo: *Lumi de muy cerca, con los ojos cerrados. Alguien le dibuja una boca chueca con un labial negro. Uno de sus ojos espía.*
