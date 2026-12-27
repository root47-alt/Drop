import { gifts, lastChoice } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import { vibrate } from '../engine/input.ts';
import type { T } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import { putOut } from '../game/run.ts';
import { LIVE, type Part } from '../game/talk.ts';
import { S } from '../ui/strings.ts';
import type { Duel } from './duel.ts';
import { Grip } from './hud.ts';
import { play, pose } from './play.ts';

/** From two scales on her wings left she can no longer fly. */
export const STAIRS = 2;
export const moonOr = (g: Game): EndingId => (g.run!.wings <= STAIRS ? 'stairs' : 'moonrise');
const alight = (g: Game): number[] => g.world.bulbs.map((b, i) => (b.on ? i : -1)).filter((i) => i >= 0);

/** Night 7, two cards left. Every light can be put out, by hand. Takes over until the week is decided.
 * `lost`: she got rid of her last pair before it came to that (you were holding the Blackout). Then only the lights are left to decide. */
export async function lastCards(g: Game, d: Duel, lost = false): Promise<boolean> {
  const w = g.world, L = w.lumi, c = lastChoice, root = g.ui.root.classList; let said = 0, nudged = false, shaken = false;
  /** Your eyes get used to the dark: her outline comes back, and with it the side her antennae lean to. */
  const used = (to: number, ms: number): void => { const from = w.rim; void g.dir.tween(ms, (k) => { w.rim = from + (to - from) * k; }); };
  const end = (e: EndingId): true => { g.finale = e; if (w.rim) used(0, 900); g.ui.hush(); root.remove('last'); d.hud.show(false); return true; };
  d.hud.tricks([], () => false); if (!lost) { d.setRitual(true); d.say('last', 3); await g.wait(400); await g.ui.heard(); g.ui.hush(); root.add('last'); /* the narrator steps aside: what he talks about lies in the middle of the table */ const first = await play(g, c.offer); if (first) return end(first); } else root.add('last');

  /** What her body says about the two cards. In full light her eyes and her wings are on the side of the mouth, only the antennae lean to the window. With the lights the acting goes, first the wings and then the eyes: less light, less acting. */
  let acting: Part[] = ['eyes', 'wings'];
  const sides = (): void => { const odd = d.s.lumi.find((x) => x.sym === 'blackout'), safe = d.s.lumi.find((x) => x !== odd); if (!odd || !safe) return; d.s = { ...d.s, cfg: { ...d.s.cfg, acting }, voices: LIVE.map((part) => { const real = !acting.includes(part); return { part, card: real ? odd.id : safe.id, real, late: false }; }) }; };
  /** A light less. Whoever stops acting lets go of the card, and you see it. */
  const dimmer = (left: number): void => { const quit = acting.filter((p) => left < (p === 'wings' ? 5 : 4)); if (!quit.length) return; acting = acting.filter((p) => !quit.includes(p)); sides(); for (const v of w.cards.values()) v.marks = v.marks.filter((m) => !quit.includes(m.part)); if (!left) return; if (quit.includes('eyes')) void pose(g, { eyes: 'calm' }); if (quit.includes('wings')) { L.wings('open'); void g.dir.wait(1250).then(() => { if (alight(g).length) void pose(g, { wings: 'fold' }); }); } };

  /** One bulb goes out. The last one is hard to do. */
  const out = async (i: number): Promise<void> => { putOut(g.run!, i); w.snuff(i, false); g.snd.sfx('bulb_off', { rate: 1 - 0.05 * said }); vibrate(20); g.tuneMusic(0.8); L.jump(0.15); const left = alight(g).length, line = c.bulbs[Math.min(c.bulbs.length - 1, Math.max(0, c.bulbs.length - 1 - left))]; said++; dimmer(left); if (left) { if (line) { g.ui.put('tell', line); g.ui.fadeAfter('tell', 3); } return; } d.hud.canFeed(false); d.hud.feeding(0); d.hud.hint(''); d.setBarks({}); d.s = { ...d.s, cfg: { ...d.s.cfg, mouth: 'none' } }; /* the smile has gone out, so it says nothing any more */ d.stakes(); await nightfall(line); };
  const nightfall = async (warm?: T): Promise<void> => { g.snd.music(null, undefined, 0.6); g.snd.ambience('dark'); g.snd.sfx('power_down', { vol: 0.5 }); L.gaze = null; void pose(g, { eyes: 'calm', wings: 'calm' }); g.ui.hush(); await g.wait(1300); if (warm) { await g.ui.line('tell', warm); g.ui.hush(); await g.wait(300); }
    // The small light from Watt's shop is still on. She puts it out herself.
    if (w.things.has('bean') && w.beanOn) { await g.wait(900); L.gaze = { x: -0.7, y: 0.8 }; await g.wait(700); w.beanOn = 0; g.snd.sfx('bulb_on', { vol: 0.35, rate: 1.35 }); await g.ui.line('tell', gifts.lastClick); g.ui.hush(); L.gaze = null; await g.wait(300); }
    g.snd.hum('sing_dark'); await play(g, c.dark.slice(0, -1)); lean(); used(0.38, 1600); await play(g, c.dark.slice(-1)); };
  const lean = (): void => { const odd = d.s.lumi.find((x) => x.sym === 'blackout'); if (!odd || !w.hers.includes(odd.id)) return; L.antennaeTo(w.hers.indexOf(odd.id) === 0 ? -1 : 1); };

  /** Your draw. Resolves with a card, or -1 when only the lights matter. */
  const decide = (cards: boolean): Promise<number> => {
    if (g.robot) return (async () => { const plan = g.q.get('end') ?? 'moonrise'; if (plan !== 'winner' && plan !== 'onemore') for (const i of alight(g).reverse()) { await out(i); await g.wait(30); } if (!cards) return -1; const odd = d.s.lumi.find((x) => x.sym === 'blackout')!.id; return plan === 'winner' || plan === 'won-dark' ? d.s.lumi.find((x) => x.id !== odd)!.id : odd; })();
    return new Promise((done) => {
      let sel = -1, idle = 0, busy = false; const born = performance.now(), last = () => alight(g).length === 1, hold = g.data.settings.hold;
      // Every light as long as the options say. The last one is heavier.
      const grip = new Grip(g, d.hud, { need: () => Math.max(0.05, last() ? Math.max(0.4, hold * 3) : hold), heavy: last, call: () => (last() && shaken ? alight(g)[0] : -1), done: (i) => { busy = true; idle = 0; void out(i).then(() => { busy = false; const left = alight(g).length; if (!left) { d.hud.canFeed(false); if (!cards) finish(-1); else { sel = -1; w.selected = -1; w.layout(); lean(); d.hud.hint('yours'); } } }); } });
      const pick = (id: number) => { if (id === sel || !cards) return; sel = id; w.selected = id; w.layout(); g.snd.note(w.hers.indexOf(id)); if (alight(g).length) d.react(id); else { L.gaze = { x: w.hers.indexOf(id) ? 0.6 : -0.6, y: 0.7 }; lean(); } if (g.input.mode === 'touch') d.hud.canTake(true, S.take); idle = 0; };
      const finish = (v: number) => { if (v >= 0 && performance.now() - born < 250) return; /* the click that ended a line takes no card */ g.spot = ''; off(); g.ticks.delete(tick); d.hud.onFeed = () => {}; d.hud.onTake = () => {}; grip.end(); d.hud.hint(''); d.hud.canFeed(false); d.hud.canTake(false); g.stage.root.style.cursor = ''; done(v); };
      /** The first time you reach for the last one, your hand shakes. Then the ring stands around it and waits. */
      const start = (i: number): boolean => { if (busy || i < 0 || !w.bulbs[i].on) return false; if (last() && !shaken) { shaken = busy = true; w.bulbs[i].swing.kick(0.5); g.snd.sfx('bulb_squeak', { vol: 0.8 }); g.snd.sfx('heartbeat', { delay: 120 }); d.hud.ring(null); void play(g, c.shake).then(() => { g.ui.hush('tell', 'paper'); go(); }); return true; } return grip.start(i); };
      /** Reaching for a light while somebody is still talking reads on. A hand that is still there after the last word goes straight on with it. */
      let reach = false; const grab = (): void => { if (!busy && !g.ui.waiting) { start(alight(g).pop() ?? -1); return; } reach = true; g.input.press('ok'); }, drop = (): void => { reach = false; grip.stop(); };
      const go = (): void => { busy = false; const b = g.input.down ? w.bulbHit(g.input.p) : -1; if (reach || b >= 0) start(b >= 0 ? b : alight(g).pop() ?? -1); };
      const tick = (dt: number) => {
        if (busy) return; if (grip.i < 0) { idle += dt; if (idle > 9 && !nudged && alight(g).length) { nudged = true; busy = true; d.hud.ring(null); void play(g, c.nudge).then(go); return; } } grip.tick(dt);
      };
      const off = g.listen({
        move: (p, touch) => { if (busy) return true; if (touch) { if (!g.input.down) return; if (grip.i >= 0) return true; if (p.y > 420) pick(w.hers.reduce((a, b) => (Math.abs(w.cardSpot(b)[0] - p.x) < Math.abs(w.cardSpot(a)[0] - p.x) ? b : a), w.hers[0] ?? -1)); return true; } const b = w.bulbHit(p); grip.hover(b); const id = w.cardAt(p, 'hers'); if (id >= 0) pick(id); g.stage.root.style.cursor = (id >= 0 && cards) || (b >= 0 && w.bulbs[b].on) ? 'pointer' : ''; },
        down: (p, touch) => { if (busy || g.ui.waiting) return false; if (start(w.bulbHit(p))) return true; const id = w.cardAt(p, 'hers'); if (id >= 0 && cards) { if (id === sel) finish(id); else pick(id); return true; } return !touch ? false : true; }, up: () => { grip.stop(); return false; },
        key: (k) => { if (k === 'light') { grab(); return true; } if (busy || g.ui.waiting) return false; if ((k === 'left' || k === 'right') && cards) { pick(w.hers[k === 'left' ? 0 : w.hers.length - 1]); return true; } if (k === 'ok' && sel >= 0) { finish(sel); return true; } if (k === 'ok' && !cards) { start(alight(g).pop() ?? -1); return true; } if (k === 'ok') { for (const id of w.hers) w.cards.get(id)!.shake = 0.3; g.snd.sfx('ui_deny', { vol: 0.5 }); return true; } /* nobody takes the last card by reading on */ return false; }, keyUp: (k) => { if (k === 'light' || k === 'ok') drop(); },
      });
      d.hud.onFeed = (on) => { if (on) grab(); else drop(); }; d.hud.onTake = () => { if (sel >= 0) finish(sel); }; d.hud.canFeed(alight(g).length > 0, S.putOut); g.ticks.add(tick); if (cards) d.hud.hint('yours'); g.spot = 'lights'; if (!alight(g).length) lean();
    });
  };

  /** Her last card, turned over and pushed across to your side. It stays there, face up, for as long as you two sit there. */
  const slide = async (): Promise<void> => { const id = w.hers.pop(), v = id === undefined ? null : w.cards.get(id); if (!v) return; await g.wait(500); const [x, y] = w.cardPos(v.id); v.zone = 'fly'; v.z = 60; v.jump(x, y, v.r.x, v.s.x); v.flip.to = 1; g.snd.sfx('card_flip'); L.gaze = { x: 0, y: 0.8 }; await g.wait(420); v.to(960, 890, -0.05, 1); g.snd.sfx('card_place'); await g.wait(500); L.gaze = { x: 0, y: 0 }; };
  const lose = async (): Promise<true> => { await play(g, c.lostLit.slice(0, 1)); /* her hands are quicker than your answer, and they are the first to understand it */ void d.gather(() => !g.finale && !g.run?.flags.switch); const e = await play(g, c.lostLit.slice(1)); if (e) return end(e); await decide(false); return end(moonOr(g)); };
  if (lost) return lose();
  for (let round = 0; ; round += alight(g).length ? 0 : 1) { // in the dark you may let go of it as often as you like: twice she has something to say about it, then you both know how it goes
    d.setRitual(true); sides(); const id = await decide(true), dark = !alight(g).length; await d.takeCard(id, false);
    if (d.s.over) { if (!dark) { await d.close(); return end('winner'); } 
      L.hands = 'none'; await play(g, c.wonDark.slice(0, 1)); const told = play(g, c.wonDark.slice(1, 2)); await slide(); await told; const e = await play(g, c.wonDark.slice(2)); return end(e === 'moonrise' || !e ? moonOr(g) : e); }
    if (!dark) {
      await d.hers(); if (!d.s.over) continue; await d.close(); return lose();
    }
    if (round < 2) await play(g, c.tookIt); const odd = d.s.you.find((x) => x.sym === 'blackout')!.id, other = d.s.you.find((x) => x.id !== odd)!.id; await d.hover(odd); const asked = await play(g, [c.asks, c.asksAgain][round] ?? []); if (asked) return end(asked);
    const hold = g.robot ? true : (await g.ui.choose([{ t: S.hold }, { t: S.let }], { cols: 2, cls: 'side' })) === 0; g.ui.hush();
    // Her hand does what the narrator says, while he says it.
    if (hold) { await play(g, c.heldOn.slice(0, -1)); await d.hover(other); await play(g, c.heldOn.slice(-1)); await d.giveCard(other, [], false); return end(moonOr(g)); }
    const last = [c.letGo, c.letGoAgain][round] ?? [], told = play(g, last.slice(0, 1)); await g.wait(500); await d.giveCard(odd, [], false); await told; await play(g, last.slice(1));
  }
}
