import { smile } from './night6.ts';
import { t } from './t.ts';
import type { Beat } from './types.ts';

/** You turned the lights back on and play the same night again. One of these, then the cards. The third one needs a new bulb, the last one is for whoever does it again and again. */
export const relight: Beat[][] = [
  [{ pose: { eyes: 'sly', mouth: 'grin', ant: 'up' } }, { say: t('You found the SWITCH. And Mommy was WINNING!', 'Encontraste el INTERRUPTOR. ¡Y Mami iba GANANDO!') }],
  [{ pose: { eyes: 'happy', mouth: 'smile', ant: 'up' } }, { say: t("Rise and SHINE, lampy!~ It's still THREE.", '¡Arriba, lamparita, que ya salió el SOL!~ Son las TRES.') }],
  [{ pose: { eyes: 'wide', mouth: 'open', ant: 'twitch' } }, { say: t('Look how our LAMP has grown!~ A whole new BULB!', '¡Mira cuánto creció nuestra LÁMPARA!~ ¡Ya le salió otro FOCO!') }],
  [{ pose: { eyes: 'away', mouth: 'smile', ant: 'droop' } }, { say: t("That wasn't me. That was the WIRING. Deal.", 'Yo no fui. Fueron los CABLES. Reparte.') }],
  [{ pose: { eyes: 'calm', mouth: 'smile', ant: 'droop' } }, { write: t('you keep turning it back on.', 'siempre la vuelves a prender.') }, { write: t('people usually just move.', 'la gente casi siempre se muda.') }],
];

/** Instead of a scene that you have heard before the lights went out: she remembers it too. The key is the night and the scene. Scenes without a short way are left out. */
export const short: Record<string, Beat[]> = {
  '2.before.1': [{ fx: 'flicker' }, { write: t('not again. i know your face by now.', 'otra vez no. ya sé qué cara tienes.'), pose: { eyes: 'away', ant: 'flat', wings: 'fold' } }],
  '4.before.1': [{ fx: 'page' }, { write: t('see previous report.', 'ver informe anterior.'), pose: { eyes: 'closed', ant: 'calm' } }],
  '4.before.2': [{ fx: 'stripe' }, { pose: { eyes: 'away', mouth: 'flat', ant: 'right', wings: 'calm' }, ms: 1100 } /* you see it before the box lies on it */, { tell: t('The moon has put its stripe across the table again. Nobody mentions it.', 'La luna volvió a poner su franja de luz sobre la mesa. Nadie la menciona.') }],
  '6.smile': [
    { pose: { eyes: 'closed', mouth: 'laugh', ant: 'twitch', wings: 'flap' }, ms: 1000 }, { pose: { eyes: 'wide', mouth: 'none', ant: 'up', wings: 'calm' }, ms: 500 },
    { tell: t('She laughs before you can do anything. The smile is on the back of her hand again.', 'Se ríe antes de que puedas hacer algo. La sonrisa ya está otra vez en el dorso de su mano.') },
    { fx: 'silence' },
    { write: t('we know how this goes.', 'ya sabemos cómo sigue.'), pose: { eyes: 'away', ant: 'droop' } },
    ...smile.filter((b) => 'paper' in b), // the paper about her signs, the same as the first time
  ],
};
