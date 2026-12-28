import { t } from '../content/t.ts';

/** Every word of the title, the pause sheet, the options and the album. Paper is always true. Her mouth may show off, her handwriting may not. */
export const M = {
  // ---- the keys, where they have a name
  keyOk: t('Enter', 'Enter'), keyLight: t('Space', 'Espacio'), keyBack: t('Backspace', 'Retroceso'), skip: t('Skip', 'Saltar'), really: t('Really? Once more', '¿De verdad? Otra vez'), toAlbum: t('Back to the album', 'Volver al álbum'),
  // ---- what was said tonight, on a roll of paper. The three headings are in her hand, so they are true
  said: t('What did she say?', '¿Qué dijo?'), rollHead: t('everything we said tonight. word for word.', 'todo lo que nos dijimos esta noche. palabra por palabra.'), rollMore: t('the rest is in the bathroom.', 'lo demás está en el baño.'), rollNone: t('nothing yet. give me a minute.', 'todavía nada. dame un minuto.'),
  // ---- the lipstick in your hand
  mouthHere: t('Draw her mouth. Or take one with the arrows.', 'Dibújale la boca. O elige una con las flechas.'), mouthKeys: t('Choose a mouth. With a mouse you can draw your own.', 'Elige una boca. Con el mouse puedes dibujar la tuya.'), inAlbum: t('In the album', 'En el álbum'),
  // ---- a picture to keep: the same words under every picture
  save: t('Save picture', 'Guardar imagen'), saving: t('One moment', 'Un momento'), saved1: t('Saved', 'Guardada'), inDown: t('In your downloads', 'En tus descargas'), inPics: t('Pictures, Moth Girl Blackout', 'Imágenes, Moth Girl Blackout'), openPics: t('Open the folder', 'Abrir la carpeta'), failed: t('That did not work', 'No se pudo'),
  // ---- title
  cont: t('Continue', 'Continuar'), contSub: t('Night {n}, {k} lights', 'Noche {n}, {k} luces'), contSub1: t('Night {n}, 1 light', 'Noche {n}, 1 luz'), contFirst: t('The first visit', 'La primera visita'), contEndless: t('Insomnia, night {n}, {k} lights', 'Insomnio, noche {n}, {k} luces'), contEndless1: t('Insomnia, night {n}, 1 light', 'Insomnio, noche {n}, 1 luz'),
  first: t('Play', 'Jugar'), newWeek: t('New week', 'Semana nueva'), again: t('Again, but she remembers', 'Otra vez, pero se acuerda'), insomnia: t('Insomnia', 'Insomnio'), insomniaBest: t('Best: night {n}', 'Récord: noche {n}'), insomniaNew: t('Nights without an end', 'Noches sin final'), /** On its last card. */ sleepless: t('Again', 'Otra vez'), sleeplessSub: t('From night 1', 'Desde la noche 1'),
  album: t('Album', 'Álbum'), options: t('Options', 'Opciones'), credits: t('Credits', 'Créditos'), quit: t('Quit', 'Salir'), quitNow: t('Quit anyway', 'Salir de todos modos'),
  tag: t('do not pull', 'no jalar'), me: t('me', 'yo'),
  over: t('Night {n} is still on the table.', 'La noche {n} sigue sobre la mesa.'), overSub: t('If you start now, it is gone.', 'Si empiezas ahora, se pierde.'), overYes: t('Start over', 'Empezar'), overNo: t('Keep it', 'Dejarla'),
  // ---- before the very first evening
  before: t('Before she gets here', 'Antes de que llegue'), flash: t('Flashes', 'Destellos'), flashSub: t('Lights flicker and go out.', 'Las luces parpadean y se apagan.'), shake: t('Screen shake', 'Sacudidas de pantalla'), shakeSub: t('She bumps into things.', 'Ella choca con las cosas.'), phones: t('Headphones are nice.', 'Mejor con audífonos.'), later: t('You can change all of this later.', 'Todo esto se puede cambiar luego.'), go: t('Open the window', 'Abrir la ventana'),
  on: t('on', 'sí'), off: t('off', 'no'),
  // ---- pause
  pause: t('Pause', 'Pausa'), pauseSub: t('She is holding her breath.', 'Ella aguanta la respiración.'), where: t('Night {n}, hand {k}', 'Noche {n}, mano {k}'), whereEve: t('The evening after night {n}', 'La tarde después de la noche {n}'), whereEndless: t('Insomnia. Night {n}, hand {k}', 'Insomnio. Noche {n}, mano {k}'), resume: t('Continue', 'Continuar'), rules: t('Rules', 'Reglas'), toTitle: t('Back to title', 'Volver al inicio'), saved: t('Saved after every hand. The hand you are in starts over.', 'Se guarda después de cada mano. La mano que estás jugando vuelve a empezar.'), leave: t('Leave the table?', '¿Dejar la mesa?'), leaveYes: t('Leave', 'Dejarla'), leaveNo: t('Stay', 'Quedarme'),
  /* White paper is always true: in a scene or on the phone there is no hand that could start over. */ savedNight: t('Saved. This night starts over.', 'Está guardado. Esta noche vuelve a empezar.'), leavePhone: t('Put the phone down?', '¿Soltar el teléfono?'), leavePhoneYes: t('Put it down', 'Soltarlo'), savedEve: t('Saved. This evening starts over.', 'Está guardado. Esta tarde vuelve a empezar.'), leaveWindow: t('Leave the window?', '¿Dejar la ventana?'), savedWindow: t('Saved. It will still be 3:04.', 'Está guardado. Seguirán siendo las 3:04.'), whereShop: t('Insomnia. After night {n}', 'Insomnio. Después de la noche {n}'),
  // ---- options
  noteVoice: t('please leave my voice on', 'no me bajes la voz'), /** Her voice is at zero. */ noteMute: t('i heard that', 'eso lo oí'), /** Next to the key that hurries everything along while it is held. */ rush: t('Hold it down and she hurries.', 'Mantenlo presionado y ella se apura.'),
  language: t('Language', 'Idioma'), master: t('Everything', 'Todo'), music: t('Music', 'Música'), sfx: t('Sounds', 'Sonidos'), voice: t('Her voice', 'Su voz'), amb: t('The room', 'El cuarto'),
  text: t('Text speed', 'Texto'), slow: t('slow', 'lento'), normal: t('normal', 'normal'), fast: t('fast', 'rápido'), once: t('at once', 'ya'), auto: t('Text goes on by itself', 'El texto avanza solo'), full: t('Full screen', 'Pantalla completa'),
  hold: t('Hold a bulb', 'Sostener un foco'), hold6: t('0.6 s', '0.6 s'), hold3: t('0.3 s', '0.3 s'), hold0: t('just a click', 'solo un clic'), sample: t('She speaks at this speed.', 'Ella habla a esta velocidad.'),
  erase: t('Erase everything', 'Borrar todo'), erase1: t('Erase every night, every ending and every mouth?', '¿Borrar todas las noches, los finales y las bocas?'), erase2: t('She will not know you.\nErase it all?', 'Ella no te va a reconocer.\n¿Borrar todo?'), eraseYes: t('Erase', 'Borrar'), eraseYes2: t('Yes, all of it', 'Sí, todo'), eraseNo: t('Keep it', 'Conservar'), back: t('Back', 'Volver'),
  // ---- rules, one page. Has to agree with the lessons in strings.ts
  rPairs: t('Take a card from her. Lay down pairs. Then she takes one from you.', 'Toma una carta de ella. Baja las parejas. Luego ella toma una tuya.'),
  rBlackout: t('One card has no pair: the BLACKOUT. Whoever is left with it loses the hand.', 'Una carta no tiene pareja: el APAGÓN. Quien se queda con él pierde la mano.'),
  rLose: t('If you lose, she puts out lights. One more for each time the BLACKOUT came back to you.', 'Si pierdes, ella apaga luces. Una más por cada vez que el APAGÓN volvió a ti.'),
  rReal: t('A part that is REAL perks up at the BLACKOUT.', 'Una parte REAL se anima con el APAGÓN.'),
  rActing: t('A part that is ACTING perks up at a harmless card.', 'Una parte que ACTÚA se anima con otra carta.'),
  rCovered: t('One part is covered: one fewer.', 'Una parte está tapada: una menos.'),
  // ---- page two. What is still to come is only hinted at
  rMore: t('Small print', 'Letra chica'), /** Once, at the menu button, after the first hand that was lost. */ rulesHere: t('The rules are in here.', 'Aquí están las reglas.'), rLater: t('Later.', 'Más adelante.'),
  rCalled: t('Take a card that a lie points at: CALLED IT! 1 dust for every lie.', 'Toma una carta señalada por una mentira: ¡LO SABÍA! 1 de polvo por cada mentira.'),
  rMoves: t('The part you caught is REAL for the rest of the hand. The lie moves to another part.', 'La parte que atrapaste es REAL el resto de la mano. La mentira se pasa a otra.'),
  rShuffle: t('She shuffles before you draw. Watch her, not the cards.', 'Baraja antes de que elijas. Mírala a ella, no a las cartas.'),
  rLift: t('When the BLACKOUT is yours, lift a card. She loves what sticks out.', 'Si el APAGÓN es tuyo, levanta una carta. Le encanta lo que sobresale.'),
  rHold: t('She has a page about YOU, and she always does what it says.', 'Tiene una hoja sobre TI, y siempre hace lo que dice ahí.'), rLearns: t('She corrects it after what she has seen.', 'La corrige según lo que vio.'),
  rKiss: t('A kiss on a bulb: she takes it if you lose.', 'Un beso en un foco: se lo queda si pierdes.'),
  rDouble: t('DOUBLE: one more light at stake, one more prize.', 'DOBLE: una luz más en juego, un premio más.'),
  rPrize: t('Win, and pick a prize: a Truth, a Dare or dust from her wings.', 'Si ganas, eliges un premio: una Verdad, un Reto o polvo de sus alas.'),
  rDust: t('Dust buys bulbs and tricks. Above four lights, each new bulb costs more.', 'Con polvo compras focos y trucos. Con más de cuatro luces, cada foco cuesta más.'),
  rDark: t('No lights left, and the night ends in the dark.', 'Si no queda ninguna luz, la noche termina a oscuras.'),
  rMouth: t('Her mouth is painted on. It is always ACTING.', 'La boca es pintada. Siempre ACTÚA.'), rMouth4: t('Her mouth is painted on before the deal. It may point anywhere.', 'Se pinta la boca antes de repartir. Puede apuntar a cualquier carta.'),
  rLight: t('Lights on: how much of her body is ACTING', 'Luces prendidas: cuánto de su cuerpo ACTÚA'), r13: t('1 to 3', '1 a 3'), r45: t('4 or 5', '4 o 5'), r68: t('6 or more', '6 o más'), r0p: t('none', 'nada'), r1p: t('one', 'una'), r2p: t('two', 'dos'),
  rLast: t('The last two cards: no mouth. Trust her body.', 'Las dos últimas cartas: sin boca. Fíjate en el cuerpo.'),
  rGive: t('Hold a bulb to give it to her. For that draw everything she shows is REAL.', 'Sostén un foco para dárselo. Ese turno, todo lo que muestra es REAL.'),
  got: t('Got it', 'Entendido'),
  // ---- album
  endings: t('Endings', 'Finales'), truths: t('Truths', 'Verdades'), mouths: t('Mouths', 'Bocas'), feats: t('Achievements', 'Logros'), nights: t('Nights', 'Noches'),
  clue: t('hint', 'pista'), endClue: t('Ending {n}. {hint}', 'Final {n}. {hint}'), truthsSub: t('Win a hand and pick Truth. What she writes down is true.', 'Gana una mano y elige Verdad. Lo que ella escribe es cierto.'), mouthsSub: t('She lets you draw one on night 3 and one on night 7. The album keeps the last {n}.', 'Te deja dibujar una en la noche 3 y otra en la noche 7. El álbum guarda las últimas {n}.'),
  watch: t('Watch it again', 'Verlo otra vez'), /** The same two, while a hand is waiting on the table behind the album. */ watchLater: t('To watch it again, open the album from the title.', 'Para verlo otra vez, abre el álbum desde el inicio.'), playLater: t('To play it again, open the album from the title.', 'Para jugarla otra vez, abre el álbum desde el inicio.'), locked: t('Not yet', 'Todavía no'), noMouths: t('You have not drawn her a mouth yet. Night 3.', 'Todavía no le dibujas una boca. Noche 3.'), hid: t('Secret', 'Secreto'), secretSub: t('You will know when it happens.', 'Cuando pase, lo sabrás.'), play: t('Play this night', 'Jugar esta noche'), nightSub: t('It starts the way it started for you.', 'Empieza como empezó para ti.'), night: t('Night {n}', 'Noche {n}'), mouthMe: t('i wore it all night', 'la usé toda la noche'), mouthPic: t('drawn by you. worn by me.', 'la hiciste tú. la uso yo.'), /** One of the ready-made ones. */ mouthTaken: t('chosen by you. worn by me.', 'la elegiste tú. la uso yo.'), mouthNo: t('Mouth {n} of {k}', 'Boca {n} de {k}'),
  stats: { weeks: t('Weeks', 'Semanas'), hands: t('Hands', 'Manos'), won: t('Won', 'Ganadas'), dark: t('Lights out', 'Focos menos'), best: t('Insomnia', 'Insomnio'), cord: t('Cord pulled', 'Jalones') },
} as const;

/** What she says when the light comes back and she looks like that. */
export const BACK = [
  t("What? I didn't MOVE.", '¿Qué? Yo no me MOVÍ.'), t('I was ALWAYS like this.', 'SIEMPRE estuve así.'), t('Nothing happened. Ask the LAMP.', 'No pasó nada. Pregúntale a la LÁMPARA.'), t('The light is not a TOY. ...Do it AGAIN.', 'Con la luz no se JUEGA. ...Hazlo OTRA vez.'), t('You were gone for AGES.', 'Te fuiste SIGLOS.'), t("Do as Mommy SAYS. Mommy says don't LOOK.", 'Haz lo que Mami DICE. Y dice que no MIRES.'),
  t('That noise was the chair.', 'Ese ruido fue la silla.'), t('This is my GOOD side.', 'Este es mi lado BUENO.'), t('I can explain. I will NOT.', 'Puedo explicarlo. NO lo haré.'), t('You blinked first.', 'Tú parpadeaste primero.'), t("You'll see when you have LAMPS of your own.", 'Me vas a entender cuando tengas tus LÁMPARAS.'),
];
/** What appears in the dark. Always true. */
export const DARK = [t('i can still see you', 'yo sí te veo'), t('hi', 'hola'), t('i am right here', 'aquí estoy'), t('it is quiet like this', 'así hay silencio'), t('take your time', 'tómate tu tiempo'), t('i like this part too', 'esta parte también me gusta'), t('your room looks bigger now', 'tu cuarto se ve más grande ahora')];
export const IDLE = [t('HEY. Is this thing on?', 'OYE. ¿Esta cosa está prendida?'), t('Are you a PAINTING now?', '¿Ahora eres un CUADRO?'), t('Blink if you want to play cards.', 'Parpadea si quieres jugar cartas.'), t('Mommy sees herself in you.~ She looks GREAT.', 'Mami se ve reflejada en ti.~ Se ve GENIAL.')];
/** To somebody she has never met. */
export const NEW = [t("Can't sleep? LOVELY.~ Is that lamp TAKEN?", '¿No duermes? ¡BIEN!~ ¿La lámpara está LIBRE?')];
export const HELLO = [t('Same table? SAME table.', '¿La misma mesa? La MISMA mesa.'), t('Mommy kept your chair warm.~ With her FEET.', 'Mami te guardó la silla.~ Con los PIES.'), t('You came BACK. I had a bet with the clock.', 'VOLVISTE. Hice una apuesta con el reloj.')];
export const WAITING = [t('Mommy left your cards under a PLATE.', 'Mami te tapó las cartas con un PLATO.'), t('I did NOT look at your cards.', 'NO miré tus cartas.'), t('Where were we?~ Oh yes. Mommy was WINNING.', '¿En qué íbamos?~ Ah, sí. Mami iba GANANDO.')];
export const THREE = t('Do you know what TIME it is? THREE!~ Sit down.', '¿Tú sabes qué HORA es? ¡Las TRES!~ Siéntate.');
/** Somebody keeps clicking on her eye. */
export const POKE = [t('OW. I use that one for WINKING.', 'AY. Con ese guiño a la GENTE.'), t('Poke the lamp in the eye. It LIKES that.', 'Pícale el ojo a la LÁMPARA. A ella le GUSTA.'), t('That is my GOOD eye. The other one is BETTER.', 'Ese es mi ojo BUENO. El otro es MEJOR.')];
export const PLEA = [t('WAIT! Mommy will let you SHUFFLE!', '¡ESPERA! ¡Mami te deja BARAJAR!'), t('But I JUST got comfortable.', 'Pero si APENAS me acomodé.'), t('The door is STUCK. I checked. Play cards?', 'La puerta se TRABÓ. Ya revisé. ¿Cartas?'),
  t("Not until you've finished your CARDS.", 'No te levantas hasta terminarte las CARTAS.'), t('Fine, GO. The lamp stays with MOMMY.', 'Bueno, VETE. La lámpara se queda con MAMI.'), t("Take a JACKET!~ It's cold on the DESKTOP.", '¡El SUÉTER!~ En el ESCRITORIO hace frío.')];
