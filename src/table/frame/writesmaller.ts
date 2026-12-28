/** The sizes of the letters. The css of a paper multiplies its own size by --text. */
const SIZES = [1, 0.94, 0.88, 0.82];
/** For a paper with large letters. */
export const DOWN_TO_SMALL = [...SIZES, 0.76];

/** A long text is written smaller, step by step, until it stands on its paper. Tells whether it does. */
export function writeSmaller(paper: HTMLElement, fits: () => boolean, sizes = SIZES): boolean {
  return sizes.some((size) => {
    paper.style.setProperty('--text', String(size));
    return fits();
  });
}
