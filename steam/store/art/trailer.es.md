# Tráiler: 95 segundos del juego de verdad

Cada imagen es del juego mismo, y cada sonido también. Las palabras entre las imágenes están pintadas, grandes y pocas, para que lo entienda también quien lo ve en un teléfono y sin sonido.

Se hace con un solo comando por idioma y queda en `out/store/en` y `out/store/es`. Cómo funciona: [`tools/trailer/README.md`](../../../tools/trailer/README.md) (en inglés).

---

## Qué pasa

| Desde | Se ve | Las palabras |
|---|---|---|
| 0:00 | Tu ventana de noche. Ella entra y se esconde detrás de tus cartas | JUEGA CARTAS POR TUS LÁMPARAS. |
| 0:07 | Su abanico de cartas. Una no tiene dibujo | UNA CARTA LO APAGA TODO. |
| 0:12 | Su boca, sus ojos, sus antenas y sus alas cuelgan cada una un papelito en una carta. El puntero toma cada vez justo esa carta, y nunca pasa nada malo | TE DICE CUÁL ES. SU BOCA MIENTE. SUS OJOS TAMBIÉN. SUS ANTENAS MIENTEN. SUS ALAS MIENTEN. |
| 0:24 | Baja el interruptor, las lámparas se encienden una tras otra, el número crece. Falta poquito, y ella se ríe | Y BAJA EL INTERRUPTOR. |
| 0:33 | La siguiente ronda. Esta vez su boca dice la verdad. El puntero toma esa carta de todos modos: todo queda a oscuras | A VECES DICE LA VERDAD. |
| 0:44 | La tienda de Watt. Lámparas nuevas, y tres interruptores con números cada vez más grandes | COMPRA MÁS LÁMPARAS. 71 LÁMPARAS. 16 REGLAS DE LA CASA. UNA POLILLA. |
| 1:01 | Un labial le dibuja una línea chueca en la cara. Así juega después en la mesa | DIBÚJALE LA BOCA. |
| 1:11 | Ocho finales, medio segundo cada uno | 14 FINALES. |
| 1:15 | El último interruptor. El número más grande. Ella se cae | SE QUEDA DORMIDA A MEDIA PALA |
| 1:26 | El título. El puntero jala el cordón con el papelito "no jalar". Negro, y dos ojos | |

La película en inglés tiene las mismas imágenes, cuadro por cuadro, jugadas en el juego en inglés. Sus palabras están en `tools/trailer/films/words.json`.

## Por qué en este orden

- Steam reproduce los primeros segundos sin que nadie se lo pida, y muchas veces sin sonido. Por eso no hay logotipo ni nombre del estudio, y a los siete segundos todos saben qué es esto: cartas, lámparas, y alguien que juega por ellas.
- Después, el tráiler enseña el juego. Cuatro mentiras seguidas dan risa, y a la quinta no es mentira. Quien ya vio eso entiende por qué uno lo piensa dos veces antes de tomar una carta.
- Luego muestra cuánto hay, rápido.
- El chiste del cordón no se inventó para el tráiler. El título del juego de verdad hace eso.

**No sale:** precios, citas, promesas, "próximamente". Ocho de los finales pasan volando, y nadie alcanza a leerlos.

---

## Tres versiones

| Archivo | Para |
|---|---|
| `trailer_steam_es.mp4` | Steam. No pide nada, porque el botón de la lista de deseados está justo al lado |
| `trailer_wishlist_es.mp4` | cualquier otro lugar hasta el lanzamiento. Al final dice AGRÉGALO A TU LISTA. |
| `trailer_out_now_es.mp4` | cualquier otro lugar desde el día del lanzamiento. Al final dice ¡YA SALIÓ! |

Los que están en inglés terminan en `_en`.

## Cuatro películas cortas para teléfonos

Verticales, 1080 x 1920, sin más palabras que las del juego. Cuándo publicar cada una: [`../launch/posts.es.md`](../launch/posts.es.md).

| Archivo | Qué pasa |
|---|---|
| `phone_a_follow_the_liar` | su boca señala una carta, el puntero la toma, y no pasa nada malo |
| `phone_b_one_word` | la carta oscura, se va la luz, dos palabras para elegir. Termina antes de la respuesta |
| `phone_c_the_switch` | el interruptor, las lámparas una tras otra, el número. Solo sirve con sonido |
| `phone_d_her_mouth` | la línea chueca, y la cara que pone al verla. Esta es la que la gente se va a mandar |

---

## Subirlo a Steam

- En Steamworks es un solo tráiler con dos idiomas. Sube primero el archivo en inglés. El de español va en "Advanced Settings", una vez para español de Latinoamérica y otra para español de España.
- Categoría "Gameplay". Marca "Visible on Store" y publica la página. Steam tarda unas horas en convertirlo.
- Como imagen fija toma un cuadro cerca de 0:16, cuando su boca acaba de colgar el papelito en una carta. Sin nada pintado encima.
- Del primer tráiler, Steam corta seis segundos sueltos para sus vistas pequeñas. Por eso casi ningún segundo es solo texto.

**Antes de eso**

- [ ] Míralo una vez sin sonido, en un teléfono, con el brazo estirado.
- [ ] Escúchalo una vez con buenos audífonos. El volumen solo lo ha revisado una computadora.
- [ ] Enséñaselo a alguien que no sepa nada y pregúntale: "¿Qué se hace en este juego?" En la respuesta debería haber una carta, una mentira y una lámpara.
- [ ] 71 lámparas, 16 reglas de la casa y 14 finales siguen siendo los números correctos.
- [ ] Nada en inglés en la película en español, aparte del título.
