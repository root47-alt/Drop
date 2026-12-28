/**
 * Which of her short lines comes next. Every list is a bag that lasts for weeks: nothing comes back before everything in it was said.
 * On top of that nothing comes twice in one night, and a second try after LIGHTS OUT is still the same night (`told` is `Run.told`).
 * Returns the place in the list, or -1 when tonight has used it up: then she only makes the face, because silence is better than an old joke.
 * `fits` leaves out what would be wrong right now. Such a line keeps its place in the bag and comes another time.
 * When everything that fits has been said, only that goes back into the bag, and from then on it takes turns again.
 */
export function nextLine(bags: Record<string, number[]>, told: string[], list: string, size: number, random: () => number = Math.random, fits: (i: number) => boolean = () => true): number {
  const all = Array.from({ length: size }, (_, i) => i), key = (i: number): string => `${list}#${i}`, unsaid = (i: number): boolean => i < size && !told.includes(key(i));
  let bag = bags[list]?.some(unsaid) ? bags[list] : all, open = bag.filter((i) => unsaid(i) && fits(i));
  if (!open.length) { open = all.filter((i) => unsaid(i) && fits(i)); bag = [...new Set([...bag, ...open])]; }
  if (!open.length) return -1;
  const i = open[Math.floor(random() * open.length)]; bags[list] = bag.filter((x) => x !== i && x < size); told.push(key(i)); return i;
}
/**
 * The name under which a list is remembered: the night (`x`: Insomnia), whose words they are (`c` by candle, `q` once her mouth is off) and the moment.
 * The game and tools/sim_lines.ts both ask here, so that the same words have the same name in every hand of the night.
 */
export const listName = (night: number | 'x', own: '' | 'c' | 'q', moment: string): string => `${night === 'x' ? 'x' : `n${night}`}${own}.${moment}`;
