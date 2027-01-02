/** Two programs and one player: what was played in the free demo is there in the full game, and the demo itself bothers nobody. */
import fs from 'node:fs';
import path from 'node:path';
import { config, demo } from './helpers/command.mjs';
import { reach, savedIn } from './helpers/game.mjs';
import { player, steam } from './helpers/player.mjs';
import { launch } from './helpers/program.mjs';
import { say } from './helpers/report.mjs';
import { sleep, until } from './helpers/wait.mjs';

export async function other(me) {
  const p = await launch(me, steam({ language: 'english' }));
  if (demo) {
    await demoKeepsToItself(p, me);
    return;
  }
  say((await savedIn(p)) === 0, 'without a demo: a new game');
  await p.quit();
  await fullGameGoesOnWithTheDemo(player('after-demo'));
}

/** The demo has no achievements in Steam, so it says nothing of them there. */
async function demoKeepsToItself(p, me) {
  await reach(p, 'goodnight');
  await sleep(1500);
  say(
    !/steam: achievement/.test(me.log()) && (await p.run('shell.steam')) === false,
    'the demo keeps what was reached to itself',
  );
  say(/Demo/.test(me.root), 'and its saves lie in a folder of their own', path.basename(me.root));
  await p.quit();
}

async function fullGameGoesOnWithTheDemo(me) {
  const demoSaves = path.join(me.root, '..', config.demoFolder, 'saves/76561190000000001');
  const played = { v: 1, profile: { version: 1, runs: 3, endings: ['goodnight'] } };
  fs.mkdirSync(demoSaves, { recursive: true });
  fs.writeFileSync(path.join(demoSaves, 'save.json'), JSON.stringify(played));
  const p = await launch(me, steam({ language: 'english' }));
  say((await savedIn(p)) === 3, 'the first start after the demo: what was played there is here');
  await until('the achievement', () => /steam: achievement/.test(me.log()), 20_000);
  say(true, 'and Steam hears what was reached in it');
  await p.quit();
}
