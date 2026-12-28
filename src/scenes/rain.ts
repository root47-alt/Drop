/** A wet night, seen from inside: clouds, rain behind the glass, drops that run down the pane. Nothing of it comes into the room. */
import { shape } from '../art/brush.ts';
import { clamp } from '../engine/ease.ts';
import { mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';

/** How it rains at this moment. `strength` goes from 0 to 1, `time` is in seconds. */
export interface Downpour {
  time: number;
  strength: number;
  colour: RGB;
}

const STREAKS = 90;
/** The painted streak, in pixels of the glass. */
const STREAK = { w: 6, h: 104 };
/** There is always some wind: so far to the left a streak gets with every pixel that it falls. */
const WIND = 0.11;
/** Every third streak falls close to the window. */
const NEAR = { speed: 1900, size: 1.05, alpha: 0.9 };
const FAR = { speed: 1350, size: 0.75, alpha: 0.55 };

const DROPS = 16;
/** Half the width of the round picture that every drop is made of. */
const DROP_MIDDLE = 32;

/** Multiples of it, cut to 0..1, never crowd together. */
const EVENLY = 0.618034;

export class Rain {
  private readonly streak: Tex;

  constructor(
    private readonly gfx: Gfx,
    private readonly drop: Tex,
    private readonly pane: { w: number; h: number },
  ) {
    this.streak = gfx.tex(paintStreak(), true);
  }

  /** They hide the moon, but not whoever stands in front of them. `glass` is always the upper left corner of the pane. */
  drawClouds(glass: Mat, colour: RGB, thickness: number): void {
    const { w, h } = this.pane;
    this.gfx.sprite(this.gfx.white, mul(glass, place(0, 0, 0, w / 2, h / 2)), {
      tint: colour,
      alpha: thickness,
    });
  }

  drawStreaks(glass: Mat, rain: Downpour): void {
    for (let nth = 0; nth < STREAKS; nth++) this.drawStreak(glass, rain, nth);
  }

  /** They come in from above the glass and leave below it. The frame hides both ends of the way. */
  private drawStreak(glass: Mat, { time, strength, colour }: Downpour, nth: number): void {
    const { speed, size, alpha } = nth % 3 === 0 ? NEAR : FAR;
    const way = this.pane.h + STREAK.h;
    const fallen = nth * 131.7 + time * speed;
    const lap = Math.floor(fallen / way);
    const y = (fallen % way) - STREAK.h;
    const column = ((nth + lap * STREAKS) * EVENLY) % 1;
    const x = column * (this.pane.w + WIND * way) - WIND * y;
    this.gfx.sprite(this.streak, mul(glass, place(x, y, Math.atan(WIND), size, size)), {
      tint: colour,
      alpha: alpha * strength,
      blend: 'add',
    });
  }

  drawDrops(glass: Mat, rain: Downpour): void {
    for (let nth = 0; nth < DROPS; nth++) this.drawDrop(glass, rain, nth);
  }

  /** It runs a little, waits, and runs on. */
  private drawDrop(glass: Mat, { time, strength, colour }: Downpour, nth: number): void {
    const { w, h } = this.pane;
    const ways = time * (0.05 + (nth % 5) * 0.02) + nth * 0.37;
    const done = ways % 1;
    const hesitation = nth % 2 === 0 ? 0 : 0.035 * Math.sin(ways * 60);
    const down = clamp(done + hesitation);
    const column = 24 + ((nth * 97.7 + Math.floor(ways) * 61) % (w - 48));
    const x = column + 5 * Math.sin(down * 22 + nth);
    const y = 20 + down * (h - 60);
    this.gfx.sprite(this.drop, mul(glass, place(x, y, 0, 0.11, 0.17, DROP_MIDDLE, DROP_MIDDLE)), {
      tint: colour,
      alpha: 0.85 * strength * Math.min(1, done * 8, (1 - done) * 8),
    });
  }
}

/** One stroke of the brush: thin above and below, widest a little under its middle. */
function paintStreak(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = STREAK.w;
  canvas.height = STREAK.h;
  const { w, h } = STREAK;
  shape(
    canvas.getContext('2d')!,
    [
      [w / 2, 0],
      [w * 0.86, h * 0.55],
      [w * 0.7, h * 0.86],
      [w / 2, h],
      [w * 0.3, h * 0.86],
      [w * 0.14, h * 0.55],
    ],
    '#fff',
    true,
  );
  return canvas;
}
