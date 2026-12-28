/** The thing that a deed brings, large in front of her, and on her paper what it is and what it takes. */
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { DeedId } from '../../rules/deeds.ts';
import { rewardOf, type Goal, type Reward } from '../../rules/goals.ts';
import { broughtBy } from '../frame/brought.ts';
import type { Exhibit, State } from './exhibit.ts';
import { colourOf } from './lampcolour.ts';
import { lampOnCord, stringOnCord, trickOnCord } from './oncord.ts';
import { howFar, whatItTook } from './ways.ts';

/** Come and get it. */
const A_DARE: Pose = { eyes: 'sly', mouth: 'smirk', ant: 'up' };

/** It is still on its way: she keeps it in the dark, but you can see what it is. */
export const rewardAhead = (g: Game, goal: Goal): Exhibit => ({
  state: 'seen',
  things: hungUp(goal, 'seen'),
  lines: [...linesAbout(g, goal), h('hr'), howFar(g, goal)],
  look: A_DARE,
});

export function rewardGot(g: Game, deed: DeedId): Exhibit {
  const reward = rewardOf(deed);
  return {
    state: 'yours',
    things: hungUp(reward, 'yours'),
    lines: [...linesAbout(g, reward), h('hr'), whatItTook(g, deed)],
  };
}

const hungUp = ({ brings: { lamps, tricks, strings } }: Reward, state: State): HTMLElement[] => [
  ...lamps.map((id) => lampOnCord(id, state)),
  ...tricks.map((id) => trickOnCord(id, state)),
  ...strings.map((id) => stringOnCord(id, state)),
];

function linesAbout(g: Game, reward: Reward): HTMLElement[] {
  const [lamp] = reward.brings.lamps;
  const colour = lamp ? colourOf(g, lamp) : null;
  return broughtBy(g, reward).flatMap(({ name, text }) => [h('h2', null, name, colour), h('p', null, text)]);
}
