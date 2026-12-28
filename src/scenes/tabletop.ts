/** The table, seen from above: x as on the stage, y from its far edge (0) to yours (720). */
import type { P2 } from '../art/brush.ts';
import { lerp } from '../engine/ease.ts';

/** On the stage it is lower than wide, and a little narrower at its far end. */
const TABLE = { far: 812, near: 1262, depth: 720, narrower: 0.91 } as const;

/** Where a place on the table is on the stage, before the camera looks at it. */
export function tableToStage(x: number, y: number): P2 {
  const nearness = y / TABLE.depth;
  return [960 + (x - 960) * lerp(TABLE.narrower, 1, nearness), lerp(TABLE.far, TABLE.near, nearness)];
}
