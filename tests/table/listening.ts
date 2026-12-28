/** Helps the tests to listen to the table: a mixer that only writes down what it was asked for. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { vi } from 'vitest';
import type { Manifest, SfxOpt, Sound } from '../../src/engine/audio.ts';
import type { RunInSound } from '../../src/table/hersounds.ts';
import { TableSounds } from '../../src/table/sounds.ts';

export type Effect = [name: string, options: SfxOpt];

export const manifest = JSON.parse(
  readFileSync(join(import.meta.dirname, '../../public/audio/manifest.json'), 'utf8'),
) as Manifest;

/** The first night, and nothing special about it. */
export const plainNight = (): RunInSound => ({ night: 0, again: false, tonight: [], inARow: 0 });

export function listen(run = plainNight()) {
  const effects: Effect[] = [];
  const hums: string[] = [];
  const places: (string | null)[] = [];
  const music: (string | null)[] = [];
  const mixes: Record<string, number>[] = [];
  const doors: (number | undefined)[] = [];
  const spins: number[] = [];
  const prepared: string[] = [];
  const hushed: string[] = [];
  const muffled: [how: number, afterSeconds: number][] = [];
  const ducked: number[] = [];
  const changed: [layer: string, level: number][] = [];
  const ignored = () => {};
  const mixer = {
    sfx: (name: string, options: SfxOpt = {}) => void effects.push([name, options]),
    hum: (mood: string) => void hums.push(mood),
    music(name: string | null, layers: Record<string, number> = {}, _fade?: number, door?: number) {
      music.push(name);
      mixes.push(layers);
      if (name) doors.push(door);
    },
    ambience: (name: string | null) => void places.push(name),
    spin: (speed: number) => void spins.push(speed),
    layer: (name: string, level: number) => void changed.push([name, level]),
    loosen: ignored,
    prepare: (name: string) => void prepared.push(name),
    preload: async () => {},
    duck: (level: number) => void ducked.push(level),
    muffle: (how: number, _seconds?: number, wait = 0) => void muffled.push([how, wait]),
    hush: (name: string) => void hushed.push(name),
  };
  const sounds = new TableSounds(mixer as unknown as Sound, run);
  return {
    ...{ sounds, effects, hums, places, music, mixes, doors, spins },
    ...{ prepared, hushed, muffled, ducked, changed },
  };
}

/** The same table for somebody who takes his time: half a second passes after everything that happens. Needs `vi.useFakeTimers()`. */
export function calmly(sounds: TableSounds): TableSounds {
  return new Proxy(sounds, {
    get(table, name) {
      const method = Reflect.get(table, name) as (...args: unknown[]) => void;
      return (...args: unknown[]) => {
        method.apply(table, args);
        vi.advanceTimersByTime(500);
      };
    },
  });
}

export const only = (wanted: string, effects: Effect[]): SfxOpt[] =>
  effects.filter(([name]) => name === wanted).map(([, options]) => options);
