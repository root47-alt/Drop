import { describe, expect, it } from 'vitest';
import { READY_MADE } from '../../src/art/readymouths.ts';
import { isNearHerMouth, onHerFace } from '../../src/scenes/drawing/herface.ts';
import { FULL_LIPSTICK, Tries } from '../../src/scenes/drawing/tries.ts';

const drawLine = (tries: Tries, from: number, to: number): void => {
  tries.touch(from, 456);
  for (let x = from + 5; x <= to; x += 5) tries.drag(x, 456);
  tries.lift();
};

describe('the mouths that one goes through with the lipstick', () => {
  it('begins with a bare face and a new lipstick', () => {
    const tries = new Tries();
    expect(tries.hasMouth).toBe(false);
    expect(tries.lipstick).toBe(1);
  });

  it('goes round all ready-made mouths, and a bare face is none of them', () => {
    const tries = new Tries();
    const seen = READY_MADE.map(() => {
      tries.turn(1);
      return tries.mouth;
    });
    expect(seen).toEqual(READY_MADE);
    tries.turn(1);
    expect(tries.mouth).toEqual(READY_MADE[0]);
    tries.turn(-1);
    expect(tries.mouth).toEqual(READY_MADE.at(-1));
  });

  it('finds what somebody has drawn among the others', () => {
    const tries = new Tries();
    drawLine(tries, 540, 590);
    const mine = structuredClone(tries.mouth);
    tries.turn(1);
    expect(tries.mouth).toEqual(READY_MADE[0]);
    tries.turn(-1);
    expect(tries.mouth).toEqual(mine);
  });

  it('paints on a copy of a ready-made mouth', () => {
    const before = structuredClone(READY_MADE);
    const tries = new Tries();
    tries.turn(1);
    drawLine(tries, 540, 590);
    expect(tries.mouth).toHaveLength(READY_MADE[0].length + 1);
    expect(READY_MADE).toEqual(before);
    tries.turn(1);
    expect(tries.mouth).toEqual(READY_MADE[0]);
  });

  it('keeps every mouth of their own, also when they paint on one ready-made mouth after the other', () => {
    const tries = new Tries();
    drawLine(tries, 540, 560);
    const first = structuredClone(tries.mouth);
    tries.turn(1);
    drawLine(tries, 570, 590);
    const second = structuredClone(tries.mouth);
    tries.turn(-1);
    expect(tries.mouth).toEqual(first);
    tries.turn(1);
    expect(tries.mouth).toEqual(second);
  });

  it('wipes off only what is their own', () => {
    const tries = new Tries();
    drawLine(tries, 540, 590);
    expect(tries.lipstick).toBeLessThan(1);
    tries.wipe();
    expect([tries.hasMouth, tries.lipstick]).toEqual([false, 1]);
    tries.turn(1);
    tries.wipe();
    expect(tries.hasMouth).toBe(false);
    tries.turn(1);
    expect(tries.mouth).toEqual(READY_MADE[0]);
  });
});

describe('a line', () => {
  it('is thin where it begins and where it ends', () => {
    const tries = new Tries();
    drawLine(tries, 540, 590);
    const widths = tries.mouth[0].map(([, , width]) => width);
    expect(widths[0]).toBeLessThan(widths[2]);
    expect(widths.at(-1)).toBeLessThan(widths[2]);
  });

  it('is thinner when the hand is quick', () => {
    const tries = new Tries();
    tries.touch(520, 456);
    tries.drag(523, 456);
    tries.drag(543, 456);
    const [, slow, quick] = tries.mouth[0].map(([, , width]) => width);
    expect(quick).toBeLessThan(slow);
  });

  it('does not notice a hand that trembles', () => {
    const tries = new Tries();
    tries.touch(540, 456);
    expect(tries.drag(541, 457)).toBe(false);
    expect(tries.mouth[0]).toHaveLength(1);
  });

  it('is a dab if the hand does not move at all, and a dab can be seen', () => {
    const tries = new Tries();
    tries.touch(540, 456);
    tries.lift();
    expect(tries.mouth[0]).toHaveLength(2);
  });

  it('ends when the lipstick is empty', () => {
    const tries = new Tries();
    tries.touch(510, 456);
    let way = 0;
    while (tries.drag(way % 20 ? 510 : 520, 456)) way += 10;
    expect(way).toBeGreaterThanOrEqual(FULL_LIPSTICK);
    expect(tries.lipstick).toBe(0);
  });
});

describe('her face', () => {
  it('takes lipstick around her mouth, and not on her eyes or her collar', () => {
    expect(isNearHerMouth(566, 456)).toBe(true);
    expect(isNearHerMouth(492, 385)).toBe(false);
    expect(isNearHerMouth(566, 540)).toBe(false);
  });

  it('ends at her jaw, which is lower in the middle than at the sides', () => {
    const [, middle] = onHerFace(566, 600);
    const [, left] = onHerFace(520, 600);
    const [, right] = onHerFace(620, 600);
    expect(middle).toBeLessThanOrEqual(490);
    expect(left).toBeLessThan(middle);
    expect(right).toBeLessThan(middle);
  });

  it('leaves a point alone that lies on it', () => {
    expect(onHerFace(560, 455)).toEqual([560, 455]);
  });
});
