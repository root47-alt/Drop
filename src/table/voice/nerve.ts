/** How you play, as far as she notices: very carefully, very boldly, or with a list of all her lies. And when she runs out of truths. */
import type { Run } from '../../rules/model.ts';
import { afterSwitch } from '../../rules/odds.ts';
import { canFlipSwitch, pairsBeforeTheSwitch } from '../../rules/round.ts';
import { isCornered } from '../nerves.ts';
import { moment, type Moment } from './moment.ts';
import type { Story } from './story.ts';

/** You sent the light up as soon as the switch could move, and you had not caught a single lie. */
export function tooSafe(story: Story, at: number): Moment[] {
  if (!story.has('switch')) return [];
  const { run } = story.steps[story.before('switch')];
  const { pairs, caught } = run.table;
  const isCareful = pairs <= pairsBeforeTheSwitch(run) && !caught.length;
  return isCareful ? [moment('tooSafe', 'often', at)] : [];
}

/** The light on the table would have put her to sleep, and you took one more card. */
export function tooBold(story: Story, at: number): Moment[] {
  if (!story.has('pair') || !story.has('reveal')) return [];
  const { run } = story.steps[story.before('reveal')];
  const hadEnough = canFlipSwitch(run) && afterSwitch(run).head >= run.limit;
  return hadEnough ? [moment('tooBold', 'often', at)] : [];
}

/** The part that you caught had only lies left, and the notebook said so. */
export function countedOut(story: Story, at: number): Moment[] {
  const caught = story.all('caught');
  if (!caught.length || !story.has('reveal')) return [];
  const { run } = story.steps[story.before('reveal')];
  if (isBeforeSheLearned(run)) return [];
  const isCertain = caught.some(({ part }) => run.table.slips[part].truths === 0);
  return isCertain ? [moment('countedOut', 'often', at)] : [];
}

/** She has nothing but lies left, and tries to talk about something else. Only when it begins: the next cards may change nothing. */
export function justCornered(story: Story): Moment[] {
  if (!story.has('points')) return [];
  const isNow = isCornered(story.steps[story.before('points')].run);
  return isNow && !isCornered(story.beginning) ? [moment('cornered', 'always', story.after('points'))] : [];
}

/** On the first night of all her mouth knows nothing but lies: nobody has to count for that. */
const isBeforeSheLearned = (run: Run): boolean => !!run.gentle && run.night === 0;
