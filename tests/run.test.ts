import { describe, expect, it } from 'vitest';
import { deal, isRisky, take, type HandState } from '../src/game/duel.ts';
import * as R from '../src/game/run.ts';
import { LIVE } from '../src/game/talk.ts';
import { newBelief } from '../src/game/infer.ts';
import { Rng } from '../src/game/rng.ts';
import { changeText } from '../src/ui/strings.ts';
import { playHand } from '../tools/bots.ts';
import { photo, quietParts, sugar, takeback, usable, wipeMouth, type TrickCtx } from '../src/game/tricks.ts';

const ctx: TrickCtx = { before: null, wool: false, letter: false, lifted: null };
const oddId = (s: HandState) => s.lumi.find((c) => c.sym === 'blackout')!.id;
const at = (night: number, seed = 7) => { const r = R.newRun(seed); r.night = night; R.startNight(r); return r; };

describe('a week', () => {
  it('starts every night with enough lights, and a retry with one more', () => {
    for (let n = 1; n <= 7; n++) { expect(R.lights(at(n))).toBeGreaterThanOrEqual(R.MIN_LIGHTS[n]); const r = R.newRun(3); r.night = n; r.retry = 1; R.startNight(r); expect(R.lights(r)).toBe(Math.min(8, R.MIN_LIGHTS[n] + 1)); }
  });
  it('tries a night again after its opening scene: one more light, other cards, and what she told you stays told', () => {
    const r = at(3); r.met = true; r.trust = 2; const from: R.Run = JSON.parse(JSON.stringify(r)); R.prepareHand(r, false); r.asked.push('age'); r.seen.hands = 4; R.loseLights(r, 8); expect(R.lights(r)).toBe(0);
    const x = R.tryAgain(from, r); expect(x.met).toBe(true); expect(x.hand).toBe(0); expect(x.retry).toBe(1); expect(x.trust).toBe(2); expect(x.asked).toContain('age'); expect(x.seen.hands).toBe(4); expect(R.lights(x)).toBe(R.MIN_LIGHTS[3] + 1); expect(x.rng).not.toEqual(from.rng); expect(x.acting).toContain(x.practised); expect(from.retry).toBe(0);
    const y = R.tryAgain(from, x); expect(y.retry).toBe(2); expect(R.lights(y)).toBe(R.MIN_LIGHTS[3] + 2); R.nextNight(y); expect(y.met).toBe(false);
  });
  it('gives every new try one light more than you had, whatever you had, and dust for a light without a socket', () => {
    const r = at(4); R.addBulb(r); r.met = true; const from: R.Run = JSON.parse(JSON.stringify(r)), n = R.lights(from); expect(n).toBe(R.MIN_LIGHTS[4] + 1); expect(R.roomForMore(from, r)).toBe(true); const x = R.tryAgain(from, r); expect(R.lights(x)).toBe(n + 1); expect(x.dust).toBe(from.dust);
    while (R.addBulb(r)); const full: R.Run = JSON.parse(JSON.stringify(r)); expect(R.roomForMore(full, r)).toBe(false); const y = R.tryAgain(full, r); expect(R.lights(y)).toBe(R.SOCKETS); expect(y.dust).toBe(full.dust + R.EXTRA_DUST); expect(R.roomForMore(full, y)).toBe(false); const z = R.tryAgain(full, y); expect(z.dust).toBe(full.dust + 2 * R.EXTRA_DUST);
  });
  it('remembers over LIGHTS OUT what was said, answered and chosen, and forgets the lines of a night with the next one', () => {
    const r = at(4); r.met = true; const from: R.Run = JSON.parse(JSON.stringify(r)); R.hear(r, 'before.1'); r.flags.lied = true; r.trust = 3; r.noes = 1; r.words.name = 'x'; R.addRule(r, R.offerRules(r)[0]); const rule = r.rules[0], wings = r.wings; r.wings--;
    const x = R.tryAgain(from, r); expect(R.heard(x, 'before.1')).toBe(true); expect(R.heard(from, 'before.1')).toBe(false); expect(x.flags.lied).toBe(true); expect(x.trust).toBe(3); expect(x.noes).toBe(1); expect(x.words.name).toBe('x'); expect(x.wings).toBe(wings); expect(x.rules).toEqual([]); const two = R.offerRules(x); expect(two[0]).toBe(rule); expect(two[1]).not.toBe(rule); expect(two).toHaveLength(2);
    const y = R.tryAgain(from, x); expect(R.offerRules(y)[0]).toBe(rule); R.nextNight(x); expect(R.heard(x, 'before.1')).toBe(false); expect(x.kept).toBeUndefined();
  });
  it('lets you choose one of two tricks after a dare from night 3 on, both new, and none when your pockets are full', () => {
    expect(R.offerTricks(at(2))).toEqual([]); for (let seed = 1; seed < 80; seed++) { const r = at(4, seed); r.tricks = ['photo']; const two = R.offerTricks(r); expect(two).toHaveLength(2); expect(two[0]).not.toBe(two[1]); expect(two).not.toContain('photo'); expect(R.reward(r, 'dare', two[1])).toBe(two[1]); expect(r.tricks).toContain(two[1]); r.tricks = ['photo', 'sugar', 'letter']; expect(R.offerTricks(r)).toEqual([]); }
  });
  it('shows as many acting parts as the light allows, and trains the part @nolights talks about', () => {
    for (let seed = 1; seed < 60; seed++) { const a = at(2, seed); expect(R.prepareHand(a, false).cfg.acting).toEqual([a.practised]); const b = at(4, seed); const h = R.prepareHand(b, false); expect(h.cfg.acting.length).toBe(2); expect(h.cfg.acting).toContain(b.practised); }
  });
  it('changes exactly one thing between two hands', () => { for (let seed = 1; seed < 80; seed++) { const r = at(3, seed); const a = R.prepareHand(r, false).cfg.acting; r.hand = 1; const h = R.prepareHand(r, false); expect(h.change).toBe('swap'); expect(h.cfg.acting.filter((p) => !a.includes(p)).length).toBe(1); } });
  it('says that she acts less only when there is less light', () => { for (let seed = 1; seed < 60; seed++) for (const n of [1, 2, 3, 4, 5, 6]) { const r = at(n, seed); for (r.hand = 0; r.hand < R.handsIn(r); r.hand++) { const lit = R.glare(r), h = R.prepareHand(r, false); if (r.hand && !h.plan.special && !h.plan.act) expect(h.change === 'less').toBe(false); expect(R.glare(r)).toBe(lit); } } });
  it('says between two hands what is true: how many parts act now, and in which direction it went', () => {
    const seen = new Set<string>(), say = (t: { en: string; es: string }, n: number) => [t.en, t.es].map((x) => x.replace('{n}', String(n)));
    for (let seed = 1; seed < 120; seed++) for (const endless of [false, true]) { const r = endless ? R.sleepless(seed) : R.newRun(seed, seed % 3 === 0); for (let night = 1; night <= 6; night++) { r.night = night; if (endless) { r.rules = [(['open', 'mask', 'hat', 'shy'] as const)[(seed + night) % 4]]; for (let i = 0; i < 3; i++) R.addBulb(r); } R.startNight(r); let was: number | null = null; const rng = new Rng(seed * 31 + night);
      for (r.hand = 0; r.hand < R.handsIn(r); r.hand++) { const h = R.prepareHand(r, false), n = h.cfg.acting.length;
        if (was !== null && h.change && !h.plan.special) { seen.add(`${h.change}${n}`); expect(h.change).toBe(n < was ? 'less' : n > was ? 'more' : h.change); if (h.change === 'less') expect(n).toBeLessThan(was); if (h.change === 'more') expect(n).toBeGreaterThan(was); const [en, es] = say(changeText(h.change, n), n); if (h.change === 'less' || h.change === 'more') { expect(en).toMatch(n === 0 ? /whole body is REAL/ : n === 1 ? /[Oo]ne part of her is acting/ : new RegExp(`${n} parts of her are acting`)); expect(es).toMatch(n === 0 ? /todo su cuerpo es REAL/ : n === 1 ? /actúa una parte/ : new RegExp(`actúan ${n} partes`)); } }
        const p = playHand('reason', h.cfg, newBelief(n, h.cfg.hidden, h.cfg.honest), r.reader, R.lights(r), rng); for (let k = 0; k < p.fed + (seed % 5 === 0 ? 1 : 0); k++) { const i = R.nextOut(r, 1)[0]; if (i !== undefined && R.lights(r) > 1) R.putOut(r, i); } const o = R.settleHand(r, p.s, h.burning); was = h.plan.special === 'candle' ? null : r.acting.length; if (o.dark) break; } } }
    for (const k of ['swap1', 'less0', 'less1', 'more1', 'more2']) expect(seen).toContain(k);
  });
  it('pays one prize more for the dearest hands, and one more when you double', () => { const r = at(3); expect(R.prizes(r, false)).toBe(1); expect(R.prizes(r, true)).toBe(2); const q = at(4); q.hand = R.WEEK[4].findIndex((h) => h.base >= 4); expect(q.hand).toBeGreaterThan(0); expect(R.prizes(q, false)).toBe(2); expect(R.prizes(q, true)).toBe(3); });
  it('asks more for a bulb the more of them are lit, and never more for a trick', () => { const r = at(3), bulb: R.Ware = { kind: 'bulb', id: 'warm', cost: 2 }, trick: R.Ware = { kind: 'trick', id: 'photo', cost: 2 }; r.bulbs = Array.from({ length: 4 }, () => ({ kind: 'warm' as const, on: true })); expect(R.costOf(r, bulb)).toBe(2); r.bulbs.push({ kind: 'warm', on: true }, { kind: 'warm', on: true }); expect(R.costOf(r, bulb)).toBe(4); expect(R.costOf(r, trick)).toBe(2); });
  it('lets every hand come down to two last cards', () => {
    // The practice hand (night 0) is made to end in a win, so it is left out here.
    for (const [n, hands] of R.WEEK.entries()) if (n) hands.forEach((_, i) => { const r = at(n); r.night = n; r.hand = i; let s = deal(R.prepareHand(r, false).cfg, 40 + i); let last = 0; const holder = s.you.some((c) => c.sym === 'blackout') ? 'you' : 'lumi';
      while (!s.over) { const from = s.turn === 'you' ? s.lumi : s.you; if (isRisky(s)) last = from.length; const safe = from.find((c) => c.sym !== 'blackout')!; if (s.turn === 'you') s = take(s, safe.id).state; else { const x = { ...s, you: s.you.filter((c) => c.id !== safe.id), lumi: s.lumi.filter((c) => c.sym !== safe.sym), turn: 'you' as const }; s = x.you.length && x.lumi.length ? x : { ...x, over: { winner: holder === 'you' ? 'lumi' : 'you' } }; } }
      expect(last, `night ${n} hand ${i + 1}`).toBe(2); });
  });
  it('deals you the Blackout in a hand nobody can know beforehand, and draws it anew after LIGHTS OUT', () => {
    const seen: Record<number, Set<number>> = { 3: new Set(), 4: new Set(), 5: new Set() };
    for (let seed = 1; seed < 200; seed++) for (const n of [1, 2, 3, 4, 5, 6]) {
      const r = at(n, seed), mine: number[] = []; for (r.hand = 0; r.hand < R.handsIn(r); r.hand++) { const c = R.prepareHand(r, false).cfg; if (c.odd.you) { mine.push(r.hand); expect(c.pairs % 2).toBe(0); expect(c.pairs).toBeLessThanOrEqual(6); expect(c.first).toBe('you'); } }
      expect(mine.length).toBe(n === 4 ? 2 : n === 3 || n === 5 ? 1 : 0); if (n === 4) expect(mine).toContain(0); /* the script says so */ if (seen[n]) mine.forEach((h) => seen[n].add(h));
    }
    expect([...seen[3]].sort()).toEqual([1, 2]); expect([...seen[4]].sort()).toEqual([0, 1, 2, 3]); expect([...seen[5]].sort()).toEqual([1, 2]);
    let other = 0; for (let seed = 1; seed < 60; seed++) { const r = at(3, seed); r.met = true; const from: R.Run = JSON.parse(JSON.stringify(r)); R.prepareHand(r, false); const x = R.tryAgain(from, r); if (x.mine!.join() !== r.mine!.join()) other++; } expect(other).toBeGreaterThan(10);
  });
  it('lets her antennae tell their first lie in the last hand of night 1, whatever the light, and not in the second week', () => {
    for (let seed = 1; seed < 40; seed++) { const r = at(1, seed); expect(R.prepareHand(r, false).cfg.acting).toEqual([]); r.hand = 1; expect(R.prepareHand(r, false).cfg.acting).toEqual([]); r.hand = 2; expect(R.prepareHand(r, false).cfg.acting).toEqual(['antennae']); }
    const q = at(1); q.again = true; R.startNight(q); expect(q.acting.length).toBe(R.prepareHand(q, false).cfg.acting.length);
  });
  it('coloured bulbs keep their part honest for one hand and then burn out', () => { const r = at(4, 5); r.bulbs[0] = { kind: 'rose', on: true }; const h = R.prepareHand(r, false); expect(h.cfg.acting).not.toContain('eyes'); expect(h.burning).toEqual([0]); const s = { ...deal(h.cfg, 1), over: { winner: 'you' as const } }; const o = R.settleHand(r, s, h.burning); expect(o.burnt).toEqual([0]); expect(r.bulbs[0].on).toBe(false); });
  it('takes the price in lights, the moon lamp steps in once, and wool keeps them all', () => {
    const lose = (r: R.Run, wool = false) => { const h = R.prepareHand(r, false); const s = { ...deal(h.cfg, 1), over: { winner: 'lumi' as const } }; return R.settleHand(r, s, h.burning, wool); };
    const a = at(1); expect(lose(a).out.length).toBe(1); expect(R.lights(a)).toBe(2); const b = at(1); expect(lose(b, true).out.length).toBe(0); expect(R.lights(b)).toBe(3);
    const c = at(1); R.loseLights(c, 2); R.addBulb(c, 'moon'); expect(R.lights(c)).toBe(1); const o = lose(c); expect(o.saved).toBe(true); expect(o.dark).toBe(false); expect(R.lights(c)).toBe(1); expect(lose(c).dark).toBe(true);
  });
  it('plays the first hand of night 5 and the last of night 6 for nothing', () => { const r = at(5); expect(R.price(deal(R.prepareHand(r, false).cfg, 1))).toBe(0); const q = at(6); q.hand = 2; expect(R.price(deal(R.prepareHand(q, false).cfg, 1))).toBe(0); });
  it('puts one present for her on the counter from the third evening on, and offers again what you left there', () => {
    const r = at(2); expect(R.presentFor(r)).toBe(null); r.night = 3; expect(R.presentFor(r)).toBe('mug'); r.night = 4; expect(R.presentFor(r)).toBe('scarf'); r.night = 5; expect(R.presentFor(r)).toBe('light'); r.night = 6; expect(R.presentFor(r)).toBe('light');
    r.night = 5; r.dust = 6; const light: R.Ware = { kind: 'gift', id: 'light', cost: 7 }; expect(R.buy(r, light)).toBe(false); expect(R.wrapped(r)).toEqual([]); r.dust = 9; expect(R.buy(r, light)).toBe(true); expect(r.dust).toBe(2); expect(R.wrapped(r)).toEqual(['light']); expect(R.presentFor(r)).toBe(null);
    r.night = 6; expect(R.presentFor(r)).toBe('scarf'); r.flags['gift-scarf'] = r.flags['has-scarf'] = true; expect(R.presentFor(r)).toBe('mug'); r.flags['has-light'] = true; expect(R.wrapped(r)).toEqual([]);
    const e = R.newRun(3, false, true); e.night = 5; expect(R.presentFor(e)).toBe(null);
  });
  it('takes the same for every question to Watt, however many bulbs are lit', () => { const r = at(4), ask: R.Ware = { kind: 'ask', id: 0, cost: 5 }; r.dust = 5; for (let k = 0; k < 4; k++) R.addBulb(r, 'warm'); expect(R.costOf(r, ask)).toBe(5); const n = r.tricks.length; expect(R.buy(r, ask)).toBe(true); expect(r.dust).toBe(0); expect(r.tricks.length).toBe(n); expect(R.canBuy(r, ask)).toBe('dust'); });
  it('never offers two rules that hide her', () => { for (let s = 1; s < 200; s++) { const r = R.newRun(s, false, true); r.night = 4; for (let k = 0; k < 4; k++) { const o = R.offerRules(r); expect(new Set(o).size).toBe(2); r.rules.push(o[0]); } expect(R.hiddenBy(r).length).toBeLessThanOrEqual(1); expect(r.rules.includes('two') && r.rules.includes('lucky')).toBe(false); } });
  it('saves as plain data and replays the same way', () => { const r = at(3, 99); const copy = JSON.parse(JSON.stringify(r)) as R.Run; expect(R.offerRules(r)).toEqual(R.offerRules(copy)); expect(R.shop(r)).toEqual(R.shop(copy)); expect(R.prepareHand(r, true)).toEqual(R.prepareHand(copy, true)); });
});

describe('tricks', () => {
  const risky = (seed: number, night = 4) => { const r = at(night, seed); r.hand = 1; r.mine = []; let s = deal(R.prepareHand(r, false).cfg, seed); while (!(s.turn === 'you' && isRisky(s))) { const id = s.you.find((c) => c.sym !== 'blackout')!.id; const c = s.you.find((x) => x.id === id)!; s = { ...s, turn: 'you', you: s.you.filter((x) => x.id !== id), lumi: s.lumi.filter((x) => x.sym !== c.sym) }; s = { ...s, voices: s.voices ?? [] }; } return s; };
  it('a photo makes every part speak that can', () => { for (let i = 1; i < 60; i++) { const s = risky(i); const p = photo(s); expect(quietParts(p)).toEqual([]); for (const v of p.voices!) if (v.part !== 'mouth') expect(v.card === oddId(p)).toBe(!s.cfg.acting.includes(v.part)); } });
  it('sugar stops one acting part, and what it already said becomes true', () => { for (let i = 1; i < 60; i++) { const s = risky(i); const x = sugar(s); expect(s.cfg.acting).toContain(x.part); expect(x.state.cfg.acting).not.toContain(x.part); const v = x.state.voices!.find((y) => y.part === x.part); if (v) expect(v.card).toBe(oddId(x.state)); } });
  it('take-backsies gives the same hand back in a new order', () => { const s = risky(9); const t = take(s, oddId(s)); expect(t.blackout).toBe(true); expect(usable(t.state, 'takeback', { ...ctx, before: s })).toBe('ok'); const b = takeback(s); expect(b.lumi.map((c) => c.id).sort()).toEqual(s.lumi.map((c) => c.id).sort()); expect(b.turn).toBe('you'); expect(b.voices!.length).toBe(2); });
  it('no trick but the photo works at the last two cards', () => { let s = risky(4); while (s.lumi.length > 2) { const c = s.lumi.find((x) => x.sym !== 'blackout')!; s = { ...s, lumi: s.lumi.filter((x) => x.id !== c.id), you: s.you.filter((x) => x.sym !== c.sym) }; } expect(usable(s, 'flashlight', ctx)).toBe('last'); expect(usable(s, 'sugar', ctx)).toBe('last'); expect(usable(s, 'photo', ctx)).toBe('ok'); });
  it('a second flashlight is not wasted while the first one is still on', () => { const s = risky(4); expect(usable(s, 'flashlight', ctx)).toBe('ok'); expect(usable(s, 'flashlight', { ...ctx, torch: true })).toBe('used'); });
  it('when the smile comes off, only the truth is left', () => { const s = wipeMouth(risky(12)); expect(s.voices!.length).toBe(LIVE.length); for (const v of s.voices!) { expect(v.real).toBe(true); expect(v.card).toBe(oddId(s)); } });
});
