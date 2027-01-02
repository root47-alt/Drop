/**
 * Looks for a night that can carry the first half of the trailer:
 *
 *   round one   her mouth, eyes, antennae and wings lie one after the other, all four are caught, and the switch nearly
 *               fills her head
 *   round two   a few pairs, then her mouth tells the truth for once, and the card is the Blackout. The right word is
 *               said, the switch goes down, and she falls asleep
 *
 *   node tools/trailer/seek/night.ts 1 20000 4 toast,rose,mirror,disco,lava,moon,siren,chandelier
 *
 * The first two words are the numbers of the nights to look at, then the night of the week, then the lamps.
 */
import { canTalk } from '../../../src/rules/claims.ts';
import type { Claim, Part, Run } from '../../../src/rules/model.ts';
import { canFlipSwitch } from '../../../src/rules/round.ts';
import { act, layTable } from './table.ts';

const IN_THIS_ORDER: readonly Part[] = ['mouth', 'eyes', 'antennae', 'wings'];
/** So full is her head after the first round, and she is still awake. */
const NEARLY = 0.7;
/** So many pairs are taken in the second round before the Blackout. */
const PAIRS = [2, 3];
const SHOWN = 14;

interface Story {
  seed: number;
  caught: number;
  watts: number;
  text: string;
}

const [from, to, night, lamps] = process.argv.slice(2);
const stories: Story[] = [];
for (let seed = Number(from); seed <= Number(to); seed++) {
  const run = layTable(seed, Number(night), lamps);
  const first = catchAllFour(run);
  if (first) stories.push(...secondRounds(run, [first]).map((story) => ({ seed, ...story })));
}
stories.sort((a, b) => b.caught - a.caught || b.watts - a.watts);
console.log(`${stories.length} stories`);
for (const { seed, text } of stories.slice(0, SHOWN)) console.log(`table=${seed}  ${text}`);

/** Plays the first round. Returns what was done, or null if it is not the story that we need. */
function catchAllFour(run: Run): string | null {
  const cards: number[] = [];
  for (const part of IN_THIS_ORDER) {
    const { claims } = run.table;
    const lie = claims.find((claim) => claim.part === part && claim.lie);
    if (!lie || pointingAt(run, lie.card).length > 1) return null;
    const events = act(run, { do: 'take', card: lie.card });
    if (events.filter(({ type }) => type === 'caught').length !== 1 || isBad(events)) return null;
    cards.push(lie.card);
  }
  if (!canFlipSwitch(run)) return null;
  const light = act(run, { do: 'switch' }).find((event) => event.type === 'to her head');
  if (run.phase !== 'card' || !light || light.after < light.limit * NEARLY) return null;
  return `take ${cards.join(' ')}, switch ${light.watts} W (${light.after} of ${light.limit})`;
}

/** Every way through the second round that ends at the Blackout, with her mouth telling the truth about it. */
function secondRounds(run: Run, done: string[], pairs = 0, caught = 0): Omit<Story, 'seed'>[] {
  if (pairs > PAIRS[1]) return [];
  return run.table.fan.flatMap(({ picture }, card) => {
    const pointing = pointingAt(run, card);
    if (!picture) return pairs >= PAIRS[0] && isHerTruth(pointing) ? rightWord(run, card, done, caught) : [];
    if (pointing.some(({ lie }) => !lie)) return [];
    const after = structuredClone(run);
    if (isBad(act(after, { do: 'take', card })) || after.phase !== 'card') return [];
    return secondRounds(after, [...done, `take ${card}`], pairs + 1, caught + pointing.length);
  });
}

/** Takes the Blackout, says the word that works, and flips the switch. */
function rightWord(run: Run, card: number, done: string[], caught: number): Omit<Story, 'seed'>[] {
  const after = structuredClone(run);
  act(after, { do: 'take', card });
  if (after.phase !== 'word' || !canTalk(after)) return [];
  const word = after.table.rightWord!;
  act(after, { do: 'say', word });
  if (!canFlipSwitch(after)) return [];
  const events = act(after, { do: 'switch' });
  const light = events.find((event) => event.type === 'to her head');
  if (!light || !events.some(({ type }) => type === 'she flops')) return [];
  const text = [...done, `Blackout ${card}`, `say "${word}"`, `switch ${light.watts} W, she sleeps`].join(
    ', ',
  );
  return [{ caught, watts: light.watts, text }];
}

function pointingAt(run: Run, card: number): Claim[] {
  return run.table.claims.filter((claim) => claim.card === card);
}

function isHerTruth([claim, ...others]: Claim[]): boolean {
  return claim?.part === 'mouth' && !claim.lie && !others.length;
}

function isBad(events: ReturnType<typeof act>): boolean {
  return events.some(({ type }) => type === 'blackout' || type === 'got away');
}
