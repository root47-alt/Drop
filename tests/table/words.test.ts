/** Nothing at the card table may be without words. Whether they are good words is checked by tools/lint_text.ts. */
import { describe, expect, it } from 'vitest';
import { BARKS, type Barks } from '../../src/content/barks.ts';
import { isNextOneDeep, MUMBLES, SUBJECTS } from '../../src/content/mumbles.ts';
import { nightText, seedThatTells } from '../../src/content/nights.ts';
import { ENDLESS } from '../../src/content/nights/endless.ts';
import { WEEK } from '../../src/content/nights/week.ts';
import { SHE_JUST_WON, SHE_WAKES_UP, SHE_WON, WON_WITH_TARIFF } from '../../src/content/results.ts';
import { LAMP_IDS, PLAIN_LAMPS, type LampId } from '../../src/rules/lamps.ts';
import { NIGHTS } from '../../src/rules/night.ts';
import { TRICK_IDS } from '../../src/rules/tricks.ts';

/** She has nothing to say about these: they burn all the time, and there is no moment to talk about them. */
const NOTHING_TO_SAY: readonly LampId[] = [
  ...PLAIN_LAMPS,
  'fuse',
  'kisses',
  'heart',
  'plasma',
  'bag',
  'rainbow',
];

/** She shakes one word of most lines, and it stands beside her head: a longer one would not fit there. */
const LONGEST_LOUD_WORD = 12;

const linesIn = (barks: Barks): number => Object.values(barks).flat().length;

describe('her words', () => {
  it('for every lamp, the first time it does something', () => {
    const silent = LAMP_IDS.filter((id) => !BARKS.firstFlare[id]);
    expect(silent.sort()).toEqual([...NOTHING_TO_SAY].sort());
  });

  it('two at least for every trick, so that the second one is a surprise', () => {
    for (const id of TRICK_IDS) expect(linesIn(BARKS.tricks[id])).toBeGreaterThan(1);
  });

  it('at least three for every other moment, and more for the everyday ones', () => {
    const { tricks: _tricks, firstFlare: _firstFlare, ...moments } = BARKS;
    for (const barks of Object.values<Barks>(moments)) expect(linesIn(barks)).toBeGreaterThan(2);
    expect(linesIn(BARKS.deal)).toBeGreaterThan(20);
  });

  it('no loud word that is too long for the place beside her head', () => {
    const { tricks, firstFlare, ...moments } = BARKS;
    const lines = [...Object.values(moments), ...Object.values(tricks)].flatMap((barks) =>
      Object.values(barks).flat(),
    );
    const spoken = [...lines, ...Object.values(firstFlare)].flatMap(({ say }) =>
      say ? [say.en, say.es] : [],
    );
    const loud = spoken.flatMap((text) => text.match(/\p{Lu}{2,}/gu) ?? []);
    expect(loud.length).toBeGreaterThan(spoken.length / 2);
    expect(loud.filter((word) => word.length > LONGEST_LOUD_WORD)).toEqual([]);
  });

  it('with open eyes when the lights are out, because there is nothing else to see', () => {
    const eyes = BARKS.lightsOut.always!.map(({ pose }) => pose?.eyes);
    for (const shut of ['happy', 'closed', 'half']) expect(eyes).not.toContain(shut);
  });

  it('for the end of a run, whoever has won', () => {
    expect([SHE_WON, SHE_JUST_WON, SHE_WAKES_UP].flat().length).toBeGreaterThan(15);
    expect(WON_WITH_TARIFF).toHaveLength(8);
  });
});

describe('her nights and her sleep', () => {
  it('has eight versions of every night, and ten of the first, because everybody hears it most', () => {
    expect(WEEK).toHaveLength(NIGHTS);
    for (const versions of WEEK.slice(1)) expect(versions).toHaveLength(8);
    expect(WEEK[0]).toHaveLength(10);
    const aboutMommy = WEEK[0].filter(({ hello }) => hello.en.includes('Mommy'));
    expect(aboutMommy.length).toBeLessThan(WEEK[0].length / 2);
  });

  it('has something new for a long time after the week', () => {
    const nights = Array.from({ length: 12 }, (_, nth) =>
      nightText({ seed: 5, night: NIGHTS + nth, again: false }),
    );
    expect(new Set(nights).size).toBe(12);
    expect(ENDLESS).toContain(nights[0]);
  });

  it('finds a seed for every wish, so that no greeting comes back too soon', () => {
    const wishes = [
      [0, 0, 0, 0, 0, 0, 0],
      [9, 7, 7, 7, 7, 7, 7],
      [6, 1, 0, 5, 2, 4, 1],
    ];
    for (const versions of wishes)
      for (const chance of [0, 0.37, 0.999999]) {
        const seed = seedThatTells(versions, chance);
        expect(seed).toBeLessThan(2 ** 31);
        versions.forEach((version, night) => {
          expect(nightText({ seed, night, again: false })).toBe(WEEK[night][version]);
        });
      }
  });

  it('tells something else each time she comes for the same night', () => {
    for (const night of [0, 2, 6])
      for (const lost of [3, 4]) {
        const attempts = [0, lost, 2 * lost].map((rounds) =>
          nightText({ seed: 12_345, night, again: rounds > 0, stats: { rounds } }),
        );
        expect(new Set(attempts).size).toBe(3);
      }
  });

  it('never uses the name of a mumble twice, because the notebook collects them', () => {
    const ids = MUMBLES.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(60);
  });

  it('talks about every subject', () => {
    expect(new Set(MUMBLES.map(({ subject }) => subject)).size).toBe(Object.keys(SUBJECTS).length);
  });

  it('keeps a few sentences for the nights with very much light', () => {
    const deep = MUMBLES.filter((mumble) => mumble.deep);
    expect(deep.length).toBeGreaterThanOrEqual(5);
    expect(deep.length).toBeLessThan(MUMBLES.length / 8);
  });

  it('repeats nothing as long as there is something new', () => {
    const idsOf = (deep: boolean): string[] => MUMBLES.filter((one) => one.deep === deep).map(({ id }) => id);
    expect([isNextOneDeep([], true), isNextOneDeep([], false)]).toEqual([true, false]);
    expect(isNextOneDeep(idsOf(true), true), 'all deep ones are told').toBe(false);
    expect(isNextOneDeep(idsOf(false), false), 'only deep ones are left').toBe(true);
    const all = MUMBLES.map(({ id }) => id);
    expect([isNextOneDeep(all, true), isNextOneDeep(all, false)]).toEqual([true, false]);
  });
});
