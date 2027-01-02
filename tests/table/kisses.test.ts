import { describe, expect, test } from 'vitest';
import { tr } from '../../src/engine/i18n.ts';
import type { LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { newRun } from '../../src/rules/run.ts';
import { newLamp } from '../../src/rules/shop.ts';
import { kissOn, whatTheGlassWouldDo } from '../../src/table/kisses.ts';

/** A string with these lamps. She has kissed the first one. */
function stringOf(...lamps: LampId[]): Run {
  const run = newRun(7);
  run.sockets.fill(null);
  lamps.forEach((id, socket) => (run.sockets[socket] = newLamp(id)));
  run.table.kissed = [0];
  return run;
}

describe('the paper of a lamp that she has kissed', () => {
  test('while you hold the Blackout, it says that you can give the lamp away', () => {
    const run = stringOf('rose', 'mint');
    run.phase = 'word';
    expect(kissOn(run, 0)).toBe('You can give it to her now, for good.');
    expect(kissOn(run, 1)).toBe('');
    run.table.magic.honest = true; // One is enough until your next card.
    expect(kissOn(run, 0)).toContain('works twice');
  });

  test('it says what the kiss brings, and what it can cost', () => {
    expect(kissOn(stringOf('rose'), 0)).toBe(
      'With her kiss it works twice. If you lose the round, it goes out for tonight.',
    );
  });

  test('two lamps let a pair count more often, and there the paper says how often in the end', () => {
    expect(kissOn(stringOf('toast'), 0)).toContain('the fourth pair counts 5 times');
    expect(kissOn(stringOf('toast', 'heart'), 0)).toContain('the fourth pair counts 7 times');
    expect(kissOn(stringOf('cuckoo'), 0)).toContain('every third pair counts 3 times');
  });

  test('a heart bulb makes it three times', () => {
    expect(kissOn(stringOf('rose', 'heart'), 0)).toContain('three times');
  });

  test('with a safety bulb on the string no lamp goes out, so the paper does not say so', () => {
    expect(kissOn(stringOf('rose', 'fuse'), 0)).toBe('With her kiss it works twice.');
  });

  test('before you pay for the glass, it says what the lamp would do under it, and changes nothing', () => {
    const run = stringOf('rose', 'heart', 'fuse');
    expect(tr(whatTheGlassWouldDo(run, 0))).toContain('works three times');
    expect(tr(whatTheGlassWouldDo(stringOf('rose'), 0))).toContain('works twice');
    expect(run.sockets[0]!.underGlass).toBeFalsy();
  });

  test('under glass the kiss stays, and nothing about it can cost anything', () => {
    const run = stringOf('rose', 'mint');
    run.sockets[1]!.underGlass = true;
    expect(kissOn(run, 1)).toBe('Under glass: works twice, and she can never take it.');
    const withHeart = stringOf('rose', 'mint', 'heart');
    withHeart.sockets[1]!.underGlass = true;
    expect(kissOn(withHeart, 1)).toContain('three times');
    expect(kissOn(withHeart, 1)).not.toContain('goes out');
  });

  test('other lamps, and one that is out, have nothing to say about it', () => {
    const run = stringOf('rose', 'mint');
    expect(kissOn(run, 1)).toBe('');
    run.sockets[0]!.dark = true;
    expect(kissOn(run, 0)).toBe('');
  });
});
