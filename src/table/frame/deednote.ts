/**
 * A deed was done in the middle of a run: a paper says so, shows what it brings, and leaves again. Nothing waits for it.
 * They come one after the other. They live on the clock of the scene, so they stop with it when you open the pause.
 */
import { NOTE } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { DEEDS, type DeedId } from '../../rules/deeds.ts';
import { rewardOf } from '../../rules/goals.ts';
import { doodlePic, note } from '../../ui/parts.ts';
import { broughtBy } from './brought.ts';
import { FrameSounds } from './sounds.ts';
import './deednote.css';

const SHOWN_FOR_MS = 4200;
/** With others behind it a paper has less time. */
const SHOWN_IN_A_ROW_MS = 2800;
/** Every page says in its own style sheet where the paper hangs, how wide it is and from which side it comes. */
const AWAY = { transform: 'var(--away)' };
const THERE = { transform: 'none' };
/** It swings in, lies there, and is pulled out again. */
const IN_AND_OUT: Keyframe[] = [
  { ...AWAY, easing: 'cubic-bezier(.3,1.3,.5,1)' },
  { ...THERE, offset: 0.08 },
  { ...THERE, offset: 0.95, easing: 'ease-in' },
  AWAY,
];

/** Where these papers come up. It belongs to one scene and goes with it. */
class DeedNotes {
  readonly el = h('div.fr-deeds');
  private readonly waiting: DeedId[] = [];
  private shown: { paper: HTMLElement; motion: Animation; ms: number; until: number } | null = null;

  constructor(private readonly g: Game) {
    g.ui.top.append(this.el);
    g.ticks.add((dt) => this.update(dt));
  }

  add(deed: DeedId): void {
    this.waiting.push(deed);
    if (!this.shown) this.next();
  }

  /** One hangs there, or waits for its turn. */
  get isBusy(): boolean {
    return !!this.shown;
  }

  clear(): void {
    this.waiting.length = 0;
    this.shown = null;
    this.el.replaceChildren();
  }

  private next(): void {
    const deed = this.waiting.shift();
    this.shown = null;
    if (!deed) return;
    const paper = paperAbout(this.g, deed);
    this.el.append(paper);
    note(paper, { seed: 17, drop: 9, line: 5 });
    const until = this.waiting.length ? SHOWN_IN_A_ROW_MS : SHOWN_FOR_MS;
    const motion = paper.animate(IN_AND_OUT, { duration: until, fill: 'both' });
    motion.pause();
    this.shown = { paper, motion, ms: 0, until };
    new FrameSounds(this.g.snd).deedDone();
  }

  private update(dt: number): void {
    const { shown } = this;
    if (!shown || isReadingSomethingElse()) return;
    shown.ms += dt * 1000;
    shown.motion.currentTime = Math.min(shown.ms, shown.until);
    if (shown.ms < shown.until) return;
    shown.paper.remove();
    this.next();
  }
}

/**
 * At the table two other papers lie where this one hangs: the one about a lamp, and the rules of a new night. Whoever
 * has them in front of them wants to read them. So this one waits (deednote.css).
 */
const isReadingSomethingElse = (): boolean => !!document.querySelector('.tb-tip, .tb-tonight');

/** What you have done, and the thing that you have it for. */
function paperAbout(g: Game, deed: DeedId): HTMLElement {
  const things = broughtBy(g, rewardOf(deed)).map(({ kind, name, picture }) =>
    h('div.fr-deed-brings', null, picture, h('p', null, h('small', null, kind), h('b', null, name))),
  );
  return h(
    'div.fr-deed',
    null,
    h('h3', null, doodlePic('tick', 44, '#1d7a4a', 13), g.tr(NOTE.done)),
    h('p.what', null, g.tr(DEEDS[deed].text)),
    ...things,
  );
}

const notesOf = new WeakMap<Game['dir'], DeedNotes>();

export function showDeedNote(g: Game, deed: DeedId): void {
  const notes = notesOf.get(g.dir) ?? new DeedNotes(g);
  notesOf.set(g.dir, notes);
  notes.add(deed);
}

/** One of these papers hangs there, or waits for its turn. */
export const isDeedNoteUp = (g: Game): boolean => !!notesOf.get(g.dir)?.isBusy;

/** The run is over. Its bill lists everything that it has brought, so no paper has to hang in front of it. */
export const takeDeedNotesAway = (g: Game): void => notesOf.get(g.dir)?.clear();
