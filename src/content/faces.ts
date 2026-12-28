import type { CardFace } from '../art/cards.ts';
import { t } from './t.ts';
import type { Bark, Beat, Pose } from './types.ts';

/** No part of her body is left to lie in this hand, only the mouth. A part may also be hidden or honest because of a rule or a bulb, so never say how many you caught. */
export const faces: Bark[] = [
  { pose: { eyes: 'wide', mouth: 'open', ant: 'flat', wings: 'fold' }, say: t('Is that EVERYTHING? What do I lie with now, my ELBOWS?', '¿Ya no me queda NADA? ¿Con qué miento ahora, con los CODOS?') },
  { pose: { eyes: 'away', mouth: 'flat', ant: 'droop', wings: 'fold' }, write: t("i'm out of places to hide it. there's the mouth. nobody believes the mouth.", 'ya no tengo dónde esconderla. queda la boca. a la boca no le cree nadie.') },
  { pose: { eyes: 'fluster', mouth: 'wobble', ant: 'twitch', wings: 'flap', blush: 0.7 }, say: t('That was the LAST one! Nobody ever gets this FAR!', '¡Esa era la ÚLTIMA! ¡Nadie llega tan LEJOS!') },
];

/**
 * You hold the Blackout, her finger is on one of your cards, and you have told her HOLD ON or LET GO. She thinks aloud:
 * what she makes of your answer, and so what she does next. It has to be readable in the second before her finger moves.
 */
export const reads: Record<'holdTake' | 'holdLeave' | 'letTake' | 'letLeave', Bark[]> = {
  holdTake: [
    { pose: { eyes: 'happy', mouth: 'grin', ant: 'up' }, say: t('You want to KEEP it? Then Mommy wants it MORE!', '¿Te la quieres QUEDAR? ¡Entonces Mami la quiere MÁS!') },
    { pose: { eyes: 'sly', mouth: 'smile', ant: 'up' }, say: t('What a GRIP, lampy! It must be a GOOD one.', '¡Cómo la AGARRAS, lamparita! Debe ser de las BUENAS.') },
    { pose: { eyes: 'happy', mouth: 'smile', ant: 'up' }, say: t('Let Mommy SEE that, sweetie.~', 'A ver, mi cielo, dale eso a MAMI.~') },
    { pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' }, say: t("Hands off? I've already TOUCHED it.", '¿Que no la toque? Ya la TOQUÉ.') },
  ],
  holdLeave: [
    { pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' }, say: t('You said that too FAST. Next!', 'Lo dijiste muy RÁPIDO. ¡La que sigue!') },
    { pose: { eyes: 'calm', mouth: 'flat', ant: 'flat' }, say: t('Nobody holds a NICE card like that.', 'Nadie agarra ASÍ una carta buena.') },
    { pose: { eyes: 'sly', mouth: 'smile', ant: 'twitch' }, say: t('Mommy KNOWS that face. Something is BROKEN.', 'Mami CONOCE esa cara. ¿Qué ROMPISTE?') },
    { pose: { eyes: 'closed', mouth: 'pout', ant: 'flat' }, say: t('Fine, KEEP it. It felt damp.', 'Pues QUÉDATELA. Estaba toda SUDADA.') },
  ],
  letTake: [
    { pose: { eyes: 'sad', mouth: 'pout', ant: 'droop' }, say: t("You don't want it? Then who's going to LOVE it?", '¿No la quieres? ¿Y quién la va a QUERER?') },
    { pose: { eyes: 'happy', mouth: 'smile', ant: 'up' }, say: t("Too late. We've BONDED.", 'Muy tarde. Ya nos ENCARIÑAMOS.') },
    { pose: { eyes: 'cross', mouth: 'pout', ant: 'flat' }, say: t("Don't tell Mommy what to PICK.", 'A Mami nadie le dice qué HACER.') },
    { pose: { eyes: 'sly', mouth: 'grin', ant: 'twitch' }, say: t("You're BLUFFING. I read about bluffing.", 'Estás FINGIENDO. Leí sobre eso.') },
  ],
  letLeave: [
    { pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' }, say: t("Oh, you'd LIKE that. No, thank you!", 'Ah, eso QUISIERAS. ¡No, gracias!') },
    { pose: { eyes: 'closed', mouth: 'smile', ant: 'calm' }, say: t('Mommy never takes the FIRST offer.', 'Mami nunca acepta la PRIMERA oferta.') },
    { pose: { eyes: 'sly', mouth: 'flat', ant: 'twitch' }, say: t("That was EASY. What's wrong with it?", 'Muy FÁCIL. A ver, ¿qué TIENE?') },
    { pose: { eyes: 'wide', mouth: 'open', ant: 'flat' }, say: t("Let go? That's what I'd say if it BIT.", '¿Que la suelte? Eso diría yo si MORDIERA.') },
  ],
};

/** You have lost in Noa's sweater. She has won and gets nothing for it, and nobody but her is to blame. */
export const wool: Bark[] = [
  { pose: { eyes: 'closed', mouth: 'pout', ant: 'flat', wings: 'fold' }, say: t("Mommy WINS! And she's not THIRSTY. She's OFFENDED.", '¡Ganó MAMI! Y no tiene SED. Está OFENDIDA.') },
  { pose: { eyes: 'away', mouth: 'pout', ant: 'flat', wings: 'fold' }, say: t('Keep your light, lampy. Mommy is not THAT kind of moth.', 'Quédate con tu luz, lamparita. Mami no es ESA clase de polilla.') },
  { pose: { eyes: 'sad', mouth: 'flat', ant: 'droop', wings: 'droop' }, say: t("There's a cold SHEEP somewhere, lampy. Now Mommy can't EAT.", 'Por ahí hay una OVEJA con frío, lamparita. Así Mami no puede COMER.') },
];

/** You took the dust off her wings. What she writes about it, by how much of them is left, from none to four of five. Every one can come only once, because it only ever gets less. */
export const dusted: Beat[] = [
  { write: t("that's all there was.", 'eso era todo.'), pose: { eyes: 'away', ant: 'droop', wings: 'fold' } },
  { write: t('one more and i take the bus.', 'una más y me voy en autobús.'), pose: { eyes: 'calm', ant: 'droop', wings: 'fold' } },
  { write: t('it whistles now, when i turn around.', 'ahora silba cuando me doy la vuelta.'), pose: { eyes: 'away', ant: 'droop', wings: 'droop' } },
  { write: t("there's a draft in it now.", 'ya le entra el aire.'), pose: { eyes: 'away', ant: 'droop', wings: 'droop' } },
  { write: t('that was the green.', 'ese era el verde.'), pose: { eyes: 'away', ant: 'droop', wings: 'droop' } },
];

/** On her own free turns nobody lies and nobody guesses. She only looks at the thing she has got a pair of, and that is how you see what she took. */
export const likes: Record<Exclude<CardFace, 'blackout'>, Pose> = {
  lamp: { eyes: 'wide', ant: 'up', wings: 'open' }, sweater: { eyes: 'happy', ant: 'up', wings: 'flap' }, spool: { eyes: 'happy', ant: 'up' }, cake: { eyes: 'happy', ant: 'twitch' }, teacup: { eyes: 'closed', ant: 'calm' }, perfume: { eyes: 'closed', ant: 'up' },
  key: { eyes: 'sly', ant: 'twitch' }, bell: { eyes: 'wide', ant: 'twitch' }, umbrella: { eyes: 'away', ant: 'calm' }, snail: { eyes: 'calm', ant: 'droop' }, scissors: { eyes: 'wide', ant: 'flat', wings: 'fold' }, cat: { eyes: 'cross', ant: 'flat', wings: 'fold' },
};
