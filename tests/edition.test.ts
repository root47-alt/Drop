/** What there is to find in the free demo, and in the full game. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEEDS_OF_THE_DEMO, ENDINGS_OF_THE_DEMO, NIGHTS_OF_THE_DEMO } from '../src/content/demo.ts';
import { DEED_IDS, deedKind, type DeedId } from '../src/rules/deeds.ts';
import { ENDING_IDS, endingKind } from '../src/rules/endings.ts';
import { SURPRISES } from '../src/rules/goals.ts';
import { LAMP_IDS } from '../src/rules/lamps.ts';
import { NIGHTS } from '../src/rules/night.ts';
import { openedBy } from '../src/rules/profile.ts';
import { STRING_IDS } from '../src/rules/strings.ts';
import { rulesPerNight } from '../src/rules/tariffs.ts';

/** The lists as they are in one of the two builds. */
async function edition(mode: 'demo' | 'production') {
  vi.stubEnv('MODE', mode);
  vi.resetModules();
  return import('../src/edition.ts');
}

const isMissing = (id: DeedId): boolean => !DEEDS_OF_THE_DEMO.includes(id);

describe('the deeds of the demo', () => {
  it('are all but seven', () => {
    expect(new Set(DEEDS_OF_THE_DEMO).size).toBe(DEEDS_OF_THE_DEMO.length);
    const missing: DeedId[] = [
      ...(['lastNight', 'dared', 'manyJackpots', 'collector', 'win', 'manyNights', 'hardTariff'] as const),
    ];
    expect(DEED_IDS.filter(isMissing)).toEqual(missing);
  });

  it('need no later night', () => {
    expect(NIGHTS_OF_THE_DEMO).toBeLessThan(NIGHTS);
    expect(deedKind('halfway').goal).toBe(NIGHTS_OF_THE_DEMO);
    expect(deedKind('lastNight').goal).toBeGreaterThan(NIGHTS_OF_THE_DEMO);
    // She writes notes for the third and the fourth night only. That is why `dared` is missing.
    const nights = Array.from({ length: NIGHTS_OF_THE_DEMO }, (_, night) => night);
    const nightsWithNotes = nights.filter((night) => rulesPerNight(1, night) > 0);
    expect(nightsWithNotes.length).toBeLessThan(deedKind('dared').goal);
  });

  it('have everything among them that bad luck can bring: that always counts', () => {
    expect(SURPRISES.filter(isMissing)).toEqual([]);
  });
});

describe('the endings of the demo', () => {
  it('are those of a lost run, but for the one of the last night', () => {
    const lost = ENDING_IDS.filter((id) => endingKind(id).after === 'lost');
    expect(lost.filter((id) => !ENDINGS_OF_THE_DEMO.includes(id))).toEqual(['sleep']);
    expect(ENDINGS_OF_THE_DEMO.every((id) => lost.includes(id))).toBe(true);
  });
});

describe('what there is to find', () => {
  beforeEach(() => vi.unstubAllEnvs());
  afterEach(() => vi.unstubAllEnvs());

  it('is everything in the full game', async () => {
    const { DEEDS_HERE, LAMPS_HERE, STRINGS_HERE, ENDINGS_HERE } = await edition('production');
    expect(DEEDS_HERE).toEqual(DEED_IDS);
    expect(LAMPS_HERE).toEqual(LAMP_IDS);
    expect(STRINGS_HERE).toEqual(STRING_IDS);
    expect(ENDINGS_HERE).toEqual(ENDING_IDS);
  });

  it('is in the demo what was there from the start, and what can be opened there', async () => {
    const { DEEDS_HERE, LAMPS_HERE, STRINGS_HERE, ENDINGS_HERE } = await edition('demo');
    expect(DEEDS_HERE).toEqual(DEEDS_OF_THE_DEMO);
    expect(ENDINGS_HERE).toEqual(ENDINGS_OF_THE_DEMO);
    const brought = DEED_IDS.filter(isMissing).map(openedBy);
    expect(LAMP_IDS.filter((id) => !LAMPS_HERE.includes(id)).sort()).toEqual(
      brought.flatMap(({ lamps }) => lamps).sort(),
    );
    expect(STRING_IDS.filter((id) => !STRINGS_HERE.includes(id)).sort()).toEqual(
      brought.flatMap(({ strings }) => strings).sort(),
    );
    expect(brought.flatMap(({ tricks }) => tricks)).toEqual([]);
  });
});
