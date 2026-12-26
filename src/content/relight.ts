import type { Beat } from './types.ts';
import { t } from './t.ts';

/** You turned the lights back on and play the same night again. One of these, then the cards. */
export const relight: Beat[][] = [
  [{ pose: { eyes: 'sly', mouth: 'grin', ant: 'up' } }, { say: t('You found the SWITCH. I was winning.', 'Encontraste el INTERRUPTOR. Yo iba ganando.') }],
  [{ pose: { eyes: 'happy', mouth: 'smile', ant: 'up' } }, { say: t("One round of dark doesn't COUNT. Best of three?", 'Una ronda de oscuridad no CUENTA. ¿Al mejor de tres?') }],
  [{ pose: { eyes: 'wide', mouth: 'open', ant: 'twitch' } }, { say: t("You've grown another BULB. For me?", '¿Te salió otro FOCO? ¿Es para mí?') }],
  [{ pose: { eyes: 'away', mouth: 'smile', ant: 'droop' } }, { say: t("That wasn't me. That was the WIRING. Deal.", 'Yo no fui. Fueron los CABLES. Reparte.') }],
  [{ pose: { eyes: 'calm', mouth: 'smile', ant: 'droop' } }, { write: t('you keep turning it back on.', 'siempre la vuelves a prender.') }, { write: t('people usually just move.', 'la gente casi siempre se muda.') }],
];
