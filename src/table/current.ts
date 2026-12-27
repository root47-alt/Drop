/** Light on its way: it runs along the cable, from every lamp to the tube over her head. */
import { clamp } from '../engine/ease.ts';
import type { RGB } from '../engine/gfx.ts';

/** Stage pixels per second. */
const SPEED = 2100;
/** Every light pulls a tail of smaller lights behind it. */
const TAIL = 7;
const TAIL_STEP = 24;

interface Spark {
  from: number;
  to: number;
  colour: RGB;
  /** Seconds since it left. Negative while it still waits. */
  age: number;
}

type Shine = (x: number, y: number, size: number, colour: RGB, alpha: number) => void;

export class Current {
  private sparks: Spark[] = [];

  /** `heightAt` tells how high the cable hangs at a place. */
  constructor(private readonly heightAt: (x: number) => number) {}

  /** Sends one light along the cable. Returns the seconds until it arrives. */
  send(from: number, to: number, colour: RGB, delay: number): number {
    this.sparks.push({ from, to, colour, age: -delay });
    return delay + Math.abs(to - from) / SPEED;
  }

  update(dt: number): void {
    for (const spark of this.sparks) spark.age += dt;
    this.sparks = this.sparks.filter(({ from, to, age }) => age * SPEED < Math.abs(to - from));
  }

  draw(shine: Shine): void {
    for (const { from, to, colour, age } of this.sparks) {
      if (age < 0) continue;
      const direction = Math.sign(to - from);
      for (let i = TAIL; i >= 0; i--) {
        const travelled = age * SPEED - i * TAIL_STEP;
        if (travelled < 0) continue;
        const x = from + direction * travelled;
        const strength = 1 - i / (TAIL + 1);
        shine(x, this.heightAt(x), 44 + 90 * strength, colour, clamp(strength * 0.9));
      }
    }
  }
}
