/** Films the shots that are missing. Whatever is there and still fits is not filmed again, so all of it can be stopped at any time. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statfsSync } from 'node:fs';
import { join } from 'node:path';
import { openBrowser } from '../../browser.mjs';
import { record } from '../record/record.mjs';
import { startServer } from './server.mjs';

/** A browser that runs out of memory dies. Then the shot begins again. */
const TRIES = 3;
/** So much room has to be left on the disk, in bytes. A shot can need 200 MB. */
const ROOM = 600e6;

/** `how`: { language, size: { width, height, fps, sharp? }, folder, again }. */
export async function filmWhatIsMissing(shots, how) {
  mkdirSync(how.folder, { recursive: true });
  const game = stateOfTheGame();
  const missing = shots.filter((shot) => how.again.includes(shot.name) || !isThere(shot, how, game));
  console.log(`${shots.length} shots are needed, ${missing.length} of them have to be filmed.`);
  if (!missing.length) return;
  const clock = new Clock(missing, how.size.fps);
  const server = await startServer();
  try {
    for (const shot of missing) {
      stopIfTheDiskIsFull(how.folder);
      const pictures = await film(shot, { ...how, ...sizeFor(shot, how), base: server.base, game });
      clock.tell(shot, pictures);
    }
  } finally {
    server.stop();
  }
}

/** A still has no length, and it is always taken with all its pixels: it is made smaller later. */
const sizeFor = ({ seconds, sharp }, { size }) => ({
  ...size,
  ...(seconds ? { sharp: size.sharp ?? sharp } : { width: 1920, height: 1080, sharp }),
});

/** The notes of a shot are written last. They say from which state of the game it is. */
function isThere(shot, { folder, size }, game) {
  const notes = join(folder, `${shot.name}.json`);
  if (!existsSync(notes)) return false;
  const was = JSON.parse(readFileSync(notes, 'utf8'));
  return was.game === game && (!shot.seconds || was.fps === size.fps);
}

/** Everything that can be seen or heard lies in these two folders. A plus: somebody is working on it. */
function stateOfTheGame() {
  const git = (...words) =>
    execFileSync('git', [...words, '--', 'src', 'public'], { encoding: 'utf8' }).trim();
  return git('log', '-1', '--format=%h') + (git('status', '--porcelain') ? '+' : '');
}

async function film(shot, how) {
  for (let nth = 1; ; nth++) {
    const browser = await openBrowser();
    try {
      return await record(browser, shot, how);
    } catch (error) {
      if (nth === TRIES) throw error;
      console.log(`   ${shot.name}: ${String(error).split('\n')[0]} Once more.`);
    } finally {
      await browser.close().catch(() => {});
    }
  }
}

function stopIfTheDiskIsFull(folder) {
  const { bavail, bsize } = statfsSync(folder);
  if (bavail * bsize > ROOM) return;
  throw new Error('The disk is nearly full. Make room and start again: what is filmed stays there.');
}

/** Says after every shot how long the rest will take. */
class Clock {
  begin = Date.now();
  filmed = 0;
  done = 0;

  constructor(shots, fps) {
    Object.assign(this, { fps, all: shots.reduce((sum, shot) => sum + this.sizeOf(shot, fps), 0) });
  }

  /** In pictures. A still costs about as much time as loading the game and a few of them. */
  sizeOf = ({ seconds }, fps = this.fps) => 40 + seconds * fps;

  tell(shot, pictures) {
    this.done += this.sizeOf(shot);
    const minutes = (Date.now() - this.begin) / 60_000;
    const left = (minutes / this.done) * (this.all - this.done);
    console.log(`   ${shot.name}: ${pictures || 'one'} pictures. About ${Math.ceil(left)} minutes are left.`);
  }
}
