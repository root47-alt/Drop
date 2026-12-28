/**
 * Switches in the address bar for trying things out. Only in the development version.
 *
 * A robot plays:
 *   ?table=7&auto=reader               the whole run (reader, glance or blind)
 *   ?table=7&auto=reader&until=word    until this moment, then it is your turn (see MOMENTS)
 * The run starts with other things on the table:
 *   ?table=7&tricks=sugar,flashlight&lamps=disco,siren,rose&dust=9&night=3&head=0.5&rules=bow&kissed=0,1&open=2
 *   (The lamps are hung up after the first cards were dealt. So a red, rose, mint or violet one brings its lie from the second round on.)
 * How she comes in on the third night, also if this player knows it already:
 *   ?table=7&visit=3
 * Some of the fourteen endings, one after the other:
 *   ?table=7&end=winner,moonrise
 */
import { newRobot, think, type Robot } from '../../tools/run/robots.ts';
import type { Game } from '../game.ts';
import { canTalk } from '../rules/claims.ts';
import { dealRound } from '../rules/dealing.ts';
import type { EndingId } from '../rules/endings.ts';
import type { HouseRuleId } from '../rules/houserules.ts';
import type { LampId } from '../rules/lamps.ts';
import type { Run } from '../rules/model.ts';
import { limitWith } from '../rules/night.ts';
import { newLamp } from '../rules/shop.ts';
import type { TrickId } from '../rules/tricks.ts';
import { askForChoice } from './asking.ts';
import type { CardTable } from './cardtable.ts';
import { showEnding } from './ending.ts';
import { playVisit } from './visit.ts';

const READS: Record<string, Robot['reads']> = { reader: 'well', glance: 'glance', blind: 'blind' };

/** Moments that are worth looking at. */
const MOMENTS: Record<string, (run: Run) => boolean> = {
  word: (run) => run.phase === 'word' && canTalk(run),
  again: (run) => run.phase === 'word' && canTalk(run) && run.table.talks > 0,
  letter: (run) => run.phase === 'word' && !canTalk(run),
  shop: (run) => run.phase === 'shop',
  sticker: (run) => run.phase === 'shop' && !!run.shop?.sticker,
  rule: (run) => run.phase === 'card' && run.tonight.length > 0,
  dizzy: (run) => run.phase === 'card' && run.head > run.limit * 0.6,
  full: (run) => run.phase === 'card' && run.sockets.filter(Boolean).length >= 7,
  charged: (run) => run.phase === 'card' && run.table.pairs >= 3,
  last: (run) => run.phase === 'card' && run.table.fan.length === 2,
};

/** A robot takes your chair, until the moment that `until` names. Or you see one of the scenes. */
export async function sitDown(table: CardTable, q: URLSearchParams): Promise<void> {
  if (q.has('visit')) await playVisit(table, Number(q.get('visit')) - 1);
  for (const id of (q.get('end')?.split(',') ?? []) as EndingId[]) await seeEnding(table.g, id);
  const kind = q.get('auto');
  if (!kind) return;
  const reads = READS[kind] ?? 'glance';
  const robot = newRobot(reads, reads === 'blind' ? 'random' : 'well', table.run.seed + 17);
  const isMyTurn = MOMENTS[q.get('until') ?? ''] ?? (() => false);
  let left = false;
  table.choose = async () => {
    left ||= isMyTurn(table.run);
    return left ? askForChoice(table) : think(table.run, robot);
  };
}

async function seeEnding(g: Game, id: EndingId): Promise<void> {
  g.data.profile.endings.push(id);
  await showEnding(g, id);
}

/** What she can take, as if this night were played once more. Nights after the week work as well. */
const limitOfThisNight = (run: Run): number => limitWith({ ...run, again: true }, run.tonight);

/** Changes a fresh run as the address bar says. Returns false if it says nothing. */
export function prepare(run: Run, q: URLSearchParams): boolean {
  const list = (name: string): string[] => q.get(name)?.split(',') ?? [];
  const names = ['tricks', 'lamps', 'dust', 'night', 'head', 'rules', 'kissed', 'open'];
  if (!names.some((name) => q.has(name))) return false;
  if (q.has('tricks')) run.tricks = list('tricks') as TrickId[];
  if (q.has('lamps')) {
    const lamps = list('lamps') as LampId[];
    run.sockets = run.sockets.map((_, socket) => (lamps[socket] ? newLamp(lamps[socket]) : null));
  }
  if (q.has('dust')) run.dust = Number(q.get('dust'));
  if (q.has('rules')) run.tonight = list('rules') as HouseRuleId[];
  if (q.has('night')) run.night = Number(q.get('night')) - 1;
  if (q.has('night') || q.has('rules')) run.limit = limitOfThisNight(run);
  if (q.has('rules')) dealRound({ run, tell: () => {} }); // The first cards were dealt before the rules came.
  if (q.has('head')) run.head = Math.floor(run.limit * Number(q.get('head')));
  if (q.has('kissed')) run.table.kissed = list('kissed').map(Number);
  for (const card of list('open')) run.table.fan[Number(card)].open = true;
  return true;
}
