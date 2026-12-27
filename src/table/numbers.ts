/** Numbers as they stand on the table. Watts can grow very large. */
import { getLang } from '../engine/i18n.ts';

const UNITS = [
  { from: 1e12, sign: 'T' },
  { from: 1e9, sign: 'G' },
  { from: 1e6, sign: 'M' },
] as const;

/** 1,234 or 5.67 M. The unit (W, V, A) is written by whoever asks. */
export function amount(n: number): string {
  const unit = UNITS.find(({ from }) => n >= from);
  if (!unit) return whole(n);
  const digits = n / unit.from < 100 ? 2 : 0;
  return `${(n / unit.from).toLocaleString(locale(), { maximumFractionDigits: digits })} ${unit.sign}`;
}

const whole = (n: number): string => Math.round(n).toLocaleString(locale(), { maximumFractionDigits: 0 });

/** In Latin America numbers look like in English: 1,234.5. */
const locale = (): string => (getLang() === 'es' ? 'es-MX' : getLang());
