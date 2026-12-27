import { t } from './t.ts';

/**
 * The free demo: what is in it, and what is said in its last minute.
 * It is a build of its own (npm run build:demo). tools/demo.ts takes everything out that belongs to the later nights: words, pictures, music.
 */
/** Its last night: she flies home with the mouth that you have drawn for her. */
export const LAST_NIGHT = 3;
/** Pictures and music of the later nights, by their place in the public folder. The demo does not have them. */
export const LATER = /^(art\/cut\/(report|guide|bike)\.|art\/post\/(d[3-6]|moon)|art\/end\/(?!goodnight|lightsout)|art\/cards\/moth\.|audio\/music\/(candle|fake|knock|moonrise)[_.])/;

/** Her last minute in the demo. She has come back to the window, and it is raining. The mouth that you drew for her is a print on the glass. */
export const demo = {
  smile: t('It is raining on the window. Somebody has left a mouth on it.', 'Llueve en la ventana. Alguien dejó una boca en el vidrio.'),
  list: t("Don't wish on a STAR, lampy. Wish on a LIST!~", 'No le pidas un deseo a una ESTRELLA, lamparita. ¡Ponlo en la LISTA!~'),
  /** You wrote "Come back tomorrow." on her rules (flag ruleTomorrow). */
  four: t('rule four is for you too.', 'la regla cuatro también es para ti.'),
  late: t("it isn't tomorrow yet in here. come back when it is.", 'aquí todavía no es mañana. regresa cuando ya sea.'),
  lean: t('You noticed her antennae. They lean the same way every time she puts out a light. You did not ask.', 'Te fijaste en sus antenas. Se inclinan hacia el mismo lado cada vez que ella apaga un foco. No preguntaste.'),
  more: t('The full game has four more nights, 14 endings and a mode that never ends. Your week is saved and goes on from here.', 'El juego completo tiene cuatro noches más, 14 finales y un modo que no termina nunca. Tu semana queda guardada y sigue desde aquí.'),
  store: t('The full game on Steam', 'El juego completo en Steam'),
  again: t('Play again', 'Jugar otra vez'),
  menu: t('Title', 'Portada'),
};
