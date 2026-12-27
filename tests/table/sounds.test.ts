/** Whoever renames or removes a sound must hear about it here, not in the game: a missing sound is only silence there. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SfxOpt } from '../../src/engine/audio.ts';
import { PARTS } from '../../src/rules/model.ts';
import { OVERLOAD_STEPS } from '../../src/rules/night.ts';
import { TRICK_IDS } from '../../src/rules/tricks.ts';
import { ARRIVALS } from '../../src/table/gulp.ts';
import { TAKES } from '../../src/table/ladder.ts';
import { pieceFor } from '../../src/table/pieces.ts';
import { AT_ONCE } from '../../src/table/soundnames.ts';
import type { TableSounds } from '../../src/table/sounds.ts';
import { LAYERS } from '../../src/table/tipsy.ts';
import { calmly, listen, manifest, only, plainNight } from './listening.ts';

/** Enough, and then so many times more: what the light can pass on its way. */
const MARKS = [1, ...OVERLOAD_STEPS];

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

/** How high a lamp sounds, in semitones above the lowest one. */
const heightOf = ({ take = 0, rate = 1 }: SfxOpt): number => 4 * take + 12 * Math.log2(rate);

/** Everything that can happen at the table, once. */
function playEverything(sounds: TableSounds): void {
  sounds.play(0);
  sounds.deal();
  sounds.shuffle();
  sounds.lookAtCard();
  for (let socket = 0; socket < 8; socket++) sounds.lookAtLamp(socket);
  for (const part of PARTS) sounds.speak(part);
  sounds.tag();
  sounds.takeCard();
  sounds.turnCard();
  sounds.pair();
  for (let nth = 0; nth < 25; nth++) sounds.lamp(nth % 8);
  for (const times of [2, 3, 4, 7]) sounds.lamp(0, { times });
  sounds.lamp(0, { dust: 2 });
  sounds.lamp(0, { broke: true });
  sounds.sureLie();
  for (let inARow = 1; inARow <= 9; inARow++) sounds.caught(inARow);
  sounds.freshSlips();
  sounds.bow();
  sounds.stickerWorks();
  sounds.contact(false);
  sounds.inTheDark();
  sounds.contact(true);
  sounds.kissedLamp();
  sounds.lampOut();
  sounds.burnedDown();
  sounds.sheTakesLamps();
  sounds.gift();
  sounds.blackout();
  sounds.laugh();
  sounds.freeBlackout();
  sounds.umbrella();
  sounds.word(true);
  sounds.word(false);
  sounds.chargeLost(true);
  sounds.chargeLost(false);
  sounds.switchDown();
  sounds.turnFan(5);
  sounds.jackpot();
  sounds.intoHerHead(0.6, 0.6, 700);
  for (const ms of ARRIVALS) sounds.intoHerHead(0, 50, ms);
  for (const times of MARKS) sounds.passMark(times);
  sounds.stillSober();
  sounds.flop();
  sounds.dust();
  for (const trick of TRICK_IDS) sounds.trick(trick);
  sounds.lightsOut();
  sounds.won();
}

/** One evening in Watt's shop. */
function goShopping(sounds: TableSounds): void {
  sounds.enterShop();
  sounds.others();
  sounds.buy();
  sounds.receipt();
  sounds.screwIn();
  sounds.lightUp();
  sounds.takeLamp();
  for (let socket = 0; socket < 8; socket++) sounds.makeRoom(socket);
  sounds.drawer(true);
  sounds.drawer(false);
  sounds.sell();
  sounds.noDust();
  sounds.sticker();
  sounds.intoPocket();
  sounds.leaveShop();
}

describe('the sounds of the table', () => {
  it('are all in the folder, with every variation that is asked for by number', () => {
    const { sounds, effects, hums, places } = listen();
    playEverything(calmly(sounds));
    goShopping(calmly(sounds));
    for (const [name, { take = 0 }] of effects)
      expect(manifest.sfx[name]?.[take], `${name} ${take}`).toBeTruthy();
    for (const mood of hums) expect(manifest.hum[mood], mood).toBeTruthy();
    for (const place of places) if (place) expect(manifest.amb[place], place).toBeTruthy();
  });

  it('that must not be late are really there', () => {
    for (const name of AT_ONCE) expect(manifest.sfx[name], name).toBeTruthy();
  });

  it('use every recording of the lamp and of the ha', () => {
    const { sounds, effects } = listen();
    playEverything(calmly(sounds));
    const takesOf = (wanted: string) => new Set(only(wanted, effects).map(({ take }) => take)).size;
    expect(takesOf('lamp')).toBe(TAKES);
    expect(manifest.sfx.lamp).toHaveLength(TAKES);
    expect(takesOf('lamp_times')).toBe(manifest.sfx.lamp_times.length);
    expect(takesOf('ha')).toBe(manifest.sfx.ha.length);
    expect(takesOf('into_head')).toBe(manifest.sfx.into_head.length);
    expect(takesOf('over')).toBe(manifest.sfx.over.length);
  });

  it('have music for every night, with all layers', () => {
    for (let night = 0; night < 12; night++) {
      const track = manifest.music[pieceFor(night).track];
      expect(Object.keys(track.stems).sort()).toEqual([...LAYERS].sort());
      expect(track.len).toBeGreaterThan(90);
      expect(track.doors!.length).toBeGreaterThan(3);
      for (const door of track.doors!) expect(door).toBeLessThan(track.len);
    }
  });
});

describe('a caught lie', () => {
  it('is higher than the one before, and starts again when the row is broken', () => {
    const { sounds, effects } = listen();
    for (const inARow of [1, 2, 3, 1]) sounds.caught(inARow);
    expect(only('ha', effects).map(({ take }) => take)).toEqual([0, 1, 2, 0]);
  });
});

describe('a chain of lamps', () => {
  it('gets louder with every lamp and begins again with the switch', () => {
    const { sounds, effects } = listen();
    const table = calmly(sounds);
    table.takeCard();
    for (const socket of [0, 3, 7]) table.lamp(socket);
    table.switchDown();
    table.lamp(0);
    const [first, second, third, afterTheSwitch] = only('lamp', effects).map(({ vol }) => vol!);
    expect(second).toBeGreaterThan(first);
    expect(third).toBeGreaterThan(second);
    expect(afterTheSwitch).toBe(first);
  });

  it('climbs as many steps at once as a lamp multiplies', () => {
    const { sounds, effects } = listen();
    const table = calmly(sounds);
    table.switchDown();
    table.lamp(0);
    table.lamp(1, { times: 3 });
    table.lamp(2);
    const heights = only('lamp', effects).map(heightOf);
    expect(heights).toHaveLength(5);
    expect(heights).toEqual([...heights].sort((a, b) => a - b));
    expect(only('lamp_times', effects)).toHaveLength(1);
  });

  it('does not ring for a lamp that breaks', () => {
    const { sounds, effects } = listen();
    sounds.lamp(0, { broke: true });
    expect(effects.map(([name]) => name)).toEqual(['lamp_breaks']);
  });

  it('begins at the bottom again with every round', () => {
    const { sounds, effects } = listen();
    const table = calmly(sounds);
    table.deal();
    for (const socket of [0, 1, 2]) table.lamp(socket);
    table.deal();
    table.lamp(0);
    expect(only('lamp', effects).at(-1)).toEqual(only('lamp', effects)[0]);
  });

  it('comes from the side on which the lamp hangs', () => {
    const { sounds, effects } = listen();
    sounds.lamp(0);
    sounds.lamp(7);
    const [left, right] = effects.map(([, { pan }]) => pan!);
    expect(left).toBeLessThan(0);
    expect(right).toBeCloseTo(-left, 6);
  });
});

describe('the light in her head', () => {
  it('climbs on where the last lamp has stopped, and rings once when it is enough', () => {
    const { sounds, effects } = listen();
    const table = calmly(sounds);
    table.switchDown();
    for (const socket of [0, 1, 2]) table.lamp(socket);
    table.intoHerHead(0.2, 3.4, 1820);
    for (const times of [1, 2, 3]) table.passMark(times);
    const heights = only('lamp', effects).map(heightOf);
    expect(heights).toEqual([...heights].sort((a, b) => a - b));
    expect(only('enough', effects)).toHaveLength(1);
  });

  it('shimmers from twice as much on, then throws sparks, then sings', () => {
    const { sounds, effects } = listen();
    const table = calmly(sounds);
    table.intoHerHead(0, 25, 2600);
    for (const times of MARKS.filter((mark) => mark <= 25)) table.passMark(times);
    expect(only('over', effects).map(({ take }) => take)).toEqual([0, 1, 2]);
  });

  it('only knocks when it does not count', () => {
    const { sounds, effects } = listen();
    sounds.intoHerHead(0.6, 0.6, 700);
    expect(effects.map(([name]) => name)).toEqual(['no_better']);
  });
});

describe('the music', () => {
  it('stands still when the charge is lost, and turns again with the next card', () => {
    const { sounds, spins } = listen();
    sounds.chargeLost(false);
    sounds.shuffle();
    expect(spins).toEqual([0, 1]);
  });

  it('goes on when something has saved a part of the charge', () => {
    const { sounds, spins } = listen();
    sounds.chargeLost(true);
    expect(spins).toEqual([]);
  });

  it('ends when she falls, and the crickets begin', () => {
    const { sounds, music, places } = listen();
    sounds.play(4);
    sounds.flop();
    expect(music).toEqual(['late', null]);
    expect(places.at(-1)).toBe('asleep');
  });

  it('has her humming in it all night long when she puts her fingers in her ears', () => {
    const { sounds, mixes } = listen({ ...plainNight(), tonight: ['earsShut'] });
    sounds.play(0);
    sounds.play(3);
    expect(mixes.map(({ hum }) => hum)).toEqual([1, 1]);
    expect(mixes[0].bass).toBe(1);
  });

  it('goes on tiptoe as long as the light is out, whatever she can still take', () => {
    const { sounds, effects, mixes } = listen();
    sounds.play(1);
    sounds.contact(true);
    expect(effects).toEqual([]);
    sounds.contact(false);
    sounds.play(2);
    sounds.contact(true);
    expect(effects.map(([name]) => name)).toEqual(['bulb_flicker', 'bulb_on']);
    expect(mixes.map(({ keys }) => keys)).toEqual([1, 0, 0, 1]);
    for (const { bass, hum } of mixes.slice(1, 3)) expect(Math.min(bass, hum)).toBeGreaterThan(0.5);
  });

  it('is tight again at once when she shakes her head', () => {
    const { sounds, mixes } = listen();
    sounds.play(4);
    sounds.stillSober();
    expect(mixes.map(({ bass }) => bass)).toEqual([0, 1]);
  });

  it('comes in through another door on the second night of a piece', () => {
    const run = plainNight();
    const { sounds, music, doors } = listen(run);
    for (run.night = 0; run.night < 4; run.night++) sounds.play(0);
    expect(music).toEqual(['late', 'late', 'waltz', 'waltz']);
    expect(doors).toEqual([0, 1, 0, 1]);
  });

  it('is already that of the next night when you come back from the shop', () => {
    const run = { ...plainNight(), night: 1 };
    const { sounds, music, prepared } = listen(run);
    sounds.enterShop();
    sounds.play(0);
    run.night = 2;
    sounds.play(0);
    expect(prepared).toEqual(['waltz']);
    expect(music).toEqual([null, 'waltz', 'waltz']);
  });

  it('stays the same when she stayed sober and comes for the same night again', () => {
    const run = { ...plainNight(), night: 1, again: true };
    const { sounds, music } = listen(run);
    sounds.enterShop();
    run.again = false;
    sounds.play(0);
    expect(music).toEqual([null, 'late']);
  });
});
