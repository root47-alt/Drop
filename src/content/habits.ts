import type { T } from '../engine/i18n.ts';
import type { Run } from '../game/run.ts';
import { t } from './t.ts';

/** What she wrote down about you. The numbers are real: they come from where you kept the Blackout and from the hands you played. */
export const habits = {
  left: t("keeps the blackout on the left. {k} of {n} times. that's my right. i checked.", 'pone el apagón a la izquierda. {k} de {n} veces. es mi derecha. ya revisé.'),
  right: t("keeps the blackout on the right. {k} of {n} times. that's my left. i checked.", 'pone el apagón a la derecha. {k} de {n} veces. es mi izquierda. ya revisé.'),
  middle: t('keeps the blackout in the middle. {k} of {n} times. like jam.', 'pone el apagón en medio. {k} de {n} veces. como la mermelada.'),
  mixed: t("the blackout: {left} left, {middle} middle, {right} right. i drew a map. it's a scribble.", 'el apagón: {left} a la izquierda, {middle} en medio, {right} a la derecha. hice un mapa. parece un garabato.'),
  sums: t('hands won: {won} of {hands}. i did the math again with toast. same.', 'manos ganadas: {won} de {hands}. repetí la cuenta con pan tostado. me dio lo mismo.'),
};
/** Stands for this line in the script: { write: t('{habit}', '{habit}') }. The numbers come beside it and not in it: a translation is found by the words as they stand above. */
export function habit(r: Run): { text: T; v: Record<string, number> } {
  const s = r.seen, n = s.left + s.middle + s.right, best = Math.max(s.left, s.middle, s.right); const k = n < 3 ? 'sums' : best / n < 0.6 ? 'mixed' : s.left === best ? 'left' : s.right === best ? 'right' : 'middle'; return { text: habits[k], v: { ...s, n, k: best } };
}
