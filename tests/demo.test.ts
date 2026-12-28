/** The free demo must not give away what belongs to the full game (tools/demo.ts). */
import { describe, expect, it } from 'vitest';
import { t } from '../src/content/t.ts';
import { lostTexts, textsOf } from '../tools/demo.ts';

const HELLO = t('Hello.', 'Hola.');
const MOON = t("I'm off to the moon.", 'Me voy a la luna.');
const TOAST = t('Is that toast?', '¿Eso es pan?');

describe('the texts of the demo', () => {
  it('are found wherever they stand in a file', () => {
    const file = { NIGHTS: [[{ say: HELLO, pose: { eyes: 'wide' } }], [{ ask: [{ t: TOAST }] }]], ONE: MOON };
    expect(textsOf(file)).toEqual([HELLO, TOAST, MOON]);
  });

  it('miss what has been taken out, but not if another file says it as well', () => {
    const elsewhere = "export const TITLE = t('Is that toast?', '¿Eso es pan?');";
    expect(lostTexts([HELLO, MOON, TOAST], [HELLO], elsewhere)).toEqual([MOON]);
    expect(lostTexts([MOON], [], "t('I\\'m off to the moon.', 'Me voy a la luna.')")).toEqual([]);
  });
});
