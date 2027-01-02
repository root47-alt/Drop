/** Steam: achievements arrive, also when it is slow. A day without it does no harm. And the game speaks its language. */
import fs from 'node:fs';
import path from 'node:path';
import { config, demo } from './helpers/command.mjs';
import { reach } from './helpers/game.mjs';
import { player, steam as withSteam } from './helpers/player.mjs';
import { launch } from './helpers/program.mjs';
import { leftOut, say } from './helpers/report.mjs';
import { sleep, until } from './helpers/wait.mjs';

export async function steam(me) {
  if (demo) {
    leftOut('left out: the demo has no achievements in Steam');
    return;
  }
  const { achievements } = await import('../../src/content/achievements.ts');
  await reachTwo(me, achievements);
  await startAgainWithOneMissing(me, achievements);
  await startWithoutSteam(me);
  await startInChinese(player('letters'));
}

/** Has the program told Steam about this achievement, and that after this place in the log? */
const wasSent = (me, { id }, from = 0) =>
  me
    .log()
    .slice(from)
    .includes(`steam: achievement ${config.achievement(id)}`);

/** The second one comes in the moment before the end: Steam does not hear of it any more. */
async function reachTwo(me, [one, other]) {
  const p = await launch(me, withSteam({ language: 'german', done: ['FIRST_LIGHT'], busy: 3 }));
  say((await p.run('document.documentElement.lang')) === 'en', 'a language the game does not speak: English');
  await reach(p, endingOf(one));
  await until('the achievement', () => wasSent(me, one), 20_000);
  say(true, 'an achievement reaches Steam, also when Steam is slow', config.achievement(one.id));
  await reach(p, endingOf(other));
  await p.quit();
}
const endingOf = ({ id }) => id.replace(/^end\./, '');

async function startAgainWithOneMissing(me, [one, other]) {
  const before = me.log().length;
  const p = await launch(me, withSteam({ language: 'english', done: [config.achievement(one.id)] }));
  await until('the missing one', () => wasSent(me, other, before), 20_000);
  await sleep(300);
  say(
    !wasSent(me, one, before),
    'after the start only what Steam does not have is sent again',
    config.achievement(other.id),
  );
  await p.quit();
}

async function startWithoutSteam(me) {
  const p = await launch(me, {}, ['--no-steam']);
  say(
    (await p.run('shell.steam')) === false && (await p.run('game.data.profile.endings.length')) === 2,
    'a day without Steam: same saves, no achievements, no error',
  );
  await p.quit();
}

async function startInChinese(me) {
  if (!fs.existsSync(path.join(import.meta.dirname, '../../src/content/lang/zh.ts'))) return;
  const p = await launch(me, withSteam({ language: 'schinese' }));
  const { lang, fonts } = await p.run(
    '({ lang: document.documentElement.lang, fonts: [...document.fonts].filter((f) => / ZH\\W*$/.test(f.family)).map((f) => f.status) })',
  );
  say(
    lang === 'zh-Hans' && fonts.length > 3 && fonts.every((status) => status === 'loaded'),
    'Steam speaks Chinese: the game too, and its letters are in the package',
    JSON.stringify({ lang, fonts }),
  );
  await p.shot('chinese');
  await p.quit();
}
