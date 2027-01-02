/** Small mathematics for everything that moves. */
export type Ease = (t: number) => number;

export const outQuad: Ease = (t) => 1 - (1 - t) * (1 - t);
export const inOutQuad: Ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
export const inCubic: Ease = (t) => t ** 3;
export const outCubic: Ease = (t) => 1 - (1 - t) ** 3;
/** Shoots a little over the goal and comes back. */
export const outBack: Ease = (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;

export const clamp = (value: number, low = 0, high = 1): number =>
  value < low ? low : value > high ? high : value;

/** From `a` (t = 0) to `b` (t = 1). */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** 0 up to `from`, 1 from `to` on, and a soft rise between them. */
export function smooth(from: number, to: number, value: number): number {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** Moves `a` toward `b` and closes half of the gap every `half` seconds, however many pictures a second the game makes. */
export const damp = (a: number, b: number, half: number, dt: number): number =>
  b + (a - b) * 2 ** (-dt / Math.max(1e-4, half));

/** A longer step than this would throw a stiff spring out of the window. */
const LONGEST_STEP = 0.05;

/** A damped spring. `k`: how stiff (about 60 to 400), `z`: how soon it comes to rest (1 = it never overshoots). */
export class Spring {
  /** How fast it is, in units a second. */
  v = 0;

  constructor(
    public x = 0,
    public to = x,
    public k = 170,
    public z = 0.6,
  ) {}

  step(dt: number): number {
    // Two half steps keep a stiff spring stable when a picture takes long.
    const half = Math.min(dt, LONGEST_STEP) / 2;
    const friction = 2 * this.z * Math.sqrt(this.k);
    for (let i = 0; i < 2; i++) {
      this.v += (this.k * (this.to - this.x) - friction * this.v) * half;
      this.x += this.v * half;
    }
    return this.x;
  }

  kick(speed: number): void {
    this.v += speed;
  }

  /** There at once, and at rest. */
  snap(x: number): void {
    this.x = this.to = x;
    this.v = 0;
  }
}
