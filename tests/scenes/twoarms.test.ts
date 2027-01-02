import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GESTURES, RESTS, needsTheRightArm } from '../../src/art/gestures.ts';
import type { RigFile } from '../../src/art/lumi.ts';

const file = new URL('../../public/art/lumi/rig.json', import.meta.url);
const { gestures } = JSON.parse(readFileSync(file, 'utf8')) as RigFile;
const MIDDLE = 566;

describe('Lumi has two arms', () => {
  it('rests one of them whenever she does not need both', () => {
    expect(GESTURES.filter((gesture) => !RESTS[gesture])).toEqual(['chin', 'hide', 'ears', 'cheer']);
  });

  it('never rests the one that she raises', () => {
    for (const [gesture, arm] of Object.entries(RESTS)) {
      const { x, w } = gestures[gesture as keyof typeof gestures].over!;
      const isRaisedOnTheLeft = x + w / 2 < MIDDLE;
      expect(arm, gesture).toBe(isRaisedOnTheLeft ? 'liesR' : 'liesL');
    }
  });

  it('lets go of your switch when she needs that hand', () => {
    expect(GESTURES.filter((gesture) => !needsTheRightArm(gesture))).toEqual([
      'hush',
      'hold',
      'dangle',
      'heart',
      'kiss',
    ]);
    for (const hands of ['cards', 'arms', 'none']) expect(needsTheRightArm(hands)).toBe(false);
  });
});
