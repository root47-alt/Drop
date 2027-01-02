/** The parts of the desktop program that run without a window. They are plain JavaScript, so what the tests need to know about them stands here. */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

/** Names and numbers of the game or of its demo. */
export interface Config {
  appId: number;
  game: string;
  exe: string;
  studioFolder: string;
  gameFolder: string;
  depots: Record<string, number>;
  upload: string[];
  demo: { appId: number; depots: Record<string, number> };
  isDemo?: boolean;
  store?: number;
}
export const config = require('../../electron/config.cjs') as Config;

export const edition = require('../../electron/edition.cjs') as {
  of(names: Config, demo: boolean): Config;
  achievement(id: string): string;
};

export interface Saves {
  load(name: string): string | null;
  save(name: string, raw: string): void;
  flush(last?: boolean): boolean;
}
export const saves = require('../../electron/saves.cjs') as {
  folder(root: string, account: string | null, last?: string | null, demo?: string | null): string;
  open(folder: string, log?: (...words: unknown[]) => void, trouble?: () => void): Saves;
  put(file: string, raw: string): void;
};

export interface Starts {
  starts: number;
  spared: boolean;
  careful: string;
}
export const starts = require('../../electron/starts.cjs') as {
  careful(settings: Starts, version: string): boolean;
  fine(settings: Starts, careful: boolean): boolean;
};
