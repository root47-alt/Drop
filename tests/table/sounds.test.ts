/** Whoever renames or removes a sound must hear about it here, not in the game: a missing sound is only silence there. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SfxOpt } from '../../src/engine/audio.ts';
import type { LampId } from '../../src/rules/lamps.ts';
import { PARTS } from '../../src/rules/model.ts';
import { OVERLOAD_STEPS } from '../../src/rules/night.ts';
import { TRICK_IDS } from '../../src/rules/tricks.ts';
import { ARRIVALS } from '../../src/table/gulp.ts';
import { TAKES } from '../../src/table/ladder.ts';
import { TALKERS } from '../../src/table/lampwords.ts';
import { pieceFor } from '../../src/table/pieces.ts';
import { AT_ONCE } from '../../src/table/soundnames.ts';
import type { TableSounds } from '../../src/table/sounds.ts';
import { LAYERS } from '../../src/table/tipsy.ts';
import { calmly, listen, manifest, only, plainNight } from './listening.ts';

/** Enough, and then so many times more: what the light can pass on its way. */
const MARKS = [1, ...OVERLOAD_STEPS];
/** The longest row of caught lies that a robot has ever had. */
const LONGEST_ROW = 14;
/** Nothing is played much louder than it was recorded, or it would hurt after fifty runs. */
const LOUDEST = 1.3;
/** She falls for so many milliseconds. */
const FALL = 170;

/** Sounds whose recordings are the steps of something, and not variations of one another. */
const IN_ORDER = [
  ...['lamp', 'lamp_times', 'lamp_says', 'lamp_dies'],
  ...['ha', 'got_away', 'say', 'into_head', 'over'],
];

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
  sounds.flickLamp(3);
  for (const part of PARTS) sounds.speak(part);
  sounds.tag();
  sounds.takeCard();
  sounds.turnCard();
  sounds.pair();
  sounds.pairCountsAgain(2);
  sounds.pairCountsAgain(3, 'cuckoo');
  for (let nth = 0; nth < 25; nth++) sounds.lamp(nth % 8);
  for (const times of [2, 3, 4, 7]) sounds.lamp(0, { times });
  sounds.lamp(0, { dust: 2 });
  sounds.lamp(0, { broke: true });
  for (const talker of TALKERS) sounds.lamp(0, {}, talker);
  sounds.sureLie();
  for (let length = 1; length <= LONGEST_ROW; length++) {
    for (let inARow = 1; inARow <= length; inARow++) sounds.caught(inARow);
    sounds.gotAway();
  }
  sounds.freshSlips();
  sounds.bow();
  sounds.stickerWorks();
  sounds.nerves(true);
  sounds.nerves(false);
  sounds.contact(false);
  sounds.inTheDark();
  sounds.contact(true);
  sounds.kissedLamp();
  sounds.lampOut();
  sounds.burnedDown();
  sounds.sheTakesLamps();
  sounds.question();
  sounds.gift();
  sounds.blackout(false);
  sounds.blackout(true);
  sounds.laugh();
  sounds.bubbles();
  sounds.say('mine');
  sounds.say('yours');
  sounds.freeBlackout();
  sounds.umbrella();
  sounds.fliesBack();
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
  sounds.sway(1);
  sounds.flop(FALL);
  sounds.dustFalls();
  for (let nth = 0; nth < 12; nth++) sounds.flakeLands(nth);
  sounds.trickInHand(true);
  sounds.trickInHand(false);
  for (const trick of TRICK_IDS) sounds.trick(trick);
  for (let nth = 0; nth < 10; nth++) sounds.lampDies(nth);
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
  sounds.lightUp('ufo');
  sounds.takeLamp();
  for (let socket = 0; socket < 8; socket++) sounds.makeRoom(socket);
  sounds.drawer(true);
  sounds.drawer(false);
  sounds.sell();
  sounds.notPossible();
  sounds.album(true);
  sounds.album(false);
  sounds.sticker();
  sounds.intoPocket();
  sounds.leaveShop();
}

describe('the sounds of the table', () => {
  it('are all in the folder, with every variation that is asked for by number', () => {
    const { sounds, effects, hums, places } = listen();
    playEverything(calmly(sounds));
    goShopping(calmly(sounds));
    for (const [name, { take = 0, vol = 1 }] of effects) {
      expect(manifest.sfx[name]?.[take], `${name} ${take}`).toBeTruthy();
      expect(vol, `${name} is too loud`).toBeLessThan(LOUDEST);
    }
    for (const mood of hums) expect(manifest.hum[mood], mood).toBeTruthy();
    for (const place of places) if (place) expect(manifest.amb[place], place).toBeTruthy();
  });

  it('that must not be late are really there', () => {
    for (const name of AT_ONCE) expect(manifest.sfx[name], name).toBeTruthy();
  });

  it.each(IN_ORDER)('use every recording of %s', (name) => {
    const { sounds, effects } = listen();
    playEverything(calmly(sounds));
    const takes = new Set(only(name, effects).map(({ take }) => take));
    expect(takes.size).toBe(manifest.sfx[name].length);
  });

  it('have as many heights of the lamp as the ladder believes', () => {
    expect(manifest.sfx.lamp).toHaveLength(TAKES);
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

describe('a pair', () => {
  it('clicks again for every time that it counts, and higher', () => {
    const { sounds, effects } = listen();
    const table = calmly(sounds);
    table.pair();
    for (const nth of [2, 3]) table.pairCountsAgain(nth);
    const [first, second, third] = only('pair', effects).map(({ rate }) => rate!);
    expect(second).toBeGreaterThan(first);
    expect(third).toBeGreaterThan(second);
  });
});

describe('her voice', () => {
  it('ends what it was humming before it hums something else, because she has one mouth', () => {
    const { sounds, hums, hushed } = listen();
    sounds.speak('mouth');
    sounds.hum('coo', 0.6);
    sounds.blackout(false);
    expect(hums).toEqual(['talk', 'coo', 'proud']);
    expect(hushed.filter((name) => name === 'hum')).toHaveLength(3);
  });

  it('giggles once the light has arrived and it is not enough', () => {
    const { sounds, hums } = listen();
    sounds.intoHerHead(0.2, 0.9, 800);
    expect(hums).toEqual(['giggle']);
    sounds.intoHerHead(0.9, 1.4, 1200);
    expect(hums).toEqual(['giggle']);
  });
});

describe('a caught lie', () => {
  it('is higher than the one before, and starts again when the row is broken', () => {
    const { sounds, effects } = listen();
    for (const inARow of [1, 2, 3, 1]) sounds.caught(inARow);
    expect(only('ha', effects).map(({ take }) => take)).toEqual([0, 1, 2, 0]);
  });

  it('still climbs on the seventh, and is a great laugh from the ninth on', () => {
    const { sounds, effects } = listen();
    for (const inARow of [6, 7, 8, 9, 10, 14]) sounds.caught(inARow);
    expect(only('ha', effects).map(({ take }) => take)).toEqual([5, 6, 7, 8, 9, 9]);
  });
});

describe('a row of caught lies', () => {
  it('tumbles down as many steps as it had, and a long one is louder', () => {
    const { sounds, effects } = listen();
    const table = calmly(sounds);
    for (const inARow of [1, 2, 3, 4]) table.caught(inARow);
    table.gotAway();
    table.caught(1);
    table.gotAway();
    const [long, short] = only('got_away', effects);
    expect([long.take, short.take]).toEqual([3, 0]);
    expect(long.vol).toBeGreaterThan(short.vol!);
  });

  it('is still known after a night that you have interrupted', () => {
    const { sounds, effects } = listen({ ...plainNight(), inARow: 5 });
    sounds.gotAway();
    expect(only('got_away', effects)[0].take).toBe(4);
  });

  it('that ends with the Blackout is not mourned: now there is something worse', () => {
    const { sounds, hushed } = listen();
    sounds.caught(1);
    sounds.gotAway();
    sounds.blackout(false);
    expect(hushed).toContain('got_away');
  });
});

describe('the Blackout', () => {
  it('has her voice once, whether a lot is at stake or not', () => {
    const small = listen();
    small.sounds.blackout(false);
    expect(small.hums).toEqual(['proud']);
    const big = listen();
    big.sounds.blackout(true);
    big.sounds.laugh();
    expect(big.hums).toEqual(['laugh']);
  });

  it('is the only moment in which the band falls silent altogether', () => {
    const { sounds, ducked } = listen();
    sounds.switchDown();
    sounds.intoHerHead(0.2, 0.9, 800);
    sounds.chargeLost(true);
    expect(Math.min(...ducked)).toBeGreaterThan(0);
    sounds.blackout(true);
    expect(ducked.at(-1)).toBe(0);
  });

  it('is as far away as before for whoever comes back to the question', () => {
    const { sounds, muffled } = listen();
    sounds.stillInTheDark();
    sounds.play(0);
    expect(muffled.at(-1)![0]).toBeGreaterThan(0.5);
  });

  it('holds the breath of the band until it is decided', () => {
    for (const decide of [
      (table: TableSounds) => table.word(true),
      (table: TableSounds) => table.word(false),
      (table: TableSounds) => table.chargeLost(false),
    ]) {
      const { sounds, muffled } = listen();
      sounds.blackout(false);
      expect(muffled.at(-1)![0]).toBeGreaterThan(0.5);
      decide(sounds);
      expect(muffled.at(-1)).toEqual([0, 0]);
    }
  });
});

describe('ear plugs', () => {
  it('are taken out again by the clock of the mixer, so that they do not disturb a pause', () => {
    const { sounds, muffled } = listen();
    sounds.trick('plugs');
    const [[inTheEars, at], [outAgain, later]] = muffled;
    expect(inTheEars).toBeGreaterThan(0.5);
    expect(outAgain).toBe(0);
    expect(later).toBeGreaterThan(at);
  });
});

describe('the dust', () => {
  it('falls once, and every flake that lands in the purse is higher', () => {
    const { sounds, effects } = listen();
    const table = calmly(sounds);
    table.dustFalls();
    for (let nth = 0; nth < 12; nth++) table.flakeLands(nth);
    expect(only('dust', effects)).toHaveLength(1);
    const rates = only('flake', effects).map(({ rate }) => rate!);
    expect(rates).toHaveLength(12);
    expect(rates).toEqual([...new Set(rates)].sort((a, b) => a - b));
  });
});

describe('the end of a lost run', () => {
  it('puts out one lamp after the other, each a step lower than the one before', () => {
    const { sounds, effects } = listen();
    const table = calmly(sounds);
    for (let nth = 0; nth < 10; nth++) table.lampDies(nth);
    expect(only('lamp_dies', effects).map(({ take }) => take)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 7, 7]);
  });

  it('takes the band away with the lamps, until only her humming is left', () => {
    const { sounds, changed } = listen();
    for (let nth = 0; nth < 8; nth++) sounds.lampDies(nth);
    const levels = Object.fromEntries(changed);
    expect(Object.keys(levels).sort()).toEqual([...LAYERS].sort());
    for (const layer of LAYERS) expect(levels[layer], layer).toBe(layer === 'hum' ? 1 : 0);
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

describe('the word of a lamp', () => {
  const heard = (sounds: TableSounds, lamps: readonly LampId[]) =>
    lamps.forEach((lamp, socket) => sounds.lamp(socket, {}, lamp));

  it('lies on top of its note, and most lamps have none', () => {
    const { sounds, effects } = listen();
    heard(sounds, ['cuckoo', 'warm']);
    expect(effects.map(([name]) => name)).toEqual(['lamp', 'lamp_says', 'lamp']);
  });

  it('is only heard if no other lamp is talking', () => {
    const { sounds, effects } = listen();
    heard(sounds, ['siren', 'phone']);
    vi.advanceTimersByTime(500);
    heard(sounds, ['timer', 'cat']);
    expect(only('lamp_says', effects).map(({ take }) => TALKERS[take!])).toEqual(['siren', 'timer']);
  });

  it('gets quieter the more often it is said, until the next night', () => {
    const { sounds, effects } = listen();
    const table = calmly(sounds);
    heard(table, ['radio', 'radio', 'radio', 'radio']);
    table.enterShop();
    heard(table, ['radio']);
    const [first, second, third, fourth, nextNight] = only('lamp_says', effects).map(({ vol }) => vol!);
    expect(second).toBeLessThan(first);
    expect(third).toBeLessThan(second);
    expect(fourth).toBe(third);
    expect(nextNight).toBe(first);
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
    sounds.flop(FALL);
    expect(music).toEqual(['late', null]);
    expect(places.at(-1)).toBe('asleep');
  });

  it('sways with her before she falls, first to one side and then to the other', () => {
    const { sounds, effects, spins } = listen();
    const table = calmly(sounds);
    for (const side of [1, -1]) table.sway(side);
    table.flop(FALL);
    const [right, left, down] = spins;
    expect(right).toBeLessThan(1);
    expect(left).toBeGreaterThan(1);
    expect(down).toBe(0);
    expect(only('sway', effects)).toHaveLength(2);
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
