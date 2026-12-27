import '../ui/menu.css';
import { h, show } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { breath } from '../ui/prop_art.ts';
import { whole } from '../ui/loud.ts';
import { INK, PINK, svg } from '../ui/scrawl.ts';
import { ask, btn, lettering, print, round, win } from '../ui/parts.ts';
import { pokes } from '../ui/poke.ts';
import { M } from '../ui/strings_menu.ts';
import { openOptions } from './options.ts';
import { photo } from './photo.ts';
import { openRules } from './rules.ts';
import { title } from './title.ts';
export { openOptions };

/** The pause menu. `installMenu` is called once at the start: it hangs on `g.onMenu` (Esc, Start, the corner button). */
export function installMenu(g: Game): void {
  let open = false; const go = async (): Promise<void> => { document.querySelector<HTMLElement>('.tm-leave')?.click(); if (open || !playing(g)) return; open = true; try { await pause(g); } finally { open = false; } }; g.onMenu = () => void go(); const b = g.ui.corner('menu', () => void go()); b.classList.add('off'); pokes(g);
  // The button hangs outside the layers that a new flow clears. It belongs to a running week and to nothing else.
  setInterval(() => show(b, playing(g) && !open), 120);
}
/** A week is on the table: not on the title, not while an old ending is shown again (there the same key leaves). */
const playing = (g: Game): boolean => !!g.run && !document.querySelector('.tm-title, .tm-hello, .tm-noMenu');

/** Where in the week you are. The first evening is a lesson and has no number. */
const whereabouts = (g: Game): string => { const r = g.run; return !r || !r.night ? '' : g.tr(r.endless ? M.whereEndless : document.querySelector('.ph-root') ? M.whereEve : M.where, { n: r.night, k: r.hand + 1 }); };

async function pause(g: Game): Promise<void> {
  g.pause(true); g.snd.sfx('ui_open'); g.snd.sfx('page'); let out = false;
  await new Promise<void>((over) => {
    const w = win(g, { w: 720, h: 960, x: 70, y: 60, rot: -2.2, from: 'left', cls: 'tm-pause', sheet: { seed: 6, torn: 'r', holes: 'l', ear: 'br' }, tape: false, first: (p) => p.querySelector<HTMLElement>('.tm-btn'), key: (k) => round(w.nav, [...list.children] as HTMLElement[], k), onClose: () => over() });
    const cv = photo(g, { pose: { eyes: 'closed', mouth: 'pout', ant: 'up', wings: 'fold' }, drawn: g.world.lumi.drawn, zoom: 2.35, y: 110, tilt: -0.05, lit: 0.95, back: 'night' }, 840, 800); const under = async (f: () => Promise<void>): Promise<void> => { const i = Math.max(0, [...list.children].indexOf(w.nav.el as Element)); w.nav.on = false; w.el.classList.add('under'); await f(); w.el.classList.remove('under'); w.nav.on = true; draw(i); };
    const list = h('div.list'), draw = (at = 0): void => { head.replaceChildren(lettering(g.tr(M.pause), 3)); const cap = w.page.querySelector('.cap'); if (cap) cap.textContent = g.tr(M.pauseSub); foot.replaceChildren(...whole(g.tr(M.saved))); where.textContent = whereabouts(g); list.replaceChildren(btn(g.tr(M.resume), () => { g.snd.sfx('ui_ok'); w.close(); }, { seed: 2, fill: PINK, edge: INK, go: 'resume', cls: 'big', icon: 'cards' }), btn(g.tr(M.rules), () => { g.snd.sfx('ui_ok'); void under(() => openRules(g)); }, { seed: 4, go: 'rules', cls: 'big', icon: 'eye' }), btn(g.tr(M.options), () => { g.snd.sfx('ui_ok'); void under(() => openOptions(g)); }, { seed: 5, go: 'options', cls: 'big', icon: 'bulb' }),
      btn(g.tr(M.toTitle), () => void (async () => { g.snd.sfx('ui_ok'); if (await ask(g, g.tr(M.leave), g.tr(M.leaveYes), g.tr(M.leaveNo), { sub: g.tr(M.saved) })) { out = true; w.close(); } })(), { seed: 7, cls: 'big', icon: 'moon' })); if (g.input.mode === 'keys') w.nav.focus(list.children[at] as HTMLElement, true); };
    const head = h('h1'), where = h('p.where'), foot = h('p.foot'); cv.style.cssText = 'width:100%;height:100%';
    // As in every photo of her, something is in front of her mouth.
    w.page.append(head, where, print(h('div', null, cv, h('span.pegged', { html: svg(260, 200, breath()) })), 420, 400, { seed: 5, cap: g.tr(M.pauseSub) }), list, foot); draw();
  });
  g.pause(false); if (out) g.flow(title);
}
