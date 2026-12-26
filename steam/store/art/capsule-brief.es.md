# Portada: instrucciones para quien la ilustre

*Manda todo lo que está arriba de la línea "Para ti". Lo de abajo es solo tuyo.*

**El juego.** MOTH GIRL BLACKOUT es una comedia de cartas, chiquita, para Steam. Lumi, una mujer polilla de 26 años, entra por tu ventana a las 3 de la mañana, saluda a tu lámpara y reparte. No sabe disimular. Cuando pierdes, te apaga los focos a besos. El tono: con la luz encendida, un encanto; a oscuras, la verdad. Primero da risa, después inquieta un poquito. Terror, nunca.

## La imagen

Lumi se asoma por una ventana oscura. A la izquierda, a la altura de sus ojos, cuelga un foco sin pantalla que le ilumina la cara desde ahí. Sostiene un abanico de cartas violeta oscuro delante de la boca. **Mira el foco, no a nosotros**, y las antenas también apuntan hacia él. Atrás está la luna, grande y fría, y ella le da la espalda. Ese es el chiste de todo el juego: el foco, los ojos, la luna ignorada.

- La parte de abajo de la cara va detrás de las cartas en todas las versiones. Es importante para la historia.
- Los ojos y las antenas son las formas más fuertes. Las alas la enmarcan y se pueden salir del cuadro.
- Una sola fuente de luz. Lo que el foco no toca se hunde en violeta oscuro.
- El foco va en su propia capa. En las versiones con título, la O encendida ocupa su lugar: ella mira el título como si fuera la lámpara.

**Lumi:** cara de adulta, manos de adulta, alta. Pelo largo color menta pálida con sombras en negro de tinta. Ojos rosa fuerte con una espiral, un lunar, un broche negro en forma de media luna. Antenas grandes de plumas, rosa fuerte. Alas entre crema y verde pálido, un punto negro dentro de un anillo rosa, colas largas que se enroscan. Vestido negro largo, forro rosa, cintura con cordones, cuello y puños de encaje blanco grisáceo, un listón rosa con un cascabel dorado. Todo cerrado.

**Estilo:** línea de tinta suelta y dispareja, negros llenos, color plano, casi nada difuminado.

## Colores

| Cuánto | Colores |
|---|---|
| 60% oscuro | `#0b0712` tinta, `#1a1033` noche, `#4b2a86` violeta |
| 25% pálido | `#dfe5c8` menta, `#fff3dc` crema |
| 10% ruidoso | `#ff3d8b` ojos y antenas, `#ff2f6e` labial |
| 5% cálido | `#ffc861`, solo el foco y lo que toca |

## Lo que se tiene que entender en chiquito

| Ancho | Se tiene que reconocer |
|---|---|
| 120 píxeles, la portada chica | el título en dos líneas, nada más |
| 230 a 300 píxeles, tu imagen en una lista | título, dos ojos rosas, un foco amarillo |
| 460 píxeles | las cartas, las antenas, la mirada hacia el foco |

**El título ya está listo.** Es el del juego: `MOTH GIRL` en rosa arriba de `BLACKOUT` en crema, letras góticas, y la O es un foco encendido con alas de polilla atrás. Lo probamos a 120 píxeles y se lee. Te lo damos en SVG y en PNG transparente, encendido y apagado. Déjale un lugar tranquilo y oscuro: la mitad izquierda de la imagen horizontal, el tercio de abajo de la vertical.

## Lo que necesitamos de vuelta

| Pieza | Tamaño para pintar | Para qué |
|---|---|---|
| 1. Horizontal, **sin título adentro** | 3840 x 1240, todo lo importante dentro del centro, 860 x 380 | *library hero*, encabezado de eventos |
| 2. La misma imagen, más cerrada | 2464 x 1412, Lumi a la derecha, lugar para el título a la izquierda | *main* 1232 x 706, *header* y *library header* 920 x 430, portada de eventos 800 x 450 |
| 3. Vertical | 1800 x 2700, cara en la mitad de arriba, lugar para el título abajo | *library* 600 x 900, *vertical* 748 x 896 |

Capas (PSD o KRA): fondo, luna, Lumi, cartas y manos, foco, resplandor del foco. Los tamaños los recortamos nosotros.

**Esto lo hacemos nosotros con el título:** la portada chica (462 x 174; Steam la reduce a 184 x 69 y 120 x 45), el *library logo* (PNG transparente, 1280 de ancho) y el icono (icono de la app 184 x 184 JPG, acceso directo 256 x 256).

## Por favor, esto no

- Ningún otro texto: ni frases de prensa, ni premios, ni fechas, ni flechas. Steam lo rechaza.
- Sin sangre, sin dientes amenazantes, sin más piel que cara, cuello y manos.
- Que nadie la confunda con una niña, ni en el tamaño más chico.
- Sin botellas, copas, cigarros, fichas de póker, vitrales, cruces ni costuras en el vestido.
- Nada sacado de un personaje o un juego que ya exista.
- Sin IA generativa, tampoco para un boceto.

**Lo que te damos:** el título, imágenes grandes de Lumi tomadas del juego, el cuarto, la ventana, dos cartas, cinco capturas y respuesta en menos de un día.

---

# Para ti

**Antes de mandarlo:** alguien tiene que guardar el título como archivos, en SVG y en PNG transparente, encendido y apagado. Hoy lo dibuja el propio código del juego (`src/ui/logo.ts`; se ve en la página de prueba `lab-logo.html`).

## Precio y tiempo

- **Entre 400 y 1,000 dólares** por el paquete completo es justo para alguien con experiencia en portadas de juegos. Nuestro título ya está listo, así que la mitad baja de ese rango es un buen punto de partida. Los especialistas conocidos cobran hasta 5,000.
- Por menos de 150, cuidado. Pide ver el boceto y las capas.
- De dos a cuatro semanas.
- Paga en tres partes: al empezar, después del boceto a color y al final.
- Tres vueltas: tres bocetos chicos; un boceto a color, visto a 230 y a 460 píxeles; la versión final.
- Por escrito, basta un correo: todos los derechos para usarla en el juego, las tiendas y la publicidad, en todo el mundo y para siempre; quien la pintó puede mostrarla cuando nuestra página sea pública; su nombre en los créditos como lo pida; sin IA generativa.

Dónde buscar: portafolios con las palabras "game cover", "key art" o "capsule art". O escribe a gente que hace juegos chicos con portadas que te gusten y pregunta quién las pintó.

¿No hay presupuesto? Entonces la portada se arma con las imágenes del juego. Funciona, y el aviso de IA ya lo cubre.

## Primer mensaje

> ¡Hola! Busco a alguien que pinte la portada de Steam para una comedia de cartas chiquita, sobre una mujer polilla que se mete a tu casa por la lámpara. Son dos pinturas, una horizontal y una vertical. El título ya existe. Las instrucciones van adjuntas, es una página. Presupuesto: [CANTIDAD] dólares. Tiempo: [SEMANAS] semanas.
>
> Antes de que sigas leyendo: las imágenes de adentro del juego se hicieron con herramientas de IA, y la página de la tienda lo dice. La portada quiero que la pinte una persona, o sea tú. Si no trabajas en proyectos así, lo entiendo perfecto y con un "no" basta.
>
> Si te interesa: ¿tienes tiempo en [MES], y cuál de tus portadas se parece más a esto?
