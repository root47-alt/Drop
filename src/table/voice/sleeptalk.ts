/**
 * She has fallen asleep on the table and talks in her sleep: one sentence, in small letters, always true.
 * It appears on the table in front of her, in the dust from her wings. Every sentence is kept in the notebook.
 */
import { MUMBLES, type Mumble } from '../../content/mumbles.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { hearMumble } from '../../rules/books.ts';
import type { RGB } from '../../engine/gfx.ts';
import type { CardTable } from '../cardtable.ts';
import { lettered } from './letters.ts';
import './sleeptalk.css';

/** Seconds from word to word: she is in no hurry. */
const PACE = 0.2;
/** So long the whole sentence stands there: at least, and for every letter. */
const TO_READ = { atLeast: 1.3, perLetter: 0.035 };
/** How long it takes until the dust is blown away, in seconds. */
const FADE = 0.7;
const DUST: RGB = [0.86, 1, 0.72];

/** `more` are seconds on top, if there is something else to read at the same time. */
export async function talkInHerSleep({ g, hud, sleeper }: CardTable, more = 0): Promise<void> {
  const text = h('p', null, lettered(g.tr(nextMumble(g).write)));
  const el = h('div.tb-asleep', null, text);
  hud.el.append(el);
  sleeper.stir();
  g.snd.hum('sleepy', { vol: 0.55 });
  await writeInTheDust(g, el, [...text.querySelectorAll<HTMLElement>('.w')], more);
  el.remove();
}

/** A sentence that she has not said for the longest time. The notebook remembers it. */
export function nextMumble(g: Game): Mumble {
  const mumble = g.bag('result.mumble', MUMBLES)!;
  g.data.profile = hearMumble(g.data.profile, mumble.id);
  g.store();
  return mumble;
}

/** Word after word, and then it is gone. A click and she turns over. */
async function writeInTheDust(
  g: Game,
  el: HTMLElement,
  words: readonly HTMLElement[],
  more: number,
): Promise<void> {
  const letters = el.textContent!.length;
  const read = PACE * words.length + Math.max(TO_READ.atLeast, TO_READ.perLetter * letters) + more;
  const start = g.dir.now;
  let written = 0;
  await g.dir.until(() => {
    const age = (g.dir.now - start) * g.ui.speed;
    while (written < words.length && age >= PACE * written) puff(g, words[written++]);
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
