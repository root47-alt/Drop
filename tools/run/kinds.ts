/** Who plays: every kind of player that the tools know, and what one can write behind their names. */
import { LIMITS } from '../../src/rules/night.ts';
import type { Run } from '../../src/rules/model.ts';
import { play } from '../../src/rules/run.ts';
import { think, type Robot } from './robots.ts';

export type Skill = [reads: Robot['reads'], buys: Robot['buys']];
export type Kind = 'blind' | 'newcomer' | 'reader' | 'builder' | 'expert';

/** A newcomer reads at a glance and buys whatever looks nice. A builder reads like that too, but knows what to buy. */
export const KINDS: Record<Kind, Skill> = {
  blind: ['blind', 'random'],
  newcomer: ['glance', 'random'],
  reader: ['well', 'random'],
  builder: ['glance', 'well'],
  expert: ['well', 'well'],
};

export const isKind = (name: string): name is Kind => name in KINDS;

/** The kinds that were named, or all of them. */
export function kindsIn(args: readonly string[]): Kind[] {
  const named = args.filter(isKind);
  return named.length ? named : (Object.keys(KINDS) as Kind[]);
}

/** What stands behind "tariff=". */
export const optionIn = (args: readonly string[], key: string): string | undefined =>
  args.find((arg) => arg.startsWith(`${key}=`))?.slice(key.length + 1);

/** "limits=60,160,..." tries other nights. */
export function useLimitsIn(args: readonly string[]): void {
  const limits = optionIn(args, 'limits');
  if (limits) LIMITS.splice(0, LIMITS.length, ...limits.split(',').map(Number));
}

export const isOver = ({ phase }: Run): boolean => phase === 'won' || phase === 'lost';

/** Plays until the week is won or lost. */
export function playToTheEnd(run: Run, robot: Robot): Run {
  while (!isOver(run)) play(run, think(run, robot));
  return run;
}
