/** Starts the program like a player, and holds on to its page. */
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { always, exe } from './command.mjs';
import { connect } from './page.mjs';
import { sleep, until } from './wait.mjs';

/** What runs at the moment: a check that stops in the middle leaves its program behind. */
export const running = new Set();

/**
 * Starts it for this player (player.mjs) and waits for the title. `variables` go into its environment, `words` onto its command line.
 * What comes back can do everything that page.mjs can, and:
 *   code      how the program has ended. null: it is still running
 *   over      comes when it ends, with the same number
 *   took      milliseconds from the start to the title
 *   ready()   waits for the game in the page, also after the page has started again
 *   quit()    closes it from inside
 */
export async function launch(who, variables = {}, words = []) {
  const port = await freePort();
  const started = Date.now();
  const child = startWithoutLooking(who, [`--remote-debugging-port=${port}`, ...words], variables);
  const p = { child, code: null };
  running.add(p);
  p.over = new Promise((done) =>
    child.once('exit', (code, signal) => {
      p.code = code ?? signal;
      running.delete(p);
      done(p.code);
    }),
  );
  const address = await until('the window', () => {
    if (p.code !== null) throw new Error(`the program ended with ${p.code}\n${who.log()}`);
    return addressOfThePage(port);
  });
  Object.assign(p, await connect(address));
  p.ready = () => until('the game', () => gameIsThere(p));
  p.quit = () => {
    p.run('shell.quit()').catch(() => {});
    return endOf(p, 6000);
  };
  await p.ready();
  p.took = Date.now() - started;
  return p;
}

/** How it ended, or that it did not within this time. */
export const endOf = (p, ms) => Promise.race([p.over, sleep(ms).then(() => 'still running')]);

/** Without holding on to its page: for a program that goes at once, or that cannot reach the title. */
export const startWithoutLooking = (who, words = [], variables = {}) =>
  spawn(exe, [...always, ...words], {
    env: { ...process.env, ...who.env, ...variables },
    stdio: 'ignore',
  });

/**
 * Starts it knowing that it cannot reach the title: does it say why? `reason` has to appear in the log. A message then waits for somebody to press
 * OK, so the program is stopped from here.
 */
export async function refuses(who, reason, words = []) {
  const before = who.log().length;
  const child = startWithoutLooking(who, words);
  const over = new Promise((done) => child.once('exit', done));
  let ok = true;
  try {
    await until(reason, () => who.log().slice(before).includes(reason), 30_000);
  } catch {
    ok = false;
  }
  await sleep(400);
  ok &&= child.exitCode === null;
  child.kill('SIGKILL');
  await over;
  await sleep(300);
  return ok;
}

export async function stopAll() {
  for (const p of running) {
    p.child.kill('SIGKILL');
    await p.over;
  }
}

async function addressOfThePage(port) {
  try {
    const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    return pages.find(({ type, url }) => type === 'page' && url.startsWith('game:'))?.webSocketDebuggerUrl;
  } catch {
    return null; // the door is not open yet
  }
}

async function gameIsThere(p) {
  try {
    return await p.run('window.__ready === true && !!window.game');
  } catch {
    return false;
  }
}

const freePort = () =>
  new Promise((done) => {
    const server = createServer().listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => done(port));
    });
  });
