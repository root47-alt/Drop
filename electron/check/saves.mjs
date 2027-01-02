/** What was played is there again: after Alt+F4, on the next day, when the power went out, and even with a broken file. */
import fs from 'node:fs';
import { play, runOf, save, speed } from './helpers/game.mjs';
import { pageErrors, read, steam } from './helpers/player.mjs';
import { endOf, launch } from './helpers/program.mjs';
import { say } from './helpers/report.mjs';
import { sleep, until } from './helpers/wait.mjs';

export async function saves(me) {
  const file = me.at('saves/76561190000000001/save.json');
  const firstDay = await launch(me, steam({ language: 'latam' }));
  const run = await playOneRound(firstDay);
  await closeWhileSaving(firstDay, file, run);
  const nextDay = await launch(me, steam({ language: 'english' }));
  await goOn(nextDay, run);
  await cutThePower(nextDay, file);
  await breakTheFile(me, file, run);
  await breakBothFiles(me, file);
}

const onDisk = (file) => JSON.parse(read(file) || '{}');

/** With the buttons of a pad only. The run has to be saved after it: in the middle of the night, not only at its end. */
async function playOneRound(p) {
  await p.run(`location.href = 'game://app/index.html?table=7&fast=1'`).catch(() => {});
  await sleep(300);
  await p.ready();
  await play(p, 'game.spot === "table"');
  await showsTheButtonsOfAPad(p);
  console.log(`      (${await speed(p)} pictures a second at the card table)`);
  await play(p, 'game.data.table.round > 0 && game.spot === "table"');
  const run = await runOf(p);
  const { night, round } = JSON.parse(run);
  say(
    night === 0 && round === 1,
    'a round can be played with the pad alone, and the run is saved after it',
    `night ${night + 1}, round ${round + 1}`,
  );
  return run;
}

async function showsTheButtonsOfAPad(p) {
  await p.press('End');
  await sleep(500);
  const hint = await p.run(
    '({ pad: document.documentElement.dataset.pad, keys: [...document.querySelectorAll("kbd[data-b]")].map((k) => getComputedStyle(k, "::before").content).join() })',
  );
  say(
    hint.pad === 'xbox' && hint.keys.includes('X'),
    'the hints show the buttons of a pad',
    JSON.stringify(hint),
  );
  await p.shot('pad-hints');
}

/** Like Alt+F4 right after a round. */
async function closeWhileSaving(p, file, run) {
  await sleep(200);
  void p
    .run(
      '(() => { for (let i = 0; i < 20; i++) { game.data.profile.runs = i; game.store(); } shell.quit(); })()',
    )
    .catch(() => {});
  const code = await endOf(p, 6000);
  say(
    code === 0 &&
      onDisk(file).profile.runs === 19 &&
      JSON.stringify(onDisk(file).table) === run &&
      fs.existsSync(`${file}.bak`),
    'closed in the same moment: the last of twenty saves is on the disk, the one before it as .bak',
  );
}

async function goOn(p, run) {
  say((await runOf(p)) === run, 'started again: the run is where it was');
  say(
    (await p.run('document.documentElement.lang')) === 'es',
    'and the language is the one from the save, not the one of Steam',
  );
  await until('the title', () => p.run('!!document.querySelector("[data-go=continue]")'), 20_000);
  await sleep(1500);
  await p.press('PageUp');
  await p.run('document.querySelector("[data-go=continue]").click()');
  await until('the night to go on', () => p.run('game.spot === "table"'), 20_000);
  say((await runOf(p)) === run, '"Continue" goes on in the middle of the night');
}

/** A moment after a save. */
async function cutThePower(p, file) {
  await save(p, 40);
  await sleep(150);
  p.child.kill('SIGKILL');
  await p.over;
  await sleep(300);
  say(onDisk(file).profile.runs === 40, 'killed 150 ms after a save: the save is there');
}

/** Only half of it has arrived on the disk. */
async function breakTheFile(me, file, run) {
  const whole = read(file);
  fs.copyFileSync(file, `${file}.bak`);
  fs.writeFileSync(file, whole.slice(0, whole.length >> 1));
  const p = await launch(me, steam({ language: 'english' }));
  say(
    (await runOf(p)) === run && fs.existsSync(`${file}.broken`),
    'broken save file: the copy before it is used, and the broken one is kept',
  );
  say(!pageErrors(me).length, 'no errors in the log');
  await p.quit();
}

async function breakBothFiles(me, file) {
  fs.writeFileSync(file, 'x');
  fs.writeFileSync(`${file}.bak`, '');
  const p = await launch(me, steam({ language: 'english' }));
  say(
    (await p.run('game.data.table')) === null && !(await p.run('window.__error ?? ""')),
    'both files broken: a fresh start, not a black window',
  );
  await p.quit();
}
