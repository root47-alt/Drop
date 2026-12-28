/** The browser for the tools that look at the game. Playwright is no part of the project: any one on this computer will do. */
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

/** Where the game runs: BASE=http://127.0.0.1:5190 node tools/… (`npm run dev` says it). */
export const BASE = process.env.BASE ?? 'http://127.0.0.1:5173';

function findPlaywright() {
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    const forEveryone = execSync('npm root -g', { encoding: 'utf8' }).trim();
    return createRequire(`${forEveryone}/`)('playwright');
  }
}

export const openBrowser = () => findPlaywright().chromium.launch();

/** Tells everything that goes wrong on this page. */
export function listen(page, tell) {
  page.on('pageerror', (error) => tell(error.stack?.slice(0, 400) ?? String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') tell(message.text().slice(0, 300));
  });
}

/** `query` is the end of the address, for example "?table=7". Ready means: the title or the table is there. */
export async function openGame(page, query = '') {
  await page.goto(`${BASE}/${query}`, { waitUntil: 'load' });
  await ready(page);
}
export const ready = (page) => page.waitForFunction('window.__ready === true', null, { timeout: 60_000 });
