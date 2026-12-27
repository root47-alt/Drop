import type { Beat } from './types.ts';
import { t } from './t.ts';

/** You turned the lights back on and play the same night again. One of these, then the cards. */
export const relight: Beat[][] = [
  [{ pose: { eyes: 'sly', mouth: 'grin', ant: 'up' } }, { say: t('You found the SWITCH. And Mommy was WINNING!', 'Encontraste el INTERRUPTOR. ¡Y Mami iba GANANDO!') }],
  [{ pose: { eyes: 'happy', mouth: 'smile', ant: 'up' } }, { say: t("Rise and SHINE, lampy!~ It's still THREE.", '¡Arriba, lamparita, que ya salió el SOL!~ Son las TRES.') }],
  [{ pose: { eyes: 'wide', mouth: 'open', ant: 'twitch' } }, { say: t('Look how our LAMP has grown!~ A whole new BULB!', '¡Mira cuánto creció nuestra LÁMPARA!~ ¡Ya le salió otro FOCO!') }],
  [{ pose: { eyes: 'away', mouth: 'smile', ant: 'droop' } }, { say: t("That wasn't me. That was the WIRING. Deal.", 'Yo no fui. Fueron los CABLES. Reparte.') }],
  [{ pose: { eyes: 'calm', mouth: 'smile', ant: 'droop' } }, { write: t('you keep turning it back on.', 'siempre la vuelves a prender.') }, { write: t('people usually just move.', 'la gente casi siempre se muda.') }],
];
