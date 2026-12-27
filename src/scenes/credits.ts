import { clear, h } from '../engine/dom.ts';
import { inOutQuad, outBack } from '../engine/ease.ts';
import { getLang, marked, onLang } from '../engine/i18n.ts';
import { weigh, words } from '../engine/words.ts';
import type { Game } from '../game.ts';
import { corner } from '../ui/corners.ts';
import { M } from '../ui/strings_menu.ts';
import { PRESETS } from './draw.ts';
import { INK, PINK, group, line, outline, pin, sheetBack, svg, type P2, type P3 } from '../ui/scrap.ts';
import { whole } from '../ui/loud.ts';
import { Nav } from '../ui/nav.ts';
import { CORRECTION, CREDITS, E, FAKE, NEWS } from '../ui/strings_ending.ts';
import '../ui/ending.css';
import { bill, paid } from './ending/bill.ts';
import { ICON } from './ending/icons.ts';
import { carve, dry, within } from './ending/ink.ts';
import { button, cut } from './ending/poster.ts';
import { plate, toast } from './ending/kitchen.ts';
import { Stage } from './ending/stage.ts';
import { toBlack } from './play.ts';

/** Who made this. The only place where the name of the studio stands. */
export const STUDIO = 'Studio Name';

/** What lies behind the bill: her by lamplight, the moon she has flown to, or the morning after KNOCK KNOCK. */
export type Roll = 'room' | 'moon' | 'door';
const SECS: Record<Roll, number> = { room: 40, moon: 40, door: 15 };

/** The real credits: the electricity bill of the week runs past while she sits there and has opinions. Resolves when they are over or skipped. */
export async function credits(g: Game, kind: Roll = 'room'): Promise<void> {
  const w = g.world, L = w.lumi, snd = g.snd; g.ui.hush(); if (!w.black) await toBlack(g, 360); clear(g.ui.layer); clear(g.ui.top); const s = new Stage(g), seen = g.data.endings.some((x) => x === 'moonrise' || x === 'stairs'); s.box.classList.add('en-front');
  // She sits to the right of the bill. Moving the camera alone would show where the room ends.
  const seat = (): void => { w.look(-175, 6, 1.14, true); L.aside.x.snap(225); };
  if (kind === 'moon') { s.room({ moon: 1, open: true, bulbs: 0 }); w.look(-492, -282, 1.9, true); snd.ambience('dark'); g.playMusic('moonrise', 1.5); }
  else if (kind === 'door') { s.room({ noon: 1, bulbs: 0, her: { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' }, wear: 1 }); w.showBulbs = 0; L.drawn = g.data.mouths[g.data.mouths.length - 1] ?? PRESETS[4]; seat(); snd.ambience('day'); g.playMusic('knock', 1.5); s.put(h('div.en-plate', null, h('i', { html: plate() }), h('i.en-toast', { html: toast(1, 280, true, 4) })), { x: 1690, y: 880, k: 0.92, r: 3 }); }
  else { s.room({ bulbs: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ kind: i === 3 ? 'rose' : 'warm', on: i === 1 || i === 3 || i === 5 })), her: { eyes: 'closed', mouth: 'smile', ant: 'calm', wings: 'calm' }, wear: 1 }); seat(); snd.ambience('room'); g.playMusic('title', 1.5); snd.layer('keys', 1); /* without a run the piano is off */ }
  s.dark(); const tilt = h('div.en-tilt'), at = h('div.en-credits', null, tilt); s.box.append(at); const lines = (kind === 'door' ? CORRECTION : CREDITS).filter((x) => !x.moon || seen), print = (): ReturnType<typeof bill> => bill(g, tilt, lines, { studio: STUDIO, name: g.data.name || 'Robin' }); let b = print();
  let stop!: () => void; const over = new Promise<void>((r) => { stop = r; }); const leave = (): void => { snd.sfx('page'); stop(); }, skip = g.ui.corner('skip', leave); skip.dataset.go = 'credits'; const gone = corner(g, skip, { word: M.skip, go: leave }); s.undo(gone);

  // ---- what she thinks of it
  let back = 0; const act = (f: () => void, secs = 2.6): (() => void) => () => { if (kind !== 'moon') { L.gaze = null; f(); back = secs; } };
  const cues: Record<string, () => void> = {
    lumi: act(() => { L.pose({ eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' }); L.pop(); snd.hum('proud', { vol: 0.5 }); }), mouth: act(() => { L.pose({ eyes: 'sly', mouth: 'laugh', ant: 'calm' }); snd.hum('giggle', { vol: 0.5 }); }), lamp: act(() => { if (kind === 'door') { L.pose({ eyes: 'happy' }); return; } L.pose({ eyes: 'happy', mouth: 'smile', ant: 'up' }); L.gaze = { x: 1, y: -1 }; L.blush = 0.7; w.flicker(0.35); snd.sfx('bulb_flicker', { vol: 0.35 }); }),
    noa: act(() => { L.pose({ eyes: 'cross', mouth: 'pout', ant: 'flat' }); }), watt: act(() => { L.pose({ eyes: 'away', mouth: 'smile', wings: 'fold' }); }), fridge: () => { snd.sfx('fridge', { vol: 0.4 }); act(() => { L.pose({ eyes: 'closed', mouth: 'open', ant: 'up' }); snd.hum('sing', { vol: 0.5 }); }, 3.4)(); },
    // He has heard his name.
    broom: () => { for (const ms of [0, 260, 620]) void g.wait(ms).then(() => { if (!s.over) { snd.sfx('thud', { vol: 0.3, rate: 1.5 }); w.shake(0.08); } }); act(() => { L.pose({ eyes: 'wide', mouth: 'open', ant: 'twitch' }); L.jump(0.5); })(); },
    hole: act(() => { L.pose({ eyes: 'away', mouth: 'smile', ant: 'flat', wings: 'fold' }); snd.hum('hmm', { vol: 0.5 }); }, 3.2), toast: act(() => { L.pose({ eyes: 'closed', mouth: 'smile', ant: 'up' }); L.blush = 0.4; }), wall: act(() => { L.pose({ eyes: 'sly', mouth: 'grin', ant: 'right' }); }), harm: act(() => { L.pose({ eyes: 'happy', mouth: 'grin' }); L.blush = 0.5; snd.sfx('bulb_kiss', { vol: 0.5 }); }, 2),
    you: act(() => { L.pose({ eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' }); L.gaze = { x: 0, y: 0 }; L.blush = 0.8; L.pop(); snd.hum('yes', { vol: 0.6 }); }, 4), thanks: act(() => { L.pose({ eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm' }); L.gaze = { x: 0, y: 0 }; }, 9), door: act(() => { L.nod(0.6); }), umbrella: act(() => { L.pose({ eyes: 'away', ant: 'flat', mouth: 'smile' }); }),
  };
  const rest = (): void => { L.gaze = null; L.blush = 0; L.pose(kind === 'door' ? { eyes: 'calm', mouth: 'smile', ant: 'up', wings: 'open' } : { eyes: 'closed', mouth: 'smile', ant: 'calm', wings: 'calm' }); };

  // ---- the paper runs. Holding a finger on it or pressing OK makes it run faster.
  const from = 1130, end = (): number => Math.min(120, 1080 - 210 - b.height); let to = end(), base = (from - to) / SECS[kind], y = from, v = 0, hold = false, push = 0, still = 0, t = 0, kissed = false; const done = new Set<string>();
  // Another language makes another paper. It goes on where the old one was.
  s.undo(onLang(() => { const old = b; b = print(); old.el.remove(); if (y < 0) y *= b.height / old.height; to = end(); base = (from - to) / SECS[kind]; b.el.style.transform = `translateY(${y}px)`; if (kissed) b.rows.find((r) => r.id === 'harm')?.el.append(paid()); }));
  g.listen({ down: () => { hold = true; return true; }, up: () => { hold = false; }, key: (k) => { if (k === 'ok' || k === 'down') { push = 2400; return true; } return false; } });
  s.tick((dt) => {
    const k = (g.ui.fast ? 24 : 1) * g.dir.speed; t += dt; push = Math.max(0, push - dt * 4200); v += (base * (hold ? 8 : 1) * k + push - v) * Math.min(1, dt * 7); y = Math.max(to, y - v * dt); b.el.style.transform = `translateY(${y}px)`; if (kind !== 'door' && Math.floor(t / 3.6) !== Math.floor((t - dt) / 3.6)) L.sway(Math.random() < 0.5 ? 0.7 : -0.7);
    for (const r of b.rows) if (!done.has(r.id) && y + r.y < 730) { done.add(r.id); cues[r.id]?.(); if (r.id === 'harm' && !kissed) { kissed = true; const p = paid(); r.el.append(p); p.animate([{ transform: 'rotate(-30deg) scale(2.2)', opacity: 0 }, {}], { duration: 200, easing: 'cubic-bezier(.2,1.5,.4,1)' }); } }
    if (back > 0 && (back -= dt * k) <= 0) rest(); if (kind === 'moon') { w.outside = true; L.show = 1; w.fly = w.flight * (0.6 + 0.09 * Math.sin(t * 0.55)); } if (y <= to && (still += dt * k) > (kind === 'door' ? 3 : 4.2)) stop();
  });
  void s.lift(900); g.spot = 'credits'; await over; g.spot = ''; snd.music(null, undefined, 1.6); if (kind === 'room' && !g.ui.fast) { L.pose({ eyes: 'closed', mouth: 'smile', ant: 'droop', wings: 'fold' }); w.setBulbs([], false); }
  gone(); void s.tween(520, (k) => { s.box.style.opacity = String(1 - k); }); await toBlack(g, 700); w.fly = -1; if (kind === 'moon') L.show = 0; s.close(); L.blush = 0; L.gaze = null; w.look(0, 0, 1, true);
}

// ================================================================ hers
/** Writes on the inside of the screen with a lipstick. Capitals are bigger, because they are capitals. */
function lettering(text: string): HTMLElement {
  const e = h('div.en-lip'); for (const w of words(text, getLang())) { if (w.space) { e.append(' '); continue; } const b = h(w.loud ? 'b' : 'span'); for (const c of w.s) b.append(h('i', null, c)); e.append(b); } return e;
}
const TIP: P2[] = [[44, 96], [50, 40], [92, 8], [104, 40], [104, 98]];
const stick = (): string => { const gold: P2[] = [[36, 92], [114, 90], [116, 152], [34, 154]], tube: P2[] = [[24, 148], [126, 146], [130, 330], [20, 330]];
  return svg(150, 330, outline(TIP, 24, 'var(--rim)', 3) + carve(TIP, '#15101d', 8, 3, { shade: 0, pen: 0 }) + within(TIP, dry([[60, 90, 10], [66, 48, 16], [92, 22, 5]], '#4a3d5e', 4, 6)) + line([[54, 78, 1], [57, 48, 6], [74, 30, 1]], '#a597b8', 3) + carve(gold, '#e8b84e', 8, 4, { soft: false, shade: 14, tone: '#a8691f', deep: 30, gap: 7, width: 2.6, cross: 0.4 }) + line([[46, 100, 1], [44, 122, 8], [46, 144, 1]], '#fff0bd', 5) + [106, 116].map((y, i) => line([[38, y, 2], [76, y + 3, 4], [112, y - 1, 2]], INK, i)).join('')
    + carve(tube, '#33225c', 9, 5, { soft: false, shade: 18, tone: '#170e2e', deep: 44, gap: 8, width: 3, cross: 0.4 }) + line([[40, 164, 1], [36, 236, 11], [40, 318, 2]], '#8a72c8', 6) + line([[54, 172, 1], [51, 214, 4], [53, 262, 1]], '#8a72c8', 7) + within(tube, [[76, 214, -8], [92, 268, 14]].map(([x, y, r]) => group(line([[0, 14, 3], [-14, -2, 5], [-8, -12, 4], [0, -4, 3], [9, -12, 4], [14, -1, 5], [0, 14, 2]], '#e8b84e', 3), x, y, 0.8, r)).join(''), false)); };
/** Small drawings in the same lipstick: the edge first, then the black. */
const SCRAWL: Record<'heart' | 'star' | 'moth', P3[]> = {
  heart: [[50, 88, 7], [14, 52, 9], [14, 24, 8], [32, 12, 8], [50, 32, 7], [70, 12, 9], [90, 28, 8], [84, 56, 8], [50, 88, 4]], star: [[50, 8, 6], [68, 86, 8], [8, 38, 8], [94, 36, 8], [28, 88, 8], [50, 8, 4]],
  moth: [[50, 50, 7], [84, 14, 8], [92, 46, 8], [54, 56, 7], [80, 86, 8], [50, 60, 7], [22, 88, 8], [46, 56, 7], [8, 48, 8], [16, 14, 8], [50, 50, 6]],
};
const gem = (k: 'heart' | 'star' | 'moth'): string => { const s = k === 'heart' ? 3 : k === 'star' ? 4 : 5, l = (add: number, col: string): string => line(SCRAWL[k].map(([x, y, w]) => [x, y, w + add] as P3), col, s, k === 'star' ? 0.7 : 0.5); return svg(100, 100, l(9, 'var(--rim)') + l(0, 'var(--pen)')); };

/**
 * WINNER: the credits she has written herself. Every role is Lumi. After about a quarter of a minute they stop in the middle of a word, and it is very quiet.
 * `over` tells that the player has left the scene; then nothing here goes on.
 */
export async function falseCredits(g: Game, o: { host?: HTMLElement; over?: () => boolean } = {}): Promise<void> {
  const w = g.world, L = w.lumi, snd = g.snd, over = o.over ?? (() => false), never = new Promise<never>(() => {}); g.ui.hush(); const pen = h('div.en-pen', { html: stick() }), box = h('div.en-fake', null, pen); (o.host ?? g.ui.hud).append(box);
  L.gaze = null; L.aside.x.to = 200; w.look(-165, 4, 1.12); g.playMusic('fake', 0.1); const rows: { e: HTMLElement; y: number; r: number; k: number; h: number; w: number }[] = [], tilt = (r: number): number => Math.sin((r * Math.PI) / 180);
  const place = (): void => { let up = 0; for (let i = rows.length - 1, n = 0; i >= 0; i--, n++) { const x = rows[i], z = 0.93 ** n, low = rows[i + 1], zl = 0.93 ** (n - 1); /* Two lines that lean towards each other need more room at their right ends. */ if (low) up += (low.h * zl + x.h * z) / 2 + Math.max(0, Math.min(low.w * zl, x.w * z) * (tilt(x.r) - tilt(low.r))); x.e.style.transform = `translateY(${x.y - up}px) rotate(${x.r}deg) scale(${x.k * z})`; x.e.style.opacity = x.y - up < 40 ? '0' : '1'; } while (rows.length > 6) rows.shift()!.e.remove(); };
  const write = async (text: string, ms: number, how: { big?: boolean; r?: number; gem?: 'heart' | 'star' | 'moth' } = {}): Promise<void> => {
    const e = lettering(text); if (how.big) e.classList.add('big'); const x = { e, y: how.big ? 430 : 830, r: how.r ?? 0, k: 1, h: how.big ? 356 : 148, w: 0 }; box.insertBefore(e, pen); x.k = Math.min(1, 1150 / Math.max(1, e.offsetWidth)); x.w = e.offsetWidth * x.k; x.h *= Math.max(0.86, x.k); rows.push(x); if (!how.big) for (const q of rows.slice(0, -1)) q.y = 830; place(); snd.sfx('lipstick', { vol: 0.5, rate: 1.1 + Math.random() * 0.3 });
    const c = [...e.querySelectorAll<HTMLElement>('i')], tip = (i: HTMLElement): void => { const f = (i.parentElement as HTMLElement).offsetLeft + i.offsetLeft + i.offsetWidth, a = (x.r * Math.PI) / 180, X = f * x.k, Y = (i.parentElement as HTMLElement).offsetTop + i.offsetHeight * 0.62; pen.style.transform = `translate(${60 + X * Math.cos(a) - 88}px, ${x.y + X * Math.sin(a) + Y * x.k - 14}px) rotate(${24 + Math.sin(X / 26) * 7}deg)`; };
    pen.classList.add('on'); let n = 0; await g.dir.tween(ms, (k) => { const m = Math.ceil(k * c.length); for (; n < m; n++) { c[n].classList.add('in'); tip(c[n]); } }, (k) => k); if (over()) return never; if (how.gem) { const m = h('i.en-gem', { html: gem(how.gem) }); e.append(m); m.animate([{ transform: 'scale(0) rotate(-40deg)' }, {}], { duration: 220, easing: 'cubic-bezier(.2,1.7,.4,1)' }); snd.sfx('lipstick', { vol: 0.35, rate: 1.5 }); }
  };
  const wait = async (ms: number): Promise<void> => { await g.wait(ms); if (over()) return never; };
  /** A handful of drawn hearts and stars jumps out from behind her title. */
  const pop = (x: number, y: number, n: number): void => { for (let i = 0; i < n; i++) { const a = ((i + Math.random() * 0.6) / n) * Math.PI * 2, d = 380 + Math.random() * 260, X = Math.cos(a) * d * 1.25, Y = Math.sin(a) * d * 0.7, r = (Math.random() - 0.5) * 200, m = h('i.en-pop', { html: gem(i % 3 ? 'star' : 'heart') }); box.prepend(m); m.animate([{ transform: `translate(${x}px, ${y}px) scale(.3)`, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: `translate(${x + X * 0.86}px, ${y + Y * 0.9 - 40}px) rotate(${r * 0.7}deg) scale(${0.7 + Math.random() * 0.7})`, opacity: 1, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${x + X}px, ${y + Y + 120}px) rotate(${r}deg) scale(.5)`, opacity: 0 }], { duration: 1100 + Math.random() * 400, fill: 'forwards' }).onfinish = () => m.remove(); } };
  // One pose and one small act for every line, on the beat.
  const acts: (() => void)[] = [
    () => { L.pose({ body: 'lean', eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'open' }); snd.hum('proud', { vol: 0.6 }); }, () => { L.pose({ body: 'sit', eyes: 'happy', mouth: 'laugh' }); L.pop(); }, () => { L.pose({ eyes: 'happy', mouth: 'smile' }); L.gaze = { x: 1, y: -1 }; w.flicker(0.4); snd.sfx('bulb_flicker', { vol: 0.4 }); }, () => { L.gaze = null; L.pose({ body: 'back', eyes: 'closed', mouth: 'grin' }); snd.sfx('tap', { vol: 0.6 }); }, () => { L.pose({ body: 'sit', eyes: 'happy', mouth: 'laugh', wings: 'flap' }); w.dust(20); snd.sfx('wing_flap'); },
    () => { L.pose({ eyes: 'wide', mouth: 'open' }); L.jump(1.3); w.shake(0.35); snd.sfx('flop', { vol: 0.6 }); }, () => { L.pose({ eyes: 'closed', mouth: 'open', ant: 'up' }); snd.hum('sing', { vol: 0.7 }); snd.sfx('fridge', { vol: 0.35 }); }, () => { L.pose({ eyes: 'happy', mouth: 'grin', wings: 'open' }); w.flicker(0.5); for (const b of w.bulbs) if (b.on) b.glow.kick(5); snd.sfx('bulb_on'); }, () => { L.pose({ body: 'lean', eyes: 'happy', mouth: 'smile', ant: 'up' }); L.gaze = { x: 0, y: 0 }; L.blush = 0.5; snd.hum('yes', { vol: 0.6 }); },
  ];
  L.pose({ body: 'sit', eyes: 'happy', mouth: 'laugh', ant: 'up', wings: 'open' }); L.jump(0.8); await write(marked(FAKE.title), 620, { big: true, r: -7, gem: 'heart' }); pop(590, 590, 11); snd.sfx('bell', { vol: 0.5 }); await wait(700);
  const R = [-3.5, 2, -1.5, 3, -2.5, 1.5, -3, 2.5, -1.5]; for (let i = 0; i < FAKE.lines.length; i++) { acts[i]?.(); const text = marked(FAKE.lines[i]), ms = 260 + weigh(text) * 14; await write(text, ms, { r: R[i], ...(i === 1 ? { gem: 'star' as const } : i === 4 ? { gem: 'moth' as const } : i === 8 ? { gem: 'heart' as const } : {}) }); await wait(1430 - ms); }
  L.gaze = null; L.pose({ body: 'sit', eyes: 'closed', mouth: 'laugh', ant: 'up', wings: 'open' }); await write(marked(FAKE.last), 1150, { r: 1.5 });
  // It breaks off here. Nobody had planned any further.
  snd.music(null, undefined, 0.02); snd.sfx('press', { vol: 0.7, rate: 1.4 }); L.still = true; L.pose({ eyes: 'wide', mouth: 'open', ant: 'flat' }); pen.classList.add('snap'); await wait(1700); if (over()) return never; pen.classList.remove('on'); L.still = false; L.pose({ eyes: 'calm', mouth: 'smile', ant: 'right', wings: 'droop' }); L.gaze = { x: -0.2, y: 0.9 }; await wait(1500);
  box.classList.add('wiped'); snd.sfx('dust', { vol: 0.6 }); await wait(620); box.remove(); L.gaze = null; L.aside.x.to = 0; w.look(0, 0, 1); await wait(300); await g.ui.line('paper', E.after); if (over()) return never; g.ui.hush();
}

// ================================================================ what is new
/** After the first week: one sheet on the wall that says what else there is. */
export async function news(g: Game): Promise<void> {
  const w = g.world, L = w.lumi, W = 1130, H = 960; g.ui.hush(); const s = new Stage(g); s.room({ bulbs: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ kind: 'warm', on: i % 2 === 1 })), her: { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' }, wear: 1 }); w.look(-160, 0, 1.12, true); L.aside.x.snap(241); L.gaze = { x: -0.8, y: 0 }; g.snd.ambience('room'); g.playMusic('title', 1.2); void s.lift(500); g.gfx.post.fade = 0; w.black = false;
  const row = (n: (typeof NEWS)[number], i: number): HTMLElement => h('div.en-new1', { style: { transform: `rotate(${[-0.8, 0.6, -0.5, 0.7][i]}deg)` } }, h('i.en-ico', { html: ICON[n.icon === 'moth' ? 'lumi' : n.icon]() }), h('div', null, h('b', null, g.tr(n.name)), h('span', null, ...whole(g.tr(n.text)))));
  const pins = h('i.en-pins', { html: svg(W, 90, group(pin(PINK, 2), 60, 14) + group(pin('#ffc861', 4), W - 130, 8)) }), page = h('div.en-news', { style: { width: `${W}px`, height: `${H}px`, backgroundImage: sheetBack(W, H, { seed: 12, line: 7, drop: 18, torn: 'b', ruled: 0 }) } }, pins, h('h2', null, g.tr(E.news)), h('p', null, g.tr(E.newsSub)), h('i.en-under', { html: svg(760, 40, line([[8, 20, 3], [250, 12, 11], [520, 24, 9], [750, 14, 2]] as P3[], PINK, 3)) }), ...NEWS.map(row));
  let res!: () => void; const pressed = new Promise<void>((r) => { res = r; }), go = button(g, { id: 'news', t: E.ok, go: true, dark: true }, 4, () => { g.snd.sfx('ui_ok'); res(); }); go.classList.add('en-okay'); page.querySelector('h2')!.dataset.clear = '1'; const root = h('div.en-wall', null, page, go); g.ui.layer.append(root); cut(go); g.snd.sfx('poster');
  page.style.transform = 'translateY(-1200px) rotate(-6deg)'; await g.dir.tween(520, (k) => { page.style.transform = `translateY(${(k - 1) * 1200}px) rotate(${-1.6 - 4 * (1 - k)}deg)`; }, outBack); w.shake(0.15); const rows = [...page.querySelectorAll<HTMLElement>('.en-new1')]; rows.forEach((e, i) => e.animate([{ opacity: 0, translate: '-60px 0' }, { opacity: 1, translate: '0 0' }], { duration: 260, delay: i * 90, fill: 'backwards', easing: 'cubic-bezier(.2,1.5,.4,1)' }));
  const nav = new Nav(g, root, { first: () => go }); g.spot = 'news'; await pressed; g.spot = ''; nav.end(); await g.dir.tween(260, (k) => { page.style.transform = `translateY(${k * 1200}px) rotate(${-1.6 - 9 * k}deg)`; go.style.opacity = String(1 - k); }, inOutQuad); root.remove(); s.close(); L.gaze = null; w.look(0, 0, 1);
}
