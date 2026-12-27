/**
 * She has fallen asleep on the table and talks in her sleep: one sentence, in small letters, always true.
 * It rises from her head like breath. Every sentence is kept in the notebook.
 */
import { MUMBLES, type Mumble } from '../../content/mumbles.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { hearMumble } from '../../rules/books.ts';
import { doodlePic } from '../../ui/parts.ts';
import { lettered } from './letters.ts';

/** Seconds from word to word: she is in no hurry. */
const PACE = 0.2;
/** So long the whole sentence stands there: at least, and for every letter. */
const TO_READ = { atLeast: 1.3, perLetter: 0.035 };
/** How far it drifts up meanwhile, and how long it takes to fade away, in seconds. */
const DRIFT = 46;
const FADE = 0.7;

export async function talkInHerSleep(g: Game, host: HTMLElement): Promise<void> {
  const text = h('p', null, lettered(g.tr(nextMumble(g).write)));
  const el = h('div.tb-asleep', null, doodlePic('zzz', 84, '#f3f8dc', 9), text);
  host.append(el);
  g.snd.hum('sleepy', { vol: 0.55 });
  await breatheOut(g, el, [...text.querySelectorAll<HTMLElement>('.w')]);
  el.remove();
}

/** A sentence that she has not said for the longest time. The notebook remembers it. */
function nextMumble(g: Game): Mumble {
  const mumble = g.bag('result.mumble', MUMBLES)!;
  g.data.profile = hearMumble(g.data.profile, mumble.id);
  g.store();
  return mumble;
}

/** Word after word, slowly upwards, and gone. A click and she turns over. */
async function breatheOut(g: Game, el: HTMLElement, words: readonly HTMLElement[]): Promise<void> {
  const letters = el.textContent!.length;
  const complete = PACE * words.length;
  const read = complete + Math.max(TO_READ.atLeast, TO_READ.perLetter * letters);
  const start = g.dir.now;
  await g.dir.until(() => {
    const age = (g.dir.now - start) * g.ui.speed;
    for (const [nth, word] of words.entries()) word.classList.toggle('in', age >= PACE * nth);
    el.style.translate = `0 ${(-DRIFT * age) / read}px`;
    el.style.opacity = `${Math.min(1, (read + FADE - age) / FADE)}`;
    return age > read + FADE || g.dir.hurried;
  });
}
