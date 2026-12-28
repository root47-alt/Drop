/**
 * The mouth that somebody has drawn for her. It stays their drawing, but it bends with her mood like a rubber band:
 * the corners rise when she laughs and sink when she sulks.
 */
import type { MouthShape } from '../content/types.ts';
import type { P3 } from './brush.ts';
import type { Strokes } from './face.ts';

/** What a mood does to the drawing. Whatever is not named stays as it was drawn. */
interface Bend {
  /** So many times as wide and as high. */
  wide?: number;
  tall?: number;
  /** So far its corners rise, in units of her drawing. */
  up?: number;
  /** One corner is higher than the other. */
  turn?: number;
  /** So much it trembles. */
  wave?: number;
}

const BENDS: Partial<Record<MouthShape, Bend>> = {
  grin: { wide: 1.12, up: 6 },
  laugh: { wide: 1.1, tall: 1.15, up: 7 },
  smirk: { up: 2, turn: -0.12 },
  open: { wide: 0.95, tall: 1.15 },
  hey: { wide: 0.92, tall: 1.12 },
  pout: { wide: 0.82, up: -11 },
  flat: { tall: 0.8, up: -5 },
  wobble: { up: -6, wave: 1.7 },
  dizzy: { turn: 0.06, wave: 2.4 },
  kiss: { wide: 0.72 },
};

/** A dot has no corners: even the smallest mouth bends as if it were so wide. */
const NARROWEST = 30;
/** The middle of the mouth sinks a little when its corners rise. */
const LEVEL = 0.4;

export function withHerMood(drawn: Strokes, shape: MouthShape, seed = 0): Strokes {
  const bend = BENDS[shape];
  if (!bend) return drawn;
  const { wide = 1, tall = 1, up = 0, turn = 0, wave = 0 } = bend;
  const across = reach(drawn, 0);
  const down = reach(drawn, 1);
  const half = Math.max(NARROWEST, across.size) / 2;
  return drawn.map((stroke) =>
    stroke.map(([x, y, width]): P3 => {
      const dx = x - across.middle;
      const corner = (dx / half) ** 2;
      const rise = up * (corner - LEVEL) - turn * dx - wave * Math.sin(x * 0.33 + seed);
      return [across.middle + dx * wide, down.middle + (y - down.middle) * tall - rise, width];
    }),
  );
}

/** How far a drawing reaches across (0) or down (1), and where its middle is. */
export function reach(drawn: Strokes, axis: 0 | 1): { size: number; middle: number } {
  const all = drawn.flatMap((stroke) => stroke.map((point) => point[axis]));
  const [least, most] = [Math.min(...all), Math.max(...all)];
  return { size: most - least, middle: (least + most) / 2 };
}
