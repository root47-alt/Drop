# Página de la tienda: todos los demás campos

Para llenar la página del juego en Steam. Los dos textos grandes están en `short.es.txt` y `about.es.txt`; aquí está todo lo demás.

- **Para llenar:** las secciones 4, 6, 7, 8, 9 y 10.
- **Para consultar:** la 1 tiene los lemas, la 2 dice de dónde salen los números, la 3 trae respuestas para streamers.
- **Solo para ti:** la 5 nombra otros juegos. No la copies nunca a la página. Valve lo prohíbe.

---

## 1. Nombre y lemas

**Nombre:** `MOTH GIRL BLACKOUT`, igual en todos los idiomas. La carta mala se llama el Apagón en español y *the Blackout* en inglés. El título no se traduce.

**Lema** (tráiler, prensa, perfiles):

> Con la luz prendida, un encanto. A oscuras, la verdad.

**El segundo,** cuando se habla de las reglas:

> Sigue a la mentirosa.

No pongas ninguno de los dos en las imágenes de portada. Valve solo permite ahí la ilustración, el nombre y un subtítulo oficial.

---

## 2. Los datos de la página y de dónde salen

Se contaron en los archivos del juego el 28 de diciembre de 2026.

| En la página | De dónde sale |
|---|---|
| 71 lámparas, 12 trucos, 8 calcomanías, 16 reglas de la casa, 7 series de luces, 8 tarifas, 40 hazañas, 14 finales | contado en `src/rules/`, un archivo para cada cosa |
| Siete noches, ocho sóquets, 60 watts en la primera noche y 120,000 en la séptima | `src/rules/night.ts`. Una noche tiene cuatro rondas |
| Seis imágenes y un Apagón. Cuatro partes de ella, y algunas mienten | `src/rules/dealing.ts` y `slips.ts` |
| Cada hazaña trae una cosa, y ahí se queda | 30 lámparas, 4 trucos y 6 series de luces. Las otras 41 lámparas, 8 trucos y una serie están desde la primera partida |
| Una regla de la casa cada noche desde la tercera, y eliges entre dos | con la primera tarifa. Desde la segunda, cada noche tiene dos, incluso la primera |
| Una partida, como media hora | los robots tardaron de 28 a 33 minutos, a la velocidad de una persona (`docs/GAME.md`). Con gente nadie lo ha medido todavía, por eso está en la lista VERIFY BEFORE RELEASE de `../CHECKLIST.md` |
| La siguiente partida trae cartas nuevas y otras lámparas | `src/table/flow.ts`. Solo tu primera partida de todas y Las luces de hoy tienen cartas fijas |
| Le dibujas una boca nueva y la usa hasta que termina la semana | `src/content/visits.ts`, cuarta noche. La escena sale una sola vez, la primera vez que llegas ahí. Después le puedes dibujar otra cuando quieras, en la colección, y dejarle una puesta para siempre |
| Todo lo que dice dormida es verdad | 109 frases en `src/content/mumbles.ts`, escritas con esa regla |
| Las luces de hoy: las mismas cartas para todo el mundo, una vez al día | `src/rules/daily.ts`. Las cartas salen de la fecha, y solo cuenta el primer intento |
| Solo cartas: sin escenas, sin finales y sin última noche | se abre con la primera semana ganada. `docs/GAME.md`; los sellos del recibo están en `src/rules/ranks.ts` |
| Nadie te apura | en las reglas no hay ningún reloj, cada decisión espera |
| Tiene 26 años | su credencial en la primera escena, `src/content/idcard.ts` |
| Toda la música se hizo para este juego | `docs/AUDIO.md` |

---

## 3. Una línea para streamers

Para correos, publicaciones y perfiles:

> Se puede transmitir completo: sin desnudos, sin canciones con derechos de otra gente y sin reloj mientras lees el chat. El chat puede dibujarle la boca. Que lo piense bien.

Respuestas por si preguntan:

- **¿Dónde pongo la cámara?** Al lado del juego: haz un poco más chica su imagen en tu programa para transmitir. Eso siempre funciona. Adentro de la imagen, las cuatro esquinas están ocupadas. En el borde izquierdo, a media altura, hay un hueco de una quinta parte del ancho, pero con una regla de la casa se hace más chico, y con dos desaparece.
- **¿Qué va a querer hacer mi chat?** Dibujarle la boca. Esa escena sale una sola vez, la primera vez que llegas a la cuarta noche, así que no llegues sin tu chat. Usa esa boca hasta que termina la semana, también en la última imagen. Después le puedes dibujar otra cuando quieras, en la colección. Decide antes qué haces con las ideas del chat. Y cuando salga el Apagón, que vote: "¡Mía!" o "¡Tuya!". El juego no se conecta con el chat.
- **¿Y si tengo que parar?** El juego guarda después de cada decisión. La partida te espera en "Continuar".
- **¿Puedo ganar dinero con mis videos?** Sí. El permiso está escrito en `../launch/press-kit.es.md`.

**Para ti:** si algún día publicas la banda sonora, pídele a la distribuidora que deje apagado el Content ID, el robot que busca música en los videos. Si no, a los streamers les van a llegar reclamos por una música que les prometimos libre.

---

## 4. Etiquetas, de mayor a menor peso

Edit Store Page > Basic Info > Tags > Tag Wizard. Ponlas en este orden. Las primeras cinco son las más importantes: con ellas describe Steam el juego. Algunos filtros solo leen las primeras 15. Cuando Steam busca juegos parecidos, una etiqueta poco usada pesa más que una muy usada. A la demo le llegan las mismas sin que hagas nada.

| # | Etiqueta | Por qué |
|---|---|---|
| 1 | Juegos de cartas (Card Game) | Es lo que haces. |
| 2 | Roguelite | Partidas de siete noches. Pierdes, empiezas otra vez, y lo que ganaste se queda. |
| 3 | Estrategia (Strategy) | Contar, parar a tiempo, colgar las lámparas en buen orden. |
| 4 | Comedia (Comedy) | Lo que promete la página. Muchos juegos parecidos se venden como terror; este no. |
| 5 | Anime | Es lo que se ve en la primera imagen. |
| 6 | Rejugabilidad (Replay Value) | Partidas, 40 hazañas, 8 tarifas, noches sin fin, un modo de solo cartas. |
| 7 | Adorables (Cute) | Ella lo es, mientras la luz esté prendida. |
| 8 | Por turnos (Turn-Based) | Nada se mueve hasta que tú decides. |
| 9 | Finales múltiples (Multiple Endings) | Son 14, uno al final de cada partida. |
| 10 | Roguelike | El mismo tipo de juego, con su nombre de antes. Mucha gente busca esta palabra. |
| 11 | Psicológicos (Psychological) | Te miente en la cara. Llega a quien juega cosas más oscuras sin usar la palabra terror. |
| 12 | Administración de recursos (Resource Management) | Un frasco de polvo para pagar y cuatro lámparas a la venta. |
| 13 | Sobrenatural (Supernatural) | Ella es una polilla. Se usa menos que "Fantasía" y por eso pesa más. |
| 14 | Humor negro (Dark Humor) | Su mejor amiga es un murciélago que se la quiere comer. |
| 15 | Casuales (Casual) | Las reglas caben en un cómic de cinco páginas. |
| 16 | Mesa (Tabletop) | Todo pasa en una sola mesa. |
| 17 | Estilizados (Stylized) | Línea de tinta, color plano. |
| 18 | 2D | Es cierto y sirve de filtro. |
| 19 | Atmosféricos (Atmospheric) | Un cuarto a las 3 de la mañana, con la luz que tú cuelgues. |
| 20 | Un jugador (Singleplayer) | La llevan casi todos los juegos, por eso va al final. |

De reserva, por si Valve o tú quitan alguna: **Las elecciones importan** (Choices Matter: de cómo juegas depende en qué imagen termina la partida) y **Generación procesal** (Procedural Generation: cartas, lámparas y reglas de la casa salen en otro orden cada vez).

---

## 5. Juegos parecidos (para ti, no para la página)

Según sus páginas públicas el 28 de diciembre de 2026. "En común" = cuántas de sus 20 etiquetas están en nuestra lista. "Letras" = lo que mide su descripción corta en inglés. La nuestra tiene 277 en inglés y 271 en español.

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

Lo que esto dice: nuestro lugar está entre los roguelites de cartas, porque la mayoría de nuestras etiquetas también son de ellos. Las demás, Anime, Adorables y Comedia, son las que hacen que alguien se detenga a mirar. Ninguno de estos ocho tiene una mentirosa con cara.

**Las que dejamos afuera a propósito**

- **Construcción de barajas, Constructor de barajas roguelike (Deckbuilding, Roguelike Deckbuilder).** Cuatro de estos ocho llevan una o las dos, y la gente las va a esperar. Pero aquí no hay baraja que armar: las doce imágenes son siempre las mismas, y lo que crece es la serie de ocho lámparas. Si alguien pregunta: "Armas una serie de luces, no una baraja." Si los jugadores la agregan después del lanzamiento, déjala. También la llevan juegos sin una sola carta.
- **Apuestas (Gambling).** Es tentadora: la llevan cinco de estos ocho. Pero aquí nadie apuesta dinero, y la encuesta de contenido lo dice. Página y encuesta tienen que coincidir.
- **Terror psicológico, Terror.** Hay minutos inquietantes, pero nada de terror. Quien venga buscando miedo va a dejar una mala reseña, y va a tener razón.
- **Dibujados a mano (Hand-drawn).** Las imágenes se hicieron con herramientas de IA y la página lo dice unas líneas más abajo. Esa etiqueta sería mentira. Tampoco uses la frase en ningún texto.
- **Combate con cartas.** Nadie tiene puntos de vida. Ella se duerme.
- **Novelas visuales, Buena trama.** Son siete escenas de medio minuto. El juego son las cartas.
- **Deducción social.** La gente espera jugar contra otras personas.
- **Contenido sexual, Desnudos.** No hay.
- **Simulador de citas, Romance.** Coquetea, casi siempre con las lámparas. No hay citas ni rutas.
- **Protagonista femenina.** Juegas como tú, no como Lumi.

Los jugadores pueden agregar etiquetas después del lanzamiento. Si una está mal, se quita en la página: el "+" junto a las etiquetas y luego la banderita.

**Palabras que no van en la página, ni en las publicaciones, ni en el paquete de prensa:** nombres de otros juegos (tampoco "Old Maid", el viejo juego de cartas del que sale este), nada de beber (ella se marea de luz), "dibujado a mano" ni "artesanal", promesas (actualizaciones, idiomas, consolas) ni elogios que nadie nos ha hecho.

---

## 6. Género

Principal: **Estrategia** (Strategy). Además: **Casual**, **Indie**. Dos de los juegos de la sección 5 usan los mismos tres. "Aventura" (Adventure) no: la historia es la parte más chica.

---

## 7. Funciones

Marca solo lo que funciona en la versión que subes. Quien revisa prueba cada casilla.

- [ ] **Un jugador** (Single-player): sí.
- [ ] **Logros de Steam** (Steam Achievements): sí, cuando los 54 estén en Steamworks con nombre, texto e imagen en los dos idiomas y hayas visto saltar uno en el Steam de verdad.
- [ ] **Nube** (Steam Cloud): solo cuando una partida haya pasado de una computadora a otra.
- [ ] **Control** (Controller): "Full", completo, solo si todo el juego se puede usar desde Steam sin mouse: cartas, tienda de Watt, la boca, salir. Si solo funciona una parte: "Partial". Si nadie lo probó: déjalo vacío. Es lo que falla más fácil.
- **Préstamo familiar** (Family Sharing): Steam lo pone por su cuenta.
- **Deja vacío:** tarjetas coleccionables (trading cards; un juego nuevo todavía no puede tenerlas), tablas de posiciones (leaderboards; Las luces de hoy no trae ninguna), Workshop, Remote Play Together, subtítulos descriptivos (captions; nadie habla), HDR, realidad virtual (VR).

---

## 8. Idiomas

| Idioma | Interfaz (Interface) | Voces (Full audio) | Subtítulos (Subtitles) |
|---|---|---|---|
| Inglés (English) | sí | no | no |
| Español de Latinoamérica (Spanish - Latin America) | sí | no | no |

- Nadie habla, así que no hay nada que subtitular. Muchos juegos con mucho texto marcan "Subtítulos" de todos modos. Si quien revisa lo pide, márcalo.
- En esta tabla **no** marques "Spanish - Spain", el español de España. Es una entrada aparte, y el texto dice *tú, cobija, refrigerador* y *foco*.
- Los **textos de la página** son otra cosa: pega los de español en "Spanish - Latin America" y otra vez en "Spanish - Spain". En noviembre de 2026 cerca del 4.7% de la gente en Steam tenía el español de España y el 0.9% el de Latinoamérica. Suponemos que muchos de los primeros viven en Latinoamérica. Valve no lo dice.
- Por lo mismo, el juego arranca en español con los dos ajustes (Steam los llama `latam` y `spanish`).
- Cada idioma nuevo pide: una fila aquí, los dos textos grandes, las imágenes que tienen palabras y los 54 logros. Un idioma a medias se queda fuera de la lista, y también fuera del menú del juego.

---

## 9. Accesibilidad (opcional, dos minutos)

Las preguntas las hace un asistente. En Steam se pueden buscar juegos por estas funciones.

Sí, después de mirar el juego terminado:
- Custom Volume Controls (volumen por separado para música, sonidos, la voz de ella y el cuarto)
- Camera Comfort (las sacudidas se pueden apagar; otro interruptor suaviza los destellos)
- Playable without Quick Time Events (sin botones contra reloj)
- Playable at Your Own Pace (a tu ritmo)
- Mouse Only Option (solo con mouse)
- Keyboard Only Option (solo con teclado: donde se dibuja, las flechas eligen una boca ya hecha)

Quizá:
- Color Alternatives (no depende de los colores). Nada depende solo del color: una mentira es una onda, una verdad es una carta negra, y cada lámpara que tienta a una parte de ella tiene un letrerito con esa parte. Antes mira la mesa con un filtro de daltonismo.
- Stereo Sound (sonido estéreo). Las lámparas suenan de izquierda a derecha. Antes escúchalo con audífonos.
- Touch Only Option (solo con pantalla táctil), después de una partida entera así.

No: Adjustable Difficulty (dificultad ajustable; las tarifas solo la suben, y hay que ganarlas), Save Anytime (guardar cuando quieras; Valve habla de guardar también a mano, y el nuestro guarda por su cuenta después de cada decisión), Adjustable Text Size (tamaño del texto), Narrated Game Menus (menús narrados), Captions (subtítulos descriptivos), Playable without Vision (jugable sin ver).

---

## 10. Las tres imágenes dentro de "Acerca de este juego"

- **JUEGO** Los tres archivos salen del juego en marcha, recortados para que no quede ninguna palabra. Así, uno solo sirve para los dos idiomas.
- Súbelos en Description > Upload Custom Image. Cada uno mide 1170 píxeles de ancho y pesa menos de 5 MB; los tres juntos, menos de 15 MB. Una animación dura 12 segundos como máximo.
- Sus lugares ya están marcados en el texto, con una línea como `[img]{STEAM_APP_IMAGE}/extras/…[/img]`. Otras páginas usan ese código, pero los documentos de Valve no lo explican. Si la vista previa lo muestra como texto, borra la línea y mete ahí la imagen subida con el botón.
- Si un archivo es una animación, su nombre termina en `.gif`, `.webm` o `.mp4`. Entonces cambia también el final en los dos textos.

**01_point** (imagen fija o animación de 6 segundos)
Su cara, su abanico de cartas oscuras y sus manos. En dos cartas cuelgan papelitos, uno de los ojos y otro de las alas. El puntero va a la carta de la mentirosa.
Texto alternativo: *Lumi, una mujer con alas de polilla y antenas rosadas de plumas, sostiene un abanico de cartas oscuras. En dos de ellas cuelgan papelitos. Sonríe de más.*

**02_lights** (animación de 6 segundos)
Baja el interruptor. Las lámparas se prenden de golpe, una tras otra, el número debajo de sus manos crece hasta seis cifras y ella se tapa los ojos.
Texto alternativo: *Ocho lámparas colgadas destellan una tras otra. Un número amarillo crece sobre la mesa y Lumi se tapa los ojos con las dos manos.*

**03_mouth** (animación de 6 segundos, la mejor de las tres)
Su cara, muy cerca, con los ojos cerrados y sin boca. La punta de un labial negro traza una línea chueca. Un ojo se abre un poquito para revisar.
Texto alternativo: *Lumi de muy cerca, con los ojos cerrados. Alguien le dibuja una boca chueca con un labial negro. Uno de sus ojos espía.*
