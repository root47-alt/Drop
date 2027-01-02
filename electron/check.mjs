/**
 * Plays the finished program from outside, as a player and as an accident would, and says what works.
 *
 *   npm run check:desktop                                       the package for this computer in release/
 *   node electron/check.mjs <folder> pictures=<folder>          another one, and keeps pictures to look at
 *   node electron/check.mjs only=start,pads                     only some of the checks
 *   node electron/check.mjs dev                                 without a package: dist/ and electron/ as they are (npm run build first)
 *   node electron/check.mjs demo                                the free demo (npm run pack:demo or pack:demo:linux first)
 *
 * It needs a package to try out (`npm run pack:win` or `pack:linux`): the one for Steam has no door for a test. The saves go into a folder
 * of their own, real ones are never touched. On Linux without a screen:  xvfb-run -a -s "-screen 0 1920x1080x24" npm run check:desktop
 * (and a window manager such as openbox, or the checks for full screen and pads are left out).
 *
 * Every check has a file with its name in check/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { accidents } from './check/accidents.mjs';
import { everything } from './check/everything.mjs';
import { exe, only, pictures } from './check/helpers/command.mjs';
import { speed, whereItStands } from './check/helpers/game.mjs';
import { player, removePlayers } from './check/helpers/player.mjs';
import { running, stopAll } from './check/helpers/program.mjs';
import { howManyFailed, say } from './check/helpers/report.mjs';
import { leaving } from './check/leaving.mjs';
import { other } from './check/other.mjs';
import { pads } from './check/pads.mjs';
import { saves } from './check/saves.mjs';
import { start } from './check/start.mjs';
import { steam } from './check/steam.mjs';
import { trouble } from './check/trouble.mjs';
import { window } from './check/window.mjs';

const CHECKS = { start, saves, accidents, trouble, other, steam, everything, leaving, window, pads };

if (pictures) fs.mkdirSync(pictures, { recursive: true });
console.log(`${exe}\n`);
for (const [name, check] of Object.entries(CHECKS)) if (!only || only.includes(name)) await run(name, check);
removePlayers();
console.log(howManyFailed() ? `${howManyFailed()} of the checks failed` : 'everything works');
process.exit(howManyFailed() ? 1 : 0);

/** Every check has a player of its own. One that stops in the middle does not stop the others. */
async function run(name, check) {
  const me = player(name);
  const started = Date.now();
  console.log(`-- ${name}`);
  try {
    await check(me);
  } catch (e) {
    say(false, `${name} stopped`, String(e?.message ?? e));
    await helpToFindOutWhy(name, me);
  }
  await stopAll();
  if (pictures) fs.writeFileSync(path.join(pictures, `${name}.log`), me.log());
  console.log(`   ${((Date.now() - started) / 1000).toFixed(0)} s\n`);
}

/** The last lines of the log, and what is on the screen. */
async function helpToFindOutWhy(name, me) {
  console.log(me.log().split('\n').slice(-12).join('\n'));
  for (const p of running) {
    try {
      console.log(`   it stands here: ${await whereItStands(p)}, ${await speed(p)} pictures a second`);
      await p.shot(`${name}-stopped`);
    } catch {
      /* the program is gone: the lines above say why */
    }
  }
}
