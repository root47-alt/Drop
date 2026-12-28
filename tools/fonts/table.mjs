/**
 * Which signs a font has. Both kinds of font file, TTF and WOFF2, keep that list in the table "cmap".
 * How the files are built: https://learn.microsoft.com/typography/opentype/spec/otff (and …/cmap), https://www.w3.org/TR/WOFF2
 */
import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

/** The code of every sign that a TTF or WOFF2 file can draw. */
export const signsIn = (file) => new Set(drawingsIn(readFileSync(file)).keys());

/** The same with the number of the drawing. `font` is what stands in the file. */
export function drawingsIn(font) {
  const cmap = isWoff2(font) ? cmapOfWoff2(font) : cmapOfTtf(font);
  const drawings = new Map();
  for (let nth = cmap.readUInt16BE(2) - 1; nth >= 0; nth--) {
    const list = cmap.subarray(cmap.readUInt32BE(8 + nth * 8));
    const kind = list.readUInt16BE(0);
    if (kind === 4) readRows(list, drawings);
    if (kind === 12) readLongRows(list, drawings);
  }
  return drawings;
}

function cmapOfTtf(font) {
  const { cmap } = placesOfTables(font);
  if (!cmap) throw new Error('no cmap');
  return font.subarray(cmap);
}

/** Where the tables of a TTF file begin, by their names. */
export function placesOfTables(ttf) {
  const places = {};
  const howMany = ttf.readUInt16BE(4);
  for (let nth = 0; nth < howMany; nth++) {
    const entry = 12 + nth * 16;
    places[ttf.toString('latin1', entry, entry + 4)] = ttf.readUInt32BE(entry + 8);
  }
  return places;
}

// ------------------------------------------------------------------ the lists inside "cmap"

/** Kind 4: rows of signs with codes below 65,535. A row either says how far away its drawings are, or where their numbers stand. */
function readRows(list, drawings) {
  const size = list.readUInt16BE(6); // two bytes for every row
  for (let row = 0; row < size; row += 2) {
    const last = list.readUInt16BE(14 + row);
    const first = list.readUInt16BE(16 + size + row);
    const distance = list.readUInt16BE(16 + size * 2 + row);
    const place = 16 + size * 3 + row;
    const toNumbers = list.readUInt16BE(place);
    for (let code = first; code <= last && code < 0xffff; code++) {
      const number = toNumbers ? list.readUInt16BE(place + toNumbers + (code - first) * 2) : code;
      const drawing = (number + distance) & 0xffff;
      if (number && drawing) drawings.set(code, drawing);
    }
  }
}

/** Kind 12: rows of signs with any code. */
function readLongRows(list, drawings) {
  const howMany = list.readUInt32BE(12);
  for (let nth = 0; nth < howMany; nth++) {
    const row = 16 + nth * 12;
    const first = list.readUInt32BE(row);
    const last = list.readUInt32BE(row + 4);
    const firstDrawing = list.readUInt32BE(row + 8);
    for (let code = first; code <= last; code++) {
      const drawing = firstDrawing + code - first;
      if (drawing) drawings.set(code, drawing);
    }
  }
}

// ------------------------------------------------------------------ WOFF2: all tables are packed into one stream

const isWoff2 = (font) => font.toString('latin1', 0, 4) === 'wOF2';
/** The names of the tables are numbers there: the place in this list. The others do not matter here. */
const TABLES = [
  'cmap',
  'head',
  'hhea',
  'hmtx',
  'maxp',
  'name',
  'OS/2',
  'post',
  'cvt ',
  'fpgm',
  'glyf',
  'loca',
];
/** This number says that the name is written out. */
const OTHER_NAME = 63;

function cmapOfWoff2(font) {
  let next = 48; // behind the head of the file stands a list of the tables
  /** Seven bits in every byte. The eighth says that another byte follows. */
  const readNumber = () => {
    let number = 0;
    for (;;) {
      const byte = font[next++];
      number = number * 128 + (byte & 127);
      if (byte < 128) return number;
    }
  };
  const readName = (number) => {
    if (number !== OTHER_NAME) return TABLES[number];
    next += 4;
    return font.toString('latin1', next - 4, next);
  };

  let place = 0;
  let placeOfCmap = -1;
  for (let left = font.readUInt16BE(12); left > 0; left--) {
    const byte = font[next++];
    const name = readName(byte & 63);
    const version = byte >> 6;
    const size = readNumber();
    const isRewritten = name === 'glyf' || name === 'loca' ? version === 0 : version !== 0;
    if (name === 'cmap') placeOfCmap = place;
    place += isRewritten ? readNumber() : size; // a table that is written in another way has a second size, and that one counts
  }
  const packed = font.subarray(next, next + font.readUInt32BE(20));
  return brotliDecompressSync(packed).subarray(placeOfCmap);
}
