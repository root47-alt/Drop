/** What several shots do in the same way. */

/** The middle of the switch, on the stage. */
export const SWITCH = [1606, 900];
/** Here nothing reacts to the pointer. */
export const AWAY = [1440, 560];

/** A whole night of cards needs so long to load on a busy computer. In seconds of the game. */
const PATIENCE = 400;

/** A robot plays with these lamps until this moment (src/table/testbench.ts). Then it is our turn. */
export const robotUntil = (moment, { seed, night, lamps, more = '' }) =>
  `table=${seed}&night=${night}&lamps=${lamps}&auto=reader&until=${moment}${more}`;

/** The table is laid, and she waits for a card. */
export const sitDown = (camera) => camera.until(isYourTurn, PATIENCE);

/** What follows from the last click has been shown, and the table waits for the next one. */
export const nextTurn = (camera, most = 30) => camera.until(isYourTurn, most);

/** Takes a card while nobody looks. A click in the first moments of a turn would not count (src/ui/grace.ts), so it waits. */
export async function takeUnseen(camera, card) {
  await camera.take(card, 0, 0.8);
  await camera.until(isShowOn);
  await nextTurn(camera);
}

/** Flips the switch while the camera rolls. */
export async function flipTheSwitch(camera, seconds, pause) {
  await camera.point(...SWITCH, seconds);
  await camera.run(pause);
  camera.mark('flipped');
  await camera.click();
}

/**
 * Waits for the next line. It stands there for so many seconds from its first letter on, and then the reader goes on. So
 * everything happens at the same second in every language, however long the line is.
 */
export async function read(camera, seconds, name) {
  await camera.until(isLineThere);
  if (name) camera.mark(name);
  const { pictures } = camera;
  await camera.until(isRead, seconds);
  await camera.run(seconds - (camera.pictures - pictures) / camera.fps);
  await camera.ask(goOn);
}

/** Reads on until she gives you the lipstick. */
export async function untilTheLipstick(camera) {
  while (!(await camera.ask(hasLipstick))) {
    await camera.ask(goOn);
    await camera.hurry(0.1);
  }
}

/** Draws a line on her face with the lipstick. The places are those of the painting of her: src/scenes/drawing/herface.ts. */
export async function drawLine(camera, places, secondsPerPlace) {
  for (const place of places) await camera.point(...(await onHerFace(camera, place)), secondsPerPlace);
}

/** Where a place of the painting of her is on the stage. */
export const onHerFace = (camera, place) => camera.ask(placeOnTheStage, place);

/** '521,437 526,449' */
export const places = (text) => text.split(' ').map((place) => place.split(',').map(Number));

// ---------------------------------------------------------------- what follows runs inside the page
const isYourTurn = () => window.game.spot === 'table';
const isShowOn = () => window.game.spot !== 'table';

const isLineThere = () => {
  const { waiting, lines } = window.game.ui;
  return waiting || Object.values(lines).some((line) => line.typing);
};

/** It has been written to its end, and the game waits for the reader. */
export const isRead = () => {
  const { waiting, lines } = window.game.ui;
  return waiting && !Object.values(lines).some((line) => line.typing);
};

const goOn = () => {
  const { ui } = window.game;
  if (ui.waiting && !Object.values(ui.lines).some((line) => line.typing)) ui.go();
};

const hasLipstick = () => !!document.querySelector('.tm-lipstick');

const placeOnTheStage = ([x, y]) => {
  const { lumi, lumiCam } = window.game.world;
  const m = lumi.matrix(lumiCam);
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
};
