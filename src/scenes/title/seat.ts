/** How she sits on the title, and what lies on the table in front of her. */
import type { CardFace } from '../../art/cards.ts';
import type { Pose } from '../../content/types.ts';
import type { World } from '../world.ts';

/** To the right, just far enough away that feathers and wings are in the picture. */
export const SEAT = { x: -402, y: 4, near: 0.98 } as const;

export const REST: Pose = {
  eyes: 'happy',
  mouth: 'smile',
  ant: 'up',
  wings: 'open',
  body: 'lean',
  hands: 'arms',
};

/** What is left from last time, half under her elbow: a pair and the odd one. */
export function leaveCardsOnTheTable(world: World): void {
  const lay = (sym: CardFace, x: number, y: number, turn: number): void => {
    const nth = world.cards.size;
    const card = world.add({ id: 900 + nth, sym, bow: false }, 'table');
    card.x.snap(x);
    card.y.snap(y);
    card.r.snap(turn);
    card.flip.snap(1);
    card.z = world.cards.size;
  };
  lay('spool', 1262, 906, -0.34);
  lay('spool', 1300, 899, -0.06);
  lay('blackout', 1352, 908, 0.24);
}
