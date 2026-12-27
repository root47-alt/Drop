import '../ui/menu.css';
import { h, show } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { breath } from '../ui/prop_art.ts';
import type { T } from '../engine/i18n.ts';
import { INK, PINK, svg, type Doodle } from '../ui/scrawl.ts';
import { ask, btn, cap, lettering, note, print, win } from '../ui/parts.ts';
import { pokes } from '../ui/poke.ts';
import { M } from '../ui/strings_menu.ts';
import { album } from './album.ts';
import { openOptions } from './options.ts';
import { photo } from './photo.ts';
import { keepRoll, openRoll } from './roll.ts';
import { openRules } from './rules.ts';
import { title } from './title.ts';
import { isPlayingARun, pauseTheTable } from '../table/pause.ts';
export { openOptions };

/** The pause menu. `installMenu` is called once at the start: it hangs on `g.onMenu` (Esc, Start, the corner button). */
export function installMenu(g: Game): void {
  let open = false; const go = async (): Promise<void> => { document.querySelector<HTMLElement>('.tm-leave')?.click(); if (open || !(playing(g) || isPlayingARun(g))) return; open = true; try { await (isPlayingARun(g) ? pauseTheTable(g) : pause(g)); } finally { open = false; } }; g.onMenu = () => void go(); const b = g.ui.corner('menu', () => void go()); b.classList.add('off'); pokes(g); keepRoll(g);
  // The button hangs outside the layers that a new flow clears. It belongs to a running week and to nothing else.
  setInterval(() => { show(b, (playing(g) || isPlayingARun(g)) && !open); hint(); }, 120);
  // Somebody has lost for the first time and has never looked at the rules: once, the button tells where they are. It waits for your turn, when nobody is speaking and you have the time to go there.
  let tag: HTMLElement | null = null, left = 0; const hint = (): void => {
    if (tag) { if (!playing(g) || open || g.finale) { tag.remove(); tag = null; } else if (!g.paused && (left -= 0.12) < 0) { tag.classList.remove('now'); if (left < -0.4) { tag.remove(); tag = null; } } return; }
    if (!g.data.n.lost || g.robot || open || g.finale || !playing(g) || g.spot !== 'draw' || g.ui.talking || g.ui.choosing || g.ui.top.childElementCount || g.navs.length || g.data.taught.includes('t.book') || !g.first('hint.rules')) return;
    tag = h('div.nook.l.now', null, cap('menu'), h('span', null, g.tr(M.rulesHere))); b.after(tag); note(tag, { seed: 8, drop: 5, line: 4, bow: 0.6 }); left = 9; g.snd.sfx('page', { vol: 0.5 }); b.animate([{ transform: 'rotate(-14deg) scale(1.3)' }, { transform: 'rotate(9deg) scale(1.15)' }, {}], { duration: 420, easing: 'ease-out' });
  };
}
/** A week is on the table: not on the title, not while an old ending is shown again (there the same key leaves). */
const playing = (g: Game): boolean => !!g.run && !document.querySelector('.tm-title, .tm-hello, .tm-noMenu');

/** Where in the week you are. The first evening is a lesson and has no number. */
const phoning = (): boolean => !!document.querySelector('.ph-root');
const whereabouts = (g: Game): string => { const r = g.run; return !r ? '' : g.tr(!r.night ? M.contFirst : phoning() ? r.endless ? M.whereShop : M.whereEve : r.endless ? M.whereEndless : M.where, { n: r.night, k: r.hand + 1 }); };
/** The question before the title, and what is lost: the hand, the evening, or a scene that starts over. */
const leaving = (g: Game): Promise<boolean> => {
  const r = g.run!, [q, yes, sub] = phoning() ? [M.leavePhone, M.leavePhoneYes, M.savedEve] : r.met || r.hand ? [M.leave, M.leaveYes, M.saved] : r.night ? [M.leave, M.leaveYes, M.savedNight] : [M.leaveWindow, M.leaveYes, M.savedWindow];
  return ask(g, g.tr(q), g.tr(yes), g.tr(M.leaveNo), { sub: g.tr(sub) });
};

async function pause(g: Game): Promise<void> {
  g.pause(true); g.ui.root.classList.add('hushed'); g.snd.sfx('ui_open'); g.snd.sfx('page'); let out = false;
  await new Promise<void>((over) => {
    const w = win(g, { w: 720, h: 960, x: 70, y: 60, rot: -2.2, from: 'left', cls: 'tm-pause', sheet: { seed: 6, torn: 'r', holes: 'l' }, tape: false, rows: (p) => [...p.querySelectorAll<HTMLElement>('.tm-btn')].map((e) => [e]), round: true, onClose: () => over() });
    const cv = photo(g, { pose: { eyes: 'closed', mouth: 'pout', ant: 'up', wings: 'fold' }, drawn: g.world.lumi.drawn, zoom: 2.35, y: 110, tilt: -0.05, lit: 0.95, back: 'night' }, 840, 800); const under = async (f: () => Promise<void>): Promise<void> => { const i = Math.max(0, [...list.children].indexOf(w.nav.el as Element)); w.nav.on = false; w.el.classList.add('under'); await f(); w.el.classList.remove('under'); w.nav.on = true; draw(i); };
    const list = h('div.list'), draw = (at = 0): void => { head.replaceChildren(lettering(g.tr(M.pause), 3)); const cap = w.page.querySelector('.cap'); if (cap) cap.textContent = g.tr(M.pauseSub); where.textContent = whereabouts(g); const to = (text: T, icon: Doodle, go: string, f: () => Promise<void>, seed: number): HTMLElement => btn(g.tr(text), () => { g.snd.sfx('ui_ok'); void under(f); }, { seed, go, cls: 'big', icon });
      list.replaceChildren(btn(g.tr(M.resume), () => { g.snd.sfx('ui_ok'); w.close(); }, { seed: 2, fill: PINK, edge: INK, go: 'resume', cls: 'big', icon: 'cards' }), to(M.said, 'lips', 'said', () => openRoll(g), 3), to(M.rules, 'eye', 'rules', () => openRules(g), 4), to(M.album, 'heart', 'album', () => album(g), 6), to(M.options, 'bulb', 'options', () => openOptions(g), 5),
        btn(g.tr(M.toTitle), () => void (async () => { g.snd.sfx('ui_ok'); if (await leaving(g)) { out = true; w.close(); } })(), { seed: 7, cls: 'big', icon: 'moon' })); if (g.input.mode === 'keys') w.nav.focus(list.children[at] as HTMLElement, true); };
    const head = h('h1'), where = h('p.where'); cv.style.cssText = 'width:100%;height:100%';
    // As in every photo of her, something is in front of her mouth.
    w.page.append(head, where, list, print(h('div', null, cv, h('span.pegged', { html: svg(260, 200, breath()) })), 420, 400, { seed: 5, cap: g.tr(M.pauseSub) })); draw();
  });
  g.ui.root.classList.remove('hushed'); g.pause(false); if (out) g.flow(title);
}
