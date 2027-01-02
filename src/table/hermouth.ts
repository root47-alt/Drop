/** The mouth that you have drawn for her. She wears it until the week is over, or for good if you choose it in the collection. */
import type { Drawn } from '../art/drawnmouth.ts';
import type { Game } from '../game.ts';
import type { EndingId } from '../rules/endings.ts';

/** Null: her own lipstick. */
export const mouthOf = ({ data }: Game): Drawn | null => data.worn?.mouth ?? null;

/** Between two weeks: the one that you have chosen for good, or else the last one that you drew. */
export const mouthBetweenRuns = ({ data }: Game): Drawn | null =>
  data.worn ? data.worn.mouth : (data.mouths.at(-1) ?? null);

/** You have just drawn it: she keeps it on until this week ends. */
export function wearThisWeek({ data }: Game, mouth: Drawn): void {
  data.worn = { mouth, forGood: false };
}

/** Chosen in the collection: in every week from now on. Null: her own lipstick. */
export function wearForGood({ data }: Game, mouth: Drawn | null): void {
  data.worn = { mouth, forGood: true };
}

/** You drew it in this run, and she is going to lose it with the next one. */
export const freshlyDrawnMouth = ({ data }: Game): Drawn | null =>
  data.worn && !data.worn.forGood ? data.worn.mouth : null;

/** A saved game knows only how a mouth looks, not which one of them it was. */
export function isWornForGood({ data }: Game, mouth: Drawn | null): boolean {
  const { worn } = data;
  return !!worn?.forGood && JSON.stringify(worn.mouth) === JSON.stringify(mouth);
}

/** A new week begins with her own lipstick, unless you want her to keep yours. */
export function putOnFreshLipstick({ data }: Game): void {
  if (!data.worn?.forGood) data.worn = null;
}

export function paintHerMouth(g: Game, mouth = mouthOf(g)): void {
  g.world.lumi.drawn = mouth;
  g.world.lumi.redraw();
}

/** The photo of an ending is a memory: it keeps the mouth that she wore when you saw that ending for the first time. */
export function keepOnThePhoto({ data }: Game, id: EndingId): void {
  if (data.worn?.mouth) data.photos[id] ??= data.worn.mouth;
}

export const mouthOnThePhoto = ({ data }: Game, id: EndingId): Drawn | null => data.photos[id] ?? null;
