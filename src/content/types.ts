import type { T } from '../engine/i18n.ts';
import type { Part } from '../game/talk.ts';

/**
 * The format of everything that is written in the game.
 * Three voices, never mixed (docs/DESIGN.md 5.3):
 *   say   = Lumi's painted mouth. Capitals, sparkle. May lie. Pink lettering.
 *   write = Lumi's own handwriting. all lowercase. Always true. Dust on the table, notes.
 *   paper = the game itself. Rules, results. Always true. White paper.
 * Plus tell = short narration in the second person, present tense.
 */
export type { T };

/** Body language. The puppet knows these names. Leave a field out to keep what it was. */
/** 'fluster' = caught, squeezed shut, with the scribbled blush. Rare: only when she is really thrown. */
export type Eyes = 'calm' | 'happy' | 'wide' | 'sly' | 'sad' | 'closed' | 'away' | 'cross' | 'fluster';
export type MouthShape = 'smile' | 'grin' | 'smirk' | 'open' | 'laugh' | 'pout' | 'flat' | 'wobble' | 'kiss' | 'hey' | 'none';
export type Ant = 'calm' | 'up' | 'flat' | 'droop' | 'left' | 'right' | 'twitch';
export type Wings = 'calm' | 'open' | 'fold' | 'flap' | 'droop';
export type Body = 'sit' | 'lean' | 'back' | 'low' | 'flop' | 'turn' | 'gone';
export interface Pose { eyes?: Eyes; mouth?: MouthShape; ant?: Ant; wings?: Wings; body?: Body; /** 0 to 1. Fades by itself. */ blush?: number; /** Where she looks until her eyes change again. Without it they follow you. */ look?: 'you' | 'lamp' | 'window' | 'table' }

export type Fx =
  | 'tap' | 'knock' | 'thud' | 'fall' | 'fridge' | 'flicker' | 'thunder' | 'power-off' | 'power-on' | 'dust' | 'kiss' | 'bulb' | 'plug' | 'sparkle' | 'camera' | 'page' | 'door' | 'window' | 'toast' | 'wind' | 'click'
  /** Two pats on the head: yours (the picture nods, her hand comes from above) or the lamp's (it swings). */
  | 'pat' | 'pat-lamp'
  /** The moon lays a stripe across the table (until dawn). The room turns pink and gold for a few seconds. */
  | 'stripe' | 'rosy'
  /** Her umbrella lies on your floor; the second time she takes it with her. */
  | 'umbrella'
  /** She puts the neighbour's curtain on; the second time she takes it off. */
  | 'curtain'
  /** What you bought for her at Watt's: the mug and the small light on the table, the scarf around the lamp. */
  | 'mug' | 'scarf' | 'bean'
  | 'near' | 'far' | 'black' | 'light' | 'dawn' | 'shake' | 'tremble' | 'hum' | 'silence' | 'music';

export type TrickId = 'flashlight' | 'photo' | 'sugar' | 'takeback' | 'sweater' | 'letter';
export type BulbId = 'warm' | 'rose' | 'mint' | 'violet' | 'night' | 'gold' | 'moon';
/** Presents for Lumi (src/content/presents.ts). */
export type GiftId = 'mug' | 'scarf' | 'light';
export type RuleId = 'open' | 'bow' | 'mask' | 'hat' | 'blanket' | 'hot' | 'lucky' | 'two' | 'long' | 'shy';
export type EndingId = 'goodnight' | 'lightsout' | 'wrapped' | 'window' | 'threadbare' | 'specimen' | 'bzzt' | 'sleep' | 'winner' | 'onemore' | 'stairs' | 'moonrise' | 'knock' | 'oldmaids';

/** Pictures for { show: … }. Their places are in src/ui/cutin.ts. */
export type CutName = 'id' | 'tin' | 'hand' | 'report' | 'guide' | 'bike' | 'leaf' | 'toast' | 'spoon' | 'fridge';
/** What a choice changes. Positive or negative numbers. */
export interface Effects {
  att?: number; trust?: number; wings?: number; dust?: number; light?: number;
  /** Counts an honest no. */
  no?: number;
  trick?: TrickId | 'any';
  /** Remembered for later: read it with { flag: 'name' }. */
  flag?: string;
  /** Night 0 only: your reason for keeping the light on. */
  why?: 'sleep' | 'dark' | 'waiting';
  ending?: EndingId;
}
/** All given fields must hold. */
export interface Cond { flag?: string; not?: string; again?: boolean; why?: 'sleep' | 'dark' | 'waiting'; trust?: number; att?: number; wingsAtMost?: number }
export interface Choice { t: T; then?: Beat[]; do?: Effects }

/** Her lips from very near, in a panel of their own, while she says it. */
export type Near = 'smile' | 'grin' | 'laugh' | 'shout' | 'oh' | 'sulk' | 'kiss';
export type Beat =
  | { say: T; pose?: Pose; near?: Near }
  | { write: T; pose?: Pose }
  | { paper: T }
  | { tell: T }
  | { ask: Choice[]; id?: string }
  | { pose: Pose; ms?: number }
  | { fx: Fx }
  | { wait: number }
  /** Lays a small picture on the table, or takes it away with null. It also leaves when a hand starts or she goes. */
  | { show: CutName | null }
  | { do: Effects }
  | { if: Cond; then: Beat[]; else?: Beat[] };

/** One short line during a hand, with the body note that contradicts it. */
export interface Bark { say?: T; write?: T; pose?: Pose; /** Something that happens with the line, or `late` milliseconds after it. */ fx?: Fx; late?: number }
/**
 * When she talks during a hand:
 * deal       right after the cards are dealt
 * last       before a last draw, one of two cards
 * youTook    you took the Blackout, she is delighted
 * youDodged  you took a harmless card on a risky draw, she sulks or bluffs
 * called     you took a card one of her acting parts was pushing: she is flustered
 * sheTook    she took the Blackout from you
 * sheDodged  she took a harmless card from you while you held the Blackout
 * won        you won the hand
 * lost       you lost the hand, she takes lights
 * fed        you gave her a light (she goes quiet and honest: use write)
 * thrice     you pointed at the same card three times
 * asks       from night 4: her finger rests on one of your cards
 */
export type BarkKind = 'deal' | 'last' | 'youTook' | 'youDodged' | 'called' | 'sheTook' | 'sheDodged' | 'won' | 'lost' | 'fed' | 'thrice' | 'asks';
export type Barks = Partial<Record<BarkKind, Bark[]>>;

export interface NightScript {
  id: number;
  title: T;
  /** Shown on the title card, for example "3:04". */
  clock: string;
  /** Entrance, up to the first deal. */
  enter: Beat[];
  /** Entrance in the second week, when she remembers. */
  enterAgain?: Beat[];
  /** Before hand 2, 3, 4 (index 1, 2, 3). Index 0 is not used. */
  before?: (Beat[] | null)[];
  /** After hand 1, 2, 3, 4 when the player won or lost it. Kept short: a bark has already been said. */
  won?: (Beat[] | null)[];
  lost?: (Beat[] | null)[];
  /** She leaves at dawn. */
  leave: Beat[];
  leaveAgain?: Beat[];
  barks: Barks;
}

export interface Post { t: T; /** Small line under the post, for example the time or the place. */ at?: T; /** Emoji-free description of the picture: which pose of the puppet, what hides her mouth. */ pic?: { pose: Pose; prop?: 'card' | 'sleeve' | 'thumb' | 'cup' | 'cake' | 'lamp' | 'leaf' } }
export interface Reply { t: T; kind: 'sweet' | 'excuse' | 'honest' | 'no'; do: Effects; back: T[] }
/** One of two things you could write to a friend. It changes nothing but the answer. */
export interface YourTurn { you: { t: T; back: T[] }[] }

export interface EveningScript {
  day: number;
  /** Her messages. Written on the phone with lipstick on: capitals and sparkle. From evening 6 on lowercase. */
  chat: T[];
  replies: Reply[];
  /** You leave her on read. */
  onRead: { do: Effects; back: T[] };
  /** @lumi.glows */
  glows: Post[];
  /** @nolights, always true. */
  nolights: Post[];
  /** Extra @nolights posts for higher Trust. */
  secret?: { trust: number; post: Post }[];
  /** @nolights: which part she practised today. Only the one that fits is shown. */
  practised?: Record<Exclude<Part, 'mouth'>, Post>;
  /** A short talk with Noa. Noa writes first, then you choose one of your own lines, and each has its own answer. */
  noa: (T | YourTurn)[];
  /** What happens for each of the three choices: two or three short lines of narration or messages. */
  write: Beat[];
  visit: Beat[];
  fix: Beat[];
  /** Watt behind his counter. One line. */
  watt?: T;
  /** Evening 4 and 5: messages from an unknown number with an offer that leads to an ending. */
  unknown?: { t: T[]; offer: T; cost: number; ending: EndingId; /** You told them that it is the wrong number. */ no: T };
  /** @nolights, when lights have come back into empty sockets since last night. */
  lights?: T;
}

/** The same evening in the second week and every week after it, when she remembers. What is missing here is taken from the first week. */
export type AgainScript = Pick<EveningScript, 'chat' | 'noa'> & Partial<Pick<EveningScript, 'glows' | 'nolights' | 'lights' | 'secret' | 'practised' | 'watt'>>;

export interface Present { id: GiftId; cost: number; name: T; rule: T; /** What happens when you give it to her. */ given: Beat[] }
/** What Watt says when something is yours: for bulbs and tricks one of a few, for a present its own. */
export type Sold = { bulb: T[]; trick: T[] } & Record<GiftId, T>;
export interface Truth { id: string; /** First night it can come up. */ from: number; q: T; a: Beat[] }
export interface Dare { id: string; from: number; t: T; beats: Beat[] }
export interface Ending { id: EndingId; n: number; name: T; /** Hint on the wall while it is still locked. */ hint: T; beats: Beat[]; /** The last dry line on the ending picture. */ closer: T }
export interface ItemText { name: T; rule: T; /** What she says when it comes out. */ lumi?: T }
export interface Achievement { id: string; name: T; desc: T; hidden?: boolean }

/** Night 7, last draw: the pieces between the two last cards and an ending. */
export interface LastChoice {
  /** Two cards left, lights on. The drawn mouth shouts, eyes and wings agree, antennae lean to the window. */
  offer: Beat[];
  /** The player waits. One quiet hint that the lights can be put out. */
  nudge: Beat[];
  /** One short line of narration for each bulb the player puts out (8). */
  bulbs: T[];
  /** The last bulb. Your hand shakes. She says one thing in writing. */
  shake: Beat[];
  /** Everything is dark. The drawn smile is gone. Her antennae lean to one of the two cards. */
  dark: Beat[];
  /** You took the Blackout on purpose. */
  tookIt: Beat[];
  /** Her turn: she rests a finger on the Blackout in your hand. The player answers HOLD ON or LET GO. */
  asks: Beat[];
  heldOn: Beat[];
  /** You let go: she takes it back, and the hand goes on. */
  letGo: Beat[];
  /** Lights off, but you got rid of it. "do you want it?" The first choice must carry { ending: 'moonrise' }. */
  wonDark: Beat[];
  /** Lights on and you lost. "ONE MORE?" Yes: { ending: 'onemore' }. No: { flag: 'switch' }, the player goes to the lights. */
  lostLit: Beat[];
}
/** Endless mode. */
export interface InsomniaText { intro: Beat[]; /** One line per night, cycled. */ nights: T[]; over: Beat[]; barks: Barks }
