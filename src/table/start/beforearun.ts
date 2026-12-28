/** What the pages before a run have in common: she sits at her table, and a switch turns on the light over it. */
import type { Game } from '../../game.ts';
import { hangHouseLamps } from '../frame/houselamps.ts';
import type { FrameSounds } from '../frame/sounds.ts';
import { goToTheTable } from '../frame/tothetable.ts';
import type { LightSwitch } from './lightswitch.ts';
import type { HerOpinion } from './opinion.ts';
import './beforearun.css';

/** On the title she sits closer. Here the camera draws back: both her arms can be seen down to the tips of her elbows, above the papers on the table. */
const TITLE_SEAT = [-372, -22, 1.06] as const;
const SEAT = [-551, 178, 0.77] as const;

export function setTheScene(g: Game, sounds: FrameSounds): void {
  const { world, gfx } = g;
  hangHouseLamps(g);
  world.look(...TITLE_SEAT, true);
  world.look(...SEAT);
  gfx.post.fade = 0;
  g.playMusic('title', 0.8);
  sounds.prepareFirstNight();
}

interface Leaving {
  root: HTMLElement;
  lights: LightSwitch;
  sounds: FrameSounds;
  herOpinion: HerOpinion;
}

/** The switch goes up, the lamps flare, and the curtain flies away. */
export async function flipTheSwitch(g: Game, { root, lights, sounds, herOpinion }: Leaving): Promise<void> {
  lights.flip();
  sounds.lightsOn();
  herOpinion.seesTheLight();
  await g.wait(170);
  root.classList.add('gone');
  await goToTheTable(g);
}
