/** What the command line asks for (its words stand in ../../check.mjs), and which program that is. */
import { createRequire } from 'node:module';
import path from 'node:path';
import { config as names } from '../../names.mjs';

const words = process.argv.slice(2);
/** Like only=start,pads */
const settings = Object.fromEntries(
  words.filter((word) => word.includes('=')).map((word) => word.split(/=(.*)/s)),
);
const dev = words.includes('dev');

/** The free demo instead of the full game. */
export const demo = words.includes('demo');
/** The names of some checks, or undefined for all of them. */
export const only = settings.only?.split(',');
/** The folder for pictures and logs, or undefined for none. */
export const pictures = settings.pictures;
/** Names and numbers of the program. */
export const config = names(false, demo);

const linux = process.platform === 'linux';
const project = path.join(import.meta.dirname, '../../..');

/** The file that starts the program. */
export const exe = dev ? createRequire(import.meta.url)('electron') : path.join(folder(), file());
/** What it always gets to hear. The last two only matter without a real screen. */
export const always = [...(dev ? [project] : []), ...(linux ? ['--no-sandbox', '--ozone-platform=x11'] : [])];

function folder() {
  const given = words.find((word) => !word.includes('=') && word !== 'dev' && word !== 'demo');
  const usual = path.join(project, 'release', `${config.exe}-${process.platform}-${process.arch}`);
  return path.resolve(given ?? usual);
}

function file() {
  if (process.platform === 'darwin') return `${config.exe}.app/Contents/MacOS/${config.exe}`;
  return process.platform === 'win32' ? `${config.exe}.exe` : config.exe;
}
