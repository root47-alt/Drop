/**
 * The name of the game, drawn: a moth whose body is the bulb. The bulb is the O of BLACKOUT, its filament is a smile, and the spots on the wings are her eyes.
 * So the whole thing is a face, and when the light goes out only the eyes and the smile stay on.
 */
import { antennae } from './logo/antennae.ts';
import { bulb } from './logo/bulb.ts';
import { eye, EYE_REACH, glowOfEye, middleOfEye, type Eye } from './logo/eyes.ts';
import { DARK, LIT, type Palette } from './logo/palette.ts';
import { BULB, LOGO, type Side } from './logo/plan.ts';
import { lightOnTheWings, wing } from './logo/wings.ts';
import { letterBeforeTheBulb, wordsBehindTheBulb } from './logo/words.ts';
import { line } from './scrawl.ts';

export { LOGO };

interface Look {
  /** Width in pixels. */
  width?: number;
  /** The bulb burns. */
  lit?: boolean;
  /** With the wire that it hangs on. */
  wire?: boolean;
}

/** The logo as one picture. */
export function logo({ width = LOGO.w, lit = true, wire = true }: Look = {}): string {
  const all = layers(lit);
  const inner = [
    wire ? all.wire : '',
    ...[all.left, all.right].flatMap(({ still, eye }) => [still, eye.iris, eye.lid]),
    all.light,
    all.antennae,
    all.words,
    all.bulb,
  ];
  const height = Math.round((width * LOGO.h) / LOGO.w);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO.w} ${LOGO.h}" width="${width}" height="${height}" overflow="visible">${inner.join('')}</svg>`;
}

/**
 * The same thing for the title screen as separate drawings on top of each other: the wings beat, the eyes look around and blink, and nothing but the moving piece is painted again.
 * The style sheet of the title moves them. The irises follow --ex and --ey.
 */
export function sign(width: number, lit: boolean): string {
  const scale = width / LOGO.w;
  const all = layers(lit);
  return [
    part(all.wire, WHOLE, scale),
    flapping(all.left, -1, scale),
    flapping(all.right, 1, scale),
    all.light && part(all.light, WHOLE, scale, 'lg-glow'),
    part(all.antennae, ANTENNAE, scale, 'lg-ant'),
    part(all.words + all.bulb, WHOLE, scale),
  ].join('');
}

// ---------------------------------------------------------------- the pieces of the title screen
/** A piece of the drawing. */
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
const WHOLE: Box = { x: 0, y: 0, w: LOGO.w, h: LOGO.h };
const ANTENNAE: Box = { x: 480, y: 0, w: 480, h: 180 };
const WINGS: Record<Side, Box> = {
  [-1]: { x: 0, y: 0, w: BULB.x, h: LOGO.h },
  1: { x: BULB.x, y: 0, w: LOGO.w - BULB.x, h: LOGO.h },
};

function part(inner: string, { x, y, w, h }: Box, scale: number, name = ''): string {
  const px = (value: number): string => (value * scale).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${name}" viewBox="${x} ${y} ${w} ${h}" style="left:${px(x)}px;top:${px(y)}px" width="${px(w)}" height="${px(h)}" overflow="visible">${inner}</svg>`;
}

function flapping({ still, eye: { iris, lid, shut } }: Flap, side: Side, scale: number): string {
  const [x, y] = middleOfEye(side);
  const size = EYE_REACH * 2;
  const box: Box = { x: Math.round(x - EYE_REACH), y: Math.round(y - EYE_REACH), w: size, h: size };
  const inner = [
    part(still, WINGS[side], scale),
    part(iris, box, scale, 'lg-iris'),
    part(lid, box, scale),
    part(shut, box, scale, 'lg-shut'),
  ];
  return `<div class="lg-flap ${side < 0 ? 'l' : 'r'}">${inner.join('')}</div>`;
}

// ---------------------------------------------------------------- the drawing
/** Everything that can move is a drawing of its own. */
interface Layers {
  wire: string;
  left: Flap;
  right: Flap;
  /** The warm light of the bulb on the wings. */
  light: string;
  antennae: string;
  words: string;
  bulb: string;
}

interface Flap {
  /** The wing with the white of the eye: nothing on it moves on its own. */
  still: string;
  eye: Eye;
}

function layers(lit: boolean): Layers {
  const colours = lit ? LIT : DARK;
  return {
    wire: wireOfTheBulb(colours),
    left: flap(-1, lit, colours),
    right: flap(1, lit, colours),
    light: lit ? lightOnTheWings() : '',
    antennae: antennae(colours),
    words: wordsBehindTheBulb(colours),
    bulb: bulb(colours) + letterBeforeTheBulb(colours),
  };
}

function flap(side: Side, lit: boolean, colours: Palette): Flap {
  const layersOfEye = eye(side, colours);
  const glow = lit ? '' : glowOfEye(side);
  return { still: wing(side, colours) + glow + layersOfEye.white, eye: layersOfEye };
}

const wireOfTheBulb = (colours: Palette): string =>
  line(
    [
      [BULB.x, -60, 10],
      [BULB.x - 5, 20, 7],
      [BULB.x + 3, 90, 8],
      [BULB.x, 160, 11],
    ],
    colours.line,
    3,
  );
