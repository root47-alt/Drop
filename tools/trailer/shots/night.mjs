/**
 * One real night that carries the first half of the trailer: four liars are caught in a row, 48 watts are missing, her
 * mouth tells the truth for once, the lights go out, and the right word is said. Another night with the same story:
 * tools/trailer/seek/night.ts.
 */
import { KNOWS_EVERYTHING } from './save.ts';
import { flipTheSwitch, nextTurn, sitDown, takeUnseen } from './moves.mjs';

export const EIGHT_LAMPS = 'toast,rose,mirror,disco,lava,moon,siren,chandelier';
export const THE_NIGHT = `table=19804&night=4&lamps=${EIGHT_LAMPS}`;

/** Which card to take. The first one on the left is 0. */
const LIARS = { mouth: 2, eyes: 5, antennae: 2, wings: 1 };
const PAIRS = [5, 0, 4];
const BLACKOUT = 0;

/** The line of text on the edge of the table. The trailer is so near to her that it would be cut in half. */
const LINE_ON_THE_TABLE = '.tb-sign';

async function play(camera) {
  await sitDown(camera);
  await camera.hide(LINE_ON_THE_TABLE);
  await camera.hurry(3);
  await camera.point(1180, 1000);
  await camera.roll();
  await camera.run(1.6);
  for (const [part, card] of Object.entries(LIARS)) {
    await camera.take(card, 0.5, 0.35);
    camera.mark(`${part} taken`);
    await nextTurn(camera);
    await camera.run(0.35);
  }
  await flipTheSwitch(camera, 0.45, 0.2);
  await nextTurn(camera);
  await camera.run(1.2);
  camera.mark('second round');
  await camera.run(0.3);
  await camera.cut();

  // Nobody sees how the pairs of the second round are taken, until she warns you.
  for (const card of PAIRS.slice(0, -1)) await takeUnseen(camera, card);
  await camera.take(PAIRS.at(-1), 0, 0.8);
  await camera.roll();
  camera.mark('she warns you');
  await nextTurn(camera);
  await camera.run(0.25);
  await camera.take(BLACKOUT, 0.55, 0.45);
  camera.mark('blackout');
  await camera.show(LINE_ON_THE_TABLE);
  await nextTurn(camera);
  await camera.run(0.9);
  await camera.pointAt('.tb-bubble.yours', 0.5);
  await camera.run(0.3);
  camera.mark('said');
  await camera.click();
  await camera.run(2.6);
}

export const night = {
  name: 'night',
  seconds: 32.5,
  sharp: 1.5,
  dice: 1,
  save: KNOWS_EVERYTHING,
  query: THE_NIGHT,
  hasPointer: true,
  play,
};
