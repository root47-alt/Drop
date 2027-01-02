/** Somebody starts the game twice, and the page crashes. */
import { save, savedIn } from './helpers/game.mjs';
import { launch, startWithoutLooking } from './helpers/program.mjs';
import { say } from './helpers/report.mjs';
import { sleep, until } from './helpers/wait.mjs';

export async function accidents(me) {
  const p = await launch(me);
  await save(p, 5);
  await startTwice(p, me);
  await crashThePage(p, me);
  await p.shot('after-crash');
  await p.quit();
}

async function startTwice(p, me) {
  const before = Date.now();
  const second = startWithoutLooking(me);
  const end = await Promise.race([
    new Promise((done) => second.once('exit', done)),
    sleep(15_000).then(() => 'still running'),
  ]);
  await sleep(200);
  say(
    end === 0 && /second start: showing the window/.test(me.log()) && p.code === null,
    'a second start shows the window of the first and goes',
    `${Date.now() - before} ms`,
  );
  if (second.exitCode === null) second.kill('SIGKILL');
}

async function crashThePage(p, me) {
  p.ask('Page.crash').catch(() => {});
  await until('the crash', () => / page gone /.test(me.log()), 10_000);
  await sleep(400);
  await p.ready();
  say(
    (await savedIn(p)) === 5 && p.code === null,
    'the page crashes: it starts again by itself, with the save',
  );
}
