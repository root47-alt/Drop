/** Everything around the table: how she comes in, her mouth, Watt's counter, the wall with the lamps, and the title. */
import { KNOWS_EVERYTHING } from './save.ts';
import { drawLine, onHerFace, places, read, robotUntil, untilTheLipstick } from './moves.mjs';

/** She comes in through the window, for the first time. */
const window_ = {
  name: 'window',
  seconds: 5.3,
  sharp: 1,
  dice: 1,
  query: 'table=7&visit=1',
  async play(camera) {
    // "3:04 in the morning." It is still dark.
    await read(camera, 6);
    await camera.hurry(0.55);
    await camera.roll();
    await read(camera, 2.25);
    camera.mark('opens');
    await camera.run(3);
  },
};

/** Somebody pulls the cord, and she writes in the dark. The menu makes room for the last words of the trailer. */
const title = {
  name: 'title',
  seconds: 9,
  sharp: 1.5,
  dice: 5,
  save: KNOWS_EVERYTHING,
  query: '',
  hasPointer: true,
  async play(camera) {
    await camera.until(hasMenu, 60);
    await camera.hurry(4);
    await camera.point(1250, 760);
    await camera.hide('.tm-menu, .tm-moth');
    await camera.roll();
    await camera.run(1.5);
    await camera.pointAt('.tm-knob', 0.7);
    await camera.run(0.2);
    await camera.ask(chooseWhatSheWrites);
    camera.mark('pull');
    await camera.click();
    await camera.run(0.15);
    await camera.hidePointer(); // the lights are out
    await camera.run(6.3);
  },
};

const hasMenu = () => !!document.querySelector('.tm [data-go=play]');

/** In the dark she writes one of seven sentences, or none (src/scenes/title.ts). The trailer needs the first one. */
const chooseWhatSheWrites = () => {
  const dice = Math.random;
  Math.random = () => dice() * 0.8;
  window.game.data.bags['title.dark'] = [0];
};

/** You draw her a smile, in three lines. */
const SMILE = [
  '521,437 526,449 535,458 546,465 558,468 570,469 583,466 594,459 602,449 607,438 610,428',
  '513,443 521,438 530,436',
  '602,424 611,426 619,432',
];

const draw = {
  name: 'draw',
  seconds: 13.5,
  sharp: 1.5,
  dice: 3,
  save: KNOWS_EVERYTHING,
  query: 'table=7&visit=4',
  async play(camera) {
    await untilTheLipstick(camera);
    // "In the album". A piece of it would be seen in the phone film.
    await camera.hide('.toast');
    await camera.hurry(1.4);
    await camera.point(...(await onHerFace(camera, [515, 470])));
    await camera.roll();
    await camera.run(0.3);
    camera.mark('line');
    for (const [first, ...line] of SMILE.map(places)) {
      await camera.point(...(await onHerFace(camera, first)), 0.22);
      await camera.press();
      await drawLine(camera, line, 0.075);
      await camera.letGo();
      await camera.run(0.05);
    }
    await camera.run(0.5);
    camera.mark('done');
    await camera.ask(sayDone);
    await read(camera, 2.5, 'looks into a spoon');
    await read(camera, 3.6, 'has an opinion');
  },
};

const sayDone = () => [...document.querySelectorAll('.lipbar .choice:not(.arrow)')].at(-1).click();

/** Two lamps are bought at Watt's counter. */
const shop = {
  name: 'shop',
  seconds: 4.6,
  sharp: 1.5,
  dice: 6,
  save: KNOWS_EVERYTHING,
  query: robotUntil('shop', { seed: 21, night: 3, lamps: 'toast,rose,mirror,disco', more: '&dust=14' }),
  hasPointer: true,
  async play(camera) {
    await camera.until(isInTheShop, 400);
    await camera.hurry(5);
    await camera.point(1000, 640);
    await camera.roll();
    await camera.run(0.3);
    for (const offer of [3, 2]) {
      await camera.pointAt(`.sp-offer:nth-of-type(${offer})`, 0.4);
      await camera.run(0.12);
      camera.mark(`buy ${offer}`);
      await camera.click();
      await camera.run(1.5);
    }
  },
};

export const isInTheShop = () => window.game.spot === 'shop';

/** The collection, with every lamp there is. */
const wall = {
  name: 'wall',
  seconds: 2,
  sharp: 1.5,
  dice: 5,
  save: KNOWS_EVERYTHING,
  query: '',
  async play(camera) {
    await openTheCollection(camera);
    await camera.hurry(4);
    await camera.roll();
    await camera.run(2);
  },
};

export async function openTheCollection(camera) {
  await camera.until(hasCollectionButton, 60);
  await camera.hurry(1);
  await camera.ask(clickCollection);
  await camera.until(hasWall);
}

const hasCollectionButton = () => !!document.querySelector('.tm [data-go=collection]');
const clickCollection = () => document.querySelector('.tm [data-go=collection]').click();
const hasWall = () => !!document.querySelector('.co-lamps');

export const around = [window_, title, draw, shop, wall];
