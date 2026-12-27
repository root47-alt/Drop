import type { Game } from '../../game.ts';

/** Where something on the page stands on the stage, so that numbers can fly there. */
export function middleOf({ stage }: Game, el: HTMLElement): [x: number, y: number] {
  const box = el.getBoundingClientRect();
  const { x, y } = stage.map(box.left + box.width / 2, box.top + box.height / 2);
  return [x, y];
}
