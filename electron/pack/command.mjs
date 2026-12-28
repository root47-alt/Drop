/** What the command line asks for (its words stand in ../pack.mjs), and the names and numbers that go with it. */
import { createRequire } from 'node:module';
import path from 'node:path';
import { config as names } from '../names.mjs';

const words = process.argv.slice(2);

/** For which computer: win32, linux or darwin (a Mac), and x64 or arm64. */
export const [platform = process.platform, arch = 'x64'] = words.filter((word) => !word.startsWith('--'));
/** For the upload. Such a package only starts through Steam. */
export const forSteam = words.includes('--steam');
/** The free demo instead of the full game. */
export const demo = words.includes('--demo');

/**
 * A package for Steam needs your own names and numbers. With 480, a test game by Valve, Steam would start that one instead. --anyway is only for
 * trying out the packing.
 */
export const config = names(forSteam && !words.includes('--anyway'), demo);

export const pkg = createRequire(import.meta.url)('../../package.json');

/** The folder of the built game. */
export const game = demo ? 'dist-demo' : 'dist';

const project = path.join(import.meta.dirname, '../..');
/** Where a file of the project lies. */
export const from = (...names) => path.join(project, ...names);
