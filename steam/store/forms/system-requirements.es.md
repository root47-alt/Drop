# Requisitos del sistema

Lo que necesita quien compra el juego, listo para pegar. Menos el almacenamiento, todos los números son todavía una suposición. Edit Store Page > System Requirements. Un valor por campo. Primero llena los campos en inglés con `system-requirements.en.md` y luego los de español con este archivo.

Lo que está entre [CORCHETES] es una suposición hasta que alguien lo mida (última sección). Entonces pon el valor real y quita los corchetes.

## Windows, mínimo

- Requiere un procesador y un sistema operativo de 64 bits: **marcar**

| Campo | Texto para pegar |
|---|---|
| SO | Windows 10 de 64 bits |
| Procesador | [Cualquier procesador con dos núcleos, de 2015 en adelante] |
| Memoria | [4 GB de RAM] |
| Gráficos | [Intel HD Graphics 520 o algo más nuevo, con DirectX 11] |
| DirectX | Versión 11 |
| Red | vacío |
| Almacenamiento | 1 GB de espacio disponible |
| Tarjeta de sonido | vacío |
| Notas adicionales | Mouse, pantalla táctil o teclado. No hace falta internet para jugar. Una lámpara. |

## Windows, recomendado

| Campo | Texto para pegar |
|---|---|
| SO | Windows 11 de 64 bits |
| Procesador | [Cualquier procesador de 2017 en adelante] |
| Memoria | [8 GB de RAM] |
| Gráficos | [Intel UHD Graphics 620 o mejor] |
| DirectX | Versión 11 |
| Almacenamiento | 1 GB de espacio disponible |

Si el control funciona sin mouse (mira `../page/fields.es.md`, sección 7), agrega "o control" en las notas.

## macOS y Linux

Se dejan vacíos y sin marcar. Entregamos una versión para Windows. En Steam Deck y en Linux el juego se abre con Proton, el traductor de Steam. Valve prueba por su cuenta los juegos que ya salieron, primero los que más se juegan, y pone el resultado en la página. No tienes que pedirlo.

## Lo que hay que medir antes de publicar los números

- [ ] **Espacio.** Instala desde Steam, clic derecho en el juego > Propiedades > Archivos instalados. La versión para Windows del 26 de diciembre ocupaba unos 350 MB, y desde entonces sus imágenes y sonidos crecieron unos 16 MB. Con 1 GB queda lugar para actualizaciones.
- [ ] **Memoria.** Juega una partida completa, abre el Administrador de tareas y suma todas las entradas del juego. Hasta ahora solo se midió en Linux y sin tarjeta gráfica: unos 360 MB el programa vacío y unos 870 MB la versión anterior del juego a mitad de una noche.
- [ ] **Gráficos.** Consigue la laptop más débil que puedas y juega hasta tener los ocho sóquets con lámpara. Entonces baja el interruptor: es el momento más pesado para la computadora. En pantalla completa se tiene que sentir fluido. Esa laptop es el mínimo: copia a la tabla su procesador y su chip gráfico reales.
- [ ] **Un Windows 10 limpio.** Ábrelo en una computadora que nunca haya tenido el juego ni herramientas de programación.
- [ ] **Windows 11 con Smart App Control activado.** Windows puede rechazar programas sin firma digital, aunque vengan de Steam. Si pasa, no hiciste nada mal: toca decidir si se compra una firma.

Un mínimo demasiado alto pierde a unos cuantos compradores. Uno demasiado bajo trae reembolsos y reseñas enojadas. Si dudas, escribe la computadora en la que de verdad lo probaste.
