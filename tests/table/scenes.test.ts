/** Who sees how she comes in, and how it ends. And who only wants to play. */
import { describe, expect, it, vi } from 'vitest';
import { FIRST_PLAN } from '../../src/rules/profile.ts';
import { newRun } from '../../src/rules/run.ts';
import { readSave } from '../../src/savefile.ts';
import { wantsScenes } from '../../src/table/scenes.ts';

/** Somebody who has never played. */
vi.stubGlobal('window', { __bridge: { load: () => null } });
const { settings } = readSave();

const week = newRun(1, FIRST_PLAN);
const cards = newRun(1, { ...FIRST_PLAN, justCards: true });

describe('the scenes', () => {
  it('are there for everybody at first', () => {
    expect(wantsScenes(week, settings)).toBe(true);
  });

  it('are not there in a run with just cards', () => {
    expect(wantsScenes(cards, settings)).toBe(false);
  });

  it('can be switched off from the very first night', () => {
    expect(wantsScenes(week, { ...settings, scenes: false })).toBe(false);
  });
});
