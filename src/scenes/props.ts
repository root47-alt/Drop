import { h } from '../engine/dom.ts';
import type { Mat } from '../engine/gfx.ts';
import type { Game } from '../game.ts';
import { PROPS, type PropId } from '../ui/prop_art.ts';
import { svg } from '../ui/scrawl.ts';
import { M } from '../ui/strings_menu.ts';

export type { PropId } from '../ui/prop_art.ts';
/** Holds a prop on her, frame by frame. Remove it with the function you get back. */
export function wear(g: Game, id: PropId, host: HTMLElement): () => void {
  const p = PROPS[id], w = g.world, e = h(`div.tm-prop.${id}`, { html: svg(p.w, p.h, p.art()).replace('§', g.tr(M.me)), style: `width:${p.w}px;height:${p.h}px;transform-origin:${p.ax}px ${p.ay}px` }); host.prepend(e); if (id === 'shade') w.bare = true;
  const place = (): void => { const L = w.lumi, m: Mat = w.lumiCam, a = L.at(m, p.x, p.y), l = L.at(m, 492, 385), r = L.at(m, 629, 379), dx = r[0] - l[0], dy = r[1] - l[1], k = (Math.hypot(dx, dy) / 137.13) * (p.k ?? 1); e.style.transform = `translate(${a[0] - p.ax}px, ${a[1] - p.ay}px) rotate(${p.tilt ? Math.atan2(dy, dx) + 0.044 : 0}rad) scale(${k})`; };
  place(); g.ticks.add(place); return () => { g.ticks.delete(place); e.remove(); w.bare = false; };
}
