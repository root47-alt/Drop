/** SVG as text: what stands around the outlines of a drawing. */

/** A picture for the page itself. */
export const svg = (width: number, height: number, inner: string, more = ''): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tenth(width)} ${tenth(height)}" width="${tenth(width)}" height="${tenth(height)}" ${more}>${inner}</svg>`;

/** The same for a background that is stretched with the element. */
export const uri = (width: number, height: number, inner: string): string =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tenth(width)} ${tenth(height)}" preserveAspectRatio="none">${inner}</svg>`)}")`;

/** One coloured area of a picture. How its outline is made stands in outlines.ts. */
export const at = (outline: string, fill: string, more = ''): string =>
  `<path d="${outline}" fill="${fill}"${more ? ' ' + more : ''}/>`;

/** Puts a drawing somewhere else. */
export const group = (inner: string, x: number, y: number): string => `<g ${moved(x, y)}>${inner}</g>`;

/** The same for one area: goes into its `more`. */
export const moved = (x: number, y: number): string => `transform="translate(${tenth(x)} ${tenth(y)})"`;

/** Shows `inner` only inside the outline. */
export function clip(outline: string, inner: string): string {
  const id = newId();
  return `<clipPath id="${id}"><path d="${outline}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}

let ids = 0;
/** Clip paths need a name that is used only once in the whole page. */
const newId = (): string => `s${(++ids).toString(36)}`;

/** Nobody sees less than a tenth of a pixel, and the text stays short. */
const tenth = (value: number): string => String(Math.round(value * 10) / 10);
