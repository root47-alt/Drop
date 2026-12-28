/** What somebody has earned and drawn must survive every update, also what the testers of the first version have. */
import { describe, expect, it, vi } from 'vitest';
import { newProfile } from '../src/rules/profile.ts';
import { newRun } from '../src/rules/run.ts';
import { layAside } from '../src/rules/waiting.ts';
import { readSave, writeSave } from '../src/savefile.ts';

/** The disk of the desktop program. */
const disk = new Map<string, string>();
vi.stubGlobal('window', {
  __bridge: {
    load: (name: string) => disk.get(name) ?? null,
    save: (name: string, file: string) => disk.set(name, file),
  },
});
const onTheDisk = (file: unknown): void => void disk.set('save', JSON.stringify(file));

const SMILE = [
  [
    [10, 20, 9],
    [40, 34, 12],
    [70, 20, 9],
  ],
];

/** The first version of the game was a story week, and it wrote these into the same file. */
const OF_THE_STORY_WEEK = {
  run: { night: 3, hand: 1 },
  nights: [0, 1, 2],
  open: null,
  endings: ['goodnight'],
  done: ['first-win'],
  truths: ['moon'],
  dares: ['hum'],
  best: 4,
  weeks: 2,
  name: 'Robin',
  was: {},
  n: { hands: 40 },
};

describe('the save file', () => {
  it('begins empty, and a file of another kind counts as none', () => {
    onTheDisk({ v: 2, mouths: [SMILE] });
    const data = readSave();
    expect(data).toMatchObject({
      v: 1,
      table: null,
      waiting: null,
      mouths: [],
      worn: null,
      photos: {},
      taught: [],
    });
    expect(data.profile.runs).toBe(0);
  });

  it('comes back as it was written', () => {
    const data = readSave();
    data.table = newRun(8);
    const { waiting } = layAside(newProfile(), newRun(9));
    data.waiting = { ...waiting, worn: { mouth: SMILE as never, forGood: false } };
    data.mouths.push(SMILE as never);
    data.settings.lang = 'es';
    writeSave(data);
    expect(readSave()).toEqual(JSON.parse(JSON.stringify(data)));
  });

  it('of the story week keeps everything that the game still knows, and nothing else', () => {
    const data = readSave();
    const kept = {
      table: JSON.parse(JSON.stringify(newRun(8))),
      profile: { ...data.profile, runs: 12, endings: ['moonrise'] },
      mouths: [SMILE],
      worn: { mouth: SMILE, forGood: true },
      photos: { goodnight: SMILE },
      taught: ['visit.0', 'lesson.switch'],
      bags: { 'title.hello': [2, 0] },
    };
    onTheDisk({
      v: 1,
      ...OF_THE_STORY_WEEK,
      ...kept,
      settings: { ...data.settings, hold: 0.6, music: 0.2 },
    });
    expect(readSave()).toEqual({
      v: 1,
      ...kept,
      waiting: null,
      settings: { ...data.settings, music: 0.2 },
    });
  });
});
