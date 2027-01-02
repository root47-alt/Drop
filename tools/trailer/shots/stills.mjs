/**
 * The eight screenshots. What each one shows and why: steam/store/art/screenshots.en.md.
 * The cards belong to the rules of 28 December 2026. If the rules change, other seeds are needed: tools/trailer/seek/.
 */
import { isInTheShop, openTheCollection } from './around.mjs';
import { AWAY, drawLine, flipTheSwitch, nextTurn, onHerFace, places, robotUntil } from './moves.mjs';
import { sitDown, takeUnseen, untilTheLipstick } from './moves.mjs';
import { EIGHT_LAMPS, THE_NIGHT } from './night.mjs';
import { KNOWS_EVERYTHING } from './save.ts';
import { THE_GREATEST_NUMBER } from './special.mjs';

/** Every picture has the name of its shot. */
const screenshot = (name, query, play, more = {}) => ({
  name,
  seconds: 0,
  sharp: 2,
  dice: 1,
  save: KNOWS_EVERYTHING,
  query,
  async play(camera) {
    await play(camera);
    await camera.still(name);
  },
  ...more,
});

/** Four lies in a row on the night of the trailer. */
async function fourLies(camera) {
  await sitDown(camera);
  await camera.hurry(2);
  for (const card of [2, 5, 2, 1]) await takeUnseen(camera, card);
}

async function upToTheBlackout(camera) {
  await fourLies(camera);
  await flipUnseen(camera);
  await nextTurn(camera);
  for (const card of [5, 0, 4, 0]) await takeUnseen(camera, card);
  await camera.point(...AWAY);
  await camera.hurry(1.4);
}

const flipUnseen = (camera) => flipTheSwitch(camera, 0, 0.8);

export const stills = [
  screenshot('01_safe_card', `table=362&night=4&head=0.6&lamps=${EIGHT_LAMPS}`, async (camera) => {
    await sitDown(camera);
    await camera.hurry(2);
    for (const card of [4, 0]) await takeUnseen(camera, card);
    await camera.point(...AWAY);
    await camera.hurry(5);
  }),

  screenshot('02_mine_yours', THE_NIGHT, upToTheBlackout),

  screenshot(
    '03_watts',
    THE_GREATEST_NUMBER,
    async (camera) => {
      await sitDown(camera);
      await camera.hurry(2);
      await flipUnseen(camera);
      await camera.until(isSumComplete);
      await camera.hurry(0.2);
    },
    { dice: 4, hasPointer: true },
  ),

  screenshot('04_caught', THE_NIGHT, async (camera) => {
    await sitDown(camera);
    await camera.hurry(2);
    for (const card of [2, 5, 2]) await takeUnseen(camera, card);
    await camera.take(1, 0, 0.8);
    await camera.point(...AWAY);
    await camera.until(hasSheSaidIt);
    await camera.hurry(0.3);
  }),

  screenshot('05_asleep', THE_NIGHT, async (camera) => {
    await upToTheBlackout(camera);
    await camera.pointAt('.tb-bubble.yours', 0);
    await camera.hurry(1);
    await camera.click();
    await nextTurn(camera);
    await camera.hurry(0.5);
    await flipUnseen(camera);
    await camera.point(...AWAY);
    await camera.until(hasSheMumbledIt, 60);
    await camera.hurry(1);
  }),

  screenshot(
    '06_shop',
    robotUntil('shop', { seed: 21, night: 3, lamps: 'toast,rose,mirror,disco', more: '&dust=14' }),
    async (camera) => {
      await camera.until(isInTheShop, 400);
      await camera.point(1000, 640);
      await camera.hurry(6);
    },
    { dice: 6 },
  ),

  screenshot(
    '07_mouth',
    'table=7&visit=4',
    async (camera) => {
      await untilTheLipstick(camera);
      await camera.hurry(2);
      const [first, ...line] = places('521,437 526,449 535,458 546,465 558,468 570,469 583,466 594,459');
      await camera.point(...(await onHerFace(camera, first)));
      await camera.press();
      await drawLine(camera, line, 0);
      await camera.hurry(0.6);
    },
    { dice: 3 },
  ),

  screenshot(
    '08_lamps',
    '',
    async (camera) => {
      await openTheCollection(camera);
      await camera.hurry(6);
    },
    { dice: 5 },
  ),
];

// ---------------------------------------------------------------- what follows runs inside the page
const isSumComplete = () => !!document.querySelector('.tb-sum.burst');
const hasSheMumbledIt = () => !!document.querySelector('.tb-asleep.ready');
const hasSheSaidIt = () => {
  const words = [...document.querySelectorAll('.tb-say .w')];
  return words.length > 0 && words.every((word) => word.classList.contains('in'));
};
