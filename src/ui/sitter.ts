/**
 * Where am I? For keys and pads a moth sits on whatever is chosen, in every screen, and flies over when something else is. There is only one of her.
 * She looks for the newest open screen by herself, so nobody has to tell her that a window has closed.
 */
import type { P2 } from '../art/places.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import type { Nav } from './nav.ts';
import { mothArt } from './parts/moth.ts';
import { svg } from './scrawl.ts';
import './sitter.css';

/** What was chosen has been gone for so many seconds, sold or answered: then something else is chosen. Not on a calm page: there she waits at its empty place. */
const LOST = 0.35;

let isAwake = false;
let moth: Sitter | null = null;

/** Wakes her. She sleeps again as soon as no screen is left. */
export function sit(g: Game): void {
  if (isAwake) return;
  isAwake = true;
  const her = (moth ??= new Sitter());
  let last = performance.now();
  let lost = 0;
  const step = (now: number): void => {
    if (!g.navs.length) {
      isAwake = false;
      her.sleep();
      return;
    }
    requestAnimationFrame(step);
    const seconds = Math.min(0.1, (now - last) / 1000);
    last = now;
    const screen = g.input.mode === 'keys' ? g.navs.findLast((nav) => nav.on) : undefined;
    const isGone = !!screen?.el && !screen.open(screen.el);
    const waits = isGone && !!screen.o.calm;
    lost = isGone && !waits ? lost + seconds : 0;
    if (lost > LOST) {
      lost = 0;
      screen!.rest();
    }
    const place = screen && placeIn(screen);
    if (place) her.flyTo(place, seconds, g.ui.root);
    else if (!waits) her.leave();
  };
  requestAnimationFrame(step);
}

/** Where she sits in this screen. Nowhere if nothing is chosen, or if what is chosen shows it by itself (`data-perch="none"`): she would only sit on something that has to be read. */
function placeIn(screen: Nav): P2 | null {
  const chosen = screen.el;
  if (!chosen || screen.o.bare || !screen.open(chosen)) return null;
  const { perch } = chosen.dataset;
  if (perch === 'none') return null;
  // A line of the options. She sits beside its words: above them she would sit on the line before.
  const label = chosen.matches('[data-lr]') ? chosen.querySelector<HTMLElement>('.lb') : null;
  if (label) {
    const { x0, y0, y1 } = screen.box(label);
    return [Math.max(4, x0 - 98), (y0 + y1) / 2 - 50];
  }
  // What is written about it hangs on a paper of its own. She holds on to the lower corner of that: nothing stands there.
  const paper = chosen.querySelector<HTMLElement>('[data-seat]');
  if (paper) {
    const { x0, y1 } = screen.box(paper);
    return [x0 - 54, y1 - 36];
  }
  const { x0, x1, y0, y1 } = screen.box(chosen);
  const above = Math.max(4, y0 - 40);
  switch (perch) {
    case 'low': // on the back of a painted card, below the paper that hangs on it
      return [x0 + 26, y0 + 20];
    case 'inside': // at its left end
      return [x0 - 10, (y0 + y1) / 2 - 46];
    case 'middle': // on top of it, between two things that stand in its corners
      return [(x0 + x1) / 2 - 46, Math.max(4, y0 - 68)];
    case 'right':
      return [Math.min(1824, x1 - 40), above];
    default:
      return [Math.max(4, x0 - 62), above];
  }
}

/** The moth herself. */
class Sitter {
  private readonly element = h('div.sitter', { 'aria-hidden': 'true', html: svg(92, 92, mothArt(3)) });
  private isThere = false;
  private x = 0;
  private y = 0;

  flyTo([x, y]: P2, seconds: number, stage: HTMLElement): void {
    const { classList, style, parentNode } = this.element;
    if (parentNode !== stage) stage.append(this.element);
    if (!this.isThere) {
      this.x = x - 60;
      this.y = y - 90;
      this.isThere = true;
      classList.add('on');
    }
    const nearer = 1 - Math.exp(-seconds * 15);
    this.x += (x - this.x) * nearer;
    this.y += (y - this.y) * nearer;
    classList.toggle('fly', Math.hypot(x - this.x, y - this.y) > 5);
    const lean = -16 + Math.max(-24, Math.min(24, (x - this.x) * 0.16));
    style.transform = `translate(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px) rotate(${lean.toFixed(1)}deg)`;
  }

  leave(): void {
    if (this.isThere) this.element.classList.remove('on');
    this.isThere = false;
  }

  sleep(): void {
    this.element.remove();
    this.isThere = false;
  }
}
