# Tres diarios de desarrollo

Son notas cortas para las noticias de tu página en Steam. Cada una explica una cosa, enseña una imagen y termina con una pregunta. Las respuestas valen más que los clics.

**Dónde.** Steamworks, página del juego > Hub Admin > evento o anuncio nuevo, en una categoría de noticias. La línea en negritas es el título. Debajo de cada nota salen el nombre y la foto de tu propia cuenta de Steam, así que revisa tu perfil antes de la primera. Donde dice [IMAGEN], usa el botón de imagen. Cada nota necesita además una portada de 800 x 450 píxeles: una captura de `../art/screenshots.es.md`, más chica.

**Idiomas.** Una sola nota con varios idiomas. La ventana tiene un selector. Pega estos textos en Spanish - Latin America y otra vez en Spanish - Spain. Los de inglés están en `devlogs.en.md`.

**La verdad.** En ninguna parte dice que tú dibujaste, compusiste o escribiste algo a mano. Si cambias un texto, que siga así. Si alguien pregunta cómo se hizo el juego: `../forms/ai-notes.es.md`.

| | De qué trata | Cuándo |
|---|---|---|
| 1 | Una mano de cartas que se resuelve leyendo | el día que sale la página |
| 2 | Por qué tener muchas luces ayuda y estorba | el día que sale la demo, martes 4 de mayo |
| 3 | Un chiste en dos idiomas | martes 29 de junio, dos semanas antes del estreno |

---

## Diario 1

**¿Qué parte de ella está actuando?**

Ella es Lumi. Trae cuatro cartas y una es la mala. Quien se queda con esa pierde un foco.

[IMAGEN: 01_point]

Acabas de pasar el dedo por las cuatro. En la segunda se le iluminó la boca. En la cuarta se le levantaron las antenas. Con las otras dos, nada.

Esta noche se saben dos cosas. Su boca actúa. Sus antenas son sinceras.

¿Cuál carta no tocas?

La cuarta. Cuando una parte de ella es sincera, se emociona con la carta mala, porque le encantaría que te la llevaras tú. Cuando una parte actúa, escoge cualquier carta inofensiva y hace su numerito con esa. O sea que la segunda es segura. Tómala y vas a ver que ella necesita un minuto.

En el primer borrador de las reglas su boca MENTÍA. Esa palabra enredaba todo. Cuando alguien te miente, piensas que la verdad es lo contrario, y entre cuatro cartas no hay ningún contrario. Ahora el papel de la mesa dice ACTÚA. Quiere decir: a esta parte no le hagas caso, mira las demás.

Mañana se pone a ensayar, y entonces ya no es nada más la boca. O sea que lo fácil dura exactamente una noche.

Te pregunto algo: cuando alguien que conoces está fingiendo, ¿en qué se le nota? ¿En las manos? ¿En las cejas? Le voy a leer todo a Lumi. No va a hacer caso.

---

## Diario 2

**La luz te salva y te complica**

Tu salud cuelga de un cable arriba de la mesa y está hecha de focos. Cuando pierdes una mano, Lumi los va apagando a besos. Si ya no queda ninguno, la noche vuelve a empezar.

Entonces conviene tener muchos. El detalle es que Lumi necesita luz para actuar.

[IMAGEN: el mismo momento con siete, cuatro y dos focos]

Con tres focos o menos, solo actúa la boca. A lo demás le puedes creer.

Con cuatro o cinco, la boca y otra parte.

Con seis, siete u ocho, la boca y dos más. Ya es casi toda ella.

Hay un programita que juega solo, miles de manos seguidas, para ver si las reglas aguantan. Una versión toma cartas sin mirar y gana 56 de cada 100. Otra tiene un plan: nunca tomar la carta que a ella la emociona. Con cuatro o cinco focos gana unas 80. Le enciendes los demás, no le cambias nada más, y gana 43. Le iría mejor con los ojos cerrados.

O sea que el plan que sirve a media luz falla con todo encendido. Casi todo el juego es darte cuenta de cuándo hay que cambiarlo.

Y si se pone difícil, pon el dedo en uno de tus propios focos y no lo sueltes hasta que se apague. Ese foco ya no vuelve. A cambio, en esa carta todo lo que ella te muestra es cierto.

La demo sale hoy. Es gratis y dura más o menos media hora. Cuéntame con cuántos focos terminaste, y si alguno lo apagaste tú.

---

## Diario 3

**El chiste del recibo de la luz**

La primera noche Lumi se va con una de tus cucharas y con tu recibo de la luz. Si le explicas qué es, te corrige:

"Es una carta de la LUZ. Y tú nunca le contestaste."

En inglés dice "It's a letter from the LIGHT" y da risa porque es una polilla. En español da más risa porque tiene razón. Aquí nadie paga la electricidad. Pagamos la luz. Se fue la luz, ya volvió la luz, la luz vino carísima.

[IMAGEN: Lumi con el recibo]

El juego está en los dos idiomas desde el principio, y la regla fue traducir el chiste, no las palabras. A veces cada idioma se fue por su lado.

En inglés te dice "lampy". En español, "lamparita". En Buenos Aires una lamparita es además un foco, así que allá el apodo salió más sincero de lo que ella quería.

Hay un logro por ganar una mano con una sola luz encendida. En inglés se llama "Mood Lighting", luz de ambiente. En español se llama "A media luz", como el tango.

Y luego está la cosa que Lumi besa. Foco, bombillo, bombilla, ampolleta, lamparita. El juego dice foco porque había que escoger. Si en tu casa se dice de otra manera, ella lo besa igual.

Cuéntame cómo le dicen donde vives. A ver cuántas palabras juntamos antes del 13 de julio, que es cuando sale el juego.

---

## Dos de reserva

**Las bocas que dibujaron.** Después del estreno. Pide imágenes de la boca de la tercera noche y enseña diez, con permiso y con el nombre de cada quien si lo quieren. No hace falta más, las imágenes trabajan solas.

**Qué hicieron las herramientas y qué hizo una persona.** Solo si mucha gente pregunta, y con calma: qué salió de las herramientas, qué se tiró, qué se cambió a mano, una imagen de antes y después. Sin defenderse y sin dar clase.

---

**Los números del diario 2** se midieron el 26 de diciembre de 2026 con `node tools/ladder.ts 400`. Si cambian las reglas, hay que medirlos otra vez.
