# Soporte, nombres, líneas legales, EULA, privacidad

Lo que pide Valve y lo que necesita un juego chico. Las secciones 1 a 3 tienen textos para pegar. La sección 6 se hace primero, antes de pagar la cuota. Nada de esto es asesoría legal.

---

## 1. Contacto de soporte

Steam quiere una forma pública de encontrarte: un correo, un teléfono o un sitio web. Con una basta.

- Correo: [CORREO DE SOPORTE]
- Sitio web: [SITIO WEB, OPCIONAL]
- Teléfono: déjalo vacío

Crea un correo **nuevo** para esto, por ejemplo con el nombre del juego. Todo el mundo puede ver la dirección. Que no lleve tu nombre y que no sea la misma que tiene tu banco.

Respuesta automática para ese correo:

> Hola, gracias por escribir. Este buzón lo lee una sola persona, así que la respuesta puede tardar unos días. Si el juego no abre, cuéntame qué versión de Windows tienes y qué ves en la pantalla. Si quieres tu dinero de vuelta, eso lo hace Steam: help.steampowered.com. Si Lumi se llevó una de tus lámparas, no es un error del juego.

---

## 2. Nombres en la página

- Desarrollador: [NOMBRE DEL ESTUDIO]
- Editor: [NOMBRE DEL ESTUDIO], el mismo

Los dos los ve todo el mundo. Aquí se puede usar un nombre de estudio. El nombre legal de tus papeles solo va en el contrato, los impuestos y el banco.

En dos textos vas a encontrar [CARPETA DEL ESTUDIO]. Es el nombre del estudio sin espacios ni acentos. Quien arma el juego lo escribió en `electron/config.cjs`, y aquí tiene que ir igual.

---

## 3. Líneas legales

Edit Store Page > Basic Info > Legal Lines. Texto simple, sin enlaces y sin EULA.

En inglés:

> © 2027 [STUDIO NAME]. All music was made for this game. Instruments: VCSL and VSCO 2 Community Edition by Versilian Studios (CC0), MuseScore_General and FluidR3 (MIT License). Fonts: Caveat Brush, Grenze Gotisch, Itim, Londrina Solid, Long Cang, Reggae One, RocknRoll One, Yomogi, Yusei Magic, ZCOOL KuaiLe and ZCOOL QingKe HuangYou (SIL Open Font License 1.1).

En español:

> © 2027 [NOMBRE DEL ESTUDIO]. Toda la música se hizo para este juego. Instrumentos: VCSL y VSCO 2 Community Edition de Versilian Studios (CC0), MuseScore_General y FluidR3 (licencia MIT). Tipografías: Caveat Brush, Grenze Gotisch, Itim, Londrina Solid, Long Cang, Reggae One, RocknRoll One, Yomogi, Yusei Magic, ZCOOL KuaiLe y ZCOOL QingKe HuangYou (SIL Open Font License 1.1).

Siete de estas tipografías son solo para chino y japonés: Long Cang, Reggae One, RocknRoll One, Yomogi, Yusei Magic y las dos ZCOOL. Si esos idiomas salen del programa, y sus tipografías también, quita los siete nombres de las dos líneas.

Los textos completos de las licencias también tienen que ir en la carpeta del juego. El paquete para Steam ya los trae. Abre la carpeta una vez y mira:
- [ ] `LICENSES.txt`: Electron, la parte que habla con Steam, las tipografías, los instrumentos
- [ ] `LICENSES.chromium.html`: el navegador que va dentro del programa

---

## 4. EULA: no hace falta

Una EULA es un contrato de licencia propio. Deja vacío App Admin > Installation > EULA. Valve no la exige, y quien compra ya aceptó el Acuerdo de Suscriptor a Steam, que le permite usar el juego de forma personal y no comercial.

Te va a hacer falta una si algún día agregas cuentas, compras dentro del juego, mods o tablas de posiciones en línea. Entonces pregúntale a un abogado.

Hay algo que el acuerdo de Steam no cubre: los videos y transmisiones que ganan dinero. Ese permiso está escrito en `../launch/press-kit.es.md`.

---

## 5. Privacidad

**Versión corta**, para un sitio web, un mensaje fijado o la respuesta a un correo:

> El juego no recopila nada y no se conecta a internet. La boca que dibujas y todo lo demás que haces en él se guarda en tu computadora y, si la usas, en la nube de tu cuenta de Steam.

La versión larga es `privacy.es.txt`. No encontramos ningún campo de Steam que la pida. Guárdala para tu sitio web y para otras tiendas; algunas exigen un enlace.

Esto solo es cierto mientras nadie agregue estadísticas, reportes de fallas o tablas de posiciones en línea. Pregunta antes de aceptar una herramienta que "nada más cuenta jugadores". Steam ya te da números sin nombres.

- [ ] Juega diez minutos sin internet. Todo tiene que funcionar.
- [ ] Quien arma el juego confirma que la versión final bloquea las conexiones hacia afuera. La del 28 de diciembre lo hace: solo se pueden cargar sus propios archivos (`electron/main/page.cjs`). La demo tiene un botón que abre la página de la tienda, en Steam o en el navegador.

---

## 6. El nombre

"Blackout" es una palabra común, y en Steam ya hay por lo menos otro juego de cartas que la usa. Antes de pagar la cuota:

- [ ] Busca el título completo en Steam.
- [ ] Busca el título completo en la web, entre comillas.
- [ ] Búscalo también en el registro de marcas de tu país, que es gratis, y en la Global Brand Database de la OMPI.

Si el título completo está libre, adelante. Si aparece algo muy parecido, asesórate antes de pagar. Después de la revisión de la página, solo Valve puede cambiar el nombre, y va a querer saber por qué.
