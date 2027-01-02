/**
 * The nouns of the game. A run is plain data: it can be saved, copied and played again.
 *
 * She holds a fan of pictures and one Blackout, you hold the partner of every picture.
 * Two parts of her point at a card and say "that one is the Blackout!". Some of them lie.
 * Every pair charges your lamps with volts. Every lie you catch adds amps, and in a row each one adds more than the last.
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

/** The colour of a lamp's glass. Every colour belongs to one part of her, clear glass to none, the rainbow to all. */
export type Colour = 'red' | 'rose' | 'mint' | 'violet' | 'clear' | 'every';
export const PARTS_OF_COLOUR: Record<Colour, readonly Part[]> = {
  red: ['mouth'],
  rose: ['eyes'],
  mint: ['antennae'],
  violet: ['wings'],
  clear: [],
  every: PARTS,
};

/** A lamp on your string. */
export interface Lamp {
  id: LampId;
  /** Out until the night is over. */
  dark: boolean;
  /** What a growing lamp has collected so far. */
  grown: number;
  /** Her kiss under glass: it works twice for good, and nothing can happen to it any more. */
  underGlass?: boolean;
}

/** Things for Watt's counter. */
export interface Wares {
  lamps: LampId[];
  tricks: TrickId[];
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
  /** Pictures you can see in her fan all round long. */
  openPictures: PictureId[];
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
  /** How often you have held a Blackout and talked to her in this round. After the first time only one part gives itself away. */
  talks: number;
  wordClaims: WordClaim[];
  rightWord: Word;
  /** The number on the egg timer: it rings after so many pairs. 0: there is none on your string. */
  timer: number;
  /** What tricks and gifts have changed in this round. */
  magic: Magic;
}

export interface Magic {
  /** You gave her the lamp she had kissed: until your next card everything she shows is true. */
  honest: boolean;
  /** You see who is lying about this card. */
  seesLies: boolean;
  /** This part tells only the truth, so many more times. */
  sweet: Part | null;
  sweetCards: number;
  /** If you lose this round, half the charge still reaches her. */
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
  /** What a deed has just brought: these goods wear a ribbon. */
  fresh: Wares;
  /** You have done something here. From now on Watt takes nothing away from under your nose. */
  isTouched: boolean;
  /** Watt has one of her kisses under glass. He sells them only after the week, one every evening. */
  hasKiss: boolean;
  /** How often Watt has shown other goods. */
  rerolls: number;
  /** House rules for tomorrow: you choose one of these notes. */
  notes: HouseRuleId[][];
  chosenNote: number;
}

/** What a run has seen so far. Endings, deeds and achievements are read from it. */
export interface Stats {
  rounds: number;
  cards: number;
  bestWatts: number;
  caught: Record<Part, number>;
  /** The most lies caught in a row. */
  longestRow: number;
  blackouts: number;
  returned: number;
  jackpots: number;
  givenLamps: number;
  lampsOut: number;
  lostRounds: number;
  /** The most watts that lay on the table in a round that was lost. */
  biggestLoss: number;
  mostDust: number;
  /** Dust that Watt got for lamps, tricks, stickers and fuses. */
  paid: number;
  /** The most times over that she got what she can take. */
  mostOverload: number;
  /** Nights won in the first and in the last round. */
  firstRoundNights: number;
  lastRoundNights: number;
  /** Nights from the fourth on that were won with three lit lamps or fewer. */
  darkNights: number;
  /** Nights won after three lost charges. */
  comebackNights: number;
  /** Nights with house rules that paid dust. */
  paidNotes: number;
  /** Nights won without a single caught lie. */
  blindNights: number;
  /** Rounds in which all four parts were caught. */
  fullConfessions: number;
  tricks: number;
  /** Pictures that you have put a sticker on yourself. */
  stuckOn: PictureId[];
  /** Spare fuses that you have bought, and kisses under glass. Every one is dearer than the last. */
  fusesBought: number;
  kissesBought: number;
  fullString: boolean;
  /** She stayed sober, but less than a tenth was missing. */
  lostByLittle: boolean;
  nightsLost: number;
  won: boolean;
  /** The week was won, and not one night of it was lost. */
  flawless: boolean;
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
  range: Wares;
  /** What a deed has just brought, until he puts it on his counter. */
  fresh: Wares;
  phase: Phase;
  /** Somebody went to bed in the middle of it. */
  gaveUp?: boolean;
  /** The very first run of a player. On its first night she has not learned to lie yet, only her mouth can. */
  gentle?: boolean;
  /** Only the game: no scenes, no ending and no last night. She comes back every night until she wins. */
  justCards?: boolean;
  /** From 0 on. The week has seven nights, after that it goes on for as long as you can. */
  night: number;
  /** She stayed sober and comes again: the next night is this one once more. */
  again: boolean;
  /** Rounds, pairs, caught lies and lost charges of tonight. */
  round: number;
  pairsTonight: number;
  caughtTonight: number;
  lostTonight: number;
  /** So often you have paid a part of her tonight. Every time costs more than the one before. */
  paidTonight: number;
  /** Lies caught in a row tonight. Every one brings one amp more than the one before. */
  inARow: number;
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
  /** What you have chosen in the shop. */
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
  /** While you hold the Blackout: for some dust this part of her points at a word, too. */
  | { do: 'bribe'; part: Part }
  | { do: 'give up' }
  | { do: 'give'; socket: number }
  /** `from`: the lipstick moves the kiss on this socket, if she has kissed more than one lamp. */
  | { do: 'trick'; trick: TrickId; card?: number; socket?: number; part?: Part; from?: number }
  /** Nothing can save this night any more: she stays awake, and the morning comes at once. */
  | { do: 'call it a night' }
  | { do: 'buy lamp'; offer: number; socket: number }
  | { do: 'buy trick' }
  | { do: 'buy sticker'; picture: number }
  | { do: 'buy fuse' }
  /** One of her kisses under glass, for the lamp in this socket. */
  | { do: 'buy kiss'; socket: number }
  | { do: 'sell'; socket: number }
  /** The same lamps in other sockets. */
  | { do: 'arrange'; order: Order }
  | { do: 'reroll' }
  | { do: 'choose note'; note: number }
  | { do: 'next night' }
  | { do: 'stay up' };

/** For every socket: where the lamp hangs now that will hang there. Null: it stays empty. */
export type Order = readonly (number | null)[];

/** A run that is being played, and somebody who hears about it: the screen, a test, or nobody. */
export interface Session {
  run: Run;
  tell: (event: Event) => void;
}

/** What happened, in the order in which it has to be shown. */
export type Event =
  /** `paid`: dust for daring to choose a nasty house rule. */
  | { type: 'night'; night: number; limit: number; rules: HouseRuleId[]; paid: number }
  | { type: 'deal'; round: number; kissed: number[] }
  /** She points at her cards. `shuffled`: they lie in another order now. */
  | { type: 'points'; claims: Omit<Claim, 'lie'>[]; shuffled: boolean }
  | { type: 'reveal'; card: number; blackouts: number[]; claims: Claim[] }
  | { type: 'pair'; picture: Picture; volts: number; nth: number; meter: Meter }
  | { type: 'caught'; part: Part; amps: number; meter: Meter }
  /** Somebody lied and was not caught: the row of caught lies ends. */
  | { type: 'got away' }
  | { type: 'bow'; meter: Meter }
  | { type: 'in the dark'; meter: Meter }
  | { type: 'lamp'; socket: number; change: LampChange; meter: Meter }
  | { type: 'sticker'; sticker: StickerId; meter: Meter }
  | { type: 'fresh slips'; part: Part }
  | { type: 'free blackout' }
  /** Something has saved you: the umbrella on a picture (null), or the UFO in this socket. */
  | { type: 'umbrella'; socket: number | null }
  | { type: 'blackout'; canTalk: boolean }
  /** You hold it and may talk, for the `nth` time in this round. */
  | { type: 'words'; claims: Omit<WordClaim, 'lie'>[]; nth: number }
  /** One more part points at a word, for some of your dust. */
  | { type: 'bribe'; claim: Omit<WordClaim, 'lie'>; dust: number }
  | { type: 'word'; word: Word | null; works: boolean; claims: WordClaim[] }
  | { type: 'jackpot' }
  /** The last word of a jackpot, after all lamps. */
  | { type: 'doubled'; meter: Meter }
  | { type: 'switch'; blackouts: number[]; claims: Claim[] }
  | { type: 'to her head'; watts: number; before: number; after: number; limit: number }
  | { type: 'charge lost'; saved: number }
  | { type: 'lamp out'; socket: number }
  | { type: 'burned down'; socket: number; lamp: LampId }
  | { type: 'gift'; socket: number; lamp: LampId }
  | { type: 'trick'; trick: TrickId; card?: number; socket?: number; part?: Part }
  | { type: 'kiss moves'; kissed: number[]; to: number }
  /** Watt has put a kiss under glass on this lamp. */
  | { type: 'kiss under glass'; socket: number; lamp: LampId }
  /** `sentences`: so many things she says in her sleep. */
  | { type: 'she flops'; overload: number; dust: number; sentences: number }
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
  /** An egg timer shows a new number. */
  shows?: number;
}
