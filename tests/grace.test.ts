/** Whoever hammers on a key to hurry a show must not answer what comes after it. */
import { describe, expect, it } from 'vitest';
import type { Mode } from '../src/engine/input.ts';
import { Grace } from '../src/ui/grace.ts';

/** A grace that has just begun, on a clock that only moves when it is told to. */
function begun(mode: Mode) {
  const time = { now: 0 };
  const p = { x: 500, y: 500 };
  const grace = new Grace({ mode, p }, () => time.now);
  const pressAt = (ms: number): boolean => {
    time.now = ms;
    return grace.counts();
  };
  const moveTo = (x: number, y: number): void => void Object.assign(p, { x, y });
  return { grace, pressAt, moveTo };
}

describe('the grace after something new', () => {
  it('lets a click through after a moment', () => {
    const { pressAt } = begun('mouse');
    expect(pressAt(100)).toBe(false);
    expect(pressAt(150)).toBe(true);
  });

  it('makes a key wait for half a second', () => {
    const { pressAt } = begun('keys');
    expect(pressAt(400)).toBe(false);
    expect(begun('keys').pressAt(500)).toBe(true);
  });

  it('lasts longer while somebody hammers', () => {
    const { pressAt } = begun('keys');
    for (let ms = 50; ms < 2000; ms += 200) expect(pressAt(ms)).toBe(false);
  });

  it('locks nobody out who presses the whole time', () => {
    const { pressAt } = begun('keys');
    const firstThatCounts = Array.from({ length: 100 }, (_, nth) => nth * 320).find(pressAt);
    expect(firstThatCounts).toBe(2240);
  });

  it('has no end before the page is ready, however long that takes', () => {
    const { grace, pressAt } = begun('keys');
    grace.begin(Infinity);
    for (let ms = 0; ms < 60_000; ms += 320) expect(pressAt(ms)).toBe(false);
  });

  it('ends for whoever pressed once too early and then looks up', () => {
    const { pressAt } = begun('keys');
    expect(pressAt(300)).toBe(false);
    expect(pressAt(700)).toBe(true);
  });

  it('begins again with every new thing', () => {
    const { grace, pressAt } = begun('keys');
    expect(pressAt(600)).toBe(true);
    grace.begin();
    expect(pressAt(700)).toBe(false);
  });

  it('can end early for a mouse that goes somewhere, but not for one that rests', () => {
    const { grace, pressAt, moveTo } = begun('mouse');
    grace.beginUntilAimed(900);
    expect(pressAt(300)).toBe(false);
    moveTo(530, 500);
    expect(pressAt(660)).toBe(false);
    moveTo(800, 400);
    expect(pressAt(1020)).toBe(true);
  });

  it('a mouse that goes somewhere while it still hammers is not aiming', () => {
    const { grace, pressAt, moveTo } = begun('mouse');
    grace.beginUntilAimed(900);
    moveTo(800, 400);
    for (const ms of [60, 300, 540]) expect(pressAt(ms)).toBe(false);
    expect(pressAt(900)).toBe(true);
  });

  it('lasts longer for a mouse that hammers where it was', () => {
    const { grace, pressAt } = begun('mouse');
    grace.beginUntilAimed(900);
    for (let ms = 100; ms < 2000; ms += 250) expect(pressAt(ms)).toBe(false);
    expect(pressAt(2000)).toBe(true);
  });

  it('means it otherwise: then moving the mouse helps nobody', () => {
    const { grace, pressAt, moveTo } = begun('mouse');
    grace.beginUntilAimed(900);
    grace.begin(700);
    moveTo(800, 400);
    expect(pressAt(600)).toBe(false);
  });

  it('does not end early for keys, nor for a finger', () => {
    for (const mode of ['keys', 'touch'] as const) {
      const { grace, pressAt, moveTo } = begun(mode);
      grace.beginUntilAimed(900);
      moveTo(800, 400);
      expect(pressAt(600)).toBe(false);
      expect(pressAt(1300)).toBe(true);
    }
  });

  it('lasts longer for something that takes a while to be seen', () => {
    for (const mode of ['keys', 'mouse'] as const) {
      const { grace, pressAt } = begun(mode);
      grace.begin(700);
      expect(pressAt(600)).toBe(false);
      expect(pressAt(1000)).toBe(true);
    }
  });
});
