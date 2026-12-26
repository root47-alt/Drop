/** Small seeded generator (sfc32). State is plain numbers so a run can be saved and replayed exactly. */
export type RngState = [number, number, number, number];
export class Rng {
  s: RngState;
  constructor(seed: number | RngState) {
    if (typeof seed !== 'number') { this.s = [...seed]; return; }
    let h = seed >>> 0;
    const next = () => { h = (h + 0x9e3779b9) | 0; let t = h ^ (h >>> 16); t = Math.imul(t, 0x21f0aaad); t ^= t >>> 15; t = Math.imul(t, 0x735a2d97); return (t ^ (t >>> 15)) >>> 0; };
    this.s = [next(), next(), next(), 1];
    for (let i = 0; i < 12; i++) this.next();
  }
  next(): number {
    const s = this.s;
    const t = (((s[0] + s[1]) | 0) + s[3]) | 0;
    s[3] = (s[3] + 1) | 0;
    s[0] = s[1] ^ (s[1] >>> 9);
    s[1] = (s[2] + (s[2] << 3)) | 0;
    s[2] = (s[2] << 21) | (s[2] >>> 11);
    s[2] = (s[2] + t) | 0;
    return (t >>> 0) / 4294967296;
  }
  /** Integer in [0, n). */
  int(n: number): number { return Math.floor(this.next() * n); }
  range(a: number, b: number): number { return a + this.next() * (b - a); }
  chance(p: number): boolean { return this.next() < p; }
  pick<T>(a: readonly T[]): T { return a[this.int(a.length)]; }
  weighted<T>(a: readonly T[], w: (t: T) => number): T {
    let sum = 0; for (const x of a) sum += Math.max(0, w(x));
    let r = this.next() * sum;
    for (const x of a) { r -= Math.max(0, w(x)); if (r < 0) return x; }
    return a[a.length - 1];
  }
  shuffle<T>(a: T[]): T[] { for (let i = a.length - 1; i > 0; i--) { const j = this.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  sample<T>(a: readonly T[], n: number): T[] { return this.shuffle([...a]).slice(0, n); }
}
