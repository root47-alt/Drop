export type Ease = (t: number) => number;
export const linear: Ease = (t) => t;
export const inQuad: Ease = (t) => t * t;
export const outQuad: Ease = (t) => 1 - (1 - t) * (1 - t);
export const inOutQuad: Ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
export const inCubic: Ease = (t) => t ** 3;
export const outCubic: Ease = (t) => 1 - (1 - t) ** 3;
export const inOutCubic: Ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const outExpo: Ease = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
export const inExpo: Ease = (t) => (t <= 0 ? 0 : 2 ** (10 * t - 10));
export const outBack: Ease = (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
export const inBack: Ease = (t) => 2.70158 * t ** 3 - 1.70158 * t * t;
export const outElastic: Ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1);
export const outBounce: Ease = (t) => {
  const n = 7.5625, d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};

export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Frame-rate independent approach: moves `a` toward `b`, closing half the gap every `half` seconds. */
export const damp = (a: number, b: number, half: number, dt: number): number => b + (a - b) * 2 ** (-dt / Math.max(1e-4, half));

/** Damped spring. k: stiffness (about 60 to 400), z: damping ratio (1 = no overshoot). */
export class Spring {
  v = 0;
  constructor(public x = 0, public to = x, public k = 170, public z = 0.6) {}
  step(dt: number): number {
    // Two half steps keep stiff springs stable when a frame takes long.
    const h = Math.min(dt, 0.05) / 2, c = 2 * this.z * Math.sqrt(this.k);
    for (let i = 0; i < 2; i++) { this.v += (this.k * (this.to - this.x) - c * this.v) * h; this.x += this.v * h; }
    return this.x;
  }
  kick(v: number): void { this.v += v; }
  snap(x: number): void { this.x = this.to = x; this.v = 0; }
}
