/**
 * Everything that is filmed. A shot is
 *
 *   name, query      the name of its files, and the end of the address that starts the game at the right place
 *   play(camera)     what happens in front of the camera: record/camera.mjs
 *   seconds          about how long it will be, so that somebody can say how long all of it takes. 0 for a still
 *   sharp            how many pixels it needs for one pixel of the stage. More than 1 where a film zooms in
 *   dice             the same number, the same film: what she says and how she moves is chosen by chance
 *   save             what this player has done before: save.ts
 *   hasPointer       is there a pointer to be seen?
 */
import { around } from './around.mjs';
import { loops } from './loops.mjs';
import { night } from './night.mjs';
import { special } from './special.mjs';
import { stills } from './stills.mjs';

export const SHOTS = [night, ...special, ...around, ...loops, ...stills];
