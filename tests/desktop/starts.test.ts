/** After a start that went wrong the program is careful: electron/starts.cjs. */
import { describe, expect, it } from 'vitest';
import { starts, type Starts } from './parts.ts';

const fresh = (): Starts => ({ starts: 0, spared: false, careful: '' });

/**
 * What the player sees, start after start. N: the usual one, C: a careful one, x: gone without a word.
 * `bad` says which of them go down when nobody is careful.
 */
function life(howMany: number, bad: (start: number) => boolean, settings = fresh(), version = '1'): string {
  let seen = '';
  for (let start = 0; start < howMany; start++) {
    const careful = starts.careful(settings, version);
    if (!careful && bad(start)) {
      seen += 'x';
      continue;
    }
    starts.fine(settings, careful);
    seen += careful ? 'C' : 'N';
  }
  return seen;
}

describe('after a start that went wrong', () => {
  it('the next one is careful, and the game never goes down twice in a row', () => {
    const settings = fresh();
    expect(life(7, () => true, settings)).toBe('xCxCCCC');
    expect(life(3, () => false, settings, '2')).toBe('NNN');
  });

  it('an accident is forgotten again', () => {
    expect(life(5, (start) => start === 0)).toBe('xCNNN');
    expect(life(4, () => false)).toBe('NNNN');
  });
});
