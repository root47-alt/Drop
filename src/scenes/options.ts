import { h } from '../engine/dom.ts';
import { speak, spoken } from '../engine/langs.ts';
import { canFill, fillScreen, filled } from '../engine/shell.ts';
import { erase } from '../engine/store.ts';
import type { Game, Settings } from '../game.ts';
import { ask, btn, flip, lettering, picker, slider, win } from '../ui/parts.ts';
import { INK, PINK, kissed, line, svg } from '../ui/scrawl.ts';
import { M } from '../ui/strings_menu.ts';
import { pace } from '../ui/ui.ts';

/** Every switch works at once and is remembered at once. Opens over the title or over the pause sheet and resolves when it is closed. */
export async function openOptions(g: Game): Promise<void> { for (let at = ''; ;) { const again = await page(g, at); if (again === null) return; at = again; } }

/** One showing of the page. After a change of language it is drawn again: the name of the control that had the focus comes back. */
function page(g: Game, at: string): Promise<string | null> {
  return new Promise((over) => {
    const s = g.data.settings; let again: string | null = null; const keep = (): void => g.store(); const set = <K extends keyof Settings>(k: K, v: Settings[K], quiet = false): void => { s[k] = v; g.apply(); if (g.paused) g.snd.muffle(0.62, 0.1); if (!quiet) keep(); };
    const w = win(g, { w: 1780, h: 1010, y: 34, rot: -0.5, cls: at ? 'tm-options.still' : 'tm-options', sheet: { seed: 14, eaten: 'tr', holes: 't', bites: [[1300, 792, 19], [1352, 836, 10]] }, first: (p) => (at ? p.querySelector<HTMLElement>(at) : null) ?? p.querySelector<HTMLElement>('.tm-slide'), onClose: () => { keep(); over(again); } });
    const vol = (k: 'master' | 'music' | 'sfx' | 'voice' | 'amb', label: string, n: number): HTMLElement => slider(() => s[k], (v) => set(k, v, true), label, g, n, () => { keep(); if (k === 'voice') g.snd.hum('yes'); else if (k === 'sfx' || k === 'master') g.snd.sfx('bell', { vol: 0.6 }); });
    const sample = h('p.sample'); let run = 0; const type = (): void => { const id = ++run, text = g.tr(M.sample), signs = [...text]; sample.textContent = ''; if (s.text > 5) { sample.textContent = text; return; } let i = 0; const go = (): void => { if (id !== run || !sample.isConnected) return; sample.textContent = signs.slice(0, ++i).join(''); if (i < signs.length) setTimeout(go, 1000 / (pace('speech') * s.text)); }; go(); };
    const left = h('div.col.a', null, vol('master', g.tr(M.master), 1), vol('music', g.tr(M.music), 2), vol('sfx', g.tr(M.sfx), 3), vol('voice', g.tr(M.voice), 4), vol('amb', g.tr(M.amb), 5));
    const right = h('div.col.b', null, picker(spoken.map((l) => ({ v: l.id, t: l.name, cls: `lang-${l.id}` })), () => s.lang, (v) => { if (v === s.lang) return; void speak(v).then((ok) => { if (!ok) return; set('lang', v); again = '.tongue .yes'; w.close(); }); }, g.tr(M.language), g, 21), picker([{ v: 0.7, t: g.tr(M.slow) }, { v: 1, t: g.tr(M.normal) }, { v: 1.6, t: g.tr(M.fast) }, { v: 9, t: g.tr(M.once) }], () => s.text, (v) => { set('text', v); type(); }, g.tr(M.text), g, 31), sample,
      picker([{ v: 0.6, t: g.tr(M.hold6) }, { v: 0.3, t: g.tr(M.hold3) }, { v: 0, t: g.tr(M.hold0) }], () => s.hold, (v) => set('hold', v), g.tr(M.hold), g, 41),
      h('div.flips', null, flip(() => s.flash, (v) => set('flash', v), g.tr(M.flash), g, 2, true), flip(() => s.shake, (v) => { set('shake', v); if (v) w.page.animate([{ translate: '-10px 5px' }, { translate: '9px -6px' }, { translate: '0 0' }], { duration: 240 }); }, g.tr(M.shake), g, 3, true), flip(() => s.auto, (v) => set('auto', v), g.tr(M.auto), g, 4, true), canFill() ? flip(() => (window.shell ? s.full : filled()), (v) => { fillScreen(v); set('full', v); }, g.tr(M.full), g, 5, true) : null));
    right.firstElementChild!.classList.add('tongue', ...(spoken.length > 3 ? ['rows'] : []));
    // The robot and the monkey must never throw a save away: `data-danger` hides it from them, the test here catches the keyboard.
    const wipe = async (): Promise<void> => { if (g.robot || g.q.has('monkey')) return; if (!(await ask(g, g.tr(M.erase1), g.tr(M.eraseYes), g.tr(M.eraseNo), { danger: true }))) return; if (!(await ask(g, g.tr(M.erase2), g.tr(M.eraseYes2), g.tr(M.eraseNo), { danger: true }))) return; erase('save'); g.snd.sfx('power_down'); w.nav.end(); await new Promise((r) => setTimeout(r, 500)); g.pause(false); location.reload(); };
    w.page.append(h('h1', null, lettering(g.tr(M.options), 3)), h('span.under', { html: svg(420, 40, line([[4, 22, 4], [120, 14, 13], [300, 20, 10], [412, 12, 1]], PINK, 4)) }), left, right, h('p.plea', null, h('span.kiss', { html: svg(200, 130, kissed()) }), h('span', null, g.tr(M.noteVoice))), btn(g.tr(M.erase), () => void wipe(), { seed: 12, paper: true, danger: true, cls: 'wipe', fill: '#e6dcec' }), btn(g.tr(M.back), () => { g.snd.sfx('ui_back'); w.close(); }, { seed: 9, fill: PINK, edge: INK, go: 'back', cls: 'big.end' })); g.snd.sfx('page'); type(); if (at) w.nav.focus(w.page.querySelector<HTMLElement>(at), true);
  });
}
