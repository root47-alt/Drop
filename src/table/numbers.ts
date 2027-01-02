/** Numbers as they stand on the table. Watts can grow very large. */
import { getLang } from '../engine/i18n.ts';

const UNITS = [
  { from: 1e12, sign: 'T' },
  { from: 1e9, sign: 'G' },
  { from: 1e6, sign: 'M' },
] as const;

/** 1,234 or 5.67 M. The unit (W, V, A) is written by whoever asks. */
export function amount(n: number): string {
  const [number, prefix] = shorten(n);
  return prefix ? `${number} ${prefix}` : number;
}

/** In front of a second number that has its unit: 1,234 (of 6,000 W), but 5.67 MW (of 10.4 MW). */
export const beforeTheLimit = (n: number): string => (n < 1e6 ? amount(n) : watts(n));

/** 1,234 W or 5.67 MW: the number and its unit. */
export const inWatts = (n: number): [number: string, unit: string] => split(n, 'W');

/** 22 V or 1.07 MA: the number, and the sign that belongs to it. */
export function split(n: number, sign: 'V' | 'A' | 'W'): [number: string, unit: string] {
  const [number, prefix] = shorten(n);
  return [number, prefix + sign];
}

/** Below this a sum on the table is written with all its digits: 2,799,360 W looks like more than 2.8 MW. */
const MOST_WITH_EVERY_DIGIT = 1e8;

/** The sum in large letters: every digit counts, as long as they fit on the table. */
export const inEveryWatt = (n: number): [number: string, unit: string] =>
  n < MOST_WITH_EVERY_DIGIT ? [whole(n), 'W'] : inWatts(n);

/** The same in the middle of a sentence. */
export const watts = (n: number): string => inWatts(n).join(' ');

/** No line may end between a number and its unit. */
export const keepUnits = (text: string): string => text.replace(/(\d) (?=[TGM]?[VAW]\b)/g, '$1\u00a0');

function shorten(n: number): [number: string, prefix: string] {
  const unit = UNITS.find(({ from }) => n >= from);
  if (!unit) return [whole(n), ''];
  const digits = n / unit.from < 100 ? 2 : 0;
  return [(n / unit.from).toLocaleString(locale(), { maximumFractionDigits: digits }), unit.sign];
}

const whole = (n: number): string => Math.round(n).toLocaleString(locale(), { maximumFractionDigits: 0 });

/** In Latin America numbers look like in English: 1,234.5. */
const locale = (): string => (getLang() === 'es' ? 'es-MX' : getLang());
