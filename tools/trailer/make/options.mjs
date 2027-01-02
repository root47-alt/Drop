/** What somebody wants to have: the words behind `make.mjs`. */
import { SHOTS } from '../shots/index.mjs';

const PRODUCTS = ['trailer', 'phones', 'screenshots', 'page'];
const HOW = `node tools/trailer/make.mjs <en|es> [quick] [only=${PRODUCTS.join(',')}] [again=night,draw]

  en | es      the language of the game and of the painted words
  quick        a rehearsal: half the size, 30 pictures a second, into out/rehearsal/
  only=…       not everything: the trailer, the films for phones, the screenshots, the loops for the shop page
  again=…      films these shots once more, although they are there`;

/** Size, pictures a second, and how many pixels a zoomed shot gets for one pixel of the stage. */
const GOOD = { width: 1920, height: 1080, fps: 60 };
const QUICK = { width: 960, height: 540, fps: 30, sharp: 1 };

export function readOptions(words) {
  const [language, ...rest] = words;
  const wishes = Object.fromEntries(rest.map((word) => word.split('=')));
  const { quick, only = PRODUCTS.join(','), again = '', ...others } = wishes;
  const products = only.split(',');
  const isSense =
    ['en', 'es'].includes(language) &&
    !Object.keys(others).length &&
    products.every((product) => PRODUCTS.includes(product)) &&
    listOf(again).every((name) => SHOTS.some((shot) => shot.name === name));
  if (!isSense) {
    console.error(HOW);
    process.exit(1);
  }
  const isQuick = 'quick' in wishes;
  return { language, isQuick, products, again: listOf(again), size: isQuick ? QUICK : GOOD };
}

const listOf = (words) => words.split(',').filter(Boolean);
