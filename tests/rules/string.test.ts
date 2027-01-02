/** In which order the lamps hang on the string: where a new one goes, and what happens when somebody carries one along. */
import { describe, expect, it } from 'vitest';
import type { LampId } from '../../src/rules/lamps.ts';
import type { Run } from '../../src/rules/model.ts';
import { play } from '../../src/rules/run.ts';
import { socketFor } from '../../src/rules/shop.ts';
import { orderWith } from '../../src/rules/sockets.ts';
import { tableWith } from './table.ts';

const onTheString = ({ sockets }: Run): (LampId | null)[] => sockets.map((lamp) => lamp && lamp.id);

/** The string after somebody has carried the lamp in the socket `from` to the socket `to`. */
function carried(lamps: (LampId | null)[], from: number, to: number): (LampId | null)[] {
  const run = tableWith(lamps);
  const order = orderWith(run.sockets, from, to);
  play(run, { do: 'arrange', order });
  return onTheString(run).slice(0, lamps.length);
}

describe('carrying a lamp along the string', () => {
  it('the others move on by one and keep their order', () => {
    expect(carried(['red', 'rose', 'mint', 'candle'], 3, 0)).toEqual(['candle', 'red', 'rose', 'mint']);
    expect(carried(['candle', 'red', 'rose', 'mint'], 0, 2)).toEqual(['red', 'rose', 'candle', 'mint']);
  });

  it('a free socket takes it, and nobody else has to move', () => {
    expect(carried(['red', 'rose', null, 'mint'], 0, 2)).toEqual([null, 'rose', 'red', 'mint']);
  });

  it('whoever makes room only moves as far as the next free socket', () => {
    expect(carried(['red', null, 'rose', 'mint'], 3, 0)).toEqual(['mint', 'red', 'rose', null]);
  });

  it('back in its own socket, everything is as before', () => {
    expect(carried(['red', null, 'rose', 'mint'], 2, 2)).toEqual(['red', null, 'rose', 'mint']);
  });

  it('a lamp takes along what it has collected', () => {
    const run = tableWith(['grow', 'red']);
    run.sockets[0]!.grown = 12;
    play(run, { do: 'arrange', order: orderWith(run.sockets, 0, 1) });
    expect(run.sockets[1]).toMatchObject({ id: 'grow', grown: 12 });
  });
});

describe('where a new lamp hangs by itself', () => {
  const string = ['red', null, 'rose', null, null] as const;

  it('what adds something takes the first free socket', () => {
    expect(socketFor(tableWith([...string]), 'toast')).toBe(1);
  });

  it('what multiplies hangs behind everything that will be added later', () => {
    const run = tableWith([...string]);
    const last = run.sockets.length - 1;
    expect(socketFor(run, 'candle')).toBe(last);
    run.sockets[last] = { id: 'candle', dark: false, grown: 4 };
    expect(socketFor(run, 'siren')).toBe(last - 1);
  });

  it('a full string has no room for anything', () => {
    const run = tableWith(['red']);
    run.sockets = run.sockets.map(() => ({ id: 'red', dark: false, grown: 0 }));
    expect([socketFor(run, 'toast'), socketFor(run, 'candle')]).toEqual([null, null]);
  });
});
