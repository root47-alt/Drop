import type { Rng } from './rng.ts';

/**
 * How Lumi's body talks. On each of your risky draws a few of her parts speak, and each one perks up at one card.
 * A REAL part perks up at the Blackout. An ACTING part perks up at a harmless card. That is a rule, never a dice roll.
 * Her mouth is the exception: from night 4 it is painted on before the deal, so it knows nothing and may point anywhere.
 */
export type Part = 'mouth' | 'eyes' | 'antennae' | 'wings';
export const PARTS: readonly Part[] = ['mouth', 'eyes', 'antennae', 'wings'];
export const LIVE: readonly Part[] = ['eyes', 'antennae', 'wings'];
export type Mouth = 'act' | 'paint' | 'none';

export interface TalkCfg {
  mouth: Mouth;
  /** Live parts that are acting during this hand. */
  acting: Part[];
  /** How many parts speak on each draw. */
  voices: number;
  /** Parts that cannot be seen (sleep mask, big hat). They never speak. */
  hidden: Part[];
  /** Parts that always speak (coloured bulbs). */
  always: Part[];
  /** Parts that cannot act during this hand (a coloured bulb keeps them honest). */
  honest: Part[];
  /** Chance that a real part stays silent. Zero except on the two quiet nights. */
  quiet: number;
}
export interface Voice {
  part: Part;
  /** Card id it perks up at, or null when it stays silent. */
  card: number | null;
  real: boolean;
  /** Flustered: this one is late and clumsy, so anyone can see it is acting. */
  late: boolean;
}
export interface TalkCard { id: number; blackout: boolean }

export const isActing = (p: Part, c: Pick<TalkCfg, 'mouth' | 'acting'>): boolean => p === 'mouth' || c.acting.includes(p);

/**
 * Which parts speak on this draw. Avoids the same group twice in a row when it can.
 * At the last two cards she hides her mouth behind them, so only her body argues.
 */
export function speakers(c: TalkCfg, last: readonly Part[], cards: number, rng: Rng): Part[] {
  const pool = PARTS.filter((p) => !c.hidden.includes(p) && !(p === 'mouth' && (c.mouth === 'none' || cards <= 2)));
  const n = Math.min(c.voices, pool.length); const fixed = pool.filter((p) => c.always.includes(p)).slice(0, n); const rest = pool.filter((p) => !fixed.includes(p));
  let out: Part[] = [];
  for (let i = 0; i < 8; i++) { out = [...fixed, ...rng.sample(rest, n - fixed.length)]; if (out.length !== last.length || out.some((p) => !last.includes(p))) break; }
  return PARTS.filter((p) => out.includes(p));
}

export function rollVoices(cards: readonly TalkCard[], c: TalkCfg, who: readonly Part[], flustered: boolean, rng: Rng): Voice[] {
  const odd = cards.find((x) => x.blackout); const safe = cards.filter((x) => !x.blackout);
  return who.map((part) => {
    const acting = isActing(part, c); let card: number | null = null;
    if (!acting) card = odd && !rng.chance(c.quiet) ? odd.id : null;
    else if (part === 'mouth' && c.mouth === 'paint') card = rng.pick(cards).id;
    else card = safe.length ? rng.pick(safe).id : null;
    return { part, card, real: !acting, late: acting && flustered };
  });
}

/** After she is given a light: the paint stops mattering, and every living part tells the truth. */
export function honestVoices(cards: readonly TalkCard[], hidden: readonly Part[]): Voice[] {
  const odd = cards.find((x) => x.blackout);
  return LIVE.filter((p) => !hidden.includes(p)).map((part) => ({ part, card: odd?.id ?? null, real: true, late: false }));
}

/** More light, more acting. At least one living part you can see is always real. */
export const actingFor = (lit: number, hidden: readonly Part[] = []): number => Math.min(lit <= 3 ? 0 : lit <= 5 ? 1 : 2, LIVE.filter((p) => !hidden.includes(p)).length - 1);

export type Change = 'same' | 'swap' | 'less' | 'more';
/** Between hands she changes exactly one thing. The game says what kind of change it was, never which part. */
export function rehearse(acting: readonly Part[], want: number, rng: Rng, hidden: readonly Part[] = []): { acting: Part[]; change: Change } {
  const live = LIVE.filter((p) => !hidden.includes(p)); let a = acting.filter((p) => live.includes(p)); const real = () => live.filter((p) => !a.includes(p));
  if (want < a.length) { a = rng.sample(a, want); return { acting: LIVE.filter((p) => a.includes(p)), change: 'less' }; }
  if (want > a.length) { a = [...a, ...rng.sample(real(), want - a.length)]; return { acting: LIVE.filter((p) => a.includes(p)), change: 'more' }; }
  if (a.length === 0 || a.length === live.length) return { acting: a, change: 'same' };
  const out = rng.pick(a), inn = rng.pick(real()); a = [...a.filter((p) => p !== out), inn];
  return { acting: LIVE.filter((p) => a.includes(p)), change: 'swap' };
}
