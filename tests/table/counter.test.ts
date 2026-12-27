import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { frontPage, POSTS } from '../../src/content/newspaper.ts';
import { NIGHTS } from '../../src/rules/night.ts';
import { TRICK_IDS } from '../../src/rules/tricks.ts';

const art = join(import.meta.dirname, '../../public/art');

describe("the things on Watt's counter", () => {
  it('has a painting for every trick, and no painting too many', () => {
    const painted = readdirSync(join(art, 'tricks')).map((file) => file.replace('.webp', ''));
    expect(painted.sort()).toEqual([...TRICK_IDS].sort());
  });

  it('has a photo for every front page', () => {
    for (const { photo } of POSTS) expect(existsSync(join(art, 'post', `${photo}.webp`)), photo).toBe(true);
  });

  it('never prints the same photo twice in one run', () => {
    for (const seed of [0, 7, 2 ** 31 - 1]) {
      const week = Array.from({ length: NIGHTS }, (_, night) => frontPage(seed, night));
      expect(new Set(week).size).toBe(NIGHTS);
    }
  });
});
