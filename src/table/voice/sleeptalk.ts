/**
 * She has fallen asleep on the table and talks in her sleep: in small letters, always true. The more light she has had,
 * the more she says. Each sentence appears in front of her, in the dust from her wings, and stays until you have read it.
 * The notebook keeps all of them, and a tag below the sentence counts them.
 */
import { DEEP_FROM, isNextOneDeep, MUMBLES } from '../../content/mumbles.ts';
import { TABLE } from '../../content/table.ts';
import { h } from '../../engine/dom.ts';
import type { RGB } from '../../engine/gfx.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { hearMumble } from '../../rules/books.ts';
import type { Event } from '../../rules/model.ts';
import { note } from '../../ui/parts.ts';
import type { CardTable } from '../cardtable.ts';
import { rowsOf } from './bubble.ts';
import { lettered } from './letters.ts';
import './sleeptalk.css';

/** So many rows fit between her sleeves and the tag. Longer sentences get smaller letters. */
const MOST_ROWS = 2;
/** Milliseconds from word to word: she is in no hurry. */
const PACE_MS = 200;
/** A click that comes sooner was still meant to write the sentence. So nobody loses one with a click too many. */
const AT_LEAST_MS = 450;
/** So long a whole sentence waits for your click. Then she goes on by herself. */
const PATIENCE_MS = 8000;
/** How long it takes until the dust is blown away. */
const FADE_MS = 400;
const DUST: RGB = [0.86, 1, 0.72];

/** Everything that she says in this night. The deepest sentence comes last. */
export async function talkInHerSleep(
  table: CardTable,
  { overload, sentences }: Extract<Event, { type: 'she flops' }>,
): Promise<void> {
  table.goFaster.putAway(); // From here on nothing runs any more that could go faster. The arrow says when she waits.
  for (let left = sentences; left > 0; left--) await saySentence(table, left === 1 && overload >= DEEP_FROM);
}

/** A sentence that she has not said yet, if there is one, and a deep one if the night was worth it. The notebook remembers it. */
export function nextMumble(g: Game, isWorthADeepOne = false): T {
  const isDeep = isNextOneDeep(g.data.profile.mumbles, isWorthADeepOne);
  const sentences = MUMBLES.filter(({ deep }) => deep === isDeep);
  const { id, write } = g.bag(isDeep ? 'mumble.deep' : 'mumble', sentences)!;
  g.data.profile = hearMumble(g.data.profile, id);
  g.store();
  return write;
}

const heard = (g: Game): number => g.data.profile.mumbles.length;

/** A click writes the rest of it at once, and after the next one she goes on. */
async function saySentence({ g, hud, sleeper, sounds }: CardTable, isDeep: boolean): Promise<void> {
  const before = heard(g);
  const text = h('p', null, lettered(g.tr(nextMumble(g, isDeep))), h('i.mark'));
  const count = h('b', null, `${before}`);
  const el = h('div.tb-asleep', null, text, tagAround(g, count));
  hud.el.append(el);
  el.classList.toggle('long', rowsOf(text).length > MOST_ROWS);
  note(el.querySelector('.page')!, { seed: 24, fill: '#fff3dc', drop: 5, line: 4 });
  sleeper.stir();
  sounds.hum('sleepy', 0.55);

  g.dir.hold();
  for (const word of text.querySelectorAll<HTMLElement>('.w')) {
    puff(g, word);
    sleeper.mumble();
    await g.wait(PACE_MS / g.ui.speed);
  }
  if (heard(g) > before) countOneMore(g, count);

  el.classList.add('ready');
  const written = g.dir.now;
  await g.dir.until(() => g.ui.fast || g.dir.now - written > AT_LEAST_MS / 1000);
  g.dir.hold();
  await g.wait(PATIENCE_MS);
  g.dir.hold();
  await g.dir.tween(FADE_MS, (part) => {
    el.style.opacity = `${1 - part}`;
  });
  el.remove();
}

/** "3 of 109 things she says in her sleep", with the first number apart, because it is going to jump. */
function tagAround(g: Game, count: HTMLElement): HTMLElement {
  const [before, after] = g.tr(TABLE.thingsHeard, { all: MUMBLES.length }).split('{n}');
  return h('div.page', null, before, count, after);
}

/** You have never heard this one before. */
function countOneMore(g: Game, count: HTMLElement): void {
  count.textContent = `${heard(g)}`;
  count.classList.add('new');
  g.snd.sfx('pencil', { vol: 0.5 });
}

/** One word appears, and a little dust falls off its lower edge: away from her hands. */
function puff(g: Game, word: HTMLElement): void {
  word.classList.add('in');
  const box = word.getBoundingClientRect();
  const { x, y } = g.stage.map(box.left + box.width / 2, box.bottom);
  g.world.burst('star', x, y, 4, DUST, { v: 50, g: 160, s: 0.12, life: 0.8 });
}
