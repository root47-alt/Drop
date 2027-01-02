/** The way out of a scene: ">>" in the upper right corner, and below it a scrap of paper that names the key which does the same. */
import { BUTTONS } from '../content/buttons.ts';
import { h } from '../engine/dom.ts';
import { onLang, tr } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import { cap, note } from './parts.ts';
import './corners.css';

/** The same key closes windows. Whoever presses it once too often for that does not want to leave the scene below. */
const ONE_TOO_MANY_MS = 600;
/**
 * The scrap of paper leaves again after so many seconds. While the mouse is on the button it is there, too (corners.css).
 * Without it nobody can know what the key would do here. So the first press only brings it back, and the next one leaves.
 */
const TAG_STAYS_S = 6;

export interface WayOut {
  leave: () => void;
  /** Also with Esc, where there is no pause that it could open. */
  esc?: boolean;
  /** The name of the button for tools that press it. */
  go?: string;
}

/** Backspace, or B on a pad, does the same as the button. Both leave with the scene, also when another one begins. The answer takes them away earlier. */
export function wayOut(g: Game, { leave, esc = false, go }: WayOut): () => void {
  const button = g.ui.corner('skip', leave);
  if (go) button.dataset.go = go;
  const word = h('span');
  const tag = h('div.nook.r.on', null, cap(esc ? 'back' : 'del'), word);
  button.after(tag);
  button.removeAttribute('title');
  const say = (): void => {
    button.setAttribute('aria-label', tr(BUTTONS.skip));
    word.textContent = tr(BUTTONS.skip);
  };
  say();
  // The name of the key only shows while somebody plays with keys, so the paper is cut again whenever its words need more room.
  const paper = new ResizeObserver(() => note(tag, { seed: 6, drop: 5, line: 4, bow: 0.6 }));
  paper.observe(tag);
  const endings = [
    onLang(say),
    g.listen({
      key: (key) => {
        const isOut = key === 'back' || (esc && key === 'menu');
        if (!isOut || performance.now() - g.windowClosedAt < ONE_TOO_MANY_MS) return isOut;
        if (tag.classList.contains('on')) leave();
        else nameTheKey();
        return true;
      },
    }),
    () => paper.disconnect(),
    () => tag.remove(),
    () => button.remove(),
  ];
  const end = (): void => endings.splice(0).forEach((stop) => stop());
  const nameTheKey = watch(g, button, tag, end);
  return end;
}

/** Takes the tag away after a while, and everything when the scene is over. What comes back shows the tag once more. */
function watch(g: Game, button: HTMLElement, tag: HTMLElement, end: () => void): () => void {
  const { dir } = g;
  let left = TAG_STAYS_S;
  let before = performance.now();
  const look = (now: number): void => {
    if (!button.isConnected || g.dir !== dir) return end();
    if (!g.paused) left -= (now - before) / 1000;
    if (left <= 0) tag.classList.remove('on');
    before = now;
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
  return () => {
    left = TAG_STAYS_S;
    tag.classList.add('on');
  };
}

/** For a scene that this player has seen before. Without `jump` it runs on to the next question, with it the scene is over. */
export function hurry(g: Game, jump?: () => void): () => void {
  const leave = (): void => {
    g.snd.sfx('page');
    if (jump) jump();
    else g.ui.fast = true;
  };
  const end = wayOut(g, { leave });
  return () => {
    end();
    g.ui.fast = g.input.held.has('skip');
  };
}
