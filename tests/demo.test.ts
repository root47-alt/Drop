/** The free demo must not give away what belongs to the full game (tools/demo.ts). */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ENDINGS_OF_THE_DEMO, LATER_ISSUES, LEFT_OUT, NIGHTS_OF_THE_DEMO } from '../src/content/demo.ts';
import { t } from '../src/content/t.ts';
import { ENDING_IDS } from '../src/rules/endings.ts';
import { pieceFor } from '../src/table/pieces.ts';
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

describe('the files of the demo', () => {
  const publicFolder = join(import.meta.dirname, '../public');
  const files = readdirSync(publicFolder, { recursive: true }).map((file) =>
    String(file).replaceAll('\\', '/'),
  );
  const isLeftOut = (file: string): boolean => LEFT_OUT.some((pattern) => pattern.test(file));

  it.each(LEFT_OUT)('%s takes something out', (pattern) => {
    expect(files.filter((file) => pattern.test(file))).not.toEqual([]);
  });

  it.each(ENDING_IDS)('show the ending %s only if it can be reached', (ending) => {
    const pictures = files.filter((file) => file.startsWith('art/end/') && file.endsWith(`/${ending}.webp`));
    expect(pictures).not.toEqual([]);
    for (const picture of pictures) expect(isLeftOut(picture)).toBe(!ENDINGS_OF_THE_DEMO.includes(ending));
  });

  it('have the music of its nights', () => {
    const firstNights = Array.from({ length: NIGHTS_OF_THE_DEMO }, (_, night) => pieceFor(night).track);
    for (const track of ['title', 'gone', 'moonrise', ...firstNights]) {
      const parts = files.filter((file) => file.startsWith(`audio/music/${track}_`));
      expect(parts, track).not.toEqual([]);
      expect(parts.filter(isLeftOut), track).toEqual([]);
    }
  });

  it('do not have the photos of her later days', () => {
    for (const photo of LATER_ISSUES)
      expect(files.filter((f) => f === `art/news/${photo}.webp`).every(isLeftOut)).toBe(true);
  });
});
