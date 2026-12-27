/** Whoever renames or removes a sound must hear about it here, not in the game: a missing sound is only silence there. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PARTS } from '../../src/rules/model.ts';
import { TRICK_IDS } from '../../src/rules/tricks.ts';
import { TAKES } from '../../src/table/ladder.ts';
import { pieceFor } from '../../src/table/pieces.ts';
import type { TableSounds } from '../../src/table/sounds.ts';
import { LAYERS } from '../../src/table/tipsy.ts';
import { calmly, listen, manifest, only } from './listening.ts';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

/** Everything that can happen at the table, once. */
function playEverything(sounds: TableSounds): void {
  sounds.play(0);
  sounds.deal();
  sounds.shuffle();
  sounds.lookAtCard();
  for (const part of PARTS) sounds.speak(part);
  sounds.tag();
  sounds.takeCard();
  sounds.turnCard();
  sounds.pair();
  for (let nth = 0; nth < 25; nth++) sounds.lamp(nth % 8);
  sounds.sureLie();
  for (let inARow = 1; inARow <= 9; inARow++) sounds.caught(inARow);
  sounds.freshSlips();
  sounds.bow();
  sounds.stickerWorks();
  sounds.inTheDark();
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
  sounds.jackpot();
  for (const after of [0.1, 0.4, 0.7, 0.9, 2, 5, 50]) sounds.intoHerHead(0, after);
  for (let nth = 0; nth < 12; nth++) sounds.passMark(nth);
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

  it('use every recording of the lamp and of the ha', () => {
    const { sounds, effects } = listen();
    playEverything(calmly(sounds));
    const takesOf = (wanted: string) => new Set(only(wanted, effects).map(({ take }) => take)).size;
    expect(takesOf('lamp')).toBe(TAKES);
    expect(manifest.sfx.lamp).toHaveLength(TAKES);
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

  it('comes from the side on which the lamp hangs', () => {
    const { sounds, effects } = listen();
    sounds.lamp(0);
    sounds.lamp(7);
    const [left, right] = effects.map(([, { pan }]) => pan!);
    expect(left).toBeLessThan(0);
    expect(right).toBeCloseTo(-left, 6);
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

  it('comes in through another door on the second night of a piece', () => {
    const run = { night: 0, again: false };
    const { sounds, music, doors } = listen(run);
    for (run.night = 0; run.night < 4; run.night++) sounds.play(0);
    expect(music).toEqual(['late', 'late', 'waltz', 'waltz']);
    expect(doors).toEqual([0, 1, 0, 1]);
  });

  it('is already that of the next night when you come back from the shop', () => {
    const run = { night: 1, again: false };
    const { sounds, music, prepared } = listen(run);
    sounds.enterShop();
    sounds.play(0);
    run.night = 2;
    sounds.play(0);
    expect(prepared).toEqual(['waltz']);
    expect(music).toEqual([null, 'waltz', 'waltz']);
  });

  it('stays the same when she stayed sober and comes for the same night again', () => {
    const run = { night: 1, again: true };
    const { sounds, music } = listen(run);
    sounds.enterShop();
    run.again = false;
    sounds.play(0);
    expect(music).toEqual([null, 'late']);
  });
});
