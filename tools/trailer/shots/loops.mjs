/**
 * The three moving pictures in the text of the shop page: steam/store/page/fields.en.md, chapter 10. No word is to be
 * seen in them, so one film is enough for all languages. They begin again and again, so each one ends where it began.
 */
import { drawLine, flipTheSwitch, nextTurn, onHerFace, places } from './moves.mjs';
import { sitDown, takeUnseen, untilTheLipstick } from './moves.mjs';
import { THE_NIGHT } from './night.mjs';
import { KNOWS_EVERYTHING } from './save.ts';
import { THE_GREATEST_NUMBER } from './special.mjs';

/** Everything on the table that has words on it. */
const PAPERS =
  '.tb-sign, .tb-night, .tb-slips, .tb-pockets, .tb-head, .tb-prize, .tb-missing, .tb-waiting, .tb-say, .tb-write';
/** The buttons in the corners. */
const BUTTONS = '.corner';

/** Two of her have pointed at a card. Her eyes lie, and the pointer goes there. */
const point = {
  name: 'loop_point',
  seconds: 6,
  sharp: 1.25,
  dice: 1,
  save: KNOWS_EVERYTHING,
  query: THE_NIGHT,
  hasPointer: true,
  async play(camera) {
    await sitDown(camera);
    await camera.hurry(2);
    await takeUnseen(camera, 2);
    await camera.hide(`${PAPERS}, ${BUTTONS}, .tb-meter`);
    const rest = [1180, 1000];
    await camera.point(...rest);
    await camera.hurry(1);
    await camera.roll();
    await camera.run(0.8);
    await camera.pointAtCard(5, 0.9);
    await camera.run(2.4);
    await camera.point(...rest, 0.9);
    await camera.run(1);
  },
};

/** The switch, the lamps, the number, and she hides her face. */
const lights = {
  name: 'loop_lights',
  seconds: 6,
  sharp: 1,
  dice: 4,
  save: KNOWS_EVERYTHING,
  query: THE_GREATEST_NUMBER,
  hasPointer: true,
  async play(camera) {
    await sitDown(camera);
    await camera.hide(`${PAPERS}, ${BUTTONS}, .tb-row`);
    await camera.hurry(1.2);
    await camera.point(1500, 980);
    await camera.roll();
    await camera.run(0.5);
    await flipTheSwitch(camera, 0.35, 0.15);
    await camera.run(4.9);
  },
};

/** A crooked line, and one of her eyes has a look (it does so whenever the lipstick rests: scenes/drawing/drawmouth.ts). */
const mouth = {
  name: 'loop_mouth',
  seconds: 6.5,
  sharp: 1.25,
  dice: 3,
  save: KNOWS_EVERYTHING,
  query: 'table=7&visit=4',
  async play(camera) {
    const [first, ...half] = places('519,446 527,455 536,452 545,461 555,458 563,467 572,463');
    const rest = places('581,470 590,462 599,464 606,452 613,449 618,438');
    await untilTheLipstick(camera);
    await camera.hide(`.lipbar, .paper, .toast, ${BUTTONS}`);
    await camera.hurry(1.4);
    await camera.point(...(await onHerFace(camera, [512, 462])));
    await camera.roll();
    await camera.run(0.35);
    await camera.point(...(await onHerFace(camera, first)), 0.25);
    await camera.press();
    await drawLine(camera, half, 0.17);
    await camera.letGo();
    await camera.run(2.3);
    await camera.press();
    await drawLine(camera, rest, 0.17);
    await camera.letGo();
    await camera.run(1.2);
  },
};

export const loops = [point, lights, mouth];
