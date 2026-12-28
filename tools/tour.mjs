/**
 * Visits every page of the game, photographs it and checks its letters (tour/audit.mjs).
 * It needs the development server (npm run dev):
 *
 *   node tools/tour.mjs <folder>                                      everything, in English and Spanish
 *   node tools/tour.mjs <folder> lang=ja only=shop,title size=844x390
 *
 * What it visits stands in tour/stops.mjs. A new page of the game gets a stop there.
 */
import { mkdirSync } from 'node:fs';
import { listen, openBrowser, openGame } from './browser.mjs';
import { audit } from './tour/audit.mjs';
import { STOPS } from './tour/stops.mjs';

const [folder, ...rest] = process.argv.slice(2);
if (!folder) {
  console.error('node tools/tour.mjs <folder> [lang=en,es] [only=title,shop] [size=1280x720]');
  process.exit(1);
}
const { lang = 'en,es', only, size = '1280x720' } = Object.fromEntries(rest.map((word) => word.split('=')));
const [width, height] = size.split('x').map(Number);
const PATIENCE_MS = 60_000;
/** The game never moves on by more than a twentieth of a second from one frame to the next. */
const SLOWEST = 20;

let pictures = 0;
let remarks = 0;
function remark(where, what) {
  remarks++;
  console.log(`${where}: ${what}`);
}

/** Somebody who walks through the game with a camera. The stops tell them where to go. */
class Visitor {
  nth = 0;

  constructor(page, name, language) {
    this.page = page;
    this.name = name;
    this.language = language;
  }

  /** `query`: a switch in the address, for example "table=7&visit=1". `save`: what this player has done before. */
  async open(query = '', save = null) {
    if (save)
      await this.page.addInitScript((text) => localStorage.setItem('mgb.save', text), JSON.stringify(save));
    await openGame(this.page, `?lang=${this.language}${query && `&${query}`}`);
  }

  /** Takes a picture and looks for letters that nobody can read. */
  async see(what) {
    const name = `${this.language}_${this.name}_${String(++this.nth).padStart(2, '0')}_${what}`;
    pictures++;
    await this.page.screenshot({ path: `${folder}/${name}.jpg`, type: 'jpeg', quality: 80 });
    for (const fault of await this.page.evaluate(audit)) remark(name, fault);
  }

  /** On a slow computer it takes longer, so that nothing is photographed half done. */
  async wait(seconds) {
    const frames = seconds * SLOWEST;
    await Promise.all([this.page.waitForTimeout(seconds * 1000), this.page.evaluate(framesGoBy, frames)]);
  }

  key = (name) => this.page.keyboard.press(name);
  /** The title, the pages and the menus: every button that leads on has a data-go. */
  go = (id) => this.click(`[data-go="${id}"]`);

  /** Buttons move and wait for a moment before they listen, so this tries until one is there. */
  async click(css, nth = 0) {
    await this.page.waitForFunction(isThere, [css, nth], { timeout: PATIENCE_MS });
    await this.page.evaluate(pressIt, [css, nth]);
    await this.wait(0.2);
  }

  until = (code) => this.page.waitForFunction(code, null, { timeout: PATIENCE_MS });

  /** Reads a scene to its end: a picture of every line, and always the first answer. */
  async read() {
    for (;;) {
      const state = await (await this.until(whatItWaitsFor)).jsonValue();
      if (state === 'page') return;
      await this.see(state);
      if (state === 'line') await this.key('Enter');
      else await this.click('.choice');
      await this.wait(0.4);
    }
  }
}

// ---------------------------------------------------------------- what follows runs inside the page
const isThere = ([css, nth]) =>
  [...document.querySelectorAll(css)].filter((button) => button.checkVisibility()).length > nth;
async function framesGoBy(many) {
  for (let nth = 0; nth < many; nth++) await new Promise(requestAnimationFrame);
}
const pressIt = ([css, nth]) =>
  [...document.querySelectorAll(css)].filter((button) => button.checkVisibility())[nth].click();

/** 'line': a line wants to be read. 'choice': it wants an answer. 'page': the scene is over, or something else has come up. */
function whatItWaitsFor() {
  const { ui, spot, navs } = window.game;
  if (ui.choosing) return 'choice';
  if (ui.waiting) return Object.values(ui.lines).some((line) => line.typing) ? '' : 'line';
  return spot || navs.some((nav) => nav.on) ? 'page' : '';
}

// ---------------------------------------------------------------- the tour
async function visit(browser, name, language) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  listen(page, (error) => remark(`${language}_${name}`, error));
  try {
    await STOPS[name](new Visitor(page, name, language));
    const error = await page.evaluate(() => window.__error);
    if (error) remark(`${language}_${name}`, error);
  } catch (error) {
    remark(`${language}_${name}`, `did not get through: ${error.message.slice(0, 300)}`);
  }
  await context.close();
}

mkdirSync(folder, { recursive: true });
const browser = await openBrowser();
const names = Object.keys(STOPS).filter((name) => !only || only.split(',').includes(name));
for (const language of lang.split(',')) for (const name of names) await visit(browser, name, language);
await browser.close();
console.log(`${pictures} pictures, ${remarks} remarks`);
process.exitCode = remarks ? 1 : 0;
