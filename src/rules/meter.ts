/** The light of a round: volts times amperes make watts. */
import type { Meter } from './model.ts';

export const wattsOf = ({ volts, amps }: Meter): number => volts * amps;

/** Amperes stay whole numbers. What does not fit is rounded up, in your favour. */
export function multiplyAmps(meter: Meter, factor: number): void {
  meter.amps = Math.ceil(meter.amps * factor);
}
