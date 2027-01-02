import { clamp, inOutQuad, type Ease } from './ease.ts';

/** Something that takes time. `step` says whether it is over, `done` lets the script go on that waits for it. */
interface Job {
  step(dt: number): boolean;
  done(): void;
}

/**
 * Runs everything that happens over time in a scene.
 * Every wait and tween can be rushed: rush() finishes what is running now and keeps rushing until the next hold().
 * A scene that is torn down cancels its director, so its unfinished scripts simply stop.
 */
export class Director {
  /** Seconds since it began. */
  now = 0;
  speed = 1;
  /** So many times faster until the next hold(): the player has asked to hurry, but not to skip it. */
  haste = 1;
  private readonly jobs = new Set<Job>();
  private rushing = false;
  private dead = false;

  update(dt: number): void {
    if (this.dead) return;
    this.now += dt;
    for (const job of [...this.jobs]) {
      if (!job.step(this.rushing ? Infinity : dt * this.pace)) continue;
      this.jobs.delete(job);
      job.done();
    }
  }

  private run(step: Job['step']): Promise<void> {
    if (this.dead) return new Promise(() => {});
    return new Promise((done) => this.jobs.add({ step, done }));
  }

  wait(ms: number): Promise<void> {
    if (this.rushing) return Promise.resolve();
    let left = ms / 1000;
    return this.run((dt) => (left -= dt) <= 0);
  }

  /** Calls `draw` with an eased number from 0 to 1, and always ends on exactly 1. */
  tween(ms: number, draw: (k: number) => void, ease: Ease = inOutQuad): Promise<void> {
    if (this.rushing || ms <= 0) {
      draw(1);
      return Promise.resolve();
    }
    const seconds = ms / 1000;
    let passed = 0;
    draw(0);
    return this.run((dt) => {
      passed += dt;
      const k = clamp(passed / seconds);
      const isOver = k >= 1;
      draw(isOver ? 1 : ease(k));
      return isOver;
    });
  }

  /** Resolves when the test passes (it is asked for every picture). Never rushed: use it for decisions of the player. */
  until(test: () => boolean): Promise<void> {
    return this.run(() => test());
  }

  /** The player has asked to hurry. */
  rush(): void {
    this.rushing = true;
  }

  /** From here on everything takes its time again. */
  hold(): void {
    this.rushing = false;
    this.haste = 1;
  }

  get pace(): number {
    return this.speed * this.haste;
  }

  get hurried(): boolean {
    return this.rushing;
  }

  /** Cancels everything. What still waits is never answered, so its scripts end silently. */
  kill(): void {
    this.dead = true;
    this.jobs.clear();
  }
}
