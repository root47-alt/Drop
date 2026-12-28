/**
 * Title, start page and collection hang on one and the same curtain. Nobody should see holes in it on the way
 * from one to the other, so everything they show is fetched while the player still looks at the title.
 */
import { loadGestures } from '../../art/load.ts';
import type { Game } from '../../game.ts';
import { LAMP_IDS } from '../../rules/lamps.ts';
import { lampUrl } from '../lampart.ts';
import { Sleeper } from '../sleeper.ts';
import { loadLampMeasures } from './hanglamp.ts';

const PAINTINGS = ['jar', 'lever', 'meter', 'plate'].map((name) => `art/frame/${name}.webp`);

let ready: Promise<unknown> | null = null;
/** As long as somebody holds on to a picture, it is there at once wherever it hangs. */
const pictures: HTMLImageElement[] = [];

export function getPagesReady(g: Game): Promise<unknown> {
  const urls = [...PAINTINGS, ...LAMP_IDS.map(lampUrl)];
  return (ready ??= Promise.all([loadLampMeasures(), Sleeper.load(g), herHands(g), ...urls.map(load)]));
}

/** On all of these pages she rests her chin on her hands. Her other gestures arrive later. */
const herHands = (g: Game): Promise<void> => loadGestures(g.gfx, g.world.lumi, ['chin']);

/** A picture that cannot be loaded is no reason to wait for it. */
const load = (url: string): Promise<void> =>
  new Promise((resolve) => {
    const picture = new Image();
    picture.onload = picture.onerror = () => resolve();
    picture.src = url;
    pictures.push(picture);
  });
