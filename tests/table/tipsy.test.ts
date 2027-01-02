import { describe, expect, it } from 'vitest';
import { swingFor } from '../../src/engine/audio/loose.ts';
import { pieceFor } from '../../src/table/pieces.ts';
import { heldBreath, LAYERS, levelsOf, MIXES, mixFor, type Layer, type Mix } from '../../src/table/tipsy.ts';

const [COOL, PINK, GIGGLING, SEEING_DOUBLE, NEARLY_OUT] = [0, 1, 2, 3, 4];
const heard = (dizzy: number): Layer[] => LAYERS.filter((layer) => mixFor(dizzy)[layer].level > 0);

describe('the music while she gets dizzier', () => {
  it('is tight as long as she is cool', () => {
    expect(heard(COOL)).toEqual(['bass', 'drums', 'keys', 'pluck', 'pad']);
    for (const { late, sway } of Object.values(mixFor(COOL))) expect([late, sway]).toEqual([0, 0]);
  });

  it('gets a bell first, then late drums', () => {
    expect(heard(PINK)).toEqual(['bass', 'drums', 'keys', 'pluck', 'bells', 'pad']);
    expect(mixFor(PINK).drums.late).toBe(0);
    expect(mixFor(GIGGLING).drums.late).toBeGreaterThan(30);
  });

  it('loses the bass when she sees double, and the keys sway', () => {
    expect(heard(SEEING_DOUBLE)).not.toContain('bass');
    expect(mixFor(SEEING_DOUBLE).keys.sway).toBeGreaterThan(mixFor(GIGGLING).keys.sway);
  });

  it('is only a music box and her humming in the end', () => {
    expect(heard(NEARLY_OUT)).toEqual(['hum', 'box']);
  });

  it('never lets the music box play together with the band', () => {
    for (const mix of MIXES)
      if (mix.box.level) expect(mix.drums.level + mix.bass.level + mix.keys.level).toBe(0);
  });

  it('tells the mixer about every layer, also about the silent ones', () => {
    for (const mix of MIXES) expect(Object.keys(levelsOf(mix)).sort()).toEqual([...LAYERS].sort());
  });

  it('is thinner in every state when she has nothing but lies left, but never silent', () => {
    for (const mix of MIXES) {
      const playing = (one: Mix): Layer[] => LAYERS.filter((layer) => one[layer].level > 0);
      const nervous = heldBreath(mix);
      expect(playing(nervous).length).toBeLessThanOrEqual(2);
      expect(nervous.hum.level).toBeGreaterThan(0);
      for (const layer of LAYERS)
        if (layer !== 'hum') expect(nervous[layer].level).toBeLessThanOrEqual(mix[layer].level);
    }
  });

  it('stays at the ends when somebody asks for more', () => {
    expect(mixFor(-1)).toBe(MIXES[0]);
    expect(mixFor(9)).toBe(MIXES[4]);
  });
});

describe('a layer that sways', () => {
  it('reaches exactly the wanted pitch', () => {
    const pace = 0.5;
    const fastest = 2 * Math.PI * pace * swingFor(30, pace);
    expect(1200 * Math.log2(1 + fastest)).toBeCloseTo(30, 6);
  });
});

describe('the pieces of the week', () => {
  it('has another one for early, middle and last nights', () => {
    const week = [0, 1, 2, 3, 4, 5, 6].map((night) => pieceFor(night).track);
    expect(week).toEqual(['late', 'late', 'waltz', 'waltz', 'waltz', 'glare', 'glare']);
  });

  it('never plays the same piece twice in a row for whoever stays up', () => {
    for (let night = 7; night < 40; night++)
      expect(pieceFor(night).track).not.toBe(pieceFor(night - 1).track);
  });
});
