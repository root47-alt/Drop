/** What the game still knows after it was closed: the settings, what the player has earned and drawn, and the run on the table. */
import { ALL_NIGHTS, everythingOpen } from './allnights.ts';
import type { Drawn } from './art/drawnmouth.ts';
import { guessLang, type Lang } from './engine/i18n.ts';
import { spoken } from './engine/langs.ts';
import { load, save } from './engine/store.ts';
import type { Run } from './rules/model.ts';
import { completeProfile, newProfile, type Profile } from './rules/profile.ts';
import { playable } from './rules/saved.ts';
import { stillWaiting, type Waiting } from './rules/waiting.ts';

export interface Settings {
  lang: Lang;
  /** Volumes, from 0 to 1. */
  master: number;
  music: number;
  sfx: number;
  voice: number;
  amb: number;
  /** How fast lines are written: 0.7 slow, 1 normal, 1.6 fast, 9 at once. */
  text: number;
  shake: boolean;
  flash: boolean;
  full: boolean;
  auto: boolean;
  /** How she comes in, and how it ends. Without them one goes straight on to the cards. */
  scenes: boolean;
}

/** A mouth that she wears at the card table, for one run or for good. `mouth: null` is her own lipstick, chosen for good. */
export interface Worn {
  mouth: Drawn | null;
  forGood: boolean;
}

export interface SaveData {
  v: 1;
  settings: Settings;
  /** The run at the card table, as it was after the last choice. */
  table: Run | null;
  /** The last run that came to the end of the demo, and the mouth that she wears in it. See table/waiting.ts. */
  waiting: (Waiting & { worn: Worn | null }) | null;
  /** What the player has earned at the card table. */
  profile: Profile;
  /** The mouths that the player has drawn for her, the newest last. */
  mouths: Drawn[];
  /** The one of them that she wears now. */
  worn: Worn | null;
  /** The mouths on the pictures of the endings, if you had drawn one: see table/hermouth.ts. */
  photos: Partial<Record<string, Drawn>>;
  /** What was explained already, or shown for the first time (Game.first). */
  taught: string[];
  /** Lines that have not been said yet, as places in their lists (Game.bag). */
  bags: Record<string, number[]>;
}

const newSave = (): SaveData => ({
  v: 1,
  settings: {
    lang: guessLang(spoken.map(({ id }) => id)),
    master: 0.9,
    music: 0.7,
    sfx: 0.85,
    voice: 0.9,
    amb: 0.7,
    text: 1,
    shake: true,
    flash: true,
    full: false,
    auto: false,
    scenes: true,
  },
  table: null,
  waiting: null,
  profile: newProfile(),
  mouths: [],
  worn: null,
  photos: {},
  taught: [],
  bags: {},
});

export const readSave = (): SaveData =>
  ALL_NIGHTS ? { ...readOwnSave(), ...everythingOpen() } : readOwnSave();

/** The save file, or a new one. Whatever the game has learned since then begins as in a new one, and what it no longer knows is left out. */
function readOwnSave(): SaveData {
  const saved = load<Partial<SaveData>>('save');
  const empty = newSave();
  if (saved?.v !== 1) return empty;
  return {
    ...known(empty, saved),
    settings: known(empty.settings, saved.settings ?? {}),
    profile: completeProfile(saved.profile),
    table: playable(saved.table),
    waiting: stillWaiting(saved.waiting),
  };
}

export function writeSave(data: SaveData): void {
  if (!ALL_NIGHTS) save('save', data);
}

/** The fields of `empty`, with what stands in the save file wherever it has them. */
function known<Fields extends object>(empty: Fields, saved: Partial<Fields>): Fields {
  const fields = Object.entries(saved).filter(([name]) => name in empty);
  return { ...empty, ...Object.fromEntries(fields) };
}
