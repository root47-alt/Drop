/** How the music of the table comes apart while she gets dizzier. Only numbers: what they do to the sound is in engine/audio/loose.ts. */
import type { Looseness } from '../engine/audio/loose.ts';

/** Every piece of the table has these layers. `box` is a music box: it can carry the tune without the band. */
export const LAYERS = ['bass', 'drums', 'keys', 'pluck', 'bells', 'pad', 'hum', 'box'] as const;
export type Layer = (typeof LAYERS)[number];

export interface Playing extends Looseness {
  /** 0 silent, 1 as it was mixed. */
  level: number;
}
export type Mix = Readonly<Record<Layer, Playing>>;

const play = (level: number, { late = 0, sway = 0 }: Partial<Looseness> = {}): Playing => ({
  level,
  late,
  sway,
});
const SILENT = play(0);
const NOBODY: Mix = {
  bass: SILENT,
  drums: SILENT,
  keys: SILENT,
  pluck: SILENT,
  bells: SILENT,
  pad: SILENT,
  hum: SILENT,
  box: SILENT,
};

/** One mix for every step of her dizziness, from cool to hardly holding the cards. */
export const MIXES: readonly Mix[] = [
  // Cool: everything is tight.
  { ...NOBODY, bass: play(1), drums: play(1), keys: play(1), pluck: play(1), pad: play(0.8) },

  // Her cheeks are pink: a bell joins.
  { ...NOBODY, bass: play(1), drums: play(1), keys: play(1), pluck: play(1), pad: play(1), bells: play(1) },

  // She giggles: the drums fall behind, and she hums along.
  {
    ...NOBODY,
    bass: play(1),
    drums: play(0.9, { late: 45 }),
    keys: play(1, { sway: 5 }),
    pluck: play(0.9),
    pad: play(1),
    bells: play(1),
    hum: play(0.6),
  },

  // She sees double: the bass is gone, the keys sway, the drums stumble after them.
  {
    ...NOBODY,
    drums: play(0.6, { late: 75, sway: 20 }),
    keys: play(1, { sway: 30 }),
    pluck: play(0.5, { late: 20, sway: 12 }),
    pad: play(1, { sway: 16 }),
    bells: play(1),
    hum: play(0.85, { sway: 6 }),
  },

  // Nearly out: a music box and her humming, a little out of tune with each other.
  { ...NOBODY, box: play(1, { sway: 10 }), hum: play(1, { sway: 14 }) },
];

export function mixFor(dizzy: number): Mix {
  return MIXES[Math.max(0, Math.min(MIXES.length - 1, dizzy))];
}

/** She has her fingers in her ears and hums along with the band, however cool she is. */
export function withHerHum(mix: Mix): Mix {
  return { ...mix, hum: { ...mix.hum, level: 1 } };
}

/** The light is gone, and so is the band. Only the bass goes on, on tiptoe, and she hums to herself. */
export function onTiptoe({ bass, box, hum, pad }: Mix): Mix {
  return {
    ...{ ...NOBODY, box },
    bass: { ...bass, level: 0.7 * bass.level },
    pad: { ...pad, level: 0.4 * pad.level },
    hum: { ...hum, level: Math.max(0.8, hum.level) },
  };
}

/** She is cornered and tries to look as if nothing were the matter. The band knows better: only somebody plucks a string, and she hums. */
export function heldBreath({ box, hum, pluck }: Mix): Mix {
  return {
    ...NOBODY,
    pluck: { ...pluck, level: 0.75 * pluck.level },
    box: { ...box, level: 0.5 * box.level },
    hum: { ...hum, level: Math.max(0.6, hum.level) },
  };
}

/** When a run is lost, one lamp after the other goes out, and the band leaves in this order. Nobody can switch off her humming. */
export const LEAVING: readonly Layer[] = ['drums', 'pluck', 'keys', 'bells', 'pad', 'box', 'bass'];

/** Only the levels, as the mixer wants them. */
export function levelsOf(mix: Mix): Record<Layer, number> {
  return Object.fromEntries(LAYERS.map((layer) => [layer, mix[layer].level])) as Record<Layer, number>;
}
