/** A robot in your chair. Only for tests: start the game with ?table=7&auto=reader (or glance, blind). */
import { newRobot, think, type Robot } from '../../tools/run/robots.ts';
import type { Choice, Run } from '../rules/model.ts';

const READS: Record<string, Robot['reads']> = { reader: 'well', glance: 'glance', blind: 'blind' };

export function robotFor(kind: string, seed: number): Robot {
  const reads = READS[kind] ?? 'glance';
  return newRobot(reads, reads === 'blind' ? 'random' : 'well', seed + 17);
}

export const robotChoice = (robot: Robot, run: Run): Choice => think(run, robot);
