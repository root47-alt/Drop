/** What the person at the terminal gets to read. */

let failed = 0;
export const howManyFailed = () => failed;

/** One line: `what` works, or it does not. `more` is a number or a word that helps to understand it. */
export function say(ok, what, more = '') {
  if (!ok) failed++;
  console.log(`${ok ? 'ok   ' : 'FAIL '} ${what}${more === '' ? '' : `   (${more})`}`);
}

/** This cannot be tried here, and that is nobody's mistake. */
export const leftOut = (why) => console.log(`--    ${why}`);
