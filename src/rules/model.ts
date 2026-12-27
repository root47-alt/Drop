/**
 * The nouns of the game. A run is plain data: it can be saved, copied and played again.
 *
 * She holds a fan of pictures and one Blackout, you hold the partner of every picture.
 * Two parts of her point at a card and say "that one is the Blackout!". Some of them lie.
 * Every pair charges your lamps with volts, every lie you catch adds amps.
 * Flip the switch, and volts x amps go to her head. Draw the Blackout first, and the charge is gone.
 */
import type { HouseRuleId } from './houserules.ts';
import type { LampId } from './lamps.ts';
import type { PictureId } from './pictures.ts';
import type { RandomState } from './random.ts';
import type { StickerId } from './stickers.ts';
import type { StringId } from './strings.ts';
import type { TrickId } from './tricks.ts';

/** The four parts of her that can speak. */
export type Part = 'mouth' | 'eyes' | 'antennae' | 'wings';
export const PARTS: readonly Part[] = ['mouth', 'eyes', 'antennae', 'wings'];

/** The colour of a lamp's glass. Every colour belongs to one part of her, clear glass to none. */
export type Colour = 'red' | 'rose' | 'mint' | 'violet' | 'clear';
export const PART_OF_COLOUR: Record<Colour, Part | null> = {
  red: 'mouth',
  rose: 'eyes',
  mint: 'antennae',
  violet: 'wings',
  clear: null,
};

/** A lamp on your string. */
export interface Lamp {
  id: LampId;
  /** Out until the night is over. */
  dark: boolean;
  /** What a growing lamp has collected so far. */
  grown: number;
}

/** One of your twelve pictures. */
export interface Picture {
  id: PictureId;
  sticker: StickerId | null;
}

/** A card in her fan. */
export interface Card {
  /** Null: this is a Blackout. */
  picture: Picture | null;
  /** You can see its face. */
  open: boolean;
}

/** A part of her points at a card: "that one is the Blackout!" */
export interface Claim {
  part: Part;
  card: number;
  lie: boolean;
}

/** While you hold the Blackout you may say one of two words. One of them makes her take it back. */
export type Word = 'mine' | 'yours';

/** A part of her points at a word: "that one won't work!" */
export interface WordClaim {
  part: Part;
  word: Word;
  lie: boolean;
}

/** How many lies and truths a part of her has left. The slips lie open on the table. */
export interface Slips {
  lies: number;
  truths: number;
}

/** What the lamps are charged with. */
export interface Meter {
  volts: number;
  amps: number;
}

/** From the dealing of a fan until the switch is flipped, or until the charge is lost. */
export interface Round {
  fan: Card[];
  claims: Claim[];
  slips: Record<Part, Slips>;
  /** The parts that pointed last. The same ones never point twice in a row. */
  pointedLast: string;
  meter: Meter;
  /** Pairs you have made in this round, and the pictures that lie on the table. */
  pairs: number;
  onTable: Picture[];
  /** Pairs in a row at which nobody pointed. */
  quiet: number;
  caught: Part[];
  /** Sockets with her kiss on the lamp: they work twice. */
  kissed: number[];
  /** The first card is free: a Blackout goes back into the fan. */
  free: boolean;
  /** Blackouts she took back. */
  returned: number;
  /** How often you may still talk to her. */
  words: number;
  wordClaims: WordClaim[];
  rightWord: Word;
  /** What tricks and gifts have changed in this round. */
  magic: Magic;
}

export interface Magic {
  /** You gave her a lamp: everything she shows for this card is true. */
  honest: boolean;
  /** You see who is lying about this card. */
  seesLies: boolean;
  /** This part tells only the truth in this round. */
  sweet: Part | null;
  /** The Blackout cannot take the charge of this round. */
  safe: boolean;
  /** The next Blackout drips off. */
  umbrella: boolean;
  /** The next pair counts this often. */
  nextPairCounts: number;
  /** Cards you have looked at. She shuffles after every card, so this helps only once. */
  seen: number[];
  /** The card with the bow, if the house rule ties one. */
  bow: number | null;
}

export type Phase = 'card' | 'word' | 'shop' | 'won' | 'lost';

export interface Shop {
  lamps: (LampId | null)[];
  trick: TrickId | null;
  sticker: StickerId | null;
  /** How often Watt has shown other goods. */
  rerolls: number;
}

/** What a run has seen so far. Endings, deeds and achievements are read from it. */
export interface Stats {
  rounds: number;
  cards: number;
  bestWatts: number;
  caught: Record<Part, number>;
  blackouts: number;
  returned: number;
  jackpots: number;
  givenLamps: number;
  lampsOut: number;
  lostRounds: number;
  mostDust: number;
  /** The most times over that she got what she can take. */
  mostOverload: number;
  /** Nights won in the first and in the last round. */
  firstRoundNights: number;
  lastRoundNights: number;
  /** Nights won with three lit lamps or fewer. */
  darkNights: number;
  /** Rounds in which all four parts were caught. */
  fullConfessions: number;
  fullString: boolean;
  /** She stayed sober, but less than a tenth was missing. */
  lostByLittle: boolean;
  won: boolean;
}

export interface Run {
  version: 1;
  seed: number;
  random: RandomState;
  /** The set of lamps the run started with. */
  start: StringId;
  /** How hard it is, from 1 on. */
  tariff: number;
  /** What Watt can sell in this run. */
  range: { lamps: LampId[]; tricks: TrickId[] };
  phase: Phase;
  /** From 0 on. The week has seven nights, after that it goes on for as long as you can. */
  night: number;
  /** She stayed sober and comes again: the next night is this one once more. */
  again: boolean;
  /** Rounds and pairs played tonight. */
  round: number;
  pairsTonight: number;
  /** Rounds you have tonight. */
  rounds: number;
  /** Watts she can take tonight, and watts in her head. */
  limit: number;
  head: number;
  dust: number;
  /** Spare fuses. Without one, a night she survives ends the run. */
  fuses: number;
  sockets: (Lamp | null)[];
  pictures: Picture[];
  tricks: TrickId[];
  tonight: HouseRuleId[];
  tomorrow: HouseRuleId[];
  pastRules: HouseRuleId[];
  table: Round;
  shop: Shop | null;
  stats: Stats;
}

/** Everything the player can do. */
export type Choice =
  | { do: 'take'; card: number }
  | { do: 'switch' }
  | { do: 'say'; word: Word }
  | { do: 'give up' }
  | { do: 'give'; socket: number }
  | { do: 'trick'; trick: TrickId; card?: number; socket?: number; part?: Part }
  | { do: 'buy lamp'; offer: number; socket: number }
  | { do: 'buy trick' }
  | { do: 'buy sticker'; picture: number }
  | { do: 'buy fuse' }
  | { do: 'sell'; socket: number }
  | { do: 'swap'; from: number; to: number }
  | { do: 'reroll' }
  | { do: 'next night' }
  | { do: 'stay up' };

/** A run that is being played, and somebody who hears about it: the screen, a test, or nobody. */
export interface Session {
  run: Run;
  tell: (event: Event) => void;
}

/** What happened, in the order in which it has to be shown. */
export type Event =
  | { type: 'night'; night: number; limit: number; rules: HouseRuleId[] }
  | { type: 'deal'; round: number; kissed: number[] }
  | { type: 'points'; claims: Omit<Claim, 'lie'>[] }
  | { type: 'reveal'; card: number; blackouts: number[]; claims: Claim[] }
  | { type: 'pair'; picture: Picture; volts: number; nth: number; meter: Meter }
  | { type: 'caught'; part: Part; meter: Meter }
  | { type: 'bow'; meter: Meter }
  | { type: 'in the dark'; meter: Meter }
  | { type: 'lamp'; socket: number; change: LampChange; meter: Meter }
  | { type: 'sticker'; sticker: StickerId; meter: Meter }
  | { type: 'fresh slips'; part: Part }
  | { type: 'free blackout' }
  | { type: 'umbrella' }
  | { type: 'blackout'; canTalk: boolean }
  | { type: 'words'; claims: Omit<WordClaim, 'lie'>[] }
  | { type: 'word'; word: Word | null; works: boolean; claims: WordClaim[] }
  | { type: 'jackpot'; meter: Meter }
  | { type: 'switch'; blackouts: number[]; claims: Claim[] }
  | { type: 'to her head'; watts: number; before: number; after: number; limit: number }
  | { type: 'charge lost'; saved: number }
  | { type: 'lamp out'; socket: number }
  | { type: 'burned down'; socket: number; lamp: LampId }
  | { type: 'gift'; socket: number; lamp: LampId }
  | { type: 'trick'; trick: TrickId; card?: number; socket?: number; part?: Part }
  | { type: 'kiss moves'; kissed: number[] }
  | { type: 'she flops'; overload: number; dust: number }
  | { type: 'still sober'; takes: { socket: number; lamp: LampId }[]; dust: number }
  | { type: 'lights out' }
  | { type: 'won' };

/** What one answer of a lamp has done. */
export interface LampChange {
  volts: number;
  amps: number;
  times: number;
  dust: number;
  grown: number;
  broke: boolean;
}
