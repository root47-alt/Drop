# Ocho capturas, en este orden

**Reglas de Valve:** mínimo cinco, 1920 x 1080 o más, 16:9, imágenes reales del juego. Sin frases de venta encima, sin premios, sin nada pintado aparte. Marca al menos cinco como "apta para todas las edades"; las ocho nuestras lo son.

**Idioma.** Cada imagen va dos veces, en español y en inglés, tomada en el mismo momento. La interfaz se queda: los globos son la mitad del chiste. Sube primero la de inglés y luego suelta la de español encima de esa miniatura. El final del nombre le dice a Steam el idioma: `01_point_latam.png`. El mismo archivo puede entrar otra vez como `_spanish`.

**Orden.** En las listas y en la ventanita que sale al pasar el mouse se ven las primeras cuatro. Esas cuatro tienen que hacer todo el trabajo: qué haces, qué no tiene nadie más, cómo empieza y qué tan raro se pone.

---

**1 · Señala una carta** (`01_point`)
Noche 1. Cuatro cartas oscuras. La segunda tiene estampada una boca, la cuarta unas antenas, y a ella las antenas se le levantaron de golpe. La hoja de la izquierda dice que la boca ACTÚA y las antenas son REAL.
- ES: Tú mírame la boca. El resto de mí son MUEBLES.
- EN: Just watch my mouth. The rest of me is FURNITURE.

*Por qué va primero:* quien mira tres segundos ya puede resolver esta mano. O sea que ya jugó.

**2 · Dibújale la boca** (`02_mouth`)
Noche 3. Su cara llena la pantalla, hay medio zigzag dibujado y ella tiene las mejillas rojas. Abajo se va acabando el labial.
- ES: Dibújale la boca.
- EN: Draw her mouth.

*Por qué:* a esta nadie le pasa de largo. Tómala con la línea a medias, para que se note que hay una mano dibujando.

**3 · Dos ojos** (`03_window`)
El primer minuto. Un cuarto oscuro, una lámpara y dos ojos afuera, en un sexto piso. Dos papelitos para elegir.
- ES: Abrir la ventana / Fingir que duermes
- EN: Open the window / Pretend to sleep

*Por qué:* cuenta de qué va sin explicar nada, y da un respiro entre dos imágenes ruidosas.

**4 · Desde el techo** (`04_ceiling`)
Noche 4. De cabeza, con los ojos muy abiertos.
- ES: ¿Qué DÍA es hoy?
- EN: What DAY is it?

*Por qué:* enseña que las noches no son iguales. En la ventanita es la última, así que le toca el mejor chiste.

**5 · Lo que era cierto** (`05_sheet`)
Una mano perdida en la noche 2. La hoja con cuatro sellos: ACTÚA, REAL, ACTÚA, REAL. Atrás, un foco recién apagado con un beso en el vidrio.
- ES: Solo quería ver si FUNCIONA. Ya no.
- EN: I was only checking that it WORKS. It doesn't.

*Por qué:* es la otra mitad de la regla. Para quien quiere saber si ahí hay un juego.

**6 · Tu teléfono** (`06_phone`)
La primera tarde, la página rosa. A la derecha, los tres papeles de la tarde: escribirle, ir a ver a Noa, cambiar un foco.
- ES: Esta es mi ÚNICA cuenta. No hay otra. Dejen de BUSCAR.
- EN: This is my ONLY account. There isn't another one. Stop LOOKING.

*Por qué:* se ve completamente distinta, y a quien ya le cayó bien le van a dar ganas de leer la otra cuenta.

**7 · Una respuesta sincera** (`07_truth`)
Ganaste la mano y elegiste "Verdad". Su respuesta escrita a mano; ella mira la lámpara.
- ES: un faro. me miraba cada diez segundos.
- EN: a lighthouse. it looked at me every ten seconds.

*Por qué:* es la primera que no da risa. Dice que atrás de los chistes hay algo.

**8 · La vela** (`08_candle`)
Noche 5, la ciudad a oscuras, una vela, sus cartas.

*Por qué va al final:* es la más tranquila y la más oscura. Si no se sube un fondo de página, Steam lo arma con la última captura. **Elige un momento en que las cartas le tapen la mitad de abajo de la cara.** Y no escribas en ningún lado por qué.

---

**De reserva:** las dos últimas cartas (noche 4), SIN LUZ, el mostrador de la tienda de lámparas, las tres voces en una sola pantalla.

**Estas no:** nada posterior a la quinta noche, ningún final y tampoco la pantalla del título. Valve quiere ver el juego, no el menú.

---

## Dónde están

Los finales de dirección funcionan en la versión de navegador para quien programa. Probado el 26 de diciembre de 2026, menos la 6, la 7 y la 8, porque esas imágenes todavía estaban en obra.

| N.º | Inicio | Después |
|---|---|---|
| 1 | `?jump=1&hand=2&seed=4&fast=1&lang=es` | puntero a 899 y luego a 1147, a la altura 715; esperar un segundo |
| 2 | `?jump=3&seed=8&lang=es` | avanzar hasta "Dibújale la boca."; dibujar de 850 a 1000, a la altura 560 a 630; no soltar |
| 3 | `?jump=0&seed=5&lang=es` | avanzar hasta los dos papelitos |
| 4 | `?jump=4&seed=5&lang=es` | avanzar |
| 5 | `?jump=2&hand=2&seed=8&lang=es` | perder la mano |
| 6 | la tarde después de la noche 1 | tocar los labios |
| 7 | `?jump=2&seed=5&lang=es` | ganar, "Verdad" y la pregunta por otra lámpara. Es una de varias y no sale siempre |
| 8 | `?jump=5&seed=5&lang=es` | la primera mano a la luz de la vela |

**Antes de subirlas**

- [ ] Sin puntero en la imagen, menos en la 1 y la 2.
- [ ] En el teléfono no queda ningún marco de foto vacío (número 6).
- [ ] En todas se ve que es una mujer adulta.
- [ ] En las de español no hay nada en inglés, salvo los nombres de sus cuentas.
- [ ] Vistas en un teléfono a la mitad del tamaño, las palabras todavía se leen.
