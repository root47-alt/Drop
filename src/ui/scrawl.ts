/**
 * The same hand as art/brush.ts, but for the interface: every function returns SVG text, so it stays sharp at every size.
 * Nothing here is a box. Sides bow, corners overshoot, brushes run dry, paper tears.
 * The same numbers always make the same drawing, and `seed` makes another one of it.
 */
export { dice, drift, wob } from '../art/chance.ts';
export { CREAM, INK, LIP, PAPER, PINK } from './scrawl/colours.ts';
export { at, clip, group, svg, uri } from './scrawl/svg.ts';
export { blob, flow, ink, poly } from './scrawl/outlines.ts';
export { area, edges, line, rim, ring, solid, spot } from './scrawl/lines.ts';
export { paper, PAPER_MARGIN, type Sheet } from './scrawl/paper.ts';
export { peg, tape } from './scrawl/holders.ts';
export { swash } from './scrawl/swash.ts';
export { kissed } from './scrawl/kiss.ts';
export { doodle, type Doodle } from './scrawl/doodles.ts';
