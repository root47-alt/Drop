import { clamp, inOutQuad, type Ease } from './ease.ts';

/**
 * Runs everything that happens over time in a scene.
 * Every wait and tween can be rushed: rush() finishes what is running now and keeps rushing until the next hold().
 * A scene that is torn down cancels its director, so its unfinished scripts simply stop.
 */
export class Director {
  now = 0;
  speed = 1;
  /** So many times faster until the next hold(): the player has asked to hurry, but not to skip it. */
  haste = 1;
  private jobs = new Set<{ step: (dt: number) => boolean; done: () => void }>();
  private rushing = false;
  private dead = false;

  update(dt: number): void {
    if (this.dead) return;
    this.now += dt;
    for (const j of [...this.jobs]) if (j.step(this.rushing ? Infinity : dt * this.pace)) { this.jobs.delete(j); j.done(); }
  }
  private job(step: (dt: number) => boolean): Promise<void> {
    if (this.dead) return new Promise(() => {});
    return new Promise((done) => this.jobs.add({ step, done }));
  }
  wait(ms: number): Promise<void> {
    if (this.rushing) return Promise.resolve();
    let left = ms / 1000; return this.job((dt) => (left -= dt) <= 0);
  }
  /** Calls fn with eased 0..1 and always ends on exactly 1. */
  tween(ms: number, fn: (k: number) => void, ease: Ease = inOutQuad): Promise<void> {
    if (this.rushing || ms <= 0) { fn(1); return Promise.resolve(); }
    let t = 0; const d = ms / 1000; fn(0);
    return this.job((dt) => { t += dt; const k = clamp(t / d); fn(k >= 1 ? 1 : ease(k)); return k >= 1; });
  }
  /** Resolves when the test passes (checked every frame). Never rushed: use it for player decisions. */
  until(test: () => boolean): Promise<void> { return this.job(() => test()); }
  frame(): Promise<void> { return this.job(() => true); }
  /** Player asked to hurry. */
  rush(): void { this.rushing = true; }
  /** A point where the player should get time again. */
  hold(): void { this.rushing = false; this.haste = 1; }
  get pace(): number { return this.speed * this.haste; }
  get hurried(): boolean { return this.rushing; }
  /** Cancel everything. Pending promises never resolve, so scripts waiting on them end silently. */
  kill(): void { this.dead = true; this.jobs.clear(); }
  get alive(): boolean { return !this.dead; }
}
