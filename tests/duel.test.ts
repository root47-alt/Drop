import { describe, expect, it } from 'vitest';
import { canFeed, deal, defaultHand, feed, give, isRisky, plan, prize, shown, stake, take, type HandCfg, type HandState } from '../src/game/duel.ts';
import { LIVE_PARTS, PARTS } from '../src/game/tells.ts';
import { beliefs, choose, learn, newReader, type Cue } from '../src/game/reader.ts';
import { Rng } from '../src/game/rng.ts';

const cuesOf = (s: HandState): Cue[] => s.you.map((c, i) => ({ id: c.id, x: s.you.length < 2 ? 0.5 : i / (s.you.length - 1), raised: false, gaze: 0, clutch: false }));
const odd = (h: HandState['you']) => h.filter((c) => c.sym === 'blackout').length;

function playRandom(cfg: HandCfg, seed: number, each?: (s: HandState) => void) {
  const rng = new Rng(seed ^ 0x5bd1); let s = deal(cfg, seed); let reader = newReader(); let steps = 0;
  while (!s.over) {
    each?.(s);
    if (s.turn === 'you') s = take(s, rng.pick(s.lumi).id).state;
    else { const cues = cuesOf(s); const p = plan(s, reader, cues); const g = give(p.state, p.id, reader, cues); s = g.state; reader = g.reader; }
    if (++steps > 500) throw new Error('hand never ends');
  }
  return { s, steps };
}

describe('old maid for two', () => {
  it('keeps the two hands complementary: the holder always has exactly one extra card', () => {
    for (let seed = 1; seed < 400; seed++) playRandom({ ...defaultHand, pairs: 1 + (seed % 7) }, seed, (s) => {
      expect(odd(s.you) + odd(s.lumi)).toBe(1);
      const [h, c] = odd(s.you) ? [s.you, s.lumi] : [s.lumi, s.you];
      // Before a risky draw the holder has one more; on the holder's own free draw both sides are waiting on a pair.
      expect(h.length - c.length).toBe(1);
      for (const x of c) expect(h.some((y) => y.sym === x.sym)).toBe(true);
    });
  });
  it('the side stuck with the Blackout loses, or wins when it is lucky', () => {
    let y = 0, l = 0;
    for (let seed = 1; seed < 600; seed++) {
      const { s } = playRandom({ ...defaultHand, lucky: seed % 2 === 0 }, seed); const stuck = odd(s.you) ? 'you' : 'lumi';
      expect(s.over!.winner).toBe(s.cfg.lucky ? stuck : stuck === 'you' ? 'lumi' : 'you'); s.over!.winner === 'you' ? y++ : l++;
    }
    expect(y).toBeGreaterThan(200); expect(l).toBeGreaterThan(150);
  });
  it('two Blackouts are a pair: with one on each side nobody can lose', () => {
    for (let seed = 1; seed < 400; seed++) { const { s } = playRandom({ ...defaultHand, pairs: 1 + (seed % 7), odd: { you: 1, lumi: 1 } }, seed); expect(s.over!.winner).toBe('nobody'); expect(s.you.length + s.lumi.length).toBe(0); }
  });
  it('can start with the Blackout in your hand', () => {
    const wins = { you: 0, lumi: 0, nobody: 0 };
    for (let seed = 1; seed < 900; seed++) wins[playRandom({ ...defaultHand, odd: { you: 1, lumi: 0 }, first: 'lumi' }, seed).s.over!.winner]++;
    expect(wins.nobody).toBe(0); expect(wins.lumi).toBeGreaterThan(wins.you);
  });
  it('is fully determined by its seed', () => { for (const seed of [3, 77, 4096]) expect(playRandom(defaultHand, seed)).toEqual(playRandom(defaultHand, seed)); });
  it('lets the Blackout only grow heavier when it comes back to you', () => {
    let s = deal({ ...defaultHand, pairs: 1 }, 5); expect(stake(s)).toBe(1); expect(prize(s)).toBe(1);
    for (let i = 0; i < 3; i++) { // force the volley
      s = take(s, s.lumi.find((c) => c.sym === 'blackout')!.id).state; expect(stake(s)).toBe(1 + i);
      s = give(s, s.you.find((c) => c.sym === 'blackout')!.id, newReader()).state; expect(prize(s)).toBe(2 + i);
    }
  });
});

describe('tells', () => {
  it('reflexes never lie: they only ever push the Blackout and only ever mourn gold', () => {
    for (let seed = 1; seed < 500; seed++) {
      const masks = new Rng(seed).sample(LIVE_PARTS, seed % 4);
      playRandom({ ...defaultHand, golds: 2, masks }, seed, (s) => {
        if (s.turn !== 'you') return;
        for (const c of s.lumi) for (const p of PARTS) {
          const t = s.tells![c.id][p]; if (t.mask || t.mood === 0) continue;
          expect(t.mood === 1 ? c.sym === 'blackout' : c.gold).toBe(true);
        }
      });
    }
  });
  it('the mouth is always a mask', () => { const s = deal(defaultHand, 9); for (const c of s.lumi) expect(s.tells![c.id].mouth.mask).toBe(true); });
  it('masks start late, reflexes start at once', () => {
    for (let seed = 1; seed < 200; seed++) { const s = deal({ ...defaultHand, masks: ['eyes'] }, seed); for (const c of s.lumi) for (const p of PARTS) { const t = s.tells![c.id][p]; if (t.mood) expect(t.mask ? t.delay > 200 : t.delay <= 40).toBe(true); } }
  });
  it('feeding her makes every live part tell the truth', () => {
    const s = deal({ ...defaultHand, masks: ['eyes', 'wings', 'antennae'] }, 12); expect(canFeed(s, 1)).toBe(false); expect(canFeed(s, 2)).toBe(true);
    const f = feed(s); for (const c of f.lumi) for (const p of LIVE_PARTS) expect(f.tells![c.id][p].mood).toBe(c.sym === 'blackout' ? 1 : c.gold ? -1 : 0);
    expect(canFeed(f, 5)).toBe(false);
  });
  it('opposite night reverses what is shown', () => { const s = deal({ ...defaultHand, opposite: true }, 4); expect(shown(s, { mood: 1, mask: false, delay: 0 })).toBe(-1); expect(shown(s, { mood: 0, mask: false, delay: 0 })).toBe(0); });
  it('her cards never move because of what you look at', () => { const s = deal(defaultHand, 21); const before = JSON.stringify(s.lumi); for (const c of s.lumi) shown(s, s.tells![c.id].eyes); expect(JSON.stringify(s.lumi)).toBe(before); });
});

describe('her reading of you', () => {
  const cues = (gaze: number, n = 4): Cue[] => Array.from({ length: n }, (_, i) => ({ id: i, x: i / (n - 1), raised: false, gaze: i === gaze ? 0.8 : 0, clutch: false }));
  it('beliefs are probabilities', () => { const b = beliefs(newReader(), cues(1)); expect(b.reduce((a, x) => a + x, 0)).toBeCloseTo(1); expect(Math.max(...b)).toBe(b[1]); });
  it('learns that you stare at harmless cards on purpose', () => { let r = newReader(); for (let i = 0; i < 12; i++) r = learn(r, cues(i % 4), (i + 2) % 4); expect(r.w.gaze).toBeLessThan(0); });
  it('learns where you like to hide it', () => { let r = newReader(); for (let i = 0; i < 8; i++) r = learn(r, cues(-1), 0); expect(r.w.left).toBeGreaterThan(0.8); const n = Array.from({ length: 400 }, (_, i) => choose(r, cues(-1), 1.6, new Rng(i + 1)).index).filter((i) => i === 0).length; expect(n).toBeLessThan(50); });
  it('is only guessing in the dark', () => { const n = Array.from({ length: 4000 }, (_, i) => choose(newReader(), cues(1), 0, new Rng(i + 1)).index).filter((i) => i === 1).length; expect(n / 4000).toBeGreaterThan(0.2); expect(n / 4000).toBeLessThan(0.3); });
  it('risky draws are exactly the ones against the holder', () => { for (let seed = 1; seed < 60; seed++) playRandom(defaultHand, seed, (s) => expect(isRisky(s)).toBe(odd(s.turn === 'you' ? s.lumi : s.you) > 0)); });
});
