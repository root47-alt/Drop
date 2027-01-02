/** A layer of the music that can come loose from the others: it falls behind, and its pitch sways like a tired tape. */

export interface Looseness {
  /** Milliseconds behind the others. */
  late: number;
  /** How far the pitch sways to both sides, in cents. */
  sway: number;
}

export const TIGHT: Looseness = { late: 0, sway: 0 };

/**
 * Everybody runs through the same short delay, so that a swaying layer can also be ahead for a moment.
 * It is counted in samples: a whole number of them leaves the sound untouched.
 */
const SLACK = 640;
const LONGEST = 0.3;
/** Sways per second. Every layer has its own pace, or they would all lean to the same side like a choir. */
const PACES = [0.55, 0.43, 0.61, 0.49] as const;

/** How far a delay has to swing, in seconds, so that the pitch sways by so many cents. */
export function swingFor(cents: number, pace: number): number {
  return (2 ** (cents / 1200) - 1) / (2 * Math.PI * pace);
}

export class LooseEnd {
  readonly node: DelayNode;
  private readonly pace: number;
  private wheel: OscillatorNode | null = null;
  private swing: GainNode | null = null;

  constructor(
    private readonly ctx: AudioContext,
    nth: number,
  ) {
    this.pace = PACES[nth % PACES.length];
    this.node = ctx.createDelay(LONGEST);
    this.node.delayTime.value = this.behind(0);
  }

  set({ late, sway }: Looseness, secs: number): void {
    const now = this.ctx.currentTime;
    this.node.delayTime.setTargetAtTime(this.behind(late), now, secs / 3);
    if (sway && !this.swing) this.startSwaying();
    this.swing?.gain.setTargetAtTime(swingFor(sway, this.pace), now, secs / 3);
  }

  stop(): void {
    this.wheel?.stop();
  }

  private behind(late: number): number {
    const { sampleRate } = this.ctx;
    return (SLACK + Math.round((late / 1000) * sampleRate)) / sampleRate;
  }

  /** Most layers never sway, so the wheel that rocks the delay is built when it is needed. */
  private startSwaying(): void {
    this.wheel = this.ctx.createOscillator();
    this.wheel.frequency.value = this.pace;
    this.swing = this.ctx.createGain();
    this.swing.gain.value = 0;
    this.wheel.connect(this.swing).connect(this.node.delayTime);
    this.wheel.start();
  }
}
