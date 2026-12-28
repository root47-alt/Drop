# Soporte, líneas legales, EULA, privacidad

Esto no es asesoría legal. Aquí está lo que pide Valve y lo que necesita un juego chico.

---

## 1. Contacto de soporte

Steam quiere una forma pública de encontrarte: un correo, un teléfono o un sitio web. Con una basta.

- Correo: [CORREO DE SOPORTE]
- Sitio web: [SITIO WEB, OPCIONAL]
- Teléfono: vacío

Crea un correo **nuevo** para esto, por ejemplo con el nombre del juego. La dirección es pública. Que no lleve tu nombre y que no sea la misma del banco.

Respuesta automática para ese correo:

> Hola, gracias por escribir. Este buzón lo lee una sola persona, así que la respuesta puede tardar unos días. Si el juego no abre, cuéntame qué versión de Windows tienes y qué ves en la pantalla. Si quieres tu dinero de vuelta, eso lo hace Steam: help.steampowered.com. Si Lumi se llevó una de tus lámparas, no es un error del juego.

---

## 2. Nombres en la página

- Desarrollador: [NOMBRE DEL ESTUDIO]
- Editor: [NOMBRE DEL ESTUDIO], el mismo

Los dos los ve todo el mundo. Aquí se puede usar un nombre de estudio. El nombre legal de tus papeles solo va en el contrato, los impuestos y el banco.

En dos textos vas a encontrar [CARPETA DEL ESTUDIO]. Es el nombre del estudio sin espacios ni acentos, igual que en `electron/config.cjs`.

---

## 3. Líneas legales

Edit Store Page > Basic Info > Legal Lines. Texto simple, sin enlaces y sin EULA.

En inglés:

> © 2027 [STUDIO NAME]. All music was made for this game. Instruments: VCSL and VSCO 2 Community Edition by Versilian Studios (CC0), MuseScore_General and FluidR3 (MIT License). Fonts: Caveat Brush, Grenze Gotisch, Itim, Londrina Solid, Long Cang, New Rocker, Reggae One, RocknRoll One, Yomogi, Yusei Magic, ZCOOL KuaiLe and ZCOOL QingKe HuangYou (SIL Open Font License 1.1).

En español:

> © 2027 [NOMBRE DEL ESTUDIO]. Toda la música se hizo para este juego. Instrumentos: VCSL y VSCO 2 Community Edition de Versilian Studios (CC0), MuseScore_General y FluidR3 (licencia MIT). Tipografías: Caveat Brush, Grenze Gotisch, Itim, Londrina Solid, Long Cang, New Rocker, Reggae One, RocknRoll One, Yomogi, Yusei Magic, ZCOOL KuaiLe y ZCOOL QingKe HuangYou (SIL Open Font License 1.1).

Siete de estas tipografías son solo para chino y japonés: Long Cang, Reggae One, RocknRoll One, Yomogi, Yusei Magic y las dos ZCOOL. Si esos idiomas salen del programa, y sus tipografías también, quita los siete nombres de las dos líneas.

Los textos completos de las licencias también tienen que ir en la carpeta del juego. El paquete para Steam ya los trae. Abre la carpeta una vez y mira:
- [ ] `LICENSES.txt`: Electron, la parte que habla con Steam, las tipografías, los instrumentos
- [ ] `LICENSES.chromium.html`: el navegador que va dentro del programa

---

## 4. EULA: no hace falta

Deja vacío App Admin > Installation > EULA.

Por qué:
1. Quien compra ya aceptó el Acuerdo de Suscriptor a Steam. Ese acuerdo le permite usar el juego de forma personal y no comercial. Esa es la licencia.
2. Valve solo la pide "si tu juego tiene una EULA". Nadie está obligado a tenerla.
3. Una EULA propia sirve cuando hay cuentas, juego en línea, compras adentro o contenido que la gente comparte. Aquí no hay nada de eso.
4. Pondría una pared de texto legal delante de un juego que empieza con un golpecito en la ventana.

Hay algo que el acuerdo de Steam no cubre: los videos y transmisiones que ganan dinero. Ese permiso está escrito en `../launch/press-kit.es.md`.

Te haría falta una si algún día agregas mods, marcadores en línea o un editor. Entonces pregunta a un abogado.

---

## 5. Privacidad

**Versión corta**, para un sitio web, un mensaje fijado o la respuesta a un correo:

> El juego no recopila nada y no se conecta a internet. La boca que dibujas y todo lo demás que haces en él se guarda en tu computadora y, si la usas, en la nube de tu cuenta de Steam.

La versión larga es `privacy.es.txt`. No encontramos ningún campo de Steam que la pida. Guárdala para tu sitio web y para otras tiendas; algunas exigen un enlace.

Esto solo es cierto mientras nadie agregue estadísticas, reportes de fallas o marcadores en línea. Pregunta antes de aceptar una herramienta que "nada más cuenta jugadores". Steam ya te da números sin nombres.

- [ ] Juega diez minutos con el Wi-Fi apagado. Todo tiene que funcionar.
- [ ] Quien arma la versión final confirma que bloquea las conexiones hacia afuera. El programa del 28 de diciembre lo hace: solo se pueden cargar sus propios archivos (`electron/main.cjs`). La demo tiene un botón que abre la página de la tienda, en Steam o en el navegador.

---

## 6. El nombre

"Blackout" es una palabra común, y en Steam ya hay por lo menos otro juego de cartas que la usa. Antes de pagar:

- [ ] Busca el título completo en Steam.
- [ ] Busca el título completo en la web, entre comillas.
- [ ] Mira en el buscador de marcas de tu país, que es gratis, y en la Global Brand Database de la OMPI.

Si el título completo está libre, adelante. Si aparece algo parecido, pregunta antes de seguir: después de la revisión de la página, solo Valve puede cambiar el nombre, y va a querer saber por qué.
