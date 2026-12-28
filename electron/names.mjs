/**
 * Is electron/config.cjs all right? It is the one file that is changed by hand, perhaps on a phone, and a small slip in it should not end in a page
 * of error messages, or in a game that Steam does not know. Whatever needs the names and numbers outside the game (the packages, the files for
 * Steam) gets them from here.
 *
 *   node electron/names.mjs           says what is wrong, in words
 *   node electron/names.mjs steam     the same, and your own names and numbers have to be there: for the upload
 *   node electron/names.mjs demo      the numbers of the free demo. Also: demo steam
 *
 * GitHub runs it before anything is installed. So it needs nothing but Node.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const FILE = new URL('./config.cjs', import.meta.url);

/** The numbers that stand in the file until Steam has given out real ones. 480 is Valve's public test game. */
const TEST_APP = 480;
const TEST_DEPOTS = [481, 482, 483];
const TEST_DEPOTS_OF_THE_DEMO = [484, 485, 486];
const SYSTEMS = ['win32', 'linux', 'darwin'];

/** The names and numbers of the game or of its demo (edition.cjs). If something is not right: the reasons, and the end of the program. */
export function config(forSteam = false, forDemo = false) {
  const { names, complaints } = open(forSteam, forDemo);
  for (const [line, sentence] of complaints) console.error(asMessage(line, sentence));
  if (complaints.length) process.exit(1);
  // Only now: edition.cjs opens the file as well, and as an import it would do so before anybody has looked at it.
  return require('./edition.cjs').of(names, forDemo);
}

function open(forSteam, forDemo) {
  const text = fs.readFileSync(FILE, 'utf8');
  try {
    const names = require('./config.cjs');
    return { names, complaints: wrong(names, forSteam, text, forDemo) };
  } catch (e) {
    return { names: null, complaints: [slip(text, String(e.stack))] };
  }
}

/** GitHub shows its form of it on the first page of the run, with the line of the file. */
const asMessage = (line, sentence) =>
  process.env.GITHUB_ACTIONS
    ? `::error file=electron/config.cjs${line ? `,line=${line}` : ''},title=electron/config.cjs::${sentence.replaceAll('%', '%25')}`
    : `electron/config.cjs${line ? `, line ${line}` : ''}: ${sentence}`;

// ------------------------------------------------------------------ the file does not even open

const CURLY_QUOTE = /[\u2018\u2019\u201c\u201d]/;
const NOTES = /\/\/.*|^\s*\*.*/;

/** Node names the line, but its words ("Invalid or unexpected token") help nobody. As [line, sentence], like everything here. */
export function slip(text, stack) {
  const lines = text.split('\n');
  const curly = lines.findIndex((line) => CURLY_QUOTE.test(line.replace(NOTES, ''))) + 1;
  const at = curly || Number(/config\.cjs:(\d+)/.exec(stack)?.[1] ?? 0);
  const where = at ? `This is not right:  ${lines[at - 1].trim()}  ` : '';
  const advice = curly
    ? "The quotes are curly ones. Phones like to do that. They have to be straight, like in 'this'."
    : "Every name needs a straight quote before and after it, and every line a comma at the end: look at the line above it, too. If the name itself has an apostrophe, a \\ goes before that one: 'Moth\\'s Den'.";
  return [at, where + advice];
}

// ------------------------------------------------------------------ it opens, but does it make sense?

/** Everything that is wrong, as [line, sentence]. `text` is the file as it was written: people want to know the line. */
export function wrong(names, forSteam = false, text = '', forDemo = false) {
  const complaints = [];
  const say = (key, sentence) => complaints.push([lineOf(key, text), sentence]);
  lookAtNames(names, say);
  lookAtNumbers(names, forSteam, say);
  if (forDemo) lookAtDemo(names, forSteam, say);
  if (forSteam) lookForPlaceholders(names, say);
  return complaints;
}

/** Counted from 1, like editors do. 0: it is not there. */
const lineOf = (key, text) =>
  text.split('\n').findIndex((line) => new RegExp(`^\\s*${key}\\s*:`).test(line)) + 1;

const isNumber = (value) => Number.isInteger(value) && value > 0;

function lookAtNames(names, say) {
  for (const key of ['studio', 'game', 'copyright'])
    if (typeof names[key] !== 'string' || !names[key].trim()) say(key, `${key} is empty.`);
  for (const key of ['studioFolder', 'gameFolder', 'exe'])
    if (!/^[A-Za-z0-9]+$/.test(names[key]))
      say(
        key,
        `${key} may only have the letters A to Z and digits: no spaces, no accents, no signs. There it says "${names[key]}".`,
      );
  if (!/^[a-z][a-z0-9-]*(\.[a-z0-9-]+)+$/i.test(names.bundleId))
    say(
      'bundleId',
      `bundleId has to look like com.yourstudio.mothgirlblackout, without spaces. There it says "${names.bundleId}".`,
    );
}

function lookAtNumbers({ appId, upload, depots }, forSteam, say) {
  if (!isNumber(appId))
    say('appId', `appId has to be a number, without quotes, like 3123450. ${thereItSays(appId)}`);
  if (!Array.isArray(upload) || !upload.length || !upload.every((system) => SYSTEMS.includes(system))) {
    say('upload', "upload has to be ['win32'], or more of 'win32', 'linux' and 'darwin'.");
    return;
  }
  for (const system of upload) {
    const depot = depots?.[system];
    const number = `The number behind ${system} in depots`;
    if (!isNumber(depot))
      say('depots', `${number} has to be a number, without quotes, like 3123451. ${thereItSays(depot)}`);
    else if (depot === appId)
      say(
        'depots',
        `${number} is the AppID. A depot has a number of its own, usually the AppID plus 1: steam/README.md, step 3.`,
      );
    else if (forSteam && TEST_DEPOTS.includes(depot))
      say(
        'depots',
        `${number} is still the one of the test game. Put the number of your own depot there: steam/README.md, step 3.`,
      );
  }
}

/** On Steam the demo is an app of its own. The names it needs are made by edition.cjs, so only its numbers can be wrong. */
function lookAtDemo({ appId, upload, demo }, forSteam, say) {
  const own = demo ?? {};
  if (!isNumber(own.appId))
    say('demo', `appId in demo has to be a number, without quotes, like 3123460. ${thereItSays(own.appId)}`);
  else if (own.appId === appId && own.appId !== TEST_APP)
    say(
      'demo',
      'appId in demo is the AppID of the game. On Steam the demo is an app of its own, with its own number: steam/README.md, "The free demo".',
    );
  for (const system of Array.isArray(upload) ? upload : []) {
    const depot = own.depots?.[system];
    const number = `The number behind ${system} in demo`;
    if (!isNumber(depot))
      say('demo', `${number} has to be a number, without quotes, like 3123461. ${thereItSays(depot)}`);
    else if (forSteam && TEST_DEPOTS_OF_THE_DEMO.includes(depot))
      say(
        'demo',
        `${number} is still the one of the test game. Put the number of the depot there that belongs to the demo.`,
      );
  }
  if (forSteam && own.appId === TEST_APP)
    say(
      'demo',
      'The demo still has the test number 480. Put its own AppID there: steam/README.md, "The free demo".',
    );
}

/** What is good enough to try the game out, but not for the upload. */
function lookForPlaceholders({ appId, studioFolder }, say) {
  if (appId === TEST_APP)
    say(
      'appId',
      'The game still has the test number 480. Put your own AppID into electron/config.cjs first: steam/README.md, step 1.',
    );
  if (studioFolder === 'StudioName')
    say(
      'studioFolder',
      'studioFolder is still "StudioName". It becomes the folder of the saves and can never change again after the release, so your own name has to be there before the first upload: steam/README.md, step 1.',
    );
}

const thereItSays = (value) => `There it says ${JSON.stringify(value)}.`;

// ------------------------------------------------------------------ node electron/names.mjs

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const names = config(process.argv.includes('steam'), process.argv.includes('demo'));
  console.log(
    `electron/config.cjs is all right: ${names.game} by ${names.studio}, AppID ${names.appId}, saves in ${names.studioFolder}/${names.gameFolder}`,
  );
}
