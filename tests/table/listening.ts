/** Helps the tests to listen to the table: a mixer that only writes down what it was asked for. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { vi } from 'vitest';
import type { Manifest, SfxOpt, Sound } from '../../src/engine/audio.ts';
import { TableSounds } from '../../src/table/sounds.ts';

export type Effect = [name: string, options: SfxOpt];

export const manifest = JSON.parse(
  readFileSync(join(import.meta.dirname, '../../public/audio/manifest.json'), 'utf8'),
) as Manifest;

export function listen(run = { night: 0, again: false }) {
  const effects: Effect[] = [];
  const hums: string[] = [];
  const places: (string | null)[] = [];
  const music: (string | null)[] = [];
  const doors: (number | undefined)[] = [];
  const spins: number[] = [];
  const prepared: string[] = [];
  const ignored = () => {};
  const mixer = {
    sfx: (name: string, options: SfxOpt = {}) => void effects.push([name, options]),
    hum: (mood: string) => void hums.push(mood),
    music(name: string | null, _layers?: object, _fade?: number, door?: number) {
      music.push(name);
      if (name) doors.push(door);
    },
    ambience: (name: string | null) => void places.push(name),
    spin: (speed: number) => void spins.push(speed),
    loosen: ignored,
    prepare: (name: string) => void prepared.push(name),
    duck: ignored,
    muffle: ignored,
    hush: ignored,
  };
  const sounds = new TableSounds(mixer as unknown as Sound, run);
  return { sounds, effects, hums, places, music, doors, spins, prepared };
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
