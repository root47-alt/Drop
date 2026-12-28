/**
 * What is worth talking about. Reads the steps of one choice and finds the moments for which she has lines.
 * Nothing in here knows the screen, so all of it can be tested.
 */
import { BARKS, type Barks } from '../../content/barks.ts';
import { BEAMING } from '../../content/barks/faces.ts';
import type { T } from '../../engine/i18n.ts';
import { isTonight } from '../../rules/houserules.ts';
import type { LampId } from '../../rules/lamps.ts';
import type { Part, Run } from '../../rules/model.ts';
import { wattsOf } from '../../rules/round.ts';
import type { Step } from '../steps.ts';
import { moment, type ListName, type Moment, type Weight } from './moment.ts';
import { countedOut, justCornered, tooBold, tooSafe } from './nerve.ts';
import { Story } from './story.ts';

/** The more light she gets at once, the more there is to say. As parts of what she can take. */
const MUCH_LIGHT = 0.5;
const GOOD_LIGHT = 0.12;
/** So many lies in a row are worth a word, and every fifth one leaves her no choice. */
const A_ROW = 3;
const A_LONG_ROW = 5;

/** `overload`: times what she can take. `watts`: at once, for the numbers that fill the whole paper. */
const LAST_WORDS: readonly { overload: number; watts: number; list: ListName }[] = [
  { overload: 5, watts: 1e9, list: 'lastWordsOfEverything' },
  { overload: 5, watts: 1e6, list: 'lastWordsOfACity' },
  { overload: 10, watts: 0, list: 'lastWordsOfTheSun' },
  { overload: 5, watts: 0, list: 'lastWordsBlinding' },
  { overload: 2, watts: 0, list: 'lastWordsBright' },
  { overload: 0, watts: 0, list: 'lastWords' },
];
const LOST_WATTS: readonly { watts: number; list: ListName }[] = [
  { watts: 100_000, list: 'lostEverything' },
  { watts: 1_000, list: 'lostMuch' },
  { watts: 100, list: 'lostSome' },
  { watts: 0, list: 'lostSmall' },
];

/**
 * Everything she could talk about now, in groups. The most important group comes first. The moments of one group are
 * worth the same, she takes any of them. `hello` is what she says when a night begins with these steps, if anything.
 * `record`: the most watts that you have ever sent at once.
 */
export function momentsIn(
  steps: readonly Step[],
  hello: T | null = null,
  record: number = Infinity,
): Moment[][] {
  const story = new Story(steps);
  return [
    endOfTheNight(story, record),
    hello ? beginningOfTheNight(story, hello) : [],
    gifts(story),
    blindingLight(story),
    word(story),
    lostCharge(story),
    freeBlackout(story),
    justCornered(story),
    liesCaught(story),
    tooBold(story, whenAllIsCounted(story)),
    lampsThatWorked(story),
    brokenRow(story),
    takenCard(story),
    newRound(story),
  ].filter((group) => group.length > 0);
}

// ------------------------------------------------------------------ a night

function endOfTheNight(story: Story, record: number): Moment[] {
  const flop = story.event('she flops');
  if (flop) return lastWords(story, flop.overload, record);
  // You have called it a night, without playing it to the end.
  const isEarly = !story.has('to her head') && !story.has('charge lost');
  const stays = story.event('still sober');
  if (stays) {
    const stillHere = isEarly ? 'earlyNight' : 'stillSober';
    return [moment(stays.takes.length ? stillHere : 'nothingToTake', 'always', story.before('still sober'))];
  }
  if (!story.has('lights out')) return [];
  return [moment(isEarly ? 'earlyLightsOut' : 'lightsOut', 'always', story.before('lights out'))];
}

/** They depend on how much light it was, and a record has some of its own. */
function lastWords(story: Story, howOften: number, record: number): Moment[] {
  const light = story.event('to her head')?.watts ?? 0;
  const { list } = LAST_WORDS.find(({ overload, watts }) => howOften >= overload && light >= watts)!;
  const at = story.before('she flops');
  return [
    moment(list, 'always', at),
    ...(light > record ? [moment('lastWordsOfARecord', 'always', at)] : []),
  ];
}

function beginningOfTheNight(story: Story, hello: T): Moment[] {
  const lines: Barks = { always: [{ say: hello, pose: BEAMING }] };
  return [{ topic: null, lines, weight: 'always', at: story.quietFrom(story.before('deal')) }];
}

/** Her new cards, the lamp she has kissed, or the light that is still in her ears, and what she thinks of so little of it. */
function newRound(story: Story): Moment[] {
  if (!story.has('deal')) return [];
  const { run } = story.steps[story.before('deal')];
  const at = story.quietFrom(story.before('deal'));
  const isLast = run.round === run.rounds - 1;
  return [
    moment(isLast ? 'lastRound' : 'deal', 'often', at),
    ...(run.table.kissed.length > 0 ? [moment('kiss', 'often', at)] : []),
    ...(story.has('night') && hasGlass(run) ? [moment('underGlass', 'often', at)] : []),
    ...ordinaryLight(story),
    ...tooSafe(story, at),
  ];
}

/** Watt has put one of her kisses under glass, on one of your lamps. */
const hasGlass = ({ sockets }: Run): boolean => sockets.some((lamp) => lamp?.underGlass);

// ------------------------------------------------------------------ light

/** How much of what she can take has just gone to her head. Null: nothing, because you lost it. */
function gainOf(story: Story): number | null {
  const light = story.event('to her head');
  return light && !story.has('charge lost') ? (light.after - light.before) / light.limit : null;
}

function blindingLight(story: Story): Moment[] {
  const gain = gainOf(story);
  if (gain === null) return [];
  const at = story.quietFrom(story.after('to her head'));
  if (story.has('jackpot')) return [moment('jackpot', 'always', at)];
  return gain >= MUCH_LIGHT ? [moment('muchLight', 'always', at)] : [];
}

function ordinaryLight(story: Story): Moment[] {
  const gain = gainOf(story);
  if (gain === null || gain >= MUCH_LIGHT) return [];
  const at = story.quietFrom(story.after('to her head'));
  return [moment(gain >= GOOD_LIGHT ? 'goodLight' : 'littleLight', 'often', at)];
}

/** She does not talk while numbers are counting up. All lamps have answered when one of these begins. */
const AFTER_THE_LAMPS = ['points', 'words', 'deal', 'she flops', 'still sober', 'lights out'] as const;

const whenAllIsCounted = (story: Story): number =>
  Math.max(...AFTER_THE_LAMPS.map((type) => story.before(type)));

/** The first time in a run that a lamp does something. */
function lampsThatWorked(story: Story): Moment[] {
  const flared = story.steps.flatMap(({ event, run }) =>
    event.type === 'lamp' ? [run.sockets[event.socket]?.id] : [],
  );
  const at = whenAllIsCounted(story);
  return [...new Set([...flared, ...silentHelpers(story)])].flatMap((id) =>
    id ? firstTime(id, 'often', at) : [],
  );
}

function firstTime(id: LampId, weight: Weight, at: number): Moment[] {
  const line = BARKS.firstFlare[id];
  return line ? [{ topic: `flare.${id}`, lines: { always: [line] }, weight, at }] : [];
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

/** What you give her: the kissed lamp, some dust, or something out of your pocket. */
function gifts(story: Story): Moment[] {
  if (story.has('gift'))
    return [moment(story.has('words') ? 'giftForAWord' : 'gift', 'always', story.after('gift'))];
  if (story.has('bribe')) return [moment('bribe', 'always', story.after('bribe'))];
  const used = story.event('trick');
  if (!used) return [];
  const { trick } = used;
  return [
    { topic: `trick.${trick}`, lines: BARKS.tricks[trick], weight: 'always', at: story.after('trick') },
  ];
}

// ------------------------------------------------------------------ the Blackout

function freeBlackout(story: Story): Moment[] {
  const saved = story.event('umbrella');
  if (saved) {
    const at = story.after('umbrella');
    return saved.socket === null ? [moment('umbrella', 'always', at)] : firstTime('ufo', 'always', at);
  }
  return story.has('free blackout') ? [moment('freeOne', 'often', story.after('free blackout'))] : [];
}

function word(story: Story): Moment[] {
  const said = story.event('word');
  // The wrong one costs you the light, and there is more to say about that (lostCharge).
  if (said) return said.works ? [moment('rightWord', 'often', story.after('word'))] : [];
  const asked = story.event('words');
  if (!asked || !story.has('blackout')) return [];
  // You hold the Blackout. One of her had told you, or it is not the first time.
  const at = story.before('words');
  return [
    ...(wasTold(story) ? [moment('toldYou', 'often', at)] : []),
    ...(asked.nth > 1 ? [moment('askedAgain', 'often', at)] : []),
  ];
}

/** Your word was wrong, or there was nobody to say it to. She can talk about the word, about the light, or about the lamps. */
function lostCharge(story: Story): Moment[] {
  const lost = story.event('charge lost');
  if (!lost) return [];
  const wrongWord = story.has('word') ? [moment('wrongWord', 'always', story.after('word'))] : [];
  if (lost.saved) {
    const at = story.quietFrom(story.after('to her head'));
    return [...wrongWord, moment('lostButSaved', 'always', at)];
  }
  const { run } = story.steps[0];
  const watts = wattsOf(run.table.meter);
  const { list } = LOST_WATTS.find((loss) => watts >= loss.watts)!;
  const at = story.before('charge lost');
  const itHasWorked = run.table.returned > 0 && !isTonight(run, 'earsShut');
  return [
    ...wrongWord,
    moment(list, 'always', at),
    ...(story.has('lamp out') ? [moment('kissedOut', 'always', at)] : []),
    ...(itHasWorked ? [moment('itWorkedOnce', 'always', at)] : []),
    ...(wasTold(story) ? [moment('toldYou', 'always', at)] : []),
  ];
}

/** A part of her had told the truth about the card that you took: it was the Blackout. */
function wasTold(story: Story): boolean {
  const card = story.event('reveal');
  return (
    !!card && card.blackouts.includes(card.card) && card.claims.some((c) => !c.lie && c.card === card.card)
  );
}

// ------------------------------------------------------------------ a card

function liesCaught(story: Story): Moment[] {
  const caught = story.all('caught').map(({ part }) => part);
  if (!caught.length) return [];
  const at = whenAllIsCounted(story);
  const allOfThisRound = story.steps[story.before('caught')].run.table.caught;
  const before = allOfThisRound.slice(0, allOfThisRound.length - caught.length);
  if (countParts(allOfThisRound) === 4 && countParts(before) < 4) return [moment('allFour', 'always', at)];
  const { amps } = story.event('caught')!;
  return [
    ...(countParts(caught) > 1 ? [moment('twoAtOnce', 'often', at)] : []),
    ...(amps >= A_ROW ? [moment('inARow', amps % A_LONG_ROW === 0 ? 'always' : 'often', at)] : []),
    ...countedOut(story, at),
  ];
}

const countParts = (parts: readonly Part[]): number => new Set(parts).size;

/** She lied about another card, and nobody has caught her. */
function brokenRow(story: Story): Moment[] {
  const hadARow = story.has('pair') && story.has('got away') && story.beginning.inARow > 1;
  return hadARow ? [moment('gotAway', 'often', whenAllIsCounted(story))] : [];
}

/** An ordinary card: she was caught, you were careful, or nobody had said a word about it. */
function takenCard(story: Story): Moment[] {
  const card = story.event('reveal');
  if (!card || !story.has('pair') || !card.claims.length) return [];
  const at = whenAllIsCounted(story);
  const caught = story.event('caught');
  const isQuiet = card.claims.every((claim) => claim.card !== card.card);
  const hadBeenTold = card.claims.some((claim) => !claim.lie);
  return [
    ...(caught ? [moment(caught.part, 'sometimes', at)] : []),
    ...(isQuiet ? [moment('quiet', 'sometimes', at)] : []),
    ...(hadBeenTold ? [moment('dodged', 'sometimes', at)] : []),
  ];
}
