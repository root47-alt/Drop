/** One place on the string of lamps: what hangs there, how bright it is and how it swings. */
import { Spring, damp } from '../engine/ease.ts';
import type { LampId } from '../rules/lamps.ts';

export class Hanging {
  lamp: LampId | null = null;
  lit = false;
  kissed = false;
  /** The kiss is under glass and stays for good. */
  underGlass = false;
  /** What stands on the little paper at the lamp (growth.ts). */
  counter = '';
  /** 0 dark, 1 lit, more for a moment when it flares. */
  readonly glow = new Spring(0, 0, 150, 0.5);
  readonly swing = new Spring(0, 0, 38, 0.15);
  /** How far it still is from its socket, while lamps change places on Watt's counter. */
  readonly aside = new Spring(0, 0, 190, 0.7);
  /** Hovered or chosen, 0..1. */
  hot = 0;
  hotNow = 0;

  step(dt: number): void {
    this.glow.to = this.lamp && this.lit ? 1 : 0;
    this.glow.step(dt);
    this.swing.step(dt);
    this.aside.step(dt);
    this.hotNow = damp(this.hotNow, this.hot, 0.06, dt);
    const draught = Math.random() < dt * 0.06;
    if (draught) this.swing.kick((Math.random() - 0.5) * 0.14);
  }
}
