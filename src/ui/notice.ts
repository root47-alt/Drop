import { achievements } from '../content/index.ts';
import { h } from '../engine/dom.ts';
import { clamp, outBack } from '../engine/ease.ts';
import type { Game } from '../game.ts';
import { INK, PINK, WARM, line, spot, svg, swipe, type P3 } from './scrap.ts';
import { AWARD } from './strings_ending.ts';
import './notice.css';

/**
 * An achievement: a stroke of ink comes in at the top with a bell on it. It cannot be touched, waits its turn, waits until nothing is being read, and never lies on a button.
 * When a new screen comes up under it, it flutters to the nearest free spot; it leaves early only when there is none.
 * It belongs to no scene and has its own clock, because an achievement often comes at the moment one scene ends and another begins.
 * While a night is running it never comes: it would tell a joke before she does, or lie on her words. What was earned there is shown on the black after it, all together (`g.awards`).
 * Steam draws its own notice, so it hears of an achievement at the same moment and not earlier. A game that is closed before that tells Steam at the next start (`connect` in shell.ts).
 */
const LOW = 148, HOLD = 4.2, LEFT = 172, RIGHT = 78;
/** Milliseconds. At the card table there is no quiet moment, and a prize for something that you did ten minutes ago only lies in the way. */ const TOO_LATE = 20000;
const rays = (): string => svg(150, 150, `<g>${[...Array(9).keys()].map((i) => { const a = (i / 9) * Math.PI * 2 + 0.3, r = i % 2 ? 72 : 64; return line([[75 + Math.cos(a) * 50, 75 + Math.sin(a) * 50, 2], [75 + Math.cos(a) * r, 75 + Math.sin(a) * r, 8]] as P3[], i % 3 ? WARM : PINK, i + 1); }).join('')}</g>`);
export function notice(g: Game): (id: string) => void {
  const queue: string[] = [], since = new Map<string, number>(); let now: { el: HTMLElement; bell: HTMLElement; star: HTMLElement; W: number; t: number; x: number; to: number; look: number } | null = null, calm = 0, last = 0, on = false, H = LOW;
  /** Would it lie on something that can be pressed, or on something that wants to be seen just now (data-clear: "1" is a must, "2" only if there is room elsewhere)? Measured with a real box, so that it also holds when the picture is turned on a phone. */
  const free = (x: number, W: number, what: string): boolean => {
    const probe = h('div', { style: { position: 'absolute', left: `${x - W / 2}px`, top: '0', width: `${W}px`, height: `${H + 26}px`, visibility: 'hidden' } }); g.ui.root.append(probe); const p = probe.getBoundingClientRect(); probe.remove();
    return x - W / 2 > 10 && x + W / 2 < 1910 && ![...g.ui.root.querySelectorAll<HTMLElement>(what)].some((e) => { if (!e.offsetWidth || e.closest('.off')) return false; const q = e.getBoundingClientRect(); return q.left < p.right && q.right > p.left && q.top < p.bottom && q.bottom > p.top; });
  };
  const BUTTONS = 'button, .choice, .corner, [data-go]', MUST = `${BUTTONS}, [data-clear="1"]`, ALL = `${BUTTONS}, [data-clear]`, SPOTS = [960, 900, 830, 760, 690, 620, 1050, 1150, 1250, 1350, 1450, 1550];
  const near = (W: number, spots = SPOTS): number | undefined => spots.find((x) => free(x, W, ALL)) ?? spots.find((x) => free(x, W, MUST)), place = (W: number): number | undefined => near(W) ?? SPOTS.find((x) => free(x, W, BUTTONS));
  // In the middle of an ending nobody wants a prize either, and it does not cover the picture: it waits for the wall behind it, or for the black with the time on it.
  const quiet = (): boolean => !g.ui.root.querySelector('.en-stage, .en-poster') && !g.paused && !g.atTable && !g.ui.choosing && (!!g.ui.top.querySelector('.card') || (!g.world.black && !g.ui.waiting && !g.ui.top.childElementCount));
  /** Tells Steam. True when that was all there is to do. */
  const told = (id: string): boolean => { window.shell?.unlock(id); return window.shell?.steam === true; };
  /** The strip itself, as wide as its name needs. */
  const build = (id: string, into: HTMLElement): { el: HTMLElement; bell: HTMLElement; star: HTMLElement; W: number } | null => {
    const a = achievements.find((q) => q.id === id); if (!a) return null; const name = h('b', null, g.tr(a.name)), what = h('p', null, g.tr(a.desc)), text = h('div', null, h('small', null, g.tr(AWARD)), name, what), el = h('div.notice', { style: { visibility: 'hidden' } }, text); into.append(el); let s = 46; while (name.offsetWidth > 660 && s > 38) name.style.fontSize = `${(s -= 2)}px`; H = Math.max(LOW, text.offsetHeight + 44); const W = Math.max(500, Math.ceil(text.offsetWidth) + LEFT + RIGHT);
    const bell = h('i.nt-bell', { style: { backgroundImage: g.world.art.urls.bell } }), star = h('i.nt-rays', { html: rays() }); el.prepend(h('i.nt-ink', { html: svg(W, H, swipe(W, H, id.length + id.charCodeAt(0), INK, 0.12) + line([[92, H - 17, 3], [W * 0.5, H - 11, 9], [W - 84, H - 20, 2]] as P3[], PINK, 4)) }), h('i.nt-round', { html: svg(150, 150, spot(75, 75, 47, '#fff3dc', 3, 0.94)) }), star, bell); el.style.cssText = `width:${W}px;height:${H}px`; return { el, bell, star, W };
  };
  /** Returns false when there is no room for it at the moment. */
  const make = (id: string): boolean => {
    if (!g.run /* a night of the old week shows its prizes at its end, however long it was */ && performance.now() - since.get(id)! > TOO_LATE) { told(id); return true; }
    const b = build(id, g.ui.root); if (!b) { told(id); return true; } const x = place(b.W); if (x === undefined) { b.el.remove(); return false; } if (told(id)) { b.el.remove(); return true; }
    b.el.style.left = `${x - b.W / 2}px`; now = { ...b, t: 0, x, to: x, look: 0.5 }; g.snd.sfx('award'); return true;
  };
  g.awards = async () => {
    const ids = queue.splice(0).filter((id) => !told(id)); if (!ids.length) return; const list = h('div.awards'); g.ui.top.append(list); let n = 0;
    for (const id of ids) {
      const b = build(id, list); if (!b) continue; const lean = (n % 2 ? 1 : -1) * (0.5 + (n % 3) * 0.3); b.el.animate([{ transform: `translateY(-90px) rotate(${lean * 5}deg) scale(1.2)`, opacity: 0 }, { transform: `rotate(${lean}deg)`, opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'forwards' });
      b.bell.animate([-26, 20, -14, 9, -5, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 1300, easing: 'ease-out' }); g.snd.sfx('award', { rate: 1 + n * 0.06 }); n++; await g.wait(420);
    }
    await g.ui.rest(1500 + 900 * n); list.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); await g.wait(280); list.remove();
  };
  const frame = (ms: number): void => {
    const dt = Math.min(0.1, (ms - last) / 1000) * (g.robot || g.q.has('fast') ? 5 : 1); last = ms;
    if (now) { const n = now; n.t += dt; if (g.atTable) n.t = Math.max(n.t, HOLD + 0.34); // A new screen has come up under it: it makes room.
      if (n.t < HOLD && (n.look -= dt) < 0) { n.look = 0.2; if (!free(n.to, n.W, ALL)) { const to = near(n.W, [...SPOTS].sort((p, q) => Math.abs(p - n.to) - Math.abs(q - n.to))); if (to !== undefined) n.to = to; else if (n.t > 2.4 || !free(n.to, n.W, BUTTONS)) n.t = HOLD + 0.34; } }
      const way = n.to - n.x; n.x += way * (1 - Math.exp(-dt * 7)); n.el.style.left = `${n.x - n.W / 2}px`;
      const a = clamp(n.t / 0.34), z = clamp((n.t - 0.34 - HOLD) / 0.26), y = (outBack(a) - 1) * (H + 60) - z * z * (H + 60); n.el.style.transform = `translateY(${y}px) rotate(${-1.4 + 3 * (1 - a) - 3 * z + clamp(way / 90, -5, 5)}deg)`; const swing = Math.exp(-n.t * 1.5) * 26 * Math.sin(n.t * 15); n.bell.style.transform = `rotate(${swing}deg)`; n.star.style.transform = `scale(${0.4 + 0.6 * outBack(clamp((n.t - 0.2) / 0.3))}) rotate(${n.t * 9}deg)`; if (z >= 1) { n.el.remove(); now = null; calm = 0.2; } }
    else if (queue.length) { calm = quiet() ? calm + dt : 0; if (calm > 0.5) { if (make(queue[0])) queue.shift(); else calm = 0.2; } }
    if (now || queue.length) requestAnimationFrame(frame); else on = false;
  };
  return (id) => { queue.push(id); since.set(id, performance.now()); if (!on) { on = true; calm = 0; last = performance.now(); requestAnimationFrame(frame); } };
}
