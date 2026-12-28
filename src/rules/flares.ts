/** Lets the lamps answer: every lamp that has something to say at a moment does so, from left to right. */
import { lampKind, type Flare, type LampId, type Moment } from './lamps.ts';
import type { Lamp, LampChange, Round, Run, Session } from './model.ts';
import { rollBelow } from './random.ts';
import { actingLamp, darkSockets, isKissed, isLit } from './sockets.ts';

/** What a moment is about. Everything that is not mentioned is "no" or "nobody". */
export type Occasion = Partial<
  Pick<
    Flare,
    | 'quiet'
    | 'changed'
    | 'picture'
    | 'worth'
    | 'sticker'
    | 'atEnd'
    | 'part'
    | 'nth'
    | 'free'
    | 'jackpot'
    | 'roundsLeft'
  >
>;

export function fire({ run, tell }: Session, moment: Moment, occasion: Occasion = {}): void {
  for (let socket = 0; socket < run.sockets.length; socket++) {
    const lamp = actingLamp(run, socket);
    const effect = lamp && lampKind(lamp.id).on[moment];
    if (!lamp || !effect) continue;
    for (let answers = answersOf(run, socket); answers > 0; answers--) {
      const answer = new Answer(run, lamp, occasion);
      effect(answer);
      if (answer.didSomething())
        tell({ type: 'lamp', socket, change: answer.change, meter: { ...run.table.meter } });
      if (answer.change.broke) break;
    }
  }
}

/** Once, twice with a kiss on it, three times if a heart bulb burns as well. */
export function answersOf(run: Run, socket: number): number {
  if (!isKissed(run, socket)) return 1;
  return isLit(run, 'heart') ? 3 : 2;
}

/** These lamps have no moment at which they answer. The rules ask for them, and count how often they work. */
const COUNTED = ['toast', 'cuckoo', 'plasma', 'ufo'] as const satisfies readonly LampId[];
type Counted = (typeof COUNTED)[number];

export const isCounted = (id: LampId): id is Counted => (COUNTED as readonly LampId[]).includes(id);

/** How often a counted lamp works. 0: it does not burn. */
export function strengthOf(run: Run, id: Counted): number {
  let strength = 0;
  for (let socket = 0; socket < run.sockets.length; socket++) {
    if (actingLamp(run, socket)?.id === id) strength += answersOf(run, socket);
  }
  return strength;
}

/** One answer of one lamp. It changes the run, and remembers how. */
class Answer implements Flare {
  readonly change: LampChange = { volts: 0, amps: 0, times: 1, dust: 0, grown: 0, broke: false };
  readonly run: Run;
  readonly round: Round;
  readonly lamp: Lamp;
  readonly pairs: number;
  readonly darkSockets: number;
  readonly quiet: boolean;
  readonly changed: boolean;
  readonly picture: Flare['picture'];
  readonly worth: number;
  readonly sticker: Flare['sticker'];
  readonly atEnd: boolean;
  readonly part: Flare['part'];
  readonly nth: number;
  readonly free: boolean;
  readonly jackpot: boolean;
  readonly roundsLeft: number;

  constructor(run: Run, lamp: Lamp, occasion: Occasion) {
    this.run = run;
    this.round = run.table;
    this.lamp = lamp;
    this.pairs = run.table.pairs;
    this.darkSockets = darkSockets(run);
    this.quiet = occasion.quiet ?? false;
    this.changed = occasion.changed ?? false;
    this.picture = occasion.picture ?? null;
    this.worth = occasion.worth ?? 0;
    this.sticker = occasion.sticker ?? null;
    this.atEnd = occasion.atEnd ?? false;
    this.part = occasion.part ?? null;
    this.nth = occasion.nth ?? 0;
    this.free = occasion.free ?? false;
    this.jackpot = occasion.jackpot ?? false;
    this.roundsLeft = occasion.roundsLeft ?? 0;
  }

  chance(oneIn: number): boolean {
    return rollBelow(this.run.random, oneIn) === 0;
  }

  volts(more: number): void {
    this.round.meter.volts += more;
    this.change.volts += more;
  }

  amps(more: number): void {
    this.round.meter.amps += more;
    this.change.amps += more;
  }

  /** Amps stay whole numbers. What does not fit is rounded up, in your favour. */
  times(factor: number): void {
    this.round.meter.amps = Math.ceil(this.round.meter.amps * factor);
    this.change.times *= factor;
  }

  dust(more: number): void {
    this.run.dust += more;
    this.change.dust += more;
  }

  grow(by: number): void {
    this.lamp.grown += by;
    this.change.grown += by;
  }

  shows(number: number): void {
    this.lamp.grown = number;
    this.change.shows = number;
  }

  breaks(): void {
    if (this.lamp.underGlass) return;
    this.run.sockets[this.run.sockets.indexOf(this.lamp)] = null;
    this.change.broke = true;
  }

  didSomething(): boolean {
    const { volts, amps, times, dust, grown, broke, shows } = this.change;
    return broke || !!shows || times !== 1 || volts !== 0 || amps !== 0 || dust !== 0 || grown !== 0;
  }
}
