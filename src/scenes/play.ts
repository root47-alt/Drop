/** Plays a scene: one beat after the other, until the last one or until somebody breaks it off. (How scenes are written: src/content/types.ts) */
import type { Beat, Choice, Cue } from '../content/types.ts';
import type { Game } from '../game.ts';
import { closeUp } from '../ui/closeup.ts';
import { cutin } from '../ui/cutin.ts';
import type { Line } from '../ui/line.ts';
import { humAlong, move } from './acting.ts';
import { direct, type House } from './stagehand.ts';

export interface PlayOptions extends House {
  /** The scene is broken off before the next beat. */
  isOver?: () => boolean;
}

type Say = Extract<Beat, { say: unknown }>;
type Write = Extract<Beat, { write: unknown }>;
type Tell = Extract<Beat, { tell: unknown }>;

/** After a pause of this length what she has said is over, and her bubble goes. */
const LONG_PAUSE_MS = 900;

export async function play(g: Game, beats: readonly Beat[] = [], options: PlayOptions = {}): Promise<void> {
  for (const [i, beat] of beats.entries()) {
    if (options.isOver?.()) return;
    const endCues = 'meanwhile' in beat ? startCues(g, beat, options) : null;
    await playBeat(g, beat, options, beats[i + 1]);
    endCues?.();
  }
}

async function playBeat(g: Game, beat: Beat, options: PlayOptions, next?: Beat): Promise<void> {
  if ('say' in beat) await say(g, beat);
  else if ('write' in beat) await write(g, beat, isPowerOn(next));
  else if ('tell' in beat) await tell(g, beat);
  else if ('ask' in beat) await ask(g, beat.ask, options);
  else if ('fx' in beat) await direct(g, beat.fx, options);
  else if ('show' in beat) cutin(g, beat.show);
  else if ('wait' in beat) {
    if (beat.wait >= LONG_PAUSE_MS) g.ui.hush();
    await g.wait(beat.wait);
  } else {
    const { body } = beat.pose;
    if (body && body !== g.world.lumi.body) g.ui.hush('speech'); // or the bubble would hang where her mouth was
    await move(g, beat.pose, beat.ms);
  }
}

// ---------------------------------------------------------------- the three voices
async function say(g: Game, { say, pose, near, from }: Say): Promise<void> {
  if (pose) void move(g, pose);
  if (near) {
    clearTheLeft(g);
    closeUp(g, near);
  }
  humAlong(g, say, pose);
  g.ui.lines.speech.from = from ?? null;
  await g.ui.line('speech', say);
  if (near) closeUp(g, null);
}

async function write(g: Game, { write, pose, on }: Write, isCutShort: boolean): Promise<void> {
  const { ui, world } = g;
  const line = ui.lines.writing;
  clearTheLeft(g);
  if (pose) void move(g, pose);
  const isInTheDust = on === 'table' || world.candle > 0 || world.lit < 0.4;
  g.snd.sfx(isInTheDust ? 'scratch' : 'pencil', { vol: 0.5 });
  ui.put('writing', write);
  if (on === 'table') world.dustWriting.write(line, write);
  else world.dustWriting.letGo();
  if (!isCutShort) return ui.next();
  await g.dir.until(() => !line.typing);
  await g.wait(400);
}

/** The power comes back while she is still writing: it does not wait until you have read the line. */
const isPowerOn = (next?: Beat): boolean => !!next && 'fx' in next && next.fx === 'power-on';

/** Her handwriting and her lips from very near stand on the left, where the pictures lie. */
const clearTheLeft = (g: Game): void => cutin(g, null);

async function tell(g: Game, { tell, pose }: Tell): Promise<void> {
  if (pose) void move(g, pose);
  await g.ui.line('tell', tell);
}

// ---------------------------------------------------------------- your answer
async function ask(g: Game, choices: readonly Choice[], options: PlayOptions): Promise<void> {
  const { ui } = g;
  ui.hush('tell');
  ui.fast = g.input.held.has('skip');
  const answer = await ui.choose(choices.map(({ t }) => ({ t })));
  ui.hush();
  await play(g, choices[answer].then, options);
}

// ---------------------------------------------------------------- what goes on beside a line
/**
 * The cues start with their line, and nobody waits for them. The function that comes back says that the reader is done:
 * then everything that is left happens at once.
 */
function startCues(g: Game, beat: Say | Write | Tell, options: PlayOptions): () => void {
  const cues = beat.meanwhile ?? [];
  const line = g.ui.lines['say' in beat ? 'speech' : 'write' in beat ? 'writing' : 'tell'];
  let nth = 0;
  let isRead = false;
  const giveCue = async (cue: Cue): Promise<void> => {
    if ('fx' in cue) await direct(g, cue.fx, options);
    else if (!isRead) await g.dir.until(() => isRead || typedPart(line) >= cue.at);
  };
  void (async () => {
    await null; // the pose of the line itself comes first
    while (!isRead && nth < cues.length) await giveCue(cues[nth++]);
  })();
  return () => {
    isRead = true;
    while (nth < cues.length) void giveCue(cues[nth++]);
  };
}

/** How much of a line can be seen, 0 to 1. */
function typedPart(line: Line): number {
  if (!line.typing) return 1;
  const letters = line.el.querySelectorAll('.c').length;
  return letters ? line.el.querySelectorAll('.c.in').length / letters : 1;
}
