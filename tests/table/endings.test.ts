/** Everything that the fourteen last pictures need is there: a missing sound or picture shows itself only in the game. */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ENDING_WORDS } from '../../src/content/endinglines.ts';
import { ENDING_IDS } from '../../src/rules/endings.ts';
import { manifest } from './listening.ts';

const PICTURES = join(import.meta.dirname, '../../public/art/end');

describe.each(ENDING_IDS)('the ending %s', (id) => {
  const { lines, music } = ENDING_WORDS[id];

  it('has its picture', () => {
    expect(existsSync(join(PICTURES, `${id}.webp`))).toBe(true);
  });

  it('has its music and its sounds', () => {
    const sounds = lines.flatMap(({ sound }) => sound ?? []);
    expect(Object.keys(manifest.music)).toContain(music);
    for (const sound of sounds) expect(Object.keys(manifest.sfx)).toContain(sound);
  });
});
