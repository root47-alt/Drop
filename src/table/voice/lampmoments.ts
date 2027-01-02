/** What she says about your lamps: about each of them once in a run, when it does something for the first time. */
import { BARKS } from '../../content/barks.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { Run } from '../../rules/model.ts';
import type { Moment, Weight } from './moment.ts';
import type { Story } from './story.ts';

export function lampsThatWorked(story: Story): Moment[] {
  const flared = story.steps.flatMap(({ event, run }) =>
    event.type === 'lamp' ? [run.sockets[event.socket]?.id] : [],
  );
  const lamps = new Set([...flared, ...silentHelpers(story)]);
  return [...lamps].flatMap((id) => (id ? firstTime(id, 'often', story.whenAllIsCounted) : []));
}

/** In so many runs with this lamp she says nothing about it, after she has said it once. */
const RUNS_OF_REST = 4;

/** There is one line for every lamp, so she cannot say it twice in a run. */
export function firstTime(id: LampId, weight: Weight, at: number): Moment[] {
  const line = BARKS.firstFlare[id];
  return line ? [{ topic: `flare.${id}`, lines: { always: [line] }, weight, at, rest: RUNS_OF_REST }] : [];
}

/** Some lamps do their work without an event of their own. */
function silentHelpers(story: Story): LampId[] {
  const helpers: LampId[] = [];
  const again = story.steps.find(({ event }) => event.type === 'pair' && event.nth > 1);
  if (again && again.run.table.pairs === 4) helpers.push('toast');
  if (again && again.run.pairsTonight % 3 === 0) helpers.push('cuckoo');
  if (story.has('deal')) helpers.push('keyhole');
  return helpers.filter((id) => burns(story.beginning, id));
}

const burns = (run: Run, id: LampId): boolean => run.sockets.some((lamp) => lamp?.id === id && !lamp.dark);
