/** The very first start: no errors, the language of Steam, sound. And every door is shut that has no business in a game. */
import { createRequire } from 'node:module';
import { demo } from './helpers/command.mjs';
import { pageErrors, steam } from './helpers/player.mjs';
import { launch } from './helpers/program.mjs';
import { say } from './helpers/report.mjs';
import { sleep } from './helpers/wait.mjs';

const { version } = createRequire(import.meta.url)('../../package.json');

export async function start(me) {
  const p = await launch(me, steam({ language: 'latam', deck: false, name: 'Robin' }));
  await hasNoErrors(p, me);
  await greetsThePlayer(p);
  await p.press('F1');
  await sleep(900);
  await p.shot('start');
  await staysInside(p);
  await isNoBrowser(p);
  const before = Date.now();
  say((await p.quit()) === 0, 'closes by itself', `${Date.now() - before} ms`);
}

async function hasNoErrors(p, me) {
  const byItsOwnClock = Number(/ready after (\d+) ms/.exec(me.log())?.[1]);
  say(
    !(await p.run('window.__error ?? ""')) && !pageErrors(me).length,
    'starts without errors',
    `${p.took} ms from the click to the title, ${byItsOwnClock} ms by its own clock`,
  );
  for (const line of pageErrors(me)) console.log(line);
}

async function greetsThePlayer(p) {
  say(
    (await p.run('document.documentElement.lang')) === 'es',
    'very first start: Steam speaks Latin American Spanish, the game too',
  );
  const shell = await p.run(
    '({ version: shell.version, steam: shell.steam, deck: shell.deck, language: shell.language, name: shell.name })',
  );
  say(
    shell.steam === !demo &&
      shell.version === version &&
      shell.language === 'latam' &&
      shell.name === 'Robin',
    'window.shell answers',
    JSON.stringify(shell),
  );
  say((await p.run('game.snd.ctx?.state')) === 'running', 'sound runs before the first button');
}

/** Tries every way out. The window that opens for the last one is refused by the program. */
const DOORS = `(async () => ({
  node: typeof require + typeof process + typeof module,
  net: await fetch('https://example.com/').then(() => 'open', () => 'shut'),
  file: await fetch('file:///etc/hosts').then(() => 'open', () => 'shut'),
  out: await fetch('game://app/../electron/main.cjs').then((r) => r.status),
  win: String(window.open('https://example.invalid/')),
}))()`;

async function staysInside(p) {
  const doors = await p.run(DOORS).catch((e) => ({ e: String(e) }));
  say(
    doors.node === 'undefinedundefinedundefined' &&
      doors.net === 'shut' &&
      doors.file === 'shut' &&
      doors.out !== 200,
    'the page reaches neither Node nor files nor the internet',
    JSON.stringify(doors),
  );
}

const CTRL = 2;
/** False: the page itself has answered the right button, and no menu opens. */
const RIGHT_BUTTON =
  '(() => { const e = new MouseEvent("contextmenu", { cancelable: true, bubbles: true }); return document.body.dispatchEvent(e); })()';

/** What a browser does with keys, a game must not do. */
async function isNoBrowser(p) {
  const size = () => p.run('devicePixelRatio + "/" + innerWidth');
  const before = await size();
  await p.press('Equal', CTRL);
  await p.press('Equal', CTRL);
  await p.press('KeyR', CTRL);
  await p.press('F12');
  await sleep(400);
  say(
    (await size()) === before && (await p.run('window.__ready')) === true && !(await p.run(RIGHT_BUTTON)),
    'no zoom, no reload with Ctrl+R, no menu under the right button',
  );
}
