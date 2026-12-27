import { gifts, lastChoice } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import { clamp } from '../engine/ease.ts';
import { vibrate } from '../engine/input.ts';
import type { Game } from '../game.ts';
import { putOut } from '../game/run.ts';
import { S } from '../ui/strings.ts';
import type { Duel } from './duel.ts';
import { play, pose } from './play.ts';

/** From two scales on her wings left she can no longer fly. */
export const STAIRS = 2;
export const moonOr = (g: Game): EndingId => (g.run!.wings <= STAIRS ? 'stairs' : 'moonrise');
const alight = (g: Game): number[] => g.world.bulbs.map((b, i) => (b.on ? i : -1)).filter((i) => i >= 0);

/** Night 7, two cards left. Every light can be put out, by hand. Takes over until the week is decided.
 * `lost`: she got rid of her last pair before it came to that (you were holding the Blackout). Then only the lights are left to decide. */
export async function lastCards(g: Game, d: Duel, lost = false): Promise<boolean> {
  const w = g.world, L = w.lumi, c = lastChoice; let said = 0, nudged = false; const end = (e: EndingId): true => { g.finale = e; g.ui.hush(); d.hud.show(false); return true; };
  d.hud.masks(0); d.hud.tricks([], () => false); if (!lost) { d.setRitual(true); d.say('last', 3); await g.wait(400); await g.ui.heard(); g.ui.hush(); const first = await play(g, c.offer); if (first) return end(first); }

  /** One bulb goes out. The last one is hard to do. */
  const out = async (i: number): Promise<void> => { putOut(g.run!, i); w.snuff(i, false); g.snd.sfx('bulb_off', { rate: 1 - 0.05 * said }); vibrate(20); g.tuneMusic(0.8); L.jump(0.15); const left = alight(g).length, line = c.bulbs[Math.min(c.bulbs.length - 1, Math.max(0, c.bulbs.length - 1 - left))]; said++; if (line) { g.ui.put('tell', line); g.ui.fadeAfter('tell', 3); } if (left === 0) { d.hud.canFeed(false); d.hud.feeding(0); await nightfall(); } };
  const nightfall = async (): Promise<void> => { g.snd.music(null, undefined, 0.6); g.snd.ambience('dark'); g.snd.sfx('power_down', { vol: 0.5 }); L.gaze = null; void pose(g, { eyes: 'calm', wings: 'calm' }); g.ui.hush(); await g.wait(1300);
    // The small light from Watt's shop is still on. She puts it out herself.
    if (w.things.has('bean') && w.beanOn) { await g.wait(900); L.gaze = { x: -0.7, y: 0.8 }; await g.wait(700); w.beanOn = 0; g.snd.sfx('bulb_on', { vol: 0.35, rate: 1.35 }); await g.ui.line('tell', gifts.lastClick); g.ui.hush(); L.gaze = null; await g.wait(300); }
    g.snd.hum('sing_dark'); await play(g, c.dark.slice(0, -1)); lean(); await play(g, c.dark.slice(-1)); };
  const lean = (): void => { const odd = d.s.lumi.find((x) => x.sym === 'blackout'); if (!odd || !w.hers.includes(odd.id)) return; L.antennaeTo(w.hers.indexOf(odd.id) === 0 ? -1 : 1); };

  /** Your draw. Resolves with a card, or -1 when only the lights matter. */
  const decide = (cards: boolean): Promise<number> => {
    if (g.robot) return (async () => { const plan = g.q.get('end') ?? 'moonrise'; if (plan !== 'winner' && plan !== 'onemore') for (const i of alight(g).reverse()) { await out(i); await g.wait(30); } if (!cards) return -1; const odd = d.s.lumi.find((x) => x.sym === 'blackout')!.id; return plan === 'winner' || plan === 'won-dark' ? d.s.lumi.find((x) => x.id !== odd)!.id : odd; })();
    return new Promise((done) => {
      let hold = -1, held = 0, sel = -1, idle = 0, busy = false, last = -1; const need = () => (alight(g).length === 1 ? 1.7 : 0.32);
      const pick = (id: number) => { if (id === sel || !cards) return; sel = id; w.selected = id; w.layout(); g.snd.note(w.hers.indexOf(id)); if (alight(g).length) d.react(id); else { L.gaze = { x: w.hers.indexOf(id) ? 0.6 : -0.6, y: 0.7 }; lean(); } if (g.input.mode === 'touch') d.hud.canTake(true, S.take); idle = 0; };
      const finish = (v: number) => { g.spot = ''; off(); g.ticks.delete(tick); d.hud.onFeed = () => {}; d.hud.onTake = () => {}; d.hud.canFeed(false); d.hud.canTake(false); d.hud.feeding(0); w.hush = 0; g.stage.root.style.cursor = ''; done(v); };
      const start = (i: number): boolean => { if (busy || i < 0 || !w.bulbs[i].on) return false; if (alight(g).length === 1 && last !== i) { last = i; busy = true; g.snd.sfx('heartbeat'); void play(g, c.shake).then(() => { busy = false; g.ui.hush('tell', 'paper'); }); return true; } hold = i; held = 0; g.snd.sfx('bulb_squeak', { vol: 0.8 }); return true; };
      const stop = () => { if (hold < 0) return; w.bulbs[hold].hold = 0; hold = -1; w.hush = 0; d.hud.feeding(0); };
      const tick = (dt: number) => {
        if (busy) return; if (hold < 0) { idle += dt; if (idle > 9 && !nudged && alight(g).length) { nudged = true; busy = true; void play(g, c.nudge).then(() => { busy = false; }); } return; }
        held += dt; const k = clamp(held / need()); w.bulbs[hold].hold = k; d.hud.feeding(k); if (alight(g).length === 1) { w.shake(dt * 2.4 * k); w.hush = k * 0.5; if (Math.floor(held * 2.2) !== Math.floor((held - dt) * 2.2)) { g.snd.sfx('heartbeat', { vol: 0.5 + 0.5 * k }); vibrate(12); } }
        if (k >= 1) { const i = hold; stop(); busy = true; idle = 0; void out(i).then(() => { busy = false; const left = alight(g).length; if (!left) { d.hud.canFeed(false); if (!cards) finish(-1); else { sel = -1; w.selected = -1; w.layout(); lean(); } } }); }
      };
      const off = g.listen({
        move: (p, touch) => { if (busy) return true; if (touch) { if (!g.input.down) return; if (hold >= 0) return true; if (p.y > 420) pick(w.hers.reduce((a, b) => (Math.abs(w.cardSpot(b)[0] - p.x) < Math.abs(w.cardSpot(a)[0] - p.x) ? b : a), w.hers[0] ?? -1)); return true; } const b = w.bulbHit(p); w.bulbs.forEach((x, i) => { x.hot = i === b && x.on ? 1 : 0; }); const id = w.cardAt(p, 'hers'); if (id >= 0) pick(id); if (hold >= 0 && b !== hold) stop(); g.stage.root.style.cursor = (id >= 0 && cards) || (b >= 0 && w.bulbs[b].on) ? 'pointer' : ''; },
        down: (p, touch) => { if (busy || g.ui.waiting) return false; if (start(w.bulbHit(p))) return true; const id = w.cardAt(p, 'hers'); if (id >= 0 && cards) { if (id === sel) finish(id); else pick(id); return true; } return !touch ? false : true; }, up: () => { stop(); return false; },
        key: (k) => { if (busy || g.ui.waiting) return false; if ((k === 'left' || k === 'right') && cards) { pick(w.hers[k === 'left' ? 0 : w.hers.length - 1]); return true; } if (k === 'light') { start(alight(g).pop() ?? -1); return true; } if (k === 'ok' && sel >= 0) { finish(sel); return true; } if (k === 'ok' && !cards) { start(alight(g).pop() ?? -1); return true; } return false; }, keyUp: (k) => { if (k === 'light' || k === 'ok') stop(); },
      });
      d.hud.onFeed = (on) => { if (on) start(alight(g).pop() ?? -1); else stop(); }; d.hud.onTake = () => { if (sel >= 0) finish(sel); }; d.hud.canFeed(alight(g).length > 0, S.putOut); g.ticks.add(tick); g.spot = 'lights'; if (!alight(g).length) lean();
    });
  };

  const lose = async (): Promise<true> => { const e = await play(g, c.lostLit); if (e) return end(e); await decide(false); return end(moonOr(g)); };
  if (lost) return lose();
  for (;;) {
    d.setRitual(true); const id = await decide(true), dark = !alight(g).length; await d.takeCard(id, false);
    if (d.s.over) { if (!dark) { await d.close(); return end('winner'); } L.hands = 'none'; const e = await play(g, c.wonDark); return end(e === 'moonrise' || !e ? moonOr(g) : e); }
    if (!dark) {
      await d.hers(); if (!d.s.over) continue; await d.close(); return lose();
    }
    await play(g, c.tookIt); const odd = d.s.you.find((x) => x.sym === 'blackout')!.id, other = d.s.you.find((x) => x.id !== odd)!.id; await d.hover(odd); const asked = await play(g, c.asks); if (asked) return end(asked);
    const hold = g.robot ? true : (await g.ui.choose([{ t: S.hold }, { t: S.let }], { cols: 2, cls: 'side' })) === 0; g.ui.hush();
    if (hold) { await play(g, c.heldOn); await d.hover(other); await d.giveCard(other, [], false); return end(moonOr(g)); }
    await play(g, c.letGo); await d.giveCard(odd, [], false);
  }
}
