/**
 * Is electron/config.cjs all right? It is the one file that is changed by hand, perhaps on a phone, and a small slip in it should not end in a page
 * of error messages, or in a game that Steam does not know. Everything that needs the file outside the game (packages, files for Steam) gets it from here.
 *
 *   node electron/names.mjs           says what is wrong, in words
 *   node electron/names.mjs steam     the same, and your own names and numbers have to be there: for the upload
 *   node electron/names.mjs demo      the numbers of the free demo. Also: demo steam
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url),
  file = new URL('./config.cjs', import.meta.url),
  CURLY = /[\u2018\u2019\u201c\u201d]/;
/** Where the words [what] stand in the text, for people: line numbers from 1. 0: nowhere. */
const line = (text, what) => text.split('\n').findIndex((l) => what.test(l)) + 1;

/** The file does not even open. Node names a line, but its words ("Invalid or unexpected token") help nobody. */
export const slip = (text, stack) => {
  const code = text.split('\n'),
    at = Number(/config\.cjs:(\d+)/.exec(stack)?.[1] ?? 0),
    curly = code.findIndex((l) => CURLY.test(l.replace(/\/\/.*|^\s*\*.*/, ''))) + 1,
    n = curly || at;
  return [
    n,
    `${n ? `This is not right:  ${code[n - 1].trim()}  ` : ''}${
      curly
        ? "The quotes are curly ones. Phones like to do that. They have to be straight, like in 'this'."
        : "Every name needs a straight quote before and after it, and every line a comma at the end: look at the line above it, too. If the name itself has an apostrophe, a \\ goes before that one: 'Moth\\'s Den'."
    }`,
  ];
};

/** Everything that is wrong with the names and numbers, as [line, sentence]. */
export const wrong = (c, steam = false, text = '', demo = false) => {
  const list = [],
    say = (key, words) => list.push([line(text, new RegExp(`^\\s*${key}\\s*:`)), words]),
    whole = (n) => Number.isInteger(n) && n > 0;
  for (const k of ['studio', 'game', 'copyright'])
    if (typeof c[k] !== 'string' || !c[k].trim()) say(k, `${k} is empty.`);
  for (const k of ['studioFolder', 'gameFolder', 'exe'])
    if (!/^[A-Za-z0-9]+$/.test(c[k]))
      say(
        k,
        `${k} may only have the letters A to Z and digits: no spaces, no accents, no signs. There it says "${c[k]}".`,
      );
  if (!/^[a-z][a-z0-9-]*(\.[a-z0-9-]+)+$/i.test(c.bundleId))
    say(
      'bundleId',
      `bundleId has to look like com.yourstudio.mothgirlblackout, without spaces. There it says "${c.bundleId}".`,
    );
  if (!whole(c.appId))
    say(
      'appId',
      `appId has to be a number, without quotes, like 3123450. There it says ${JSON.stringify(c.appId)}.`,
    );
  if (
    !Array.isArray(c.upload) ||
    !c.upload.length ||
    c.upload.some((p) => !['win32', 'linux', 'darwin'].includes(p))
  )
    say('upload', "upload has to be ['win32'], or more of 'win32', 'linux' and 'darwin'.");
  else
    for (const p of c.upload) {
      if (!whole(c.depots?.[p]))
        say(
          'depots',
          `The number behind ${p} in depots has to be a number, without quotes, like 3123451. There it says ${JSON.stringify(c.depots?.[p])}.`,
        );
      else if (c.depots[p] === c.appId)
        say(
          'depots',
          `The number behind ${p} in depots is the AppID. A depot has a number of its own, usually the AppID plus 1: steam/README.md, step 3.`,
        );
      else if (steam && [481, 482, 483].includes(c.depots[p]))
        say(
          'depots',
          `The number behind ${p} in depots is still the one of the test game. Put the number of your own depot there: steam/README.md, step 3.`,
        );
    }
  if (demo) {
    // the demo has two numbers of its own, and its button leads to the page of the game
    const d = c.demo ?? {},
      at = (words) => say('demo', words);
    if (!whole(d.appId))
      at(
        `appId in demo has to be a number, without quotes, like 3123460. There it says ${JSON.stringify(d.appId)}.`,
      );
    else if (d.appId === c.appId && d.appId !== 480)
      at(
        'appId in demo is the AppID of the game. On Steam the demo is an app of its own, with its own number: steam/README.md, "The free demo".',
      );
    for (const p of Array.isArray(c.upload) ? c.upload : [])
      if (!whole(d.depots?.[p]))
        at(
          `The number behind ${p} in demo has to be a number, without quotes, like 3123461. There it says ${JSON.stringify(d.depots?.[p])}.`,
        );
      else if (steam && [484, 485, 486].includes(d.depots[p]))
        at(
          `The number behind ${p} in demo is still the one of the test game. Put the number of the depot there that belongs to the demo.`,
        );
    if (steam && d.appId === 480)
      at(
        'The demo still has the test number 480. Put its own AppID there: steam/README.md, "The free demo".',
      );
  }
  if (steam && c.appId === 480)
    say(
      'appId',
      'The game still has the test number 480. Put your own AppID into electron/config.cjs first: steam/README.md, step 1.',
    );
  if (steam && c.studioFolder === 'StudioName')
    say(
      'studioFolder',
      'studioFolder is still "StudioName". It becomes the folder of the saves and can never change again after the release, so your own name has to be there before the first upload: steam/README.md, step 1.',
    );
  return list;
};

/** The checked file, as the names of the game or of its demo (edition.cjs). If it is not all right, the reasons, and the end. GitHub shows them on the first page of the run. */
export const config = (steam = false, demo = false) => {
  const text = fs.readFileSync(file, 'utf8');
  let c = null,
    list;
  try {
    c = require('./config.cjs');
    list = wrong(c, steam, text, demo);
  } catch (e) {
    list = [slip(text, String(e.stack))];
  }
  for (const [n, words] of list)
    console.error(
      process.env.GITHUB_ACTIONS
        ? `::error file=electron/config.cjs${n ? `,line=${n}` : ''},title=electron/config.cjs::${words.replaceAll('%', '%25')}`
        : `electron/config.cjs${n ? `, line ${n}` : ''}: ${words}`,
    );
  if (list.length) process.exit(1);
  // Only now: edition.cjs opens the file as well, and as an import it would do so before anybody has looked at it.
  return require('./edition.cjs').of(c, demo);
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const c = config(process.argv.includes('steam'), process.argv.includes('demo'));
  console.log(
    `electron/config.cjs is all right: ${c.game} by ${c.studio}, AppID ${c.appId}, saves in ${c.studioFolder}/${c.gameFolder}`,
  );
}
