/**
 * The lamps over the title, the start page and the collection: eight that this player has met, another mix after every run.
 * Whoever has not met enough of them yet sees a few that make curious.
 */
import type { Game } from '../../game.ts';
import type { LampId } from '../../rules/lamps.ts';
import { SOCKETS } from '../../rules/night.ts';
import type { Profile } from '../../rules/profile.ts';
import { pickSome, randomFrom } from '../../rules/random.ts';
import { lampsSoFar } from '../lampart.ts';
import { Strand } from '../strand.ts';

/** From left to right. The title only shows the ones in the middle. */
const FOR_NEWCOMERS: readonly LampId[] = ['disco', 'rose', 'gold', 'heart', 'lava', 'ghost', 'toast', 'moon'];

export const houseLamps = ({ lamps, runs }: Pick<Profile, 'lamps' | 'runs'>): readonly LampId[] =>
  lamps.seen.length < SOCKETS ? FOR_NEWCOMERS : pickSome(randomFrom(runs), lamps.seen, SOCKETS);

let house: Strand | null = null;

/** Hangs them up in the room at once. Pictures that are still loading appear as soon as they are there. */
export function hangHouseLamps(g: Game): Strand {
  house ??= new Strand(g.gfx, g.world.art, lampsSoFar(g.gfx));
  house.hang(houseLamps(g.data.profile));
  g.world.strand = house;
  return house;
}
