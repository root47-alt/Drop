/**
 * Presses anything, anywhere, in any order, and tells what broke by it. It needs the development server (npm run dev):
 *
 *   node tools/monkey.mjs                        sixty seconds, from the title
 *   node tools/monkey.mjs "?table=7" 300 12      five minutes at the card table, with other dice
 *
 * It has a browser of its own, so no real save is in danger. The same dice press the same things,
 * but the game runs in real time, so not always at the same moment.
 */
import { randomFrom, roll } from '../src/rules/random.ts';
import { listen, openBrowser, openGame, ready } from './browser.mjs';

const [query = '', seconds = '60', seed = '1'] = process.argv.slice(2);
const SIZE = { width: 1280, height: 720 };
const KEYS = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Enter',
  'Enter',
  'Enter',
  'Backspace',
  'Escape',
  'KeyF',
  'KeyT',
  'KeyN',
];
const PAUSE_MS = 40;
/** So many of the last things are told together with an error. */
const TOLD = 12;
/** A game that lets nobody do anything for so long hangs. */
const HANGS_AFTER_MS = 40_000;

const state = randomFrom(Number(seed));
const dice = () => roll(state);
const oneOf = (list) => list[Math.floor(dice() * list.length)];

const browser = await openBrowser();
const context = await browser.newContext({ viewport: SIZE, acceptDownloads: false });
const page = await context.newPage();
page.on('popup', (other) => other.close());

const last = [];
let presses = 0;
let faults = 0;
function complain(error) {
  faults++;
  console.log(`\nFAULT after ${last.join(', ')}\n${error}`);
}
listen(page, complain);

/** What it can do. Each one says what it has done. */
const DEEDS = {
  async button() {
    const pressed = await page.evaluate((chance) => {
      const isOpen = (button) =>
        button.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
        !button.matches('[disabled], [data-danger], .off, [inert] *');
      const open = [...document.querySelectorAll('button, [data-go]')].filter(isOpen);
      const button = open[Math.floor(chance * open.length)];
      button?.click();
      return button && (button.textContent.trim().slice(0, 30) || button.className);
    }, dice());
    return pressed ? `button "${pressed}"` : 'no button';
  },
  async key() {
    const key = oneOf(KEYS);
    await page.keyboard.press(key);
    return key;
  },
  async click() {
    const [x, y] = [Math.floor(dice() * SIZE.width), Math.floor(dice() * SIZE.height)];
    await page.mouse.click(x, y);
    return `click ${x},${y}`;
  },
};

async function pressSomething() {
  try {
    last.push(await oneOf(Object.values(DEEDS))());
  } catch {
    await ready(page); // it has pressed the button that starts the game anew
  }
  if (last.length > TOLD) last.shift();
  presses++;
  await page.waitForTimeout(PAUSE_MS);
}

await openGame(page, query);
for (const end = Date.now() + Number(seconds) * 1000; Date.now() < end;) await pressSomething();

const waitsForSomebody = () => {
  const { ui, spot, navs } = window.game;
  return !!(ui.waiting || ui.choosing || spot || navs.length);
};
await page
  .waitForFunction(waitsForSomebody, null, { timeout: HANGS_AFTER_MS })
  .catch(() => complain('The game waits for nobody any more.'));
const error = await page.evaluate(() => window.__error);
if (error) complain(error);

await browser.close();
console.log(`${presses} things pressed, ${faults} faults`);
process.exitCode = faults ? 1 : 0;
