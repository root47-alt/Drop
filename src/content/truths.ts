import { t } from './t.ts';
import type { Truth } from './types.ts';

/**
 * Reward "Truth": the player picks one of two questions and she answers in writing. Always true (DESIGN 5.1).
 * No pose sets the mouth, so every answer also works on night 6 after the smile came off.
 * Sorted by the first night they can come up. Offer the newest ones first: those from nights 5 and 6 have few chances.
 * "mother" is the last one on purpose: first the kitchen window and the soup ("mommy"), then the mother who had to leave early.
 */
export const truths: Truth[] = [
  { id: 'age', from: 1, q: t('Are you really 26?', '¿De verdad tienes 26?'), a: [
    { write: t("yes. only the wings are new. i'd just bought a coat.", 'sí. lo único nuevo son las alas. acababa de comprarme un abrigo.'), pose: { eyes: 'calm', ant: 'calm', wings: 'droop' } },
  ] },
  { id: 'lighthouse', from: 1, q: t('Was there a lamp before mine?', '¿Hubo otra lámpara antes?'), a: [
    { write: t('a lighthouse. it looked at me every ten seconds.', 'un faro. me miraba cada diez segundos.'), pose: { eyes: 'away', ant: 'up', wings: 'calm' } },
    { write: t('it looked at everybody every ten seconds.', 'miraba a todo el mundo cada diez segundos.'), pose: { eyes: 'calm', ant: 'flat' } },
  ] },
  { id: 'drawing', from: 1, q: t('Who drew the Blackout card?', '¿Quién dibujó el Apagón?'), a: [
    { write: t("me. it's your window. i drew it before i knocked.", 'yo. es tu ventana. la dibujé antes de tocar.'), pose: { eyes: 'away', ant: 'droop', wings: 'fold' } },
    { write: t("i didn't have any yellow.", 'no tenía amarillo.'), pose: { eyes: 'calm' } },
  ] },
  { id: 'day', from: 1, q: t('What do you do all day?', '¿Qué haces todo el día?'), a: [
    { write: t('i stand on a tree and look like a leaf.', 'me paro en un árbol y parezco una hoja.'), pose: { eyes: 'closed', ant: 'flat', wings: 'fold' } },
    { write: t('once a man leaned his bicycle on me. i held it until six.', 'una vez un señor estacionó su bicicleta en mí. la sostuve hasta las seis.'), pose: { eyes: 'happy', ant: 'up' } },
  ] },
  { id: 'before', from: 2, q: t('What did you do before this?', '¿A qué te dedicabas antes?'), a: [
    { write: t('i worked at a garden center.', 'trabajaba en un vivero.'), pose: { eyes: 'calm', ant: 'calm' } },
    { write: t('they let me go in spring. i had eaten the spring.', 'me despidieron en primavera. me había comido la primavera.'), pose: { eyes: 'away', ant: 'droop' } },
  ] },
  { id: 'bat', from: 2, q: t('Do you have any friends?', '¿Tienes amigos?'), a: [
    { write: t('a bat. she wants to eat me.', 'un murciélago. me quiere comer.'), pose: { eyes: 'calm', ant: 'twitch', wings: 'fold' } },
    { write: t('she never cancels.', 'nunca cancela.'), pose: { eyes: 'happy', wings: 'calm' } },
  ] },
  { id: 'clock', from: 2, q: t('Why is it always 3:04?', '¿Por qué siempre a las 3:04?'), a: [
    { write: t('they turn the street lamps off at three.', 'a las tres apagan los faroles de la calle.'), pose: { eyes: 'calm', ant: 'flat' } },
    { write: t('i hold out for four minutes.', 'yo aguanto cuatro minutos.'), pose: { eyes: 'away', wings: 'fold' } },
  ] },
  { id: 'toast', from: 3, q: t('What is it with you and toast?', '¿Qué hay entre tú y el pan?'), a: [
    { write: t("it goes in where it's warm.", 'se mete donde hace calor.'), pose: { eyes: 'away', ant: 'up' } },
    { wait: 600 },
    { write: t('and it knows when to jump.', 'y sabe cuándo saltar.'), pose: { eyes: 'calm', ant: 'droop' } },
  ] },
  { id: 'lying', from: 3, q: t('Why are you so bad at lying?', '¿Por qué mientes tan mal?'), a: [
    { write: t('my mouth starts without the rest of us.', 'mi boca empieza sin avisarnos.'), pose: { eyes: 'closed', ant: 'droop' } },
    { write: t('we find out when you do.', 'nos enteramos al mismo tiempo que tú.'), pose: { eyes: 'wide', ant: 'twitch', wings: 'open' } },
  ] },
  { id: 'fear', from: 3, q: t('What are you afraid of?', '¿A qué le tienes miedo?'), a: [
    { write: t('a glass, upside down, with a postcard under it.', 'a un vaso boca abajo con una postal debajo.'), pose: { body: 'low', eyes: 'wide', ant: 'flat', wings: 'fold' } },
    { write: t('they say sorry the whole way to the window.', 'te piden perdón todo el camino hasta la ventana.'), pose: { body: 'sit', eyes: 'cross' } },
  ] },
  { id: 'moon', from: 4, q: t('What did the moon do to you?', '¿Qué te hizo la luna?'), a: [
    { write: t("nothing. it waits. it's very good at it.", 'nada. espera. le sale muy bien.'), pose: { eyes: 'away', ant: 'flat', wings: 'fold' } },
    { write: t("i'd prefer shouting.", 'preferiría que gritara.'), pose: { eyes: 'closed', ant: 'droop' } },
  ] },
  { id: 'lamp', from: 4, q: t('Is it me, or the lamp?', '¿Es por mí o por la lámpara?'), a: [
    { write: t("i don't know.", 'no sé.'), pose: { body: 'lean', eyes: 'calm', ant: 'calm' } },
    { write: t('i keep trying to look at you one at a time.', 'intento mirar a cada quien por separado.'), pose: { eyes: 'away', ant: 'twitch' } },
    { write: t('one of you is very bright.', 'alguien ahí brilla mucho.'), pose: { eyes: 'closed', ant: 'up' } },
  ] },
  { id: 'mommy', from: 5, q: t('Who taught you to shout?', '¿Quién te enseñó a gritar así?'), a: [
    { write: t('a kitchen window. there was a mother in it.', 'la ventana de una cocina. adentro había una mamá.'), pose: { eyes: 'away', ant: 'up', wings: 'calm' } },
    { write: t("first she shouts. then there's soup.", 'primero grita. después hay sopa.'), pose: { eyes: 'calm', ant: 'calm' } },
    { wait: 600 },
    { write: t('i never get as far as the soup.', 'yo nunca llego a la sopa.'), pose: { eyes: 'closed', ant: 'droop', wings: 'fold' } },
  ] },
  { id: 'thirsty', from: 5, q: t('Are you really thirsty?', '¿De verdad tienes sed?'), a: [
    { write: t('my mouth said so.', 'eso dijo mi boca.'), pose: { eyes: 'calm', ant: 'calm' } },
    { write: t('it also said i was good at cards.', 'también dijo que soy buena para las cartas.'), pose: { eyes: 'sly', ant: 'droop' } },
  ] },
  { id: 'cards', from: 5, q: t('What do you like about cards?', '¿Qué te gusta de las cartas?'), a: [
    { write: t('the part before you pick. nobody has lost yet.', 'el ratito antes de que elijas. todavía nadie ha perdido.'), pose: { body: 'lean', eyes: 'calm', ant: 'up', wings: 'calm' } },
    { write: t('we both look very clever.', 'parecemos muy inteligentes.'), pose: { body: 'sit', eyes: 'happy', ant: 'twitch' } },
  ] },
  { id: 'lastmeal', from: 6, q: t('What was the last thing you ate?', '¿Qué fue lo último que comiste?'), a: [
    { write: t('a birch leaf. nobody said it was the last one.', 'una hoja de abedul. nadie me dijo que era la última.'), pose: { eyes: 'away', ant: 'droop', wings: 'calm' } },
    { wait: 600 },
    { write: t("i didn't even start at the edges.", 'ni siquiera empecé por los bordes.'), pose: { eyes: 'calm' } },
  ] },
  { id: 'waiting', from: 6, q: t('Is the moon still waiting?', '¿La luna sigue esperando?'), a: [
    { write: t('yes.', 'sí.'), pose: { body: 'low', eyes: 'wide', ant: 'flat' } },
    { write: t("it's right behind me.", 'está justo detrás de mí.'), pose: { eyes: 'away', wings: 'fold' } },
    { write: t('act normal.', 'actúa normal.'), pose: { body: 'sit', eyes: 'calm', ant: 'calm', wings: 'calm' } },
  ] },
  { id: 'mother', from: 6, q: t('What was your mother like?', '¿Cómo era tu mamá?'), a: [
    { write: t('busy. three hundred of us in one evening.', 'ocupada. fuimos trescientos en una noche.'), pose: { eyes: 'calm', ant: 'calm', wings: 'calm' } },
    { write: t("she'd left before any of us were up.", 'se fue antes de que nos despertáramos.'), pose: { eyes: 'away', ant: 'droop', wings: 'fold' } },
    { wait: 600 },
    { write: t('she left breakfast out, though. a whole tree.', 'dejó el desayuno, eso sí. un árbol entero.'), pose: { eyes: 'calm', ant: 'up' } },
  ] },
];
