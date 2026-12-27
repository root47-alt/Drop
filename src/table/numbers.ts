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

/** 1,234 W or 5.67 MW: the number and its unit. */
export function inWatts(n: number): [number: string, unit: string] {
  const [number, prefix] = shorten(n);
  return [number, `${prefix}W`];
}

function shorten(n: number): [number: string, prefix: string] {
  const unit = UNITS.find(({ from }) => n >= from);
  if (!unit) return [whole(n), ''];
  const digits = n / unit.from < 100 ? 2 : 0;
  return [(n / unit.from).toLocaleString(locale(), { maximumFractionDigits: digits }), unit.sign];
}

const whole = (n: number): string => Math.round(n).toLocaleString(locale(), { maximumFractionDigits: 0 });

/** In Latin America numbers look like in English: 1,234.5. */
const locale = (): string => (getLang() === 'es' ? 'es-MX' : getLang());
