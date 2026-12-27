import { h } from '../../engine/dom.ts';
import { damp } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import { INK, group, svg, type P2 } from '../../ui/scrap.ts';
import { dry, ln } from '../phone/draw.ts';
import { carve, grain } from './ink.ts';
import type { Stage } from './stage.ts';

/**
 * KNOCK KNOCK: the pen that one hears clicking through the door. It writes along while she writes, it takes down your name while you say it, and then she puts it away.
 */
export const PEW = 250, PEH = 262;
/** The tip is at (12, 12) and the rest lies towards you. */
export function biro(): string {
  const down: P2 = [0.3, 0.95], o = { soft: false, down } as const;
  let r = carve([[-2, -3], [34, -9], [34, 9], [-2, 3]], '#e9e2f5', 5, 2, { ...o, shade: 5, pen: 0 }) + carve([[32, -13], [112, -18], [114, 17], [32, 12]], '#2a1c4c', 6, 3, { ...o, shade: 8, tone: '#150c28', deep: 12, gap: 5 }) + [50, 66, 82, 98].map((x, i) => ln([[x, -13 - i, 1.4], [x + 4, 0, 4], [x + 1, 12 + i, 1.4]], INK, i) + ln([[x - 6, -9 - i, 0.6], [x - 3, -2, 2.2], [x - 4, 4, 0.6]], '#8b74cf', i + 4)).join('');
  r += carve([[110, -18], [270, -17], [272, 17], [112, 18]], '#ff5c98', 7, 4, { ...o, shade: 11, tone: '#b8286a', deep: 18, gap: 5, cross: 0.3 }) + dry([[128, -8, 5], [190, -9, 6.5], [250, -8, 3]], '#ffd3e4', 5, 5) + carve([[268, -14], [282, -13], [283, 13], [270, 14]], '#e9e2f5', 5, 6, { ...o, shade: 7, pen: 0 }) + carve([[281, -8], [304, -7], [306, 7], [282, 8]], '#bfe3c9', 5, 7, { ...o, shade: 5, pen: 0 });
  // The clip, and the teeth marks at the end: she thinks with it.
  r += carve([[186, -23], [270, -25], [274, -13], [188, -14], [178, -18]], '#e9e2f5', 5, 8, { ...o, shade: 4, pen: 0 }) + ln([[248, 4, 0.8], [254, 9, 4], [262, 6, 0.8]], INK, 9) + ln([[236, 7, 0.6], [242, 12, 3], [249, 11, 0.6]], INK, 10);
  // What it throws on the paper, in lying strokes: nothing at the tip, more towards the end.
  return svg(PEW, PEH, grain([[14, 20], [70, 98], [150, 214]], [[14, 16], [104, 106], [196, 208]], 9, '#8d7fb8', 5, 4, { gaps: 0.35 }) + group(r, 12, 12, 1, 46));
}

export interface Biro { /** From now on it writes what stands in this element, letter by letter. */ take(e: HTMLElement | null): void; /** Lets go of the paper. Resolves to where the tip was, on the stage. */ drop(): { x: number; y: number } }
/** The pen on her sheet. It runs after the last letter that one can read. */
export function pen(s: Stage): Biro {
  const { g } = s, line = g.ui.lines.writing, el = h('i.en-biro', { html: biro() }); let own: HTMLElement | null = null, x = 300, y = 420, was = '', busy = 0, t = 0; line.el.append(el);
  const off = s.tick((dt) => {
    // The end of the text: a span for every letter when she writes, one word when she takes down a name.
    const l = own ?? [...line.el.querySelectorAll<HTMLElement>('.c.in')].at(-1); if (!l) return; const now = own ? own.textContent! : String(line.el.querySelectorAll('.c.in').length); if (now !== was) { was = now; busy = 0.22; } busy = Math.max(0, busy - dt); t += dt; const on = busy > 0 || (line.typing && !own);
    const ex = l.offsetLeft + l.offsetWidth + (on ? 2 : 22), ey = l.offsetTop + l.offsetHeight * (own ? 0.72 : 0.8) + (on ? 0 : 12); x = damp(x, ex, on ? 0.03 : 0.09, dt); y = damp(y, ey, on ? 0.03 : 0.09, dt); el.style.transform = `translate(${x + (on ? Math.sin(t * 41) * 4 : 0)}px, ${y + (on ? Math.cos(t * 53) * 6 : 0)}px) rotate(${on ? Math.sin(t * 29) * 3 : 7}deg)`;
  });
  const gone = (): void => { off(); el.remove(); }; s.undo(gone); return { take: (e) => { own = e; was = ''; }, drop: () => { gone(); const p = line.el; return { x: p.offsetLeft + x, y: p.offsetTop + y }; } };
}

/** She asks, and you tell her. What you say does not float in the air: it goes on her paper, in her writing, letter by letter. `ask` opens the letters. */
export async function told(s: Stage, ask: () => Promise<string>, b: Biro | null): Promise<string> {
  const { g, L } = s, page = g.ui.lines.writing.el, name = ask(), keys = g.ui.root.querySelector<HTMLElement>('.letters'), out = keys?.querySelector<HTMLElement>('.name'); if (!keys || !out) return name;
  page.classList.add('en-asked'); keys.classList.add('en-letters'); page.append(out); b?.take(out); let n = 0; const end = (): void => { look.disconnect(); out.remove(); page.classList.remove('en-asked'); };
  // She looks down for every letter, and then up again for the next one.
  const look = new MutationObserver(() => { const k = ++n; L.gaze = { x: -0.75, y: 0.8 }; void g.wait(480).then(() => { if (k === n && !s.over) L.gaze = null; }); }); look.observe(out, { childList: true, characterData: true, subtree: true }); s.undo(end);
  const r = await name; if (s.over) return r; n++; L.gaze = { x: -0.75, y: 0.8 }; await g.wait(420); L.gaze = null; L.pose({ eyes: 'happy' }); L.nod(0.6); await g.wait(620); b?.take(null); end(); return r;
}
/** A press on its end, twice. */
export const click = (g: Game, vol = 0.5): void => { g.snd.sfx('lipstick', { vol, rate: 1.5 }); void g.wait(180).then(() => g.snd.sfx('lipstick', { vol: vol * 0.8, rate: 1.7 })); };
