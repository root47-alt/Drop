/** The sign for something that she says in her sleep: a small bubble with a Z in it. */
import { area, CREAM, INK, solid, uri } from '../../ui/scrawl.ts';
import { filled, points } from '../ink.ts';

const WIDE = 100;
const HIGH = 90;
/** Its tip points down to the left, to where she lies. */
const BUBBLE = points('10,34 18,15 46,8 78,12 93,32 87,54 64,65 46,66 22,86 29,63 14,52');
const SHADE = points('40,58 70,58 84,42 100,40 92,70 50,76 34,70');
const Z = points('31,16 72,14 73,26 52,44 75,43 74,57 29,58 29,47 52,28 31,29');

export const sleepBubble = (): string =>
  uri(WIDE, HIGH, solid(BUBBLE, CREAM, area(SHADE, '#e6d3e8'), 7, 4) + filled(Z, INK));
