/**
 * Which of her short lines comes next. Every list is a bag that is kept from run to run (SaveData.bags):
 * nothing comes back before everything in it was said. On top of that nothing comes twice in one run (`told`).
 *
 * Returns the place in the list, or -1 when this run has used it up: then she only makes the face, because silence is better than an old joke.
 * `fits` leaves out what would be wrong right now. Such a line keeps its place in the bag and comes another time.
 */
export function nextLine(
  bags: Record<string, number[]>,
  told: string[],
  list: string,
  size: number,
  random: () => number = Math.random,
  fits: (line: number) => boolean = () => true,
): number {
  const key = (line: number): string => `${list}#${line}`;
  const isUnsaid = (line: number): boolean => line < size && !told.includes(key(line));
  const isOpen = (line: number): boolean => isUnsaid(line) && fits(line);
  const all = Array.from({ length: size }, (_, line) => line);

  let bag = bags[list]?.some(isUnsaid) ? bags[list] : all;
  let open = bag.filter(isOpen);
  if (!open.length) {
    // Everything that fits has been said. Only that goes back into the bag, and from then on it takes turns again.
    open = all.filter(isOpen);
    bag = [...new Set([...bag, ...open])];
  }
  if (!open.length) return -1;
  const line = open[Math.floor(random() * open.length)];
  bags[list] = bag.filter((other) => other !== line && other < size);
  told.push(key(line));
  return line;
}
