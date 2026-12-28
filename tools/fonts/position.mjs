/** Where a sign sits in its square. */
import { FONTS } from './originals.mjs';
import { drawingsIn, placesOfTables } from './table.mjs';

/**
 * Two of the Chinese fonts have , ; : ! ? in the middle of the square, as people in Taiwan write them. In mainland China they stand close behind the
 * word, or every line gets holes. How far they go to the left, in parts of the type size.
 */
const TO_THE_LEFT = {
  'long-cang': { '，；': -0.28, '：': -0.3, '！': -0.28, '？': -0.19 },
  'zcool-qingke-huangyou': { '，；': -0.24, '：！': -0.23 },
};

/** The same font (what stands in its TTF file), with these signs moved. */
export function moveMarks(id, ttf) {
  if (!TO_THE_LEFT[id]) return ttf;
  const font = Buffer.from(ttf);
  const drawings = drawingsIn(font);
  const typeSize = font.readUInt16BE(placesOfTables(font).head + 18);
  for (const [signs, way] of Object.entries(TO_THE_LEFT[id]))
    for (const sign of signs) {
      const drawing = drawings.get(sign.codePointAt(0));
      for (const place of numbersAcross(font, drawing, `${FONTS[id].name}: ${sign}`))
        font.writeInt16BE(font.readInt16BE(place) + Math.round(way * typeSize), place);
    }
  return font;
}

/** Bits that say how a part is written down. */
const HAS_LONG_NUMBERS = 1;
const IS_AN_OFFSET = 2;
const MORE_PARTS = 32;
/** The part is also made larger or smaller: which bit says so, and how many bytes that takes. */
const SCALES = [
  [8, 2],
  [64, 4],
  [128, 8],
];

/**
 * Where all the numbers stand that say how far to the right a drawing sits. `drawing` is its number, `name` is for the message if this does not work.
 * All of these signs are put together from other drawings (a "composite"), so these are only the places of the parts, and the frame around them.
 * https://learn.microsoft.com/typography/opentype/spec/glyf
 */
function numbersAcross(font, drawing, name) {
  const tables = placesOfTables(font);
  const howManyWidths = font.readUInt16BE(tables.hhea + 34);
  const start = tables.glyf + placeOfDrawing(font, tables, drawing);
  const isComposite = font.readInt16BE(start) < 0;
  if (!drawing || drawing >= howManyWidths || !isComposite)
    throw new Error(`${name} is drawn in another way than this tool knows`);

  const leftEdge = start + 2;
  const rightEdge = start + 6;
  const roomOnTheLeft = tables.hmtx + drawing * 4 + 2;
  const places = [leftEdge, rightEdge, roomOnTheLeft];
  let part = start + 10;
  let flags;
  do {
    flags = font.readUInt16BE(part);
    if (!(flags & HAS_LONG_NUMBERS) || !(flags & IS_AN_OFFSET)) throw new Error(`${name} cannot be moved`);
    places.push(part + 4);
    part += 8 + (SCALES.find(([bit]) => flags & bit)?.[1] ?? 0);
  } while (flags & MORE_PARTS);
  return places;
}

/** Inside the table "glyf". The list of places has short numbers in small fonts. */
function placeOfDrawing(font, { head, loca }, number) {
  const hasLongNumbers = font.readInt16BE(head + 50) !== 0;
  return hasLongNumbers ? font.readUInt32BE(loca + number * 4) : font.readUInt16BE(loca + number * 2) * 2;
}
