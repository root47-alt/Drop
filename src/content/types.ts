import type { Gesture } from '../art/gestures.ts';
import type { Item } from '../art/items.ts';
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
export type Eyes = 'calm' | 'happy' | 'wide' | 'sly' | 'sad' | 'closed' | 'away' | 'cross' | 'fluster' | 'half';
export type MouthShape = 'smile' | 'grin' | 'smirk' | 'open' | 'laugh' | 'pout' | 'flat' | 'wobble' | 'dizzy' | 'kiss' | 'hey' | 'none';
/** 'ears' = both folded into points, like a cat's. */
export type Ant = 'calm' | 'up' | 'flat' | 'droop' | 'left' | 'right' | 'twitch' | 'ears';
export type Wings = 'calm' | 'open' | 'fold' | 'flap' | 'droop';
export type Body = 'sit' | 'lean' | 'back' | 'low' | 'flop' | 'turn' | 'gone';
export interface Pose { eyes?: Eyes; /** She does not blink until her eyes change again. */ stare?: boolean; mouth?: MouthShape; ant?: Ant; wings?: Wings; body?: Body; /** 0 to 1. Fades by itself. */ blush?: number; /** Where she looks until her eyes change again. Without it they follow you. */ look?: 'you' | 'lamp' | 'window' | 'table' | 'candle' | 'hand' | 'ceiling' | 'paper' | 'fridge' | 'phone'; /** What her hands do for this moment (src/art/gestures.ts). The next pose without `hands` folds her arms again. 'air' = they hold five cards that are not there. */ hands?: 'arms' | 'air' | Gesture; /** A small thing that she holds up between thumb and finger (src/art/items.ts). Her arm comes up by itself, and the next pose without `item` puts it away. */ item?: Item }

/**
 * What she can write on. Without it a line stands in the air: her inner voice.
 * table = with a finger in the dust, it stays there until somebody wipes it ({ fx: 'wipe' }). book = she signs in the notebook from your table. square = one square of toilet paper.
 * bill = the back of your electricity bill, held up beside her: the rules of the house. roll = the same with toilet paper: her report about you. Both keep every line of the night, and a new one goes below the others. note = on the door of your fridge.
 * glass = dust on the outside of the window. fog = with a finger on the fogged window.
 */
export type Spot = 'table' | 'book' | 'square' | 'bill' | 'roll' | 'note' | 'glass' | 'fog';

/** What the story of a night puts down. `plate` = with toast on it. `toaster` = yours, with the lever down: it glows orange under her chin until { fx: 'toast' }. `stolen-spoon` and `stolen-bill` are yours and stick out of her `tin`: they leave with it. `bike` = its red light, blinking; `wheel` = rather more of it (the second week). `curtain` is the neighbour's, around her shoulders; `tube` = all that is left of the toilet paper, with the score of the week on it. `book`, `square`, `bill`, `roll` and `note` are pages to write on, `fog` is on the window; `stub` is last week's candle on the window sill; `moon` is as big as the window behind her, and sets with the dawn; `city` = the power is back in the whole street: every window out there is lit, a few more with every moment; `phone` = yours, in front of you on the left: it buzzes, lights up, and stays lit until 'no-phone' (say it again and it buzzes again); `sock` = one of yours on the lamp, and the light turns the color of it. */
export type Prop = 'leaf' | 'leaf2' | 'tin' | 'stolen-spoon' | 'stolen-bill' | 'plate' | 'crumbs' | 'toaster' | 'bike' | 'wheel' | 'candle' | 'stub' | 'curtain' | 'tube' | 'book' | 'square' | 'bill' | 'roll' | 'note' | 'fog' | 'moon' | 'city' | 'phone' | 'sock';
/** What the camera can go and look at. `far` brings it back. */
export type Sight = 'table' | 'window' | 'bulbs' | 'lamp' | 'candle' | 'leaf' | 'plate' | 'bike' | 'hand' | 'stub' | 'curtain';
/** Where she is in your room. `table` = her chair, and wherever cards are dealt or she leaves she is back there by herself. `lamp` = the chair pulled up to your lamp. `window` = she stands at the window, small, and with { body: 'turn' } she looks out of it. `mirror` = there too, with { body: 'turn' } and a shut window: the dark glass shows her face, with the eyes, the mouth and the hands of her pose, and she watches you in it. `drapes` = behind your curtain, badly (first { body: 'gone' }; any other body brings her back). */
export type Place = 'table' | 'lamp' | 'window' | 'mirror' | 'drapes';

/** Where her voice comes from while nobody sees her. */
export type Whence = 'wardrobe' | 'ceiling';

export type Fx =
  /** { fx: 'leaf' } puts it there, { fx: 'no-leaf' } takes it away. Doing it twice changes nothing. It stays until then, also when the game is closed in between. */
  | Prop | `no-${Prop}`
  /** The camera goes there: { fx: 'see-leaf' }. { fx: 'far' } comes back. */
  | `see-${Sight}`
  /** She hangs from your ceiling, until the next thud. */
  | 'hang'
  /** You light the candle. */
  | 'match'
  /** The rain has moved her mouth, until somebody paints a new one. */
  | 'smear'
  /** It rains outside, until the end of the scene. */
  | 'rain'
  /** She goes there. */
  | `to-${Place}`
  /** She shakes dust from a wing onto the table, to write in ({ write: …, on: 'table' }). She wipes it away with one arm, or with both. */
  | 'shed' | 'wipe' | 'wipe-both'
  /** Night 6: her right hand wipes her eyes, then the rest of her face. It takes the mouth along, falls on the table, and there is the smile on its back. It turns over. (When something makes her jump it goes back to the cards.) */
  | 'wipe-face' | 'hand-over'
  /** The rain gets a corner of her smile. */
  | 'smear'
  /** The window as it has to be now, however it was before. ('window' turns it round and belongs to the endings.) */
  | 'window-open' | 'window-shut'
  /** The candle has burned down to its last number. She puts it back closer to herself. */
  | 'burnt' | 'candle-hers' /* you hold it up to the window, and put it back */ | 'candle-up' | 'candle-down'
  /** The door of your fridge: cold light from the right for as long as it is open. `ease` = shut, but very gently. ('fridge' alone is only its hum and a flash.) */
  | 'fridge-open' | 'fridge-shut' | 'fridge-ease'
  /** The dark gives her colour back: green and pink come into hair, wings and antennae while you watch. The lamps take a little of it every night. */
  | 'green'
  /** Something makes both of you jump. Her chair rocks under her. One of your cards falls off the table, and you pick it up. The brightest bulb swings and shines up, as if somebody had touched it. A small red light goes down to the street and is switched off there. */
  | 'startle' | 'wobble' | 'card-falls' | 'that-bulb' | 'red-dot'
  /** A plane over your city: a small light that blinks, and goes where her antennae say ({ ant: 'left' }, { ant: 'right' }). It lands behind the roofs. */
  | 'plane' | 'plane-lands'
  /** The four rings on her wings open and look at you, one after the other. The one on that side looks at the lamp. They close when she turns back to you. */
  | 'wing-eyes' | 'wing-eye-lamp'
  /** Your own eyes. When you peek, there is a slit, and the window is in it. */
  | 'eyes-shut' | 'eyes-peek' | 'eyes-open'
  /** Twice, under what was written last on the bill. She taps on the picture that is up ({ show }). */
  | 'underline' | 'tap-page'
  /** She turns the spoon over that is up ({ show: 'spoon' }). In its hollow she is upside down, the way she looks just now, on its back she is the right way up. */
  | 'spoon-back'
  | 'tap' | 'knock' | 'thud' | 'fall' | 'fridge' | 'flicker' | 'thunder' | 'power-off' | 'power-on' | 'moonlight' | 'dust' | 'kiss' | 'bulb' | 'plug' | 'sparkle' | 'camera' | 'page' | 'door' | 'window' | 'toast' | 'wind' | 'click'
  /** Two pats on the head: yours (the picture nods, her hand comes from above) or the lamp's (it swings). */
  | 'pat' | 'pat-lamp'
  /** The moon lays a stripe across the table (until dawn). The room turns pink and gold for a few seconds. */
  | 'stripe' | 'rosy'
  /** Her umbrella lies on your floor; the second time she takes it with her. */
  | 'umbrella'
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
/** A direction without words. */
export type Stage = { pose: Pose; ms?: number } | { fx: Fx } | { wait: number } | { show: CutName | null } | { /** Only in `meanwhile`: goes on when this much of the line has been typed, 0 to 1. Unlike `wait` it keeps step with every text speed and every language. */ at: number } | { /** Number four on the bill is yours: null = it is still blank, a text = you write it there. */ four: T | null } | { /** The notebook, open at the page with these lines on it. She signed them on other nights. ({ fx: 'book' } is an empty page.) */ book: T[] } | { /** One small word, with a finger in the dust on the table, while somebody else is talking. */ dust: T } | { /** A drawing in the dust. She looks up between the lines. 'you' = your portrait. 'lamp' = the lamp, very small, in a corner of it. */ sketch: Sketch };
export type Sketch = 'you' | 'lamp';
/** What goes on while a line is being typed and read: { tell: …, meanwhile: [{ at: 0.6 }, { fx: 'window-open' }] }. Nobody waits for it. Whoever reads faster gets the rest at once, so the next line always finds the room as it has to be. */
export interface Meanwhile { meanwhile?: Stage[] }
export type Beat =
  | { say: T; pose?: Pose; near?: Near; from?: Whence } & Meanwhile
  /** `mirrored`: back to front, written from the other side. `above`: older lines on the same page. */
  | { write: T; pose?: Pose; on?: Spot; mirrored?: true; above?: T[] } & Meanwhile
  | { paper: T; pose?: Pose } & Meanwhile
  /** `on: 'table'`: the word in quotation marks stands there in the dust, and nobody wipes it away tonight. */
  | { tell: T; pose?: Pose; on?: 'table' } & Meanwhile
  | { ask: Choice[]; id?: string }
  /** { show: 'spoon' } lays a small picture on the table, null takes it away. It also leaves when a hand starts or she goes. */
  | Stage
  | { do: Effects }
  | { if: Cond; then: Beat[]; else?: Beat[] };

/** One short line during a hand, with the body note that contradicts it. */
export interface Bark { say?: T; write?: T; pose?: Pose; /** Something that happens with the line, or `late` milliseconds after it. */ fx?: Fx; late?: number; /** For `called`: it speaks of this part, or of so many of them, and only then she says it. */ of?: Part | 1 | 2 }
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
export type BarkKind = 'deal' | 'last' | 'youTook' | 'youDodged' | 'called' | 'sheTook' | 'sheDodged' | 'won' | 'lost' | /** Both Blackouts have met: only in Insomnia, with that house rule. */ 'nobody' | 'fed' | 'thrice' | 'asks';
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

export interface Post { t: T; /** Small line under the post, for example the time or the place. */ at?: T; /** Emoji-free description of the picture: which pose of the puppet, what hides her mouth. */ pic?: { pose: Pose; prop?: 'card' | 'sleeve' | 'palm' | 'cup' | 'cake' | 'lamp' | 'leaf' } }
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
  /** The second time around. After that nobody says anything. */
  asksAgain: Beat[]; letGoAgain: Beat[];
  /** Lights off, but you got rid of it. "do you want it?" The first choice must carry { ending: 'moonrise' }. */
  wonDark: Beat[];
  /** Lights on and you lost. "ONE MORE?" Yes: { ending: 'onemore' }. No: { flag: 'switch' }, the player goes to the lights. */
  lostLit: Beat[];
}
/** Endless mode. */
export interface InsomniaText { intro: Beat[]; /** One line per night, cycled. */ nights: T[]; over: Beat[]; barks: Barks }
