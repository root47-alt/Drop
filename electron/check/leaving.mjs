/** "Quit" at the title: she says one word, and then the program closes. */
import fs from 'node:fs';
import { endOf, launch } from './helpers/program.mjs';
import { say } from './helpers/report.mjs';
import { sleep, until } from './helpers/wait.mjs';

const QUIT = 'document.querySelector("[data-danger]")';

export async function leaving(me) {
  hasBeenHereBefore(me);
  const p = await launch(me);
  await until('the title', () => p.run(`!!${QUIT}`), 20_000);
  await sleep(2500);
  await p.run(`${QUIT}.click()`);
  await sleep(1300);
  const plea = await p.run('document.querySelector(".speech")?.textContent ?? ""');
  await p.run(`${QUIT}.click()`).catch(() => {});
  const code = await endOf(p, 9000);
  say(code === 0 && plea !== '', '"Quit" at the title closes the program, after one word from her', plea);
}

/** On the very first start the title waits behind a sheet with two questions. */
function hasBeenHereBefore(me) {
  fs.mkdirSync(me.at('saves/local'), { recursive: true });
  fs.writeFileSync(me.at('saves/local/save.json'), JSON.stringify({ v: 1 }));
}
