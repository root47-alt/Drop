import type { Pt } from '../../engine/stage.ts';
import type { Game } from '../../game.ts';

/** A place on the stage. */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Where something on the page stands on the stage. */
export function boxOf({ stage }: Game, el: HTMLElement): Box {
  const box = el.getBoundingClientRect();
  const from = stage.map(box.left, box.top);
  const to = stage.map(box.right, box.bottom);
  return { left: from.x, top: from.y, right: to.x, bottom: to.y };
}

/** The middle of something on the page, so that numbers can fly there. */
export function middleOf(g: Game, el: HTMLElement): [x: number, y: number] {
  const { left, top, right, bottom } = boxOf(g, el);
  return [(left + right) / 2, (top + bottom) / 2];
}

export const isInside = ({ x, y }: Pt, { left, top, right, bottom }: Box): boolean =>
  x >= left && x <= right && y >= top && y <= bottom;
