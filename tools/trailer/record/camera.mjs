/** What a shot can do with the game. Whatever takes time is filmed while the camera rolls, and only then. */

/** While nobody looks, the time runs in steps of this length, and so many of them at once. */
const HURRY = { stepMs: 50, steps: 8 };
/** How often it looks whether something has happened, in seconds. */
const LOOKS_EVERY = 0.1;
/** Her eyelids: 0 is open. Nobody wants a still of her with half open eyes. */
const EYES_OPEN = 0.02;
const JPEG = { format: 'jpeg', quality: 97 };
/** Nobody sees how the game loads and what happens between two pieces. So that happens in a small window: drawing takes the time. */
export const SMALL_WINDOW = { width: 960, height: 540 };
/** The arrow that page.mjs has put onto the stage. */
const POINTER = '#film-pointer';

const smooth = (part) => part * part * (3 - 2 * part);

export class Camera {
  isRolling = false;
  /** How many pictures the film has. */
  pictures = 0;
  /** Moments that the cutter wants to find again: a name, and the second of the film. */
  marks = {};
  /** Every sound that begins while the camera rolls: [second of the film, name]. The cutter puts them on the beat. */
  heard = [];
  /** The stretches of sound that belong to the pictures, in seconds. */
  takes = [];
  pointer = { x: 1240, y: 1010 };

  /**
   * `write` takes a picture of the film, `keep` a still.
   * `sharp`: so many pixels for one pixel of the page. Nearly every piece of the trailer is zoomed in.
   */
  constructor(page, lens, { width, height, fps, sharp, write, keep }) {
    Object.assign(this, { page, lens, width, height, fps, sharp, write, keep });
  }

  // ---------------------------------------------------------------- the camera
  /** From now on every picture counts. */
  async roll() {
    await this.lookClosely();
    this.isRolling = true;
    await this.ask(() => (window.__heard.length = 0));
    this.takes.push([await this.ask(() => window.__soundTime())]);
  }

  async cut() {
    if (!this.isRolling) return;
    this.isRolling = false;
    this.takes.at(-1).push(await this.ask(() => window.__soundTime()));
    await this.lookAway();
  }

  mark(name) {
    this.marks[name] = this.pictures / this.fps;
  }

  /** Only what is kept is drawn with all its pixels. */
  lookClosely() {
    const { width, height, sharp } = this;
    return this.resize({ width, height, deviceScaleFactor: sharp });
  }

  lookAway() {
    return this.resize({ ...SMALL_WINDOW, deviceScaleFactor: 1 });
  }

  async resize(size) {
    await this.lens.send('Emulation.setDeviceMetricsOverride', { ...size, mobile: false });
    await this.ask(() => window.game.stage.fit());
  }

  async photo(how) {
    const { data } = await this.lens.send('Page.captureScreenshot', how);
    return Buffer.from(data, 'base64');
  }

  /** One exact picture of this moment. Nothing moves on, and nothing is filmed. */
  async still(name) {
    for (let i = 0; i < 20 && (await this.ask(areHerEyesMoving, EYES_OPEN)); i++) await this.hurry(0.1);
    await this.lookClosely();
    // The new size has emptied the canvas, so it is drawn twice, a moment apart.
    for (let i = 0; i < 2; i++) await this.ask(nextPicture, 1);
    this.keep(name, await this.photo({ format: 'png' }));
    await this.lookAway();
  }

  // ---------------------------------------------------------------- time
  async run(seconds) {
    if (!this.isRolling) return this.hurry(seconds);
    for (let left = Math.max(1, Math.round(seconds * this.fps)); left > 0; left--) await this.picture();
  }

  /** One picture of the film. */
  async picture() {
    const sounds = await this.ask(nextPicture, 1000 / this.fps);
    await this.write(await this.photo(JPEG));
    const second = Number((this.pictures / this.fps).toFixed(3));
    for (const name of sounds) this.heard.push([second, name]);
    this.pictures++;
  }

  /** Nobody looks: nothing is drawn. */
  async hurry(seconds) {
    const steps = Math.max(1, Math.round((seconds * 1000) / HURRY.stepMs));
    for (let left = steps; left > 0; left -= HURRY.steps)
      await this.ask(timeGoesOn, [Math.min(HURRY.steps, left), HURRY.stepMs]);
  }

  // ---------------------------------------------------------------- the page
  /** Runs a function inside the page. */
  ask(question, about) {
    return this.page.evaluate(question, about);
  }

  /** Waits for something to happen in the game, never for a number of seconds: nobody knows how long it takes. */
  async until(isSo, most = 30) {
    for (let waited = 0; waited < most; waited += LOOKS_EVERY) {
      if (await this.ask(isSo)) return;
      await this.run(LOOKS_EVERY);
    }
    throw new Error(`Waited ${most} s of the game in vain for this: ${isSo}`);
  }

  /** The table waits for a choice. */
  ready = (most) => this.until(() => window.game.spot === 'table', most);

  /** Hides what does not belong into this shot, until `show`. */
  hide(css) {
    return this.ask(addStyle, css);
  }

  show(css) {
    return this.ask(removeStyle, css);
  }

  // ---------------------------------------------------------------- the pointer
  /** Places are given in pixels of the stage (1920 x 1080). */
  async point(x, y, seconds = 0.45) {
    const from = this.pointer;
    const steps = this.isRolling ? Math.max(1, Math.round(seconds * this.fps)) : 1;
    const bend = (x - from.x) * 0.06;
    for (let step = 1; step <= steps; step++) {
      const part = smooth(step / steps);
      const lift = Math.sin(part * Math.PI) * bend;
      await this.movePointer(from.x + (x - from.x) * part, from.y + (y - from.y) * part - lift);
      if (this.isRolling) await this.picture();
    }
  }

  async movePointer(x, y) {
    this.pointer = { x, y };
    const [left, top] = await this.ask(movePointerTo, [x, y]);
    await this.page.mouse.move(left, top);
  }

  async click(seconds = 0.12) {
    await this.press();
    await this.run(seconds);
    await this.letGo();
  }

  async press() {
    await this.ask(pressPointer, true);
    await this.page.mouse.down();
  }

  async letGo() {
    await this.page.mouse.up();
    await this.ask(pressPointer, false);
  }

  hidePointer = () => this.hide(POINTER);

  /** Moves to the middle of an element. */
  async pointAt(css, seconds) {
    const place = await this.ask(middleOf, css);
    if (!place) throw new Error(`There is nothing like ${css}`);
    await this.point(...place, seconds);
  }

  /** Moves to one card of her hand. The first one on the left is 0. */
  async pointAtCard(card, seconds) {
    await this.point(...(await this.ask(placeOfCard, card)), seconds);
  }

  async take(card, seconds, pause) {
    await this.pointAtCard(card, seconds);
    await this.run(pause);
    await this.click();
  }
}

// ---------------------------------------------------------------- what follows runs inside the page
/** Returns the sounds that have begun with this picture. */
async function nextPicture(ms) {
  window.__isDrawing = true;
  await window.__clock.tick(ms);
  return window.__heard.splice(0);
}

async function timeGoesOn([steps, ms]) {
  window.__isDrawing = false;
  for (let step = 0; step < steps; step++) await window.__clock.tick(ms);
}

const areHerEyesMoving = (open) => window.game.world.lumi.blink > open;

function addStyle(css) {
  const style = document.createElement('style');
  style.dataset.hides = css;
  style.textContent = `${css} { visibility: hidden !important; }`;
  document.head.append(style);
}

function removeStyle(css) {
  for (const style of document.querySelectorAll('style')) if (style.dataset.hides === css) style.remove();
}

function movePointerTo([x, y]) {
  const pointer = document.getElementById('film-pointer');
  if (pointer) pointer.style.translate = `${x}px ${y}px`;
  const stage = window.game.stage.canvas.getBoundingClientRect();
  return [stage.left + (x / 1920) * stage.width, stage.top + (y / 1080) * stage.height];
}

const pressPointer = (isDown) => document.getElementById('film-pointer')?.classList.toggle('down', isDown);

function middleOf(css) {
  const element = document.querySelector(css);
  if (!element) return null;
  const box = element.getBoundingClientRect();
  const stage = window.game.stage.canvas.getBoundingClientRect();
  return [
    ((box.left + box.width / 2 - stage.left) / stage.width) * 1920,
    ((box.top + box.height / 2 - stage.top) / stage.height) * 1080,
  ];
}

const placeOfCard = (card) => window.__table.fan.spot(card);
