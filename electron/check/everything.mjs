/** The door for the people who check the game at Steam: with --all-nights everything is open, and the player's own save stays as it was. */
import { demo } from './helpers/command.mjs';
import { reach, runOf, save, savedIn } from './helpers/game.mjs';
import { read, steam } from './helpers/player.mjs';
import { launch } from './helpers/program.mjs';
import { leftOut, say } from './helpers/report.mjs';
import { sleep, until } from './helpers/wait.mjs';

export async function everything(me) {
  if (demo) {
    leftOut('left out: the demo has no door that opens everything');
    return;
  }
  const file = me.at('saves/76561190000000001/save.json');
  await playAnOrdinaryDay(me);
  const mine = read(file);
  await openEverything(me);
  say(read(file) === mine, "the player's own save is the same as before, letter by letter");
  await comeBackTheOrdinaryWay(me);
}

async function playAnOrdinaryDay(me) {
  const p = await launch(me, steam({ language: 'english' }));
  await save(p, 12);
  await p.quit();
}

async function openEverything(me) {
  const before = me.log().length;
  const p = await launch(me, steam({ language: 'english' }), ['--all-nights']);
  const goOn = await until(
    'the title',
    () => p.run('document.querySelector("[data-go=continue]")?.textContent'),
    20_000,
  );
  say(/night 5/i.test(goOn), 'with --all-nights a run waits on its fifth night', goOn);
  await p.shot('everything');
  await reach(p, 'wrapped');
  await sleep(1500);
  await p.quit();
  const sent = me.log().slice(before).includes('steam: achievement');
  say(!sent, 'an ending that is reached this way brings no achievement');
}

async function comeBackTheOrdinaryWay(me) {
  const p = await launch(me, steam({ language: 'english' }));
  const runs = await savedIn(p);
  say(
    runs === 12 && (await runOf(p)) === 'null',
    'started without it: everything is as the player left it',
    `${runs} runs`,
  );
  await p.quit();
}
