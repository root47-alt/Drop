/**
 * She has fallen asleep on the table and talks in her sleep: one sentence, in small letters, always true.
 * It appears on the table in front of her, in the dust from her wings. Every sentence is kept in the notebook.
 */
import { DEEP_FROM, MUMBLES } from '../../content/mumbles.ts';
import { h } from '../../engine/dom.ts';
import type { RGB } from '../../engine/gfx.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { hearMumble } from '../../rules/books.ts';
import type { CardTable } from '../cardtable.ts';
import { rowsOf } from './bubble.ts';
import { lettered } from './letters.ts';
import './sleeptalk.css';

/** So many rows fit between her sleeves and the edge of the table. Longer sentences get smaller letters. */
const MOST_ROWS = 2;
/** Seconds from word to word: she is in no hurry. */
const PACE = 0.2;
/** So long the whole sentence stands there: at least, and for every letter. */
const TO_READ = { atLeast: 1.3, perLetter: 0.035 };
/** How long it takes until the dust is blown away, in seconds. */
const FADE = 0.7;
const DUST: RGB = [0.86, 1, 0.72];

/** The sentence that she has not said for the longest time, or the deep one. The notebook remembers it. */
export function nextMumble(g: Game, isDeep = false): T {
  const sentences = MUMBLES.filter(({ deep }) => deep === isDeep);
  const { id, write } = g.bag(isDeep ? 'mumble.deep' : 'mumble', sentences)!;
  g.data.profile = hearMumble(g.data.profile, id);
  g.store();
  return write;
}

/** `overload`: how much light she has had. `more` are seconds on top, if there is something else to read at the same time. */
export async function talkInHerSleep(
  { g, hud, sleeper, sounds }: CardTable,
  overload: number,
  more = 0,
): Promise<void> {
  const text = h('p', null, lettered(g.tr(nextMumble(g, overload >= DEEP_FROM))));
  const el = h('div.tb-asleep', null, text);
  hud.el.append(el);
  el.classList.toggle('long', rowsOf(text).length > MOST_ROWS);
  sleeper.stir();
  sounds.hum('sleepy', 0.55);
  const words = [...text.querySelectorAll<HTMLElement>('.w')];
  await writeInTheDust(g, el, words, () => sleeper.mumble(), more);
  el.remove();
}

/** Word after word, and then it is gone. A click and she turns over. */
async function writeInTheDust(
  g: Game,
  el: HTMLElement,
  words: readonly HTMLElement[],
  onWord: () => void,
  more: number,
): Promise<void> {
  const letters = el.textContent!.length;
  const read = PACE * words.length + Math.max(TO_READ.atLeast, TO_READ.perLetter * letters) + more;
  const start = g.dir.now;
  let written = 0;
  await g.dir.until(() => {
    const age = (g.dir.now - start) * g.ui.speed;
    while (written < words.length && age >= PACE * written) {
      puff(g, words[written++]);
      onWord();
    }
    el.style.opacity = `${Math.min(1, (read + FADE - age) / FADE)}`;
    return age > read + FADE || g.dir.hurried;
  });
}

function puff(g: Game, word: HTMLElement): void {
  word.classList.add('in');
  const box = word.getBoundingClientRect();
  const { x, y } = g.stage.map(box.left + box.width / 2, box.bottom);
  g.world.burst('dot', x, y, 5, DUST, { v: 60, g: -30, s: 0.35, life: 1.1 });
}
