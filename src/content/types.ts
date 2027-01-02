/**
 * How everything that Lumi says and does is written down.
 *
 * Three voices, and they are never mixed (docs/WRITING.md):
 *   say    her painted mouth: CAPITALS and sparkle, and it may lie. Pink letters.
 *   write  her own hand: all lowercase, and always true.
 *   tell   the narrator: a few words to you, in the present tense. Always true.
 */
import type { Gesture } from '../art/gestures.ts';
import type { T } from '../engine/i18n.ts';

// ---------------------------------------------------------------- her body
/** 'fluster' = caught: squeezed shut, with a scribbled blush. Rare, only when she is really thrown. */
export type Eyes =
  'calm' | 'happy' | 'wide' | 'sly' | 'sad' | 'closed' | 'away' | 'cross' | 'fluster' | 'half';
export type MouthShape =
  'smile' | 'grin' | 'smirk' | 'open' | 'laugh' | 'pout' | 'flat' | 'wobble' | 'dizzy' | 'kiss' | 'none';
export type Ant = 'calm' | 'up' | 'flat' | 'droop' | 'left' | 'right' | 'twitch';
export type Wings = 'calm' | 'open' | 'fold' | 'flap' | 'droop';
/** 'gone' = she is not in the room. If her eyes are open, she looks in through the window. */
export type Body = 'sit' | 'lean' | 'back' | 'low' | 'flop' | 'gone';

/** Body language. What is left out stays as it was. */
export interface Pose {
  eyes?: Eyes;
  mouth?: MouthShape;
  ant?: Ant;
  wings?: Wings;
  body?: Body;
  /** 0 to 1. Fades by itself. */
  blush?: number;
  /** Where she looks until her eyes change again. Without it they follow you. */
  look?: 'lamp' | 'window';
  /** What her hands do in this moment. The next pose that does not say anything about them folds her arms again. */
  hands?: 'arms' | Gesture;
}

/** One short line at the card table: said or written, and how she looks while she does it. */
export interface Bark {
  say?: T;
  write?: T;
  pose?: Pose;
}

// ---------------------------------------------------------------- a scene
/** The scenes are lists of beats, one after the other. src/scenes/play.ts plays them. */
export type Beat =
  | ({ say: T; pose?: Pose; near?: Near; from?: Whence } & Meanwhile)
  /** `on: 'table'` = with a finger in the dust. It stays there until somebody wipes it. Without it the line stands in the air: her inner voice. */
  | ({ write: T; pose?: Pose; on?: 'table' } & Meanwhile)
  | ({ tell: T; pose?: Pose } & Meanwhile)
  | { ask: readonly Choice[] }
  /** She moves, and after so many milliseconds it goes on. */
  | { pose: Pose; ms?: number }
  | { fx: Fx }
  | { wait: number }
  /** Lays a picture on the table. `null` takes it away. */
  | { show: CutName | null };

export interface Choice {
  t: T;
  then?: readonly Beat[];
}

/**
 * What goes on while a line is being typed and read. Nobody waits for it: whoever reads faster gets the rest at once,
 * so the next line always finds the room as it has to be. `at` = goes on when so much of the line has been typed, 0 to 1.
 */
export interface Meanwhile {
  meanwhile?: readonly Cue[];
}
export type Cue = { at: number } | { fx: Fx };

/** Her lips from very near, in a panel of their own, while she says it. */
export type Near = 'smile' | 'grin' | 'laugh';
/** Where her voice comes from while nobody sees her. */
export type Whence = 'wardrobe' | 'ceiling';
/** The pictures for { show: … }. Their places are in src/ui/cutin.ts. */
export type CutName = 'id' | 'spoon';

/** The stage directions: { fx: 'toast' }. What each of them does: src/scenes/stagehand.ts. */
export type Fx =
  // What one hears.
  | 'tap'
  | 'knock'
  | 'door'
  | 'toast'
  | 'click'
  | 'silence'
  | 'music'
  // The weather and the window.
  | 'thunder'
  | 'rain'
  | 'wind'
  | 'window-open'
  | 'window-shut'
  // Your lamps, your candle and the moon.
  | 'flicker'
  | 'power-off'
  | 'power-on'
  | 'candle'
  | 'match'
  | 'no-candle'
  | 'moonlight'
  | 'no-moon'
  // What lies on the table.
  | 'plate'
  | 'no-plate'
  | 'lipstick'
  | 'no-lipstick'
  | 'crumbs'
  | 'shed'
  | 'wipe'
  // What she does.
  | 'hang'
  | 'thud'
  | 'dust'
  | 'pat'
  | 'smear'
  // Where you look, and what you do.
  | 'near'
  | 'far'
  | 'camera';
