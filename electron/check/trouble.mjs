/** The computer does not play along: the disk refuses, somebody holds the save, there is no 3D, the graphics take the program down. */
import fs from 'node:fs';
import { save, savedIn } from './helpers/game.mjs';
import { read } from './helpers/player.mjs';
import { launch, refuses } from './helpers/program.mjs';
import { say } from './helpers/report.mjs';
import { sleep, until } from './helpers/wait.mjs';

export async function trouble(me) {
  const file = me.at('saves/local/save.json');
  await diskRefuses(me, file);
  await saveCannotBeOpened(me, file);
  await no3D(me);
  await graphicsTakeItDown(me);
}

/** A folder stands where the new file wants to go. The player has to hear of it while playing, not only when closing. */
async function diskRefuses(me, file) {
  const onDisk = () => JSON.parse(read(file) || '{}').profile?.runs;
  const p = await launch(me);
  await save(p, 1);
  await sleep(300);
  fs.mkdirSync(`${file}.tmp`);
  await save(p, 2);
  await until('the notice', () => p.run('!!document.querySelector(".toast")'), 20_000);
  await sleep(200);
  await p.shot('trouble');
  say(onDisk() === 1, 'the disk refuses the save: a notice in the game, and the save before it is whole');
  fs.rmdirSync(`${file}.tmp`);
  await until('the save', () => onDisk() === 2, 9000);
  say(true, 'and when the disk gives in, the save arrives by itself');
  await p.quit();
}

/** A virus scanner holds it. A folder in its place does the same. With an empty save instead, the real one would be written over. */
async function saveCannotBeOpened(me, file) {
  fs.rmSync(`${file}.bak`, { force: true });
  fs.renameSync(file, `${file}.real`);
  fs.mkdirSync(file);
  say(
    (await refuses(me, 'fatal the save cannot be opened')) && fs.statSync(file).isDirectory(),
    'a save that cannot be opened: a message, not a new game',
  );
  fs.rmdirSync(file);
  fs.renameSync(`${file}.real`, file);
}

/** A message instead of a black window, and the next start is a careful one. */
async function no3D(me) {
  say(
    await refuses(me, 'fatal no picture', ['--disable-gpu', '--disable-software-rasterizer']),
    'a computer without 3D: a message, not a black window',
  );
  const before = me.log().length;
  const p = await launch(me);
  say(
    wasCareful(me, before) === 'true' && (await savedIn(p)) === 2,
    'the start after that is a careful one, with the save',
  );
  await p.quit();
}

/** Before the first picture, without a word: one careful start, then the usual one again. */
async function graphicsTakeItDown(me) {
  const afterOneSuchStart = { full: false, account: null, starts: 1, careful: '' };
  fs.writeFileSync(me.at('settings.json'), JSON.stringify(afterOneSuchStart));
  const careful = [];
  for (let i = 0; i < 2; i++) {
    const before = me.log().length;
    const p = await launch(me);
    careful.push(wasCareful(me, before));
    await p.quit();
  }
  say(
    careful.join() === 'true,false',
    'after a start that went down: a careful one, and then the usual way again',
    careful.join(),
  );
}

/** What the log says about the start after this place: 'true' or 'false'. */
const wasCareful = (me, from) => /"careful":(true|false)/.exec(me.log().slice(from))?.[1];
