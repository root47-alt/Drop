import { t } from './t.ts';
import type { Bark } from './types.ts';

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
    { pose: { eyes: 'sly', mouth: 'smile', ant: 'up' }, say: t('What a GRIP, lampy! It must be a GOOD one.', '¡Cómo la AGARRAS, lamparita! Ha de ser de las BUENAS.') },
    { pose: { eyes: 'happy', mouth: 'smile', ant: 'up' }, say: t('Let Mommy SEE that, sweetie.~', 'A ver, mi cielo, dale eso a MAMI.~') },
    { pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' }, say: t("Hands off? I've already TOUCHED it.", '¿Que no la toque? Ya la TOQUÉ.') },
  ],
  holdLeave: [
    { pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' }, say: t('You said that too FAST. Next!', 'Lo dijiste muy RÁPIDO. ¡La que sigue!') },
    { pose: { eyes: 'calm', mouth: 'flat', ant: 'flat' }, say: t('Nobody holds a NICE card like that.', 'Nadie agarra ASÍ una carta buena.') },
    { pose: { eyes: 'sly', mouth: 'smile', ant: 'twitch' }, say: t('Mommy KNOWS that face. Something is BROKEN.', 'Mami CONOCE esa cara. Es de que algo se ROMPIÓ.') },
    { pose: { eyes: 'closed', mouth: 'pout', ant: 'flat' }, say: t('Fine, KEEP it. It felt damp.', 'Pues QUÉDATELA. Estaba húmeda.') },
  ],
  letTake: [
    { pose: { eyes: 'sad', mouth: 'pout', ant: 'droop' }, say: t("You don't want it? Then who's going to LOVE it?", '¿No la quieres? ¿Y quién la va a QUERER?') },
    { pose: { eyes: 'happy', mouth: 'smile', ant: 'up' }, say: t("Too late. We've BONDED.", 'Muy tarde. Ya nos ENCARIÑAMOS.') },
    { pose: { eyes: 'cross', mouth: 'pout', ant: 'flat' }, say: t("Don't tell Mommy what to PICK.", 'A Mami no le digas cuál ELEGIR.') },
    { pose: { eyes: 'sly', mouth: 'grin', ant: 'twitch' }, say: t("You're BLUFFING. I read about bluffing.", 'Estás FINGIENDO. Leí sobre eso.') },
  ],
  letLeave: [
    { pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' }, say: t("Oh, you'd LIKE that. No, thank you!", 'Ah, eso QUISIERAS. ¡No, gracias!') },
    { pose: { eyes: 'closed', mouth: 'smile', ant: 'calm' }, say: t('Mommy never takes the FIRST offer.', 'Mami nunca acepta la PRIMERA oferta.') },
    { pose: { eyes: 'sly', mouth: 'flat', ant: 'twitch' }, say: t("That was EASY. What's wrong with it?", 'Muy FÁCIL. ¿Qué tiene de malo?') },
    { pose: { eyes: 'wide', mouth: 'open', ant: 'flat' }, say: t("Let go? That's what I'd say if it BIT.", '¿Que la suelte? Eso diría yo si MORDIERA.') },
  ],
};
