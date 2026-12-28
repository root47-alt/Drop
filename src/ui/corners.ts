import { h } from '../engine/dom.ts';
import { onLang, tr, type T } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import { cap, note } from './parts.ts';
import { M } from './strings_menu.ts';
import './menu.css';

export interface CornerOpt { word: T; go: () => void; /** A press by accident would cost something: Backspace asks for a second one. Whoever takes the mouse to a corner means it. */ sure?: boolean; /** Also Esc, where there is no menu that it could open. 'only': nothing but Esc (on a pad the menu button), where Backspace and B already belong to the other corner. */ esc?: boolean | 'only' }
/**
 * The round buttons in the upper corners lead out of a scene: ">>" on the right, the cross on the left. Backspace (or B on a pad) does the same, everywhere.
 * The scrap of paper below says so: for a while when it begins, when the mouse is on the button, and when it wants to be asked twice.
 * They leave with the scene, also when the whole flow is replaced.
 */
export function corner(g: Game, b: HTMLElement, o: CornerOpt): () => void {
  const tx = h('span'), tag = h(`div.nook${b.matches('.skip') ? '.r' : '.l'}`, null, cap(o.esc === 'only' ? 'menu' : o.esc ? 'back' : 'del'), tx), dir = g.dir; let sure = false, t = 6, done = false; b.after(tag); b.removeAttribute('title');
  const say = (): void => { b.setAttribute('aria-label', tr(o.word)); tx.textContent = tr(sure ? M.really : o.word); }; say(); const lang = onLang(say); tag.classList.add('on');
  // The name of the key only shows while somebody plays with keys: the scrap of paper is cut again whenever its words need more room.
  const paper = new ResizeObserver(() => note(tag, { seed: 6, drop: 5, line: 4, bow: 0.6 })); paper.observe(tag);
  const off = g.listen({ key: (k) => { if (!(k === 'back' && o.esc !== 'only') && !(o.esc && k === 'menu')) return false; if (o.sure && !sure) { sure = true; t = 3.2; say(); tag.classList.add('on'); g.snd.sfx('ui_move'); tag.animate([{ transform: 'rotate(5deg) scale(1.16)' }, {}], { duration: 200, easing: 'cubic-bezier(.2,1.7,.4,1)' }); } else o.go(); return true; } });
  const end = (): void => { if (done) return; done = true; off(); lang(); paper.disconnect(); tag.remove(); b.remove(); }; let was = performance.now();
  const step = (now: number): void => { if (done) return; if (g.dir !== dir || !b.isConnected) { end(); return; } if (!g.paused && t > 0 && (t -= (now - was) / 1000) <= 0) { tag.classList.remove('on'); if (sure) { sure = false; say(); } } was = now; requestAnimationFrame(step); }; requestAnimationFrame(step); return end;
}
/** For a scene that this player has seen before. Without `jump` it runs on to the next question, with it the scene is over. */
export function hurry(g: Game, jump?: () => void): () => void {
  const go = (): void => { g.snd.sfx('page'); if (jump) jump(); else g.ui.fast = true; }, end = corner(g, g.ui.corner('skip', go), { word: M.skip, go }); return () => { end(); g.ui.fast = g.input.held.has('skip'); };
}
