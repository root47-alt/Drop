/** Whoever clicks on hurries a whole card into one moment. It must still be heard as one thing after the other. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Chain } from '../../src/table/chain.ts';
import { TableSounds } from '../../src/table/sounds.ts';
import { FALL_MS } from '../../src/table/moments/flop.ts';
import { listen, only, type Effect } from './listening.ts';

/** The mixer swallows a sound that it has already played less than so many milliseconds ago. */
const TOO_CLOSE = 28;

/** A card with everything on it, and then the switch: all of it in one moment. */
function hurriedCard(sounds: TableSounds, { lies, lamps }: { lies: number; lamps: number }): void {
  sounds.takeCard();
  sounds.turnCard();
  sounds.pair();
  for (let inARow = 1; inARow <= lies; inARow++) sounds.caught(inARow);
  for (let nth = 0; nth < lamps; nth++) sounds.lamp(nth % 8);
}

const whenOf = (wanted: string, effects: Effect[]) => only(wanted, effects).map(({ delay }) => delay!);

describe('a chain', () => {
  it('keeps every link away from the one before', () => {
    let now = 1000;
    const chain = new Chain(() => now);
    expect([chain.take(90), chain.take(40), chain.take(40)]).toEqual([0, 90, 130]);
    now += 100;
    expect(chain.backlog).toBe(70);
  });

  it('never waits as long as nobody hurries', () => {
    let now = 1000;
    const chain = new Chain(() => now);
    chain.take(90);
    now += 110;
    expect(chain.take(90)).toBe(0);
  });

  it('answers at once when something new begins', () => {
    const chain = new Chain(() => 1000);
    chain.take(500);
    chain.restart();
    expect(chain.take(90)).toBe(0);
  });
});

describe('a card in a hurry', () => {
  // the clock stands still: everything happens in one moment, also on a slow machine
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('is still heard in order: it lands, makes a pair, she is caught, the lamps climb', () => {
    const { sounds, effects } = listen();
    hurriedCard(sounds, { lies: 2, lamps: 3 });
    const story = ['pull', 'turn', 'land', 'pair', 'ha', 'lamp'].map((name) => whenOf(name, effects)[0]);
    expect(story).toEqual([...story].sort((a, b) => a - b));
    expect(new Set(story).size).toBe(story.length);
  });

  it('lets every lamp be heard, in less than a second and a half', () => {
    const { sounds, effects } = listen();
    hurriedCard(sounds, { lies: 0, lamps: 20 });
    const when = whenOf('lamp', effects);
    expect(when).toHaveLength(20);
    when.slice(1).forEach((at, nth) => expect(at - when[nth]).toBeGreaterThan(TOO_CLOSE));
    expect(when.at(-1)).toBeLessThan(1500);
  });

  it('ends with the light in her head, and only then does she fall', () => {
    const { sounds, effects } = listen();
    sounds.switchDown();
    for (let nth = 0; nth < 20; nth++) sounds.lamp(nth % 8);
    sounds.intoHerHead(0.5, 6, 0);
    sounds.passMark(5);
    sounds.flop(FALL_MS);
    const lastLamp = whenOf('lamp', effects)[19];
    const [light] = whenOf('into_head', effects);
    const [enough] = whenOf('enough', effects);
    const [fall] = whenOf('face_down', effects);
    expect(lastLamp).toBeLessThan(light);
    expect(light).toBeLessThan(enough);
    expect(enough).toBeLessThan(fall);
  });

  it('does not make you wait for the next one', () => {
    const { sounds, effects } = listen();
    hurriedCard(sounds, { lies: 3, lamps: 20 });
    sounds.takeCard();
    expect(whenOf('pull', effects)).toEqual([0, 0]);
  });

  it('leaves out the small noises', () => {
    const { sounds, effects } = listen();
    hurriedCard(sounds, { lies: 1, lamps: 8 });
    sounds.shuffle();
    sounds.speak('eyes');
    expect(only('shuffle', effects)).toEqual([]);
    expect(only('eyes', effects)).toEqual([]);
  });
});
