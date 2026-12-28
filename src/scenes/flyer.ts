/**
 * Lumi from far away and from behind, on her way to the moon.
 * Her body, her legs and the arm with which she waves are pictures (public/art/lumi/fly_*.webp), and the wings are her own.
 * All of them have the places that they have in her master drawing.
 */
import { texture } from '../art/load.ts';
import { MID, type Lumi } from '../art/lumi.ts';
import { lerp, smooth } from '../engine/ease.ts';
import { mul, place, type Draw, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';

interface Parts {
  body: Tex;
  legs: Tex;
  arm: Tex;
}

/** The upper left corner of the picture of her body. */
const CORNER = { x: 146, y: -80 } as const;
/** She turns around this height. */
const MIDDLE = 640;
/** Where the two wings begin, how far from the middle, and how large they are. */
const WINGS = { y: 596, aside: 34, size: 1.34 } as const;
/** The light of the moon, and what is left of her in front of it. It shines through her wings a little. */
const MOONLIGHT: { body: RGB; wings: RGB } = { body: [0.42, 0.5, 0.92], wings: [0.47, 0.56, 1.03] };
const DARK: { body: RGB; wings: RGB } = { body: [0.02, 0.025, 0.09], wings: [0.08, 0.11, 0.33] };
const SHADOW: { body: RGB; wings: RGB } = { body: [0.32, 0.34, 0.46], wings: [0.54, 0.56, 0.68] };

/** How she is on her way just now. */
interface Flight {
  /** 0 at your window, 1 a crumb in front of the moon. */
  flown: number;
  moon: { x: number; y: number };
  /** Seconds, for her wings and the hand that waves. */
  time: number;
  alpha: number;
  /** Only her shadow: it lies over the haze of the moonlight, which would make her pale otherwise. */
  isShadow: boolean;
}

export class Flyer {
  private parts: Parts | null = null;
  private isLoading = false;

  constructor(
    private readonly gfx: Gfx,
    private readonly lumi: Lumi,
  ) {}

  draw(camera: Mat, flight: Flight): void {
    if (!this.parts) return void this.load();
    const { body, legs, arm } = this.parts;
    const { flown, moon, time } = flight;
    const far = smooth(0.36, 0.6, flown);
    const beat = time * lerp(1.7, 2.7, far) * Math.PI * 2;
    const up = Math.sin(beat);
    const looks = this.looks(flight, far);
    // The body hangs from the wings: they go down, it goes up.
    const her = mul(placeInTheSky(camera, flown, moon), place(0, -up * 16));
    const swing = 0.07 * Math.sin(beat * 0.5 + 1) - up * 0.02;
    const wave = 0.02 + 0.2 * Math.sin(time * 9);
    this.gfx.sprite(legs, mul(her, place(566, 1106, swing, 1, 1, 566 - CORNER.x, 40)), looks.body);
    this.gfx.sprite(body, mul(her, place(CORNER.x, CORNER.y)), looks.body);
    this.gfx.sprite(arm, mul(her, place(806, 560, wave, 1.12, 1.16, 90, 420)), looks.body);
    this.drawWings(her, beat, looks.wings);
  }

  /** Nobody needs these pictures before she flies for the first time. */
  private async load(): Promise<void> {
    if (this.isLoading) return;
    this.isLoading = true;
    const load = (part: string): Promise<Tex> => texture(this.gfx, `lumi/fly_${part}.webp`);
    const [body, legs, arm] = await Promise.all([load('body'), load('legs'), load('arm')]);
    this.parts = { body, legs, arm };
  }

  private looks({ alpha, isShadow }: Flight, far: number): { body: Draw; wings: Draw } {
    if (isShadow) {
      const shadow = (color: RGB): Draw => ({ flat: { color, k: 1 }, alpha: alpha * far, blend: 'multiply' });
      return { body: shadow(SHADOW.body), wings: shadow(SHADOW.wings) };
    }
    const dark = lerp(0.24, 0.9, far);
    const rims = far < 1 ? [{ x: -4, y: -5, color: [0.75, 0.85, 1] as RGB, k: 1.2 * (1 - far) }] : [];
    return {
      body: { tint: MOONLIGHT.body, flat: { color: DARK.body, k: dark }, alpha, rims },
      wings: { tint: MOONLIGHT.wings, flat: { color: DARK.wings, k: dark * 0.8 }, alpha, rims },
    };
  }

  private drawWings(her: Mat, beat: number, look: Draw): void {
    const { rig, tex } = this.lumi;
    const { px = 0, py = 0, w, h } = rig.wing;
    const up = Math.sin(beat);
    const open = 0.7 + 0.34 * up;
    const tilt = -0.02 + 0.3 * Math.sin(beat - 0.5);
    const drawing = place(-px, -py, 0, w / tex.wing.w, h / tex.wing.h);
    for (const side of [-1, 1]) {
      const { size } = WINGS;
      const root = place(MID.x + side * WINGS.aside, WINGS.y, side * tilt, side * open * size, size * (1.04 - 0.05 * up)); // prettier-ignore
      this.gfx.sprite(tex.wing, mul(her, mul(root, drawing)), look);
    }
  }
}

/** Out of the window and up, smaller and smaller, and never in a straight line. */
function placeInTheSky(camera: Mat, flown: number, moon: Flight['moon']): Mat {
  const left = 1 - flown;
  const x = moon.x + 12 + 128 * Math.sin(flown * 7.4) * left ** 1.35;
  const y = lerp(690, moon.y + 12, 1 - left ** 2.1);
  const turn = 0.15 * Math.cos(flown * 7.4) * left ** 1.2;
  const size = 0.66 * 0.034 ** (flown ** 0.82);
  return mul(camera, place(x, y, turn, size, size, MID.x, MIDDLE));
}
