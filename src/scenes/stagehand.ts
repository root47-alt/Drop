import type { Fx, Prop, Sight, Spot } from '../content/types.ts';
import type { Game } from '../game.ts';

/**
 * The stagehand: what the directions of the scripts do to the room, { fx: 'leaf' }, { fx: 'window-open' }, { fx: 'see-leaf' }.
 * Each one says how things have to be from now on, never "the other way round". So it may come twice, or in a hurry, and a night that goes on after a break finds everything in its place again (World.kept).
 * Nobody waits for them longer than a beat: they go on while the next line is being typed.
 */
/** How it sounds when a thing is put down. */
const DOWN: Record<Prop, [name: string, vol: number, rate: number]> = {
  leaf: ['page', 0.35, 1.5], leaf2: ['page', 0.35, 1.6], tin: ['tap', 1, 0.62], plate: ['tap', 0.8, 1.45], crumbs: ['dust', 0.35, 1.4], bike: ['tap', 0.6, 1.25], candle: ['tap', 0.7, 0.85], stub: ['tap', 0.45, 1], curtain: ['mask', 0.6, 0.7], book: ['page', 0.7, 0.8], square: ['page', 0.4, 1.5],
};
const isProp = (s: string): s is Prop => s in DOWN;
/** Puts a thing there, or takes it away. */
function put(g: Game, x: Prop, on: boolean): Promise<void> {
  const w = g.world, [name, vol, rate] = DOWN[x]; if (x === 'book' || x === 'square') { if (on) w.slates.blank(x); else w.slates.away(x); } else if (x === 'curtain') { if (w.lumi.curtain === on) return Promise.resolve(); w.lumi.curtain = on; if (on) w.lumi.jump(0.25); }
  else { if (w.things.has(x) === on) return Promise.resolve(); if (on) w.things.add(x); else w.things.delete(x); } g.snd.sfx(name, { vol: on ? vol : vol * 0.6, rate }); return g.wait(180);
}
/** The directions that belong to the stage. null = not one of them. */
export function direct(g: Game, f: Fx): Promise<void> | null {
  const w = g.world, s = g.snd; if (isProp(f)) return put(g, f, true); if (f.startsWith('no-') && isProp(f.slice(3))) return put(g, f.slice(3) as Prop, false); if (f.startsWith('see-')) { w.see(f.slice(4) as Sight); return g.wait(200); }
  switch (f) {
    case 'shed': s.sfx('dust'); s.sfx('wing_flap', { vol: 0.35, rate: 0.8 }); w.shed(); return g.wait(420);
    case 'wipe': case 'wipe-both': g.ui.hush('writing'); s.sfx('dust', { vol: 0.8, rate: 0.7 }); s.sfx('wing_fold', { vol: 0.35 }); w.arms.wipe(f === 'wipe-both'); return g.wait(260);
    case 'window-open': case 'window-shut': { const open = f === 'window-open'; if (w.windowOpen === open) return Promise.resolve(); s.sfx(open ? 'window_open' : 'window_close'); w.windowOpen = open; w.shake(0.12); return g.wait(380); }
    case 'burnt': w.props.burn = 1; return Promise.resolve();
    case 'candle-hers': w.props.nearHer = true; s.sfx('tap', { vol: 0.6, rate: 0.8 }); return g.wait(180);
  }
  return null;
}
/** The sound of a finger or a pencil on it. */
export function scribble(g: Game, on?: Spot): void { const w = g.world; if (on === 'glass' || on === 'fog') g.snd.sfx('bulb_squeak', { vol: 0.3, rate: 0.72 }); else g.snd.sfx(on === 'table' || (!on && (w.candle || w.lit < 0.4)) ? 'scratch' : 'pencil', { vol: 0.5 }); }
