/** The title: its menu, the sheet of paper before the very first evening, and what she says when nobody plays. The run that waits, the string of tonight and the collection have their words in frame.ts. */
import { t } from './t.ts';

export const MENU = {
  play: t('Play', 'Jugar'),
  goOn: t('Continue', 'Continuar'),
  credits: t('Credits', 'Créditos'),
  quit: t('Quit', 'Salir'),
  /** After the first click on it, while she asks you to stay. */
  quitAnyway: t('Quit anyway', 'Salir de todos modos'),
};

/** On the tag of the cord that hangs from the lamp. */
export const DO_NOT_PULL = t('do not pull', 'no jalar');

/** The settings that somebody may need before the first light flickers. */
export const BEFORE_SHE_COMES = {
  title: t('Before she gets here', 'Antes de que llegue'),
  flashes: t('Flashes', 'Destellos'),
  flashesMean: t('Lights flicker and go out.', 'Las luces parpadean y se apagan.'),
  shake: t('Screen shake', 'Sacudidas de pantalla'),
  shakeMeans: t('She bumps into things.', 'Ella choca con las cosas.'),
  headphones: t('Headphones are nice.', 'Mejor con audífonos.'),
  later: t('You can change all of this later.', 'Todo esto se puede cambiar luego.'),
  openTheWindow: t('Open the window', 'Abrir la ventana'),
};

// ------------------------------------------------------------------ when she sees you again
/** To somebody she has never met. */
export const TO_A_STRANGER = [
  t(
    "Can't sleep? LOVELY.~ Is that lamp TAKEN?",
    '¿No puedes dormir? ¡Qué BUENO!~ ¿Está OCUPADA esa lámpara?',
  ),
];
export const WELCOME_BACK = [
  t('Same table? SAME table.', '¿La misma mesa? La MISMA mesa.'),
  t('Mommy kept your chair warm.~ With a LAMP.', 'Mami te apartó la silla.~ Con una LÁMPARA.'),
  t('You came BACK. I had a bet with the clock.', 'VOLVISTE. Le gané la apuesta al RELOJ.'),
];
/** A run is still on the table. */
export const YOUR_CARDS_WAITED = [
  t('Mommy left your cards under a PLATE.', 'Mami te tapó las cartas con un PLATO.'),
  t('I did NOT look at your cards.', 'NO miré tus cartas.'),
  t('Where were we?~ Oh yes. Mommy was WINNING.', '¿En qué íbamos?~ Ah, sí. Mami iba GANANDO.'),
];
/** At three in the morning, by the clock of the player. */
export const AT_THREE = t(
  'Do you know what TIME it is? THREE!~ Sit down.',
  '¿Tú sabes qué HORA es? ¡Las TRES!~ Siéntate.',
);

// ------------------------------------------------------------------ while you are there and do nothing, or something silly
export const NOBODY_MOVES = [
  t('HEY. Is this thing on?', 'OYE. ¿Esta cosa está prendida?'),
  t('Are you a PAINTING now?', '¿Ahora eres un CUADRO?'),
  t('Blink if you want to play cards.', 'Parpadea si quieres jugar cartas.'),
  t('Mommy sees herself in you.~ She looks GREAT.', 'Mami se ve reflejada en ti.~ Se ve GENIAL.'),
];
/** Somebody keeps clicking on her eye. */
export const POKED = [
  t('OW. I use that one for WINKING.', 'AY. Ese es el que uso para GUIÑAR.'),
  t("Poke the LAMP. It's TICKLISH.", 'Pícale a la LÁMPARA. Le da COSQUILLAS.'),
  t('That is my GOOD eye. The other one is BETTER.', 'Ese es mi ojo BUENO. El otro es MEJOR.'),
];
/** Written in the dark, after somebody has pulled the cord. Always true. */
export const IN_THE_DARK = [
  t('i can still see you', 'yo sí te veo'),
  t('hi', 'hola'),
  t('i am right here', 'aquí estoy'),
  t('it is quiet like this', 'así hay silencio'),
  t('take your time', 'tómate tu tiempo'),
  t('i like this part too', 'esta parte también me gusta'),
  t('your room looks bigger now', 'tu cuarto se ve más grande ahora'),
];
/** The light is back, and she looks different. */
export const CAUGHT_BY_THE_LIGHT = [
  t("What? I didn't MOVE.", '¿Qué? Yo no me MOVÍ.'),
  t('I was ALWAYS like this.', 'SIEMPRE estuve así.'),
  t('Nothing happened. Ask the LAMP.', 'No pasó nada. Pregúntale a la LÁMPARA.'),
  t('The light is not a TOY. ...Do it AGAIN.', 'Con la luz no se JUEGA. ...Hazlo OTRA vez.'),
  t('You were gone for AGES.', 'Te fuiste SIGLOS.'),
  t('Do as I SAY, not as I... were you WATCHING?', 'Haz lo que DIGO, no lo que... ¿estabas MIRANDO?'),
  t('That noise was the chair.', 'Ese ruido fue la silla.'),
  t('This is my GOOD side.', 'Este es mi lado BUENO.'),
  t('I can explain. I will NOT.', 'Puedo explicarlo. NO lo haré.'),
  t('You blinked first.', 'Tú parpadeaste primero.'),
  t("You'll see when you have LAMPS of your own.", 'Me vas a entender cuando tengas tus LÁMPARAS.'),
];

/** Somebody wants to quit. */
export const DO_NOT_GO = [
  t('WAIT! Mommy will let you SHUFFLE!', '¡ESPERA! ¡Mami te deja BARAJAR!'),
  t('But I JUST got comfortable.', 'Pero si APENAS me acomodé.'),
  t('The door is STUCK. I checked. Play cards?', 'La puerta se TRABÓ. Ya revisé. ¿Cartas?'),
  t("Not until you've finished your CARDS.", 'No te levantas hasta terminarte las CARTAS.'),
  t('Fine, GO. The lamp stays with MOMMY.', 'Bueno, VETE. La lámpara se queda con MAMI.'),
  t("Take a JACKET!~ It's cold on the DESKTOP.", '¡El SUÉTER!~ En el ESCRITORIO hace frío.'),
];
