/** One place on the string of lamps: what hangs there, how bright it is and how it swings. */
import { Spring, damp } from '../engine/ease.ts';
import type { LampId } from '../rules/lamps.ts';

/** How bright a lamp is that has nothing to do. An unlit one is at 0. */
const LOW = 0.34;
/** These turn on their cord when they do something: so many times. */
const TURNS: Partial<Record<LampId, number>> = { dice: 2, disco: 2, ufo: 3 };

export class Hanging {
  lamp: LampId | null = null;
  lit = false;
  /** It is lit, but there is nothing left for it to do in this round: so it burns low. */
  rests = false;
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
  /** How far it still has to turn on its cord, in radians. */
  twirl = 0;
  /** Hovered or chosen, 0..1. */
  hot = 0;
  hotNow = 0;

  step(dt: number): void {
    this.glow.to = this.lamp && this.lit ? (this.rests ? LOW : 1) : 0;
    this.glow.step(dt);
    this.swing.step(dt);
    this.aside.step(dt);
    this.twirl = Math.max(0, this.twirl - dt * (3 + 2.6 * this.twirl));
    this.hotNow = damp(this.hotNow, this.hot, 0.06, dt);
    const draught = Math.random() < dt * 0.06;
    if (draught) this.swing.kick((Math.random() - 0.5) * 0.14);
  }

  /** Some lamps show that it is them who do something. */
  turn(): void {
    this.twirl = 2 * Math.PI * ((this.lamp && TURNS[this.lamp]) ?? 0);
  }
}
