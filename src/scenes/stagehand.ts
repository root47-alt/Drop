import type { Fx, Place, Prop, Sight, Spot, Stage } from '../content/types.ts';
import type { Game } from '../game.ts';
import { RULES } from '../content/night3.ts';
import { holds, type Kept, type Run } from '../game/run.ts';
import { eyelids, type Eye } from './ending/eye.ts';
import { spoonBack, tapped } from '../ui/cutin.ts';
import type { T } from '../engine/i18n.ts';

/**
 * The stagehand: what the directions of the scripts do to the room, { fx: 'leaf' }, { fx: 'window-open' }, { fx: 'see-leaf' }.
 * Each one says how things have to be from now on, never "the other way round". So it may come twice, or in a hurry, and a night that goes on after a break finds everything in its place again (World.kept).
 * Nobody waits for them longer than a beat: they go on while the next line is being typed.
 */
/** How it sounds when a thing is put down. */
const DOWN: Record<Prop, [name: string, vol: number, rate: number]> = {
  leaf: ['page', 0.35, 1.5], leaf2: ['page', 0.35, 1.6], tin: ['tap', 1, 0.62], 'stolen-spoon': ['tap', 0.7, 1.9], 'stolen-bill': ['page', 0.6, 1.3], plate: ['tap', 0.8, 1.45], crumbs: ['dust', 0.35, 1.4], toaster: ['tap', 0.9, 0.55], bike: ['tap', 0.6, 1.25], wheel: ['tap', 0.8, 0.8], candle: ['tap', 0.7, 0.85], stub: ['tap', 0.45, 1], curtain: ['mask', 0.6, 0.7], book: ['page', 0.7, 0.8], square: ['page', 0.4, 1.5], bill: ['page', 0.7, 1.1], roll: ['page', 0.6, 1.35], tube: ['pencil', 0.6, 1], note: ['tap', 0.5, 1.3], fog: ['dust', 0.25, 0.6], moon: ['rise', 0.22, 1.25], city: ['bulb_on', 0.3, 1.5], phone: ['phone_buzz', 0.55, 1], sock: ['thud', 0.3, 1.9],
};
const isProp = (s: string): s is Prop => s in DOWN, isSpot = (s: Prop): s is Prop & Spot => s === 'book' || s === 'square' || s === 'bill' || s === 'roll' || s === 'note' || s === 'fog';
/** Puts a thing there, or takes it away. */
function put(g: Game, x: Prop, on: boolean): Promise<void> {
  const w = g.world, [name, vol, rate] = DOWN[x]; if (isSpot(x)) { if (w.slates.up(x) === on) return Promise.resolve(); if (on) w.slates.blank(x); else { if (w.slates.taken === x) g.ui.hush('writing'); w.slates.away(x); } } else if (x === 'curtain') { const L = w.lumi, was = L.curtain; L.curtain = on; if ((!on && !was) || !L.show) return Promise.resolve(); /* wearing it already, she pulls it tighter */ if (on) L.jump(0.25); }
  else if (x === 'moon') { const was = w.full; w.full = on ? 1 : 0; if (was === w.full || !on) return Promise.resolve(); }
  else if (x === 'city') { if (!!w.city === on) return Promise.resolve(); w.city = on ? 1 : 0; if (on) for (const n of [1, 2, 3]) g.snd.sfx('bulb_on', { vol: 0.3 - n * 0.05, rate: 1.5 + n * 0.12, delay: n * 260 }); }
  else if (x === 'phone') { if (!on && !w.things.has(x)) return Promise.resolve(); if (on) { w.things.add(x); w.props.buzz(); } else { w.things.delete(x); g.snd.sfx('ui_back', { vol: 0.4, rate: 0.8 }); return g.wait(120); } }
  else if (x === 'sock' && on && !w.things.has(x)) { w.things.add(x); g.snd.sfx('wing_flap', { vol: 0.35, rate: 1.3 }); g.snd.sfx('thud', { vol: 0.3, rate: 1.9, delay: 220 }); w.bulbs[0]?.swing.kick(-1.6); return g.wait(180); }
  else if (x === 'toaster') { const T = w.things; if (on ? T.has('toasting') : !T.has('toasting') && !T.has('toasted')) return Promise.resolve(); T.delete('toasting'); T.delete('toasted'); if (on) { T.add('toasting'); g.snd.sfx('lipstick', { vol: 0.5, rate: 0.6, delay: 170 }); } }
  else { if (w.things.has(x) === on) return Promise.resolve(); if (x === 'tube' && g.run) w.props.score = [g.run.seen.won, g.run.seen.lost]; if (on) w.things.add(x); else { w.things.delete(x); if (x === 'tin') for (const y of ['stolen-spoon', 'stolen-bill'] as const) w.things.delete(y); } } g.snd.sfx(name, { vol: on ? vol : vol * 0.6, rate }); return g.wait(180);
}
/** Your own eyelids, painted black. They lie over the picture and under the words. */
let lids: { eye: Eye; k: number } | null = null;
function blink(g: Game, to: number, ms: number): Promise<void> {
  if (!lids?.eye.el.isConnected) { if (!to) return Promise.resolve(); lids = { eye: eyelids(), k: 0 }; lids.eye.set(0); g.ui.hud.append(lids.eye.el); } const l = lids, from = l.k; g.snd.sfx('mask', { vol: 0.16, rate: 0.7 });
  return g.dir.tween(ms, (t) => { l.k = from + (to - from) * t; l.eye.set(l.k, -252 * Math.min(1, l.k / 0.7)); /* they meet at the window */ }).then(() => { if (!l.k) l.eye.el.remove(); });
}
/** The directions that belong to the stage. null = not one of them. */
export function direct(g: Game, f: Fx): Promise<void> | null {
  const w = g.world, s = g.snd; if (isProp(f)) return put(g, f, true); if (f.startsWith('no-') && isProp(f.slice(3))) return put(g, f.slice(3) as Prop, false); if (f.startsWith('see-')) { if (f === 'see-hand') w.off.hurry(); w.see(f.slice(4) as Sight); return g.wait(200); }
  if (f.startsWith('to-')) { const p = f.slice(3) as Place; if (w.at === p) return Promise.resolve(); if (p === 'lamp' || w.at === 'lamp') for (const n of [0, 1]) s.sfx('tap', { vol: 0.5 - n * 0.15, rate: 0.46 + n * 0.05, delay: n * 190 }); else s.sfx(p === 'drapes' ? 'wing_fold' : 'wing_flap', { vol: 0.5 }); w.go(p); return g.wait(420); }
  switch (f) {
    // Near to her, also when she stands in the window.
    case 'near': if (!w.outside || !w.peek) return null; w.look(26, -128, 1.75); return g.wait(260);
    // Every goodbye comes a little later in the morning.
    case 'dawn': w.full = 0; w.dawn = g.run && !g.run.endless ? Math.min(1, 0.42 + 0.1 * g.run.night) : 1; if (g.run?.night !== 3) s.ambience('dawn'); return g.wait(500);
    // With the toaster on the table it jumps out of there. Without it, it was the one in the kitchen.
    case 'toast': s.sfx('toast'); w.shake(0.1); w.popToast(); return g.wait(420);
    case 'fridge-open': if (w.fridge) return Promise.resolve(); s.sfx('fridge'); s.sfx('door', { vol: 0.25, rate: 1.7 }); w.fridge = Infinity; return g.wait(320);
    case 'fridge-shut': if (!w.fridge) return Promise.resolve(); s.sfx('thud', { vol: 0.4, rate: 1.5 }); w.fridge = 0; return g.wait(220);
    case 'fridge-ease': if (!w.fridge) return Promise.resolve(); s.sfx('thud', { vol: 0.14, rate: 1.7, delay: 1100 }); w.fridge = 0; w.gently = true; return g.wait(300);
    case 'underline': void (async () => { for (const n of [0, 1]) { s.sfx('pencil', { vol: 0.6, rate: 0.9 + n * 0.15 }); await g.wait(260); } })(); w.slates.twice(); return g.wait(420);
    case 'tap-page': tapped(g); return g.wait(260);
    case 'spoon-back': spoonBack(g); return g.wait(260);
    case 'green': w.lumi.colour = 1; return Promise.resolve();
    case 'rain': w.rain = 1; s.ambience('rain'); return Promise.resolve();
    case 'smear': void g.dir.tween(1100, (k) => { w.lumi.smear = Math.max(w.lumi.smear, 0.8 * k); }); return Promise.resolve();
    case 'wipe-face': s.sfx('mask', { vol: 0.35, rate: 1.2, delay: 260 }); s.sfx('mask', { vol: 0.5, rate: 0.95, delay: 960 }); s.sfx('pat', { vol: 0.5, rate: 0.8, delay: 1880 }); w.off.wipe(); return g.wait(260);
    case 'hand-over': s.sfx('wing_fold', { vol: 0.4, rate: 1.2 }); s.sfx('pat', { vol: 0.35, rate: 0.7, delay: 420 }); w.off.turn(); return g.wait(460);
    case 'startle': s.sfx('wing_flap', { vol: 0.6, rate: 1.15 }); if (w.off.busy) { w.off.home(); w.lumi.handSmile = 1; } w.startle(); return g.wait(260);
    case 'wobble': for (const n of [0, 1, 2]) s.sfx('tap', { vol: 0.5 - n * 0.12, rate: 0.5 + n * 0.04, delay: 60 + n * 230 }); w.lumi.rock(); return g.wait(320);
    case 'card-falls': return cardFalls(g);
    // Somebody has touched the brightest bulb, or wants to.
    case 'that-bulb': { const i = w.bulbs.map((b, k) => (b.on ? k : -1)).filter((k) => k >= 0).pop(); if (i === undefined) return Promise.resolve(); const b = w.bulbs[i]; b.hot = 1; b.swing.kick(0.9); b.glow.kick(5); s.sfx('bulb_squeak', { vol: 0.5, rate: 1.1 }); void g.wait(1700).then(() => { b.hot = 0; }); return g.wait(260); }
    case 'red-dot': w.street = 0; return g.wait(260);
    case 'plane': w.plane.come(); return g.wait(260);
    case 'plane-lands': w.plane.land(); return g.wait(400);
    case 'shed': s.sfx('dust'); s.sfx('wing_flap', { vol: 0.35, rate: 0.8 }); w.shed(); return g.wait(420);
    case 'wipe': case 'wipe-both': g.ui.hush('writing'); s.sfx('dust', { vol: 0.8, rate: 0.7 }); s.sfx('wing_fold', { vol: 0.35 }); w.arms.wipe(f === 'wipe-both'); return g.wait(260);
    case 'window-open': case 'window-shut': { const open = f === 'window-open'; if (w.windowOpen === open) return Promise.resolve(); s.sfx(open ? 'window_open' : 'window_close'); w.windowOpen = open; w.shake(0.12); return g.wait(380); }
    case 'wing-eyes': if (!w.lumi.wingEyes.open) for (const n of [0, 1, 2, 3]) s.sfx('tap', { vol: 0.32, rate: 1.7 + n * 0.12, delay: 40 + n * 200 }); w.lumi.wingEyes.open = true; return g.wait(260);
    case 'wing-eye-lamp': w.lumi.wingEyes.open = w.lumi.wingEyes.astray = true; return g.wait(200);
    case 'eyes-shut': return blink(g, 1, 420);
    case 'eyes-peek': return blink(g, 0.79, 700);
    case 'eyes-open': return blink(g, 0, 300);
    case 'burnt': w.props.burn = 1; return Promise.resolve();
    case 'candle-up': case 'candle-down': { const up = f === 'candle-up'; if (w.props.held === up) return Promise.resolve(); w.props.held = up; if (up) s.sfx('wing_fold', { vol: 0.25, rate: 1.3 }); else s.sfx('tap', { vol: 0.6, rate: 0.8, delay: 260 }); return g.wait(320); }
    case 'candle-hers': w.props.nearHer = true; s.sfx('tap', { vol: 0.6, rate: 0.8 }); return g.wait(180);
  }
  return null;
}
/** What is still there after a scene that is not told a second time: only the last word about every thing. */
export function remains(g: Game, did: readonly Fx[]): void {
  const last = new Map<string, Fx>(); for (const f of did) { if ((isProp(f) && !isSpot(f)) || f.startsWith('no-') || f.startsWith('window-') || f === 'burnt' || f === 'candle-hers' || f === 'green') { const k = f.replace(/^no-|-open$|-shut$/g, ''); last.delete(k); last.set(k, f); } }
  for (const f of last.values()) void direct(g, f);
}
/** The directions with words or lines in them, which appear on something. null = not one of them. */
export function inscribe(g: Game, b: Stage): Promise<void> | null {
  const S = g.world.slates, s = g.snd;
  // Number four of the house rules belongs to you: null = the hand holds it out to you, still blank. A text = you write it, with a pencil.
  if ('four' in b) { S.four(b.four); s.sfx(b.four ? 'pencil' : 'page', { vol: b.four ? 0.6 : 0.4, rate: b.four ? 1 : 1.2 }); return g.wait(b.four ? 900 : 200); }
  // Your notebook, with what she has signed in it on other nights.
  if ('book' in b) { const [name, vol, rate] = DOWN.book; S.blank('book', b.book); s.sfx(name, { vol, rate }); return g.wait(180); }
  if ('dust' in b) { S.word(b.dust); s.sfx('scratch', { vol: 0.4 }); return g.wait(260); }
  // A drawing takes its time, and nobody waits for it.
  if ('sketch' in b) { S.sketch(b.sketch); s.sfx('scratch', { vol: 0.45 }); if (b.sketch === 'you') void (async () => { for (const ms of [1500, 1600, 1500]) { await g.wait(ms); if (S.nib) s.sfx('scratch', { vol: 0.34, rate: 1.08 }); } })(); return g.wait(260); }
  return null;
}
/** The last of your cards slides off the table. You are back up with it before anybody has to wait. */
function cardFalls(g: Game): Promise<void> {
  const w = g.world, id = w.you[w.you.length - 1], v = w.cards.get(id); if (!v) return Promise.resolve(); const x = v.x.x, y = v.y.x, r = v.r.x; v.zone = 'fly'; g.snd.sfx('card_take', { vol: 0.6 });
  void (async () => { await g.dir.tween(820, (k) => { v.jump(x + 660 * k + Math.sin(k * 8) * 40 * k, y - 330 * Math.sin(Math.min(1, k * 1.2) * 3.14) + 330 * k * k * k, r + Math.sin(k * 7) * 0.5 + k * 1.9); }); g.snd.sfx('card_place', { vol: 0.5, rate: 0.7 }); await g.wait(2300); if (w.cards.get(id) === v) { w.layout(); g.snd.sfx('card_take', { vol: 0.4 }); } })(); return g.wait(420);
}
/** How much of her green and pink the lamps have left her by tonight, 0 to 1. 0.5 is how she was painted. */
export function colourOf(r: Run): number { return r.endless ? 0.5 : [0.66, 0.6, 0.53, 0.46, 0.38, 0.3, 0.42, 0.3][r.night] ?? 0.5; }
/** What normally lies there before hand `from`, for a night that was saved without its things. */
export function usual(r: Run, from: number): Kept | undefined { return r.endless ? undefined : r.night === 2 ? { on: ['curtain'] } : r.night === 3 ? { on: [], lines: r.again ? [{ t: RULES.again }] : [{ t: RULES.one }, { t: RULES.two }, ...(['ruleDoor', 'ruleClothes', 'ruleTomorrow'] as const).filter((f) => holds(r, { flag: f })).map((f) => ({ t: RULES.four[f], you: true as const }))] } : r.night === 4 ? { on: ['window-open'] } : r.night === 5 ? (from > 1 ? { on: ['candle', 'green'], burn: 1 } : { on: ['candle'], burn: 0.4 }) : r.night === 6 && from ? { on: r.again ? ['bike', 'wheel'] : ['bike'] } : undefined; }
/** The sound of a finger or a pencil on it. */
export function scribble(g: Game, on?: Spot): void { const w = g.world; if (on === 'glass' || on === 'fog') g.snd.sfx('bulb_squeak', { vol: 0.3, rate: 0.72 }); else g.snd.sfx(on === 'table' || (!on && (w.candle || w.lit < 0.4)) ? 'scratch' : 'pencil', { vol: 0.5 }); }
