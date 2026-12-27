/** The eight stickers, drawn in ink: printed on white paper, cut out by hand, and a little shiny. */
import type { P2 } from '../art/brush.ts';
import type { StickerId } from '../rules/stickers.ts';
import { at, blob, CREAM, edges, INK, kissed, LIP, PINK, poly, spot, uri } from '../ui/scrawl.ts';
import { filled, outline, points, stroke } from './ink.ts';

/** Every sticker is drawn in a square of this size. */
const SIZE = 120;
const GOLD = '#ffcb3d';
const DARK_GOLD = '#ee9d1c';
const VIOLET = '#8e63e6';
const DARK_VIOLET = '#6a43c0';

/** Address of a sticker's picture, for the background of an element. */
export const stickerUrl = (id: StickerId): string => uri(SIZE, SIZE, DRAWINGS[id]());

const DRAWINGS: Record<StickerId, () => string> = {
  bolt() {
    const bolt = points('70,16 32,66 55,66 45,105 90,51 66,51 80,16');
    const shade = points('80,16 66,51 90,51 45,105 52,76 70,58 58,56');
    const light = shine('64,26 50,46 42,57');
    return cutOut(poly(bolt), [filled(bolt, GOLD), filled(shade, DARK_GOLD), edges(bolt, 3.4, 2, 2), light]);
  },

  star() {
    const middle: P2 = [60, 63];
    const star = starPoints(5, 47, 21, middle);
    const light = shine('40,50 52,46 56,38');
    return cutOut(poly(star), [
      filled(star, GOLD),
      facets(star, middle, DARK_GOLD),
      edges(star, 3.2, 4, 2),
      light,
    ]);
  },

  glitter() {
    const middle: P2 = [60, 60];
    const spark = starPoints(4, 45, 18, middle);
    const colours = ['#fffaf0', '#c9f5dd', '#ffe27a'];
    const grains = points('60,34 48,56 70,62 56,78 80,58 38,62 64,88');
    const glitter = grains.map(([x, y], i) => spot(x, y, 3.4, colours[i % colours.length], i));
    return cutOut(poly(spark), [
      filled(spark, '#ff8fc4'),
      facets(spark, middle, '#b99bff'),
      ...glitter,
      edges(spark, 3.2, 6, 2),
    ]);
  },

  /** The back of one of her cards, and somebody has left a mark. */
  corner() {
    const card = points('24,18 98,18 98,64 60,102 24,102');
    const pattern = points('54,34 70,54 54,74 38,54');
    const fold = points('98,64 60,102 57,61');
    return cutOut(poly(card), [
      filled(card, DARK_VIOLET),
      filled(pattern, VIOLET),
      edges(card, 3.4, 5, 2),
      filled(fold, CREAM),
      edges(fold, 3.6, 8, 2),
    ]);
  },

  magnet() {
    const magnet = 'M22 22h26v40a12 12 0 0 0 24 0v-40h26v40a38 38 0 0 1-76 0z';
    const tips = at('M22 22h26v18h-26zM72 22h26v18h-26z', '#fffaf0');
    const joints = stroke(points('20,40 35,41 50,40'), 4) + stroke(points('70,40 85,41 100,40'), 4);
    const light = shine('30,50 31,68 40,82');
    return cutOut(magnet, [at(magnet, LIP), tips, outline(magnet), joints, light]);
  },

  bell() {
    const bell = blob(points('60,15 78,23 86,48 90,72 103,88 60,93 17,88 30,72 34,48 42,23'));
    const shade = blob(points('66,16 78,23 86,48 90,72 103,88 72,92 76,60'));
    const clapper = spot(60, 98, 10, INK) + spot(60, 96, 6.5, DARK_GOLD);
    const light = shine('44,34 40,52 38,68');
    return cutOut(bell, [clapper, at(bell, GOLD), at(shade, DARK_GOLD), outline(bell), light]);
  },

  lips() {
    const paper = blob(points('60,18 98,32 108,62 90,94 60,102 30,94 12,62 22,32'));
    const kiss = `<g transform="translate(18 32) scale(.42 .46)">${kissed('#17101f', 5)}</g>`;
    return cutOut(paper, [at(paper, '#ffb3cf'), kiss]);
  },

  umbrella() {
    const roof = 'M14 60q4-40 46-44q42 4 46 44q-12-12-23 0q-11-12-23 0q-12-12-23 0q-11-12-23 0z';
    const shade = 'M60 16q42 4 46 44q-12-12-23 0q-2-30-23-44z';
    const handle = stroke(points('60,14 60,60 60,92 66,102 76,98 77,90'), 5);
    const drops = spot(28, 84, 5, PINK) + spot(94, 78, 4, PINK);
    const light = shine('30,44 38,32 48,25');
    return cutOut(`${roof}M56 58h8v40h12v6h-16z`, [
      handle,
      at(roof, VIOLET),
      at(shade, DARK_VIOLET),
      outline(roof),
      light,
      drops,
    ]);
  },
};

/** White paper stands out all around the shape, and an ink line runs around the paper. */
function cutOut(shape: string, inside: readonly string[]): string {
  const border = (colour: string, width: number): string =>
    at(shape, colour, `stroke="${colour}" stroke-width="${width}" stroke-linejoin="round"`);
  return border(INK, 23) + border('#fffaf0', 15) + inside.join('');
}

/** The lamp over the counter mirrors itself in the foil. */
const shine = (places: string): string => stroke(points(places), 4.6, '#ffffff', 3);

/** Points on a star, from the tip on top and around. */
function starPoints(tips: number, long: number, short: number, [x, y]: P2): P2[] {
  return Array.from({ length: tips * 2 }, (_, i): P2 => {
    const angle = (i / tips - 0.5) * Math.PI;
    const far = i % 2 ? short : long;
    return [x + Math.cos(angle) * far, y + Math.sin(angle) * far];
  });
}

/** Every second facet lies in the shade, so that the star looks folded. */
function facets(star: P2[], middle: P2, colour: string): string {
  const tips = star
    .map((tip, i) => ({ tip, next: star[(i + 1) % star.length] }))
    .filter((_, i) => i % 2 === 0);
  return tips.map(({ tip, next }) => filled([tip, next, middle], colour)).join('');
}
