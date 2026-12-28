/** Where an element lies on the stage, in units of the stage. */
import type { Stage } from '../../engine/stage.ts';

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Also right on a phone that is held upright: there the stage is turned, and its left side is not the left side of the screen. */
export function boxOnStage(stage: Stage, element: HTMLElement): Box {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  const a = stage.map(left, top);
  const b = stage.map(right, bottom);
  return {
    x0: Math.min(a.x, b.x),
    x1: Math.max(a.x, b.x),
    y0: Math.min(a.y, b.y),
    y1: Math.max(a.y, b.y),
  };
}
