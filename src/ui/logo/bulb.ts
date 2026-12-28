/** The bulb: it is the O of BLACKOUT and the body of the moth, and its filament is a smile. */
import type { P2, P3 } from '../../art/places.ts';
import { area, at, blob, clip, line, poly, rim } from '../scrawl.ts';
import type { Palette } from './palette.ts';
import { BULB } from './plan.ts';

// ---------------------------------------------------------------- the drawing, in radii from the middle of the glass
type Places = readonly (readonly number[])[];
// prettier-ignore
const GLASS = [[-0.4, -1.14], [-0.5, -0.88], [-0.86, -0.5], [-1.04, 0.04], [-0.86, 0.6], [-0.36, 0.98], [0.22, 1.02], [0.76, 0.72], [1.04, 0.14], [0.92, -0.42], [0.54, -0.86], [0.44, -1.14]];
// prettier-ignore
const LIGHT = {
  warm: [[-0.72, -0.24], [-0.34, -0.7], [0.3, -0.68], [0.74, -0.16], [0.66, 0.42], [0.12, 0.74], [-0.5, 0.52]],
  hot: [[-0.5, -0.02], [-0.2, -0.38], [0.24, -0.36], [0.5, 0.02], [0.34, 0.38], [-0.06, 0.5], [-0.42, 0.3]],
  low: [[1, -0.3], [1.1, 0.3], [0.5, 1], [-0.3, 1.08], [-0.78, 0.76], [-0.14, 0.86], [0.48, 0.64], [0.84, 0.16]],
};
/** Strokes have a width as well, in tenths of the radius. */
// prettier-ignore
const WIRES = [
  [[-0.2, -1.2, 0.8], [-0.23, -0.72, 0.62], [-0.42, -0.32, 0.5], [-0.58, 0.04, 0.9]],
  [[0.22, -1.2, 0.8], [0.25, -0.72, 0.62], [0.45, -0.34, 0.5], [0.6, -0.04, 0.9]],
];
// prettier-ignore
const SMILE = {
  lips: [[-0.66, -0.02], [-0.3, 0.14], [0.02, 0.18], [0.36, 0.1], [0.68, -0.11], [0.52, 0.3], [0.1, 0.52], [-0.36, 0.42]],
  mouth: [[-0.48, 0.12], [-0.1, 0.25], [0.3, 0.21], [0.54, 0.05], [0.38, 0.29], [0.06, 0.39], [-0.29, 0.33]],
  fangs: [[[-0.27, 0.2], [-0.1, 0.24], [-0.15, 0.37]], [[0.2, 0.22], [0.37, 0.16], [0.31, 0.33]]],
};
// prettier-ignore
const REFLECTIONS = [
  [[-0.76, 0.2, 0.3], [-0.74, -0.16, 1.1], [-0.5, -0.5, 0.3]],
  [[-0.68, 0.42, 0.2], [-0.62, 0.54, 0.8], [-0.52, 0.64, 0.2]],
];
// prettier-ignore
const CAP = {
  border: [[-0.45, -1.72], [0.02, -1.78], [0.47, -1.74], [0.51, -1.42], [0.49, -1.1], [0, -1.05], [-0.47, -1.08], [-0.5, -1.4]],
  shade: [[0.14, -1.9], [0.6, -1.9], [0.62, -1], [0.2, -1], [0.1, -1.4]],
  shine: [[-0.36, -1.9], [-0.22, -1.9], [-0.26, -1], [-0.38, -1]],
  contact: [[-0.26, -1.98], [0.02, -2.03], [0.28, -1.99], [0.4, -1.72], [0, -1.68], [-0.38, -1.7]],
  /** So high the turns of the thread are. */
  thread: [-1.62, -1.43, -1.24],
};

export function bulb(colours: Palette): string {
  const cap = screwCap(colours);
  const places = GLASS.map(inBulb);
  const outline = blob(places);
  const inside = lightInside(colours) + scratches(colours) + smile(colours) + reflections(colours);
  return [
    at(outline, colours.line, thickBorder(colours, 17)),
    rim(places, 17, 0.5, 0.85, 4, colours.line),
    at(outline, colours.glass.base),
    clip(outline, inside),
    cap,
  ].join('');
}

/** From radii to units of the logo. */
const inBulb = ([right, down]: readonly number[]): P2 => [BULB.x + right * BULB.r, BULB.y + down * BULB.r];
const stroke = (places: Places): P3[] =>
  places.map(([right, down, w]) => [...inBulb([right, down]), w * BULB.r * 0.1]);

const thickBorder = ({ line: ink }: Palette, width: number): string =>
  `stroke="${ink}" stroke-width="${width}" stroke-linejoin="round"`;

// ---------------------------------------------------------------- inside of the glass
const lightInside = ({ glass }: Palette): string =>
  area(LIGHT.warm.map(inBulb), glass.warm) +
  area(LIGHT.hot.map(inBulb), glass.hot) +
  area(LIGHT.low.map(inBulb), glass.low);

/** Four thin arcs along the lower right edge. */
function scratches({ wire }: Palette): string {
  let arcs = '';
  for (let nth = 0; nth < 4; nth++) {
    const radius = 0.94 - nth * 0.075;
    const from = 0.02 + nth * 0.1;
    const to = 1.5 - nth * 0.2;
    const arc = Array.from({ length: 6 }, (_, i) => {
      const angle = from + ((to - from) * i) / 5;
      const width = 0.36 * Math.sin((Math.PI * (i + 0.4)) / 5.8);
      return [Math.cos(angle) * radius, Math.sin(angle) * radius, width];
    });
    arcs += line(stroke(arc), wire, nth + 2);
  }
  return arcs;
}

/** Two wires come down and hold it. */
const smile = (colours: Palette): string =>
  [
    ...WIRES.map((wire, i) => line(stroke(wire), colours.wire, 2 + i)),
    at(blob(SMILE.lips.map(inBulb)), colours.lip),
    at(blob(SMILE.mouth.map(inBulb)), colours.line),
    ...SMILE.fangs.map((fang) => area(fang.map(inBulb), '#fff', false)),
  ].join('');

const reflections = ({ wet }: Palette): string =>
  REFLECTIONS.map((places, i) => line(stroke(places), wet, 2 + i)).join('');

// ---------------------------------------------------------------- the metal above it
function screwCap(colours: Palette): string {
  const { metal, line: ink } = colours;
  const outline = poly(CAP.border.map(inBulb));
  const inside = area(CAP.shade.map(inBulb), metal.shade) + area(CAP.shine.map(inBulb), metal.shine);
  const thread = CAP.thread.map((down, i) => {
    const turn = [
      [-0.58, down + 0.03, 0.5],
      [-0.1, down + 0.08, 1.3],
      [0.3, down + 0.03, 1.1],
      [0.6, down - 0.03, 0.5],
    ];
    return line(stroke(turn), ink, i + 4);
  });
  return [
    at(outline, ink, thickBorder(colours, 22)),
    at(outline, metal.base),
    clip(outline, inside),
    ...thread,
    at(blob(CAP.contact.map(inBulb)), ink),
  ].join('');
}
