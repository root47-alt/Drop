/**
 * Films one shot of the real game, picture by picture, with its real sound. It becomes three files:
 *
 *   <name>.mp4    the pictures, so good that nobody can tell them from the original after the cut
 *   <name>.wav    the sound
 *   <name>.json   how long it is, the marks that the shot has set, and when each sound was heard.
 *                 This one is written last: if it is there, the shot is complete.
 *
 * A shot that only takes stills (camera.still) leaves <name>.png and its <name>.json.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { listen } from '../../browser.mjs';
import { Camera, SMALL_WINDOW } from './camera.mjs';
import { clock } from './clock.mjs';
import { hasGestures, isReady, layDownSave, loadDice, prepare } from './page.mjs';
import { offlineSound, RATE } from './sound.mjs';

/** A page needs minutes to load on a busy computer. */
const PATIENCE_MS = 300_000;
/** The longest shot that the sound has room for, in seconds. The time before the camera rolls counts as well. */
const LONGEST = 300;
/** Bytes of a sample: 16 bit, left and right. */
const FRAME = 4;

/** `how`: { base, language, folder, width, height, fps, sharp }. Returns the number of pictures. */
export async function record(browser, shot, how) {
  mkdirSync(how.folder, { recursive: true });
  const context = await browser.newContext({ viewport: SMALL_WINDOW });
  try {
    const page = await context.newPage();
    listen(page, (error) => console.log(`   ${shot.name}: ${error}`));
    const grain = await openGame(page, shot, how);
    const film = new FilmFile(join(how.folder, `${shot.name}.mp4`), how.fps);
    const camera = new Camera(page, await context.newCDPSession(page), {
      ...how,
      write: (picture) => film.write(picture),
      keep: (name, picture) => writeFileSync(join(how.folder, `${name}.png`), picture),
    });
    await shot.play(camera);
    await camera.cut();
    await film.close();
    if (camera.pictures) await keepSound(page, camera, join(how.folder, `${shot.name}.wav`));
    keepNotes(camera, grain, shot, how);
    return camera.pictures;
  } finally {
    await context.close().catch(() => {}); // the browser may have died
  }
}

/** Returns the grain that was taken off the picture. */
async function openGame(page, shot, { base, language }) {
  if (shot.save) await page.addInitScript(layDownSave, JSON.stringify(shot.save));
  await page.addInitScript(clock);
  await page.addInitScript(offlineSound, [RATE, LONGEST]);
  await page.addInitScript(loadDice, shot.dice);
  await page.goto(`${base}/?${shot.query}&lang=${language}`, { waitUntil: 'load', timeout: PATIENCE_MS });
  await page.waitForFunction(isReady, null, { timeout: PATIENCE_MS });
  await page.waitForFunction(hasGestures, null, { timeout: PATIENCE_MS });
  const { hasPointer, hasMusic } = shot;
  // A screenshot has to look like the game.
  return page.evaluate(prepare, { hasPointer, hasMusic, keepsGrain: !shot.seconds });
}

/** The pictures go to ffmpeg one by one. A shot that only takes stills makes no film. */
class FilmFile {
  constructor(path, fps) {
    Object.assign(this, { path, fps, unfinished: `${path}.unfinished.mp4` });
  }

  start() {
    const pictures = ['-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(this.fps), '-i', '-'];
    const film = [
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '9',
      '-pix_fmt',
      'yuv420p',
      this.unfinished,
    ];
    const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...pictures, ...film], {
      stdio: ['pipe', 'inherit', 'inherit'],
    });
    this.isDone = new Promise((resolve, reject) => {
      ffmpeg.on('error', reject);
      ffmpeg.on('close', (code) => (code ? reject(new Error(`ffmpeg stopped with ${code}`)) : resolve()));
    });
    return ffmpeg;
  }

  /** Waits when ffmpeg is slower than the browser, or the pictures would fill the memory. */
  async write(picture) {
    this.ffmpeg ??= this.start();
    if (!this.ffmpeg.stdin.write(picture))
      await Promise.race([new Promise((resolve) => this.ffmpeg.stdin.once('drain', resolve)), this.isDone]);
  }

  async close() {
    if (!this.ffmpeg) return;
    this.ffmpeg.stdin.end();
    await this.isDone;
    renameSync(this.unfinished, this.path);
  }
}

async function keepSound(page, camera, path) {
  const text = await page.evaluate(() => window.__sound());
  const samples = Buffer.concat(text.split('\n').map((piece) => Buffer.from(piece, 'base64')));
  const place = (second) => Math.round(second * RATE) * FRAME;
  const heard = Buffer.concat(camera.takes.map(([from, to]) => samples.subarray(place(from), place(to))));
  if (!heard.some((byte) => byte !== 0)) console.log('   NOT A SOUND. Is something switched off?');
  writeFileSync(path, wav(heard));
}

function keepNotes(camera, grain, shot, { folder, fps, game }) {
  const { pictures, marks, heard } = camera;
  const notes = { fps, seconds: pictures / fps, grain, game, marks, heard };
  writeFileSync(join(folder, `${shot.name}.json`), JSON.stringify(notes));
}

/** The head of a sound file, and then the samples. */
function wav(samples) {
  const head = Buffer.alloc(44);
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + samples.length, 4);
  head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(2, 22);
  head.writeUInt32LE(RATE, 24);
  head.writeUInt32LE(RATE * FRAME, 28);
  head.writeUInt16LE(FRAME, 32);
  head.writeUInt16LE(16, 34);
  head.write('data', 36);
  head.writeUInt32LE(samples.length, 40);
  return Buffer.concat([head, samples]);
}
