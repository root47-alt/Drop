/** The start option for the people who check the game at Steam: everything is open, and nothing of it touches the player's own save. */
import { afterAll, describe, expect, it, vi } from 'vitest';
import { everythingOpen } from '../src/allnights.ts';
import { endingOf, isTimeToKnock } from '../src/rules/endings.ts';
import { completeProfile, hardestOpenTariff } from '../src/rules/profile.ts';
import { choices } from '../src/rules/run.ts';
import { playable } from '../src/rules/saved.ts';
import { HARDEST_TARIFF } from '../src/rules/tariffs.ts';

describe('with --all-nights', () => {
  const { profile, table } = everythingOpen();
  const run = table!;

  it('everything is open, and nothing that the game no longer knows', () => {
    expect(completeProfile(profile)).toEqual(profile);
    expect(hardestOpenTariff(profile)).toBe(HARDEST_TARIFF);
  });

  it('a run waits on the fifth night, and it can be played', () => {
    expect(playable(run)).toEqual(run);
    expect(run).toMatchObject({ night: 4, phase: 'card' });
    expect(choices(run)).not.toHaveLength(0);
  });

  it('this run ends with a picture that is new, and nobody knocks at the title', () => {
    const won = { ...run, night: 6, phase: 'won' as const };
    expect(profile.endings).not.toContain(endingOf(won, profile));
    expect(isTimeToKnock(profile.endings)).toBe(false);
  });
});

describe("the player's own save", () => {
  const disk = new Map([['save', JSON.stringify({ v: 1, settings: { lang: 'es' }, mouths: [] })]]);
  const before = disk.get('save');
  vi.stubGlobal('window', {
    __bridge: {
      load: (name: string) => disk.get(name) ?? null,
      save: (name: string, file: string) => disk.set(name, file),
    },
  });
  afterAll(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('lends its settings, and nothing is written into it', async () => {
    vi.stubGlobal('location', { search: '?all' });
    vi.resetModules();
    const { readSave, writeSave } = await import('../src/savefile.ts');
    const data = readSave();
    expect(data.settings.lang).toBe('es');
    expect(data.table?.night).toBe(4);
    writeSave(data);
    expect(disk.get('save')).toBe(before);
  });
});
