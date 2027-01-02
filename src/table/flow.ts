/** A run from the first night to the last: the table, Watt's counter, the next night, the result, and the next run. */
import type { Game, Scene } from '../game.ts';
import { DAILY } from '../content/daily.ts';
import { RESULT } from '../content/frame.ts';
import { JUST_CARDS } from '../content/justcards.ts';
import { FIRST_RUN_SEED } from '../content/lessons.ts';
import { endOfTheDemo, isTheEndOfTheDemo } from '../demo.ts';
import { afterRun, beginRun, closeBooks, counts, doneSince, keepBooks } from '../rules/books.ts';
import { endingOf } from '../rules/endings.ts';
import { dailyOf, daysInARow } from '../rules/daily.ts';
import type { DeedId } from '../rules/deeds.ts';
import type { Run } from '../rules/model.ts';
import { FIRST_PLAN, isNewcomer, openedBy, rangeOf, type Plan, type Profile } from '../rules/profile.ts';
import type { RunOptions } from '../rules/run.ts';
import { bringToTheCounter } from '../rules/shop.ts';
import type { StringId } from '../rules/strings.ts';
import { lift } from '../scenes/fade.ts';
import { title } from '../scenes/title.ts';
import { CardTable } from './cardtable.ts';
import { collectionPage } from './collection.ts';
import { celebrateAgain, showEnding } from './ending.ts';
import type { BillFacts } from './frame/bill.ts';
import { showDeedNote, takeDeedNotesAway } from './frame/deednote.ts';
import type { AfterRun } from './frame/nextbuttons.ts';
import { freshSeed } from './freshnights.ts';
import { keepOnThePhoto, paintHerMouth, putOnFreshLipstick } from './hermouth.ts';
import { showResult } from './result.ts';
import { showNewGoods, visitShop } from './shop.ts';
import { startPage } from './start.ts';
import { startInSteps } from './steps.ts';
import { hasScenes, isVisitDue, playVisit } from './visit.ts';
import './table.css';

/** The light comes on over the table. */
const FADE_MS = 260;

/** Starts a run. */
export function startPlan(plan: Plan, seed?: number): Scene {
  return async (g) => {
    goDark(g);
    throwAwayRun(g);
    putOnFreshLipstick(g);
    g.data.profile = beginRun(g.data.profile, plan);
    const gentle = isTeachingRun(g, plan);
    const { run, steps } = startInSteps(seed ?? seedFor(g, plan), { ...plan, ...rangeFor(g, plan), gentle });
    const isPrepared = !!(await testbench())?.prepare(run, g.q);
    const table = await openTable(g, run);
    if (isPrepared) table.restore();
    if (isPrepared || !isVisitDue(table, run.night)) void lightUp(table);
    if (!isPrepared) await table.showSteps(steps);
    await playUntilTheEnd(table);
  };
}

/** Your very first run teaches the game. */
const isTeachingRun = ({ data }: Game, plan: Plan): boolean => !plan.day && isNewcomer(data.profile);

/** The cards of a day are the same for everybody, and those of a first run were chosen to teach. All others are new. */
function seedFor(g: Game, plan: Plan): number {
  if (plan.day) return dailyOf(plan.day).seed;
  return isTeachingRun(g, plan) ? FIRST_RUN_SEED : freshSeed(g);
}

/** Goes on with the run that was saved. */
export function resumeRun(run: Run): Scene {
  return async (g) => {
    const table = await openTable(g, structuredClone(run));
    if (hasJustBegun(run) && isVisitDue(table, run.night)) await playVisit(table, run.night);
    if (table.isPlaying) {
      table.restore();
      void lightUp(table);
    } else table.showOnlyHer(); // still in the dark: Watt turns on his own light, and an ending is dark at first
    await playUntilTheEnd(table);
  };
}

/** Whoever gives up has lost, and sees the result like after any other run. Before the second night there is nothing to see yet. */
export function giveUpRun(run: Run): Scene {
  const lost = givenUp(run);
  return counts(lost) ? resumeRun(lost) : forgetTheRun;
}

const givenUp = (run: Run): Run => ({ ...run, phase: 'lost', gaveUp: true });

/** Would this player see a picture for the first time by going to bed now? */
export const isNewPictureWaiting = ({ data }: Game, run: Run): boolean =>
  !run.justCards && !data.profile.endings.includes(endingOf(givenUp(run), data.profile));

async function forgetTheRun(g: Game): Promise<void> {
  throwAwayRun(g);
  g.flow(title);
}

/** ?table=7 starts a run with these cards, with everything in it. ?table=7&start=gossip&tariff=3 chooses the rest, and &cards plays just cards. */
export function startRun(seed: number): Scene {
  return (g) => {
    const start = (g.q.get('start') ?? FIRST_PLAN.start) as StringId;
    const tariff = Number(g.q.get('tariff') ?? FIRST_PLAN.tariff);
    return startPlan({ start, tariff, justCards: g.q.has('cards') }, seed)(g);
  };
}

/** A run that makes room for something else has been given up, unless nothing had happened in it yet. */
function throwAwayRun(g: Game): void {
  const run = g.data.table;
  if (run?.stats.cards) g.data.profile = closeBooks(g.data.profile, isOver(run) ? run : givenUp(run));
  g.data.table = null;
  g.store();
}

/** What is in the game for this player. In the run of the day it is everything, for everybody. */
const rangeFor = (g: Game, plan: Plan): RunOptions =>
  plan.day || g.q.has('table') ? {} : rangeOf(g.data.profile);

/** Whoever leaves the question about the Blackout for something else leaves its held breath behind as well. */
function goDark({ gfx, world, snd }: Game): void {
  gfx.post.fade = 1;
  world.black = true;
  snd.muffle(0);
}

/** The light comes on over the table, and the papers on it come with the light: none of them hangs in front of a black picture. */
async function lightUp({ g, hud }: CardTable): Promise<void> {
  const { style } = hud.el;
  style.transition = 'none';
  const papers = g.dir.tween(FADE_MS, (part) => {
    style.opacity = String(part);
  });
  await Promise.all([lift(g, FADE_MS), papers]);
  style.opacity = style.transition = '';
}

/** The lamps are hung up in the dark. Whoever has opened the table turns the light on. */
async function openTable(g: Game, run: Run): Promise<CardTable> {
  goDark(g);
  const table = await CardTable.open(g, run);
  paintHerMouth(g);
  g.data.table = structuredClone(run);
  g.store();
  keepBooksOf(table);
  await (await testbench())?.sitDown(table, g.q);
  return table;
}

/** Switches in the address bar, for trying things out. They exist only while the game is being made. */
const testbench = async () => (import.meta.env.DEV ? import('./testbench.ts') : null);

/** Everything that is seen, owned or done counts at once, also if the run is never finished. */
function keepBooksOf(table: CardTable): void {
  const { g, run } = table;
  table.onChoice = (steps) => {
    const before = g.data.profile;
    const events = steps.map(({ event }) => event);
    g.data.profile = keepBooks(before, run, events);
    if (!isOver(run)) for (const deed of doneSince(before, g.data.profile)) reward(table, deed);
    g.store();
  };
}

/** What a deed brings is there at once: a paper shows it, and Watt puts it on his counter. */
function reward({ g, run }: CardTable, deed: DeedId): void {
  showDeedNote(g, deed);
  bringToTheCounter(run, openedBy(deed));
  showNewGoods();
  g.data.table = structuredClone(run);
}

async function playUntilTheEnd(table: CardTable): Promise<void> {
  const { g } = table;
  for (;;) {
    await playNights(table);
    const plan = g.data.profile.running?.plan ?? planOf(table.run);
    if (isTheEndOfTheDemo(table.run)) return leave(g, await endOfTheDemo(table), plan);
    takeDeedNotesAway(g);
    const facts = settleUp(table);
    if (hasScenes(table)) await showItsPicture(g, facts);
    if (g.world.black) void lightUp(table); // somebody gave up, or came back to the bill
    const next = await showResult(table, facts);
    if (next !== 'stay up') return leave(g, next, plan);
    await table.perform({ do: 'stay up' });
  }
}

/** What nobody has seen yet is always shown. Of the others only a won run has one: whoever has lost wants to play again. */
async function showItsPicture(g: Game, { run, news: { ending } }: BillFacts): Promise<void> {
  if (ending?.isNew) await showEnding(g, ending.id);
  else if (ending && run.phase === 'won' && !ending.isBack) await celebrateAgain(g, ending.id, run.tariff);
}

const planOf = ({ start, tariff, justCards }: Run): Plan => ({ start, tariff, justCards });

/** Nobody has touched a card tonight. */
const hasJustBegun = ({ phase, round, table }: Run): boolean =>
  phase === 'card' && round === 0 && table.pairs === 0;

export const isOver = ({ phase }: Run): boolean => phase === 'won' || phase === 'lost';

/** Night after night, until one of them is lost for good or she has slept seven times. The demo has four of them, and "Just cards" has no last one. */
async function playNights(table: CardTable): Promise<void> {
  while (!isOver(table.run) && !isTheEndOfTheDemo(table.run)) {
    if (table.run.phase === 'shop') await visitShop(table);
    else await table.playNight();
  }
}

/** The run is over and stands in the books. A won one stays saved until you decide whether you stay up. */
function settleUp({ g, run }: CardTable): BillFacts {
  const before = g.data.profile;
  const { profile, news } = afterRun(before, run);
  g.data.profile = profile;
  if (run.phase === 'lost') g.data.table = null;
  if (news.ending?.isNew) keepOnThePhoto(g, news.ending.id);
  g.store();
  return { run, news, foot: footOfTheBill(g, before), isOfTheDay: !!before.running?.plan.day };
}

/** The last lines of the bill: what this try at the run of the day was worth, or how many runs were won in a row. With just cards they lead to the stamp. */
function footOfTheBill(g: Game, { running }: Profile): string[] {
  const { streak, days } = g.data.profile;
  if (running?.plan.justCards) return [g.tr(JUST_CARDS.litUp)];
  if (running?.isPractice) return [g.tr(RESULT.practice)];
  if (!running?.plan.day) return streak > 1 ? [g.tr(RESULT.inARow, { n: streak })] : [];
  const inARow = daysInARow(days, running.plan.day);
  return [g.tr(DAILY.thisOneCounts), ...(inARow > 1 ? [g.tr(DAILY.inARow, { n: inARow })] : [])];
}

/** A won run stays saved until another one begins (see `throwAwayRun`): she sleeps on your table, and you may still stay up. */
function leave(g: Game, next: Exclude<AfterRun, 'stay up'>, plan: Plan): void {
  const { data } = g;
  if (data.table?.phase !== 'won') {
    data.table = null;
    data.profile = { ...data.profile, running: null };
  }
  if (next === 'just cards')
    data.profile = { ...data.profile, plan: { ...data.profile.plan, justCards: true } };
  g.store();
  const scenes: Record<typeof next, Scene> = {
    again: startPlan(plan),
    'another string': startPage,
    'just cards': startPage,
    'her mouth': (game) => collectionPage(game, 'your drawing'),
    title: (game) => title(game),
  };
  g.flow(scenes[next]);
}
