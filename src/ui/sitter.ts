import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { mothArt } from './parts.ts';
import { svg } from './scrawl.ts';

/**
 * Where am I? For keys and pads a moth sits on whatever is chosen, in every screen, and flies over when something else is. There is only one of her.
 * She looks for the newest open screen by herself, so nobody has to tell her that a window has closed.
 */
let run = false,
  her: HTMLElement | null = null;
export function sit(g: Game): void {
  if (run) return;
  run = true;
  const moth = (her ??= h('div.sitter', { 'aria-hidden': 'true', html: svg(92, 92, mothArt(3)) }));
  let x = 0,
    y = 0,
    was = performance.now(),
    here = false,
    lost = 0;
  const step = (now: number): void => {
    if (!g.navs.length) {
      run = false;
      moth.remove();
      return;
    }
    requestAnimationFrame(step);
    const dt = Math.min(0.1, (now - was) / 1000);
    was = now;
    const nav = g.navs.findLast((n) => n.on);
    if (g.input.mode === 'keys' && nav?.el && !nav.open(nav.el)) {
      /* what was chosen is gone (sold, answered): something is always chosen */ if ((lost += dt) > 0.35) {
        lost = 0;
        nav.rest();
      }
    } else lost = 0;
    const e = g.input.mode === 'keys' && nav && !nav.o.bare ? nav.el : null;
    if (
      !e ||
      !nav!.open(e) ||
      e.dataset.perch ===
        'none' /* it shows by itself that it is chosen, and she would only sit on something that has to be read */
    ) {
      if (here) moth.classList.remove('on');
      here = false;
      return;
    }
    if (moth.parentNode !== g.ui.root) g.ui.root.append(moth);
    const line = e.matches('[data-lr]')
        ? e.querySelector<HTMLElement>('.lb')
        : null /* beside a line of the options, not on the line above */,
      b = nav!.box(line ?? e),
      end = e.dataset.perch === 'end' /* the same on its other end, where something stands on the left */,
      left =
        !!line ||
        end ||
        e.dataset.perch ===
          'side' /* papers that lie close together: beside it, or she would sit on the words of the one above */,
      side = e.matches('.turn:not(.left)') /* on the edge of the page, not on the words beside the corner */,
      low = e.dataset.perch === 'low' /* on the back of a painted card, below the paper that hangs on it */,
      tx = low
        ? b.x0 + 26
        : side
          ? b.x1 - 62
          : end
            ? b.x1 - 64
            : e.dataset.perch === 'right'
              ? Math.min(1824 /* she stays in the picture */, b.x1 - 40)
              : Math.max(4, b.x0 - (line ? 98 /* her wing would cover the first letter */ : left ? 82 : 62)),
      ty = low ? b.y0 + 20 : left ? (b.y0 + b.y1) / 2 - 50 : Math.max(4, b.y0 - (side ? 62 : 40));
    if (!here) {
      x = tx - 60;
      y = ty - 90;
      here = true;
      moth.classList.add('on');
    }
    const k = 1 - Math.exp(-dt * 15);
    x += (tx - x) * k;
    y += (ty - y) * k;
    const far = Math.hypot(tx - x, ty - y);
    moth.classList.toggle('fly', far > 5);
    moth.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(-16 + Math.max(-24, Math.min(24, (tx - x) * 0.16))).toFixed(1)}deg)`;
  };
  requestAnimationFrame(step);
}
