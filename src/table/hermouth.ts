/** The mouth that you have drawn for her. She wears it until the week is over, or for good if you choose it in the collection. */
import type { Drawn } from '../game/run.ts';
import type { Game } from '../game.ts';

/** You have just drawn it: she keeps it on until this week ends. */
export function wearThisWeek({ data }: Game, mouth: Drawn): void {
  data.worn = { mouth, forGood: false };
}

/** Chosen in the collection: in every week from now on. Null: her own lipstick. */
export function wearForGood({ data }: Game, mouth: Drawn | null): void {
  data.worn = mouth && { mouth, forGood: true };
}

/** A new week begins with her own lipstick, unless you want her to keep yours. */
export function putOnFreshLipstick({ data }: Game): void {
  if (!data.worn?.forGood) data.worn = null;
}

/** She comes to the table with the mouth that she wears now. */
export function paintHerMouth({ data, world }: Game): void {
  world.lumi.drawn = data.worn?.mouth ?? null;
  world.lumi.redraw();
}
