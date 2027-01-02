/** What stands on the curtain of the title: only what makes sense for this player right now. */
import { BUTTONS } from '../../content/buttons.ts';
import { FULL_GAME, NIGHT_FIVE_WAITS } from '../../content/demo.ts';
import { TITLE } from '../../content/frame.ts';
import { MENU } from '../../content/title.ts';
import type { Pose } from '../../content/types.ts';
import { DEMO, isTheEndOfTheDemo, openStore } from '../../demo.ts';
import { HAS_STRING_OF_THE_DAY } from '../../edition.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import { weigh } from '../../engine/words.ts';
import type { Game, Scene } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { FIRST_PLAN, isNewcomer, newOnTheWall, type DayResult } from '../../rules/profile.ts';
import { stringKind } from '../../rules/strings.ts';
import { collectionPage } from '../../table/collection.ts';
import { dailyPage } from '../../table/daily.ts';
import { todayOf } from '../../table/daily/today.ts';
import { resumeRun, startPlan } from '../../table/flow.ts';
import { inWatts } from '../../table/numbers.ts';
import { nightOf } from '../../table/shop/ahead.ts';
import { startPage } from '../../table/start.ts';
import { doodlePic, lettering } from '../../ui/parts.ts';
import { INK, PINK, spot, svg, swash, type Doodle } from '../../ui/scrawl.ts';
import './entries.css';

/** What the title does for its entries. */
export interface TitleActions {
  /** The lamp goes out, and a run begins. */
  leaveFor: (scene: Scene) => void;
  /** Another page on the same curtain. Nothing goes dark. */
  turnTo: (scene: Scene) => void;
  options: () => void;
  credits: () => void;
  quit: (button: HTMLElement) => void;
}

export interface Entry {
  text: T;
  /** A second line below it. */
  sub?: string;
  /** The lamps of the run that is still on. */
  lampsOf?: Run;
  icon: Doodle;
  /** It leads on. By this name the robots find it. */
  go?: string;
  /** Small ones share the last line. */
  small?: boolean;
  /** The robots keep their hands off it. */
  danger?: boolean;
  /** Her face while it is chosen. */
  look: Pose;
  pick: (button: HTMLElement) => void;
}

/** A new player sees one big word. Everybody else goes on, plays, or looks at what there is to find. */
export function titleEntries(g: Game, title: TitleActions): Entry[] {
  const { table, profile } = g.data;
  const isNew = isNewcomer(profile);
  const forever = [options(title), credits(title), ...(window.shell ? [quit(title)] : [])];
  if (isNew && !table) return [firstRun(title), ...forever];
  return [
    ...(table ? [goOn(g, table, title)] : []),
    play(title),
    ...(isNew || !HAS_STRING_OF_THE_DAY ? [] : [tonight(g, title)]), // it may be the hardest tariff
    collection(g, title),
    ...(DEMO ? [store(g)] : []),
    ...forever,
  ];
}

const firstRun = (title: TitleActions): Entry => ({
  text: MENU.play,
  icon: 'moon',
  go: 'new',
  look: { eyes: 'happy', ant: 'up', wings: 'open' },
  pick: () => title.leaveFor(startPlan(FIRST_PLAN)),
});

/** Under "Continue": the night that comes next, or what waits if the run is over already. */
function whatWaits(run: Run): T {
  if (run.phase === 'won') return TITLE.mayStayUp;
  if (isTheEndOfTheDemo(run)) return TITLE.sheSleeps;
  if (run.phase === 'lost') return TITLE.billWaits;
  return run.justCards ? TITLE.justCards : TITLE.running;
}

function goOn(g: Game, run: Run, title: TitleActions): Entry {
  const where = { n: nightOf(run), string: g.tr(stringKind(run.start).name) };
  return {
    text: MENU.goOn,
    sub: g.tr(whatWaits(run), where),
    lampsOf: run,
    icon: 'cards',
    go: 'continue',
    look: { eyes: 'happy', ant: 'up', wings: 'open' },
    pick: () => title.leaveFor(resumeRun(run)),
  };
}

const play = (title: TitleActions): Entry => ({
  text: MENU.play,
  icon: 'bulb',
  go: 'play',
  look: { eyes: 'sly', ant: 'up', wings: 'calm' },
  pick: () => title.turnTo(startPage),
});

/** The run of the day has a page of its own. */
function tonight(g: Game, title: TitleActions): Entry {
  const { start, tariff, fullMoon, result } = todayOf(g);
  const kind = { string: g.tr(stringKind(start).name), n: tariff };
  return {
    text: TITLE.daily,
    sub: result ? wayOfTheDay(g, result) : g.tr(fullMoon ? TITLE.dailyMoon : TITLE.dailyNew, kind),
    icon: 'moon',
    go: 'daily',
    look: { eyes: 'wide', ant: 'twitch', wings: 'calm' },
    pick: () => title.turnTo(dailyPage),
  };
}

const wayOfTheDay = (g: Game, { won, night, watts }: DayResult): string =>
  g.tr(won ? TITLE.dailyWon : TITLE.dailyDone, { n: night, watts: inWatts(watts).join(' ') });

function collection(g: Game, title: TitleActions): Entry {
  const { length: n } = newOnTheWall(g.data.profile);
  return {
    text: TITLE.collection,
    sub: n ? g.tr(n === 1 ? TITLE.newLamp : TITLE.newLamps, { n }) : undefined,
    icon: 'heart',
    go: 'collection',
    look: { eyes: 'calm', ant: 'calm', wings: 'open' },
    pick: () => title.turnTo(collectionPage),
  };
}

/** Whoever has come to the end of the demo sees the string there that waits in the full game. */
function store(g: Game): Entry {
  const { waiting } = g.data;
  return {
    text: FULL_GAME,
    ...(waiting && { sub: g.tr(NIGHT_FIVE_WAITS), lampsOf: waiting.run }),
    icon: 'moth',
    go: 'store',
    look: { eyes: 'wide', ant: 'up', wings: 'open' },
    pick: () => openStore(),
  };
}

const options = (title: TitleActions): Entry => ({
  text: BUTTONS.options,
  icon: 'spiral',
  go: 'options',
  small: true,
  look: { eyes: 'calm', ant: 'left', wings: 'calm' },
  pick: title.options,
});

const credits = (title: TitleActions): Entry => ({
  text: MENU.credits,
  icon: 'moth',
  go: 'credits',
  small: true,
  look: { eyes: 'happy', ant: 'up', wings: 'open' },
  pick: title.credits,
});

const quit = (title: TitleActions): Entry => ({
  text: MENU.quit,
  icon: 'arrow',
  small: true,
  danger: true,
  look: { eyes: 'wide', ant: 'droop', wings: 'fold' },
  pick: title.quit,
});

// ------------------------------------------------------------------ how a line looks
/** As far as the brush stroke reaches, so far may the words go. */
const STROKE_ENDS = 650;
/** The small entries share one line of the curtain, and it is so wide. */
const LOW_LINE = 760;

/** A little crooked, each of them in its own way. */
const SHIFTS = [0, 26, -4, 18, 6, 22, 0];
const TURNS = [-1.4, 0.8, -0.6, 1.1, -0.9, 0.7, -1.2];

/** One line of the menu. The brush stroke behind it shows while it is chosen. */
export function entryButton(g: Game, entry: Entry, nth: number): HTMLElement {
  const { sub, lampsOf, icon, go, small, danger } = entry;
  const words = g.tr(entry.text);
  const size = small ? '.small' : weigh(words) > 20 ? '.long' : '';
  const button = h(`button.tm-entry${size}${sub ? '.two' : ''}`, {
    'data-go': go,
    'data-danger': danger && '',
    style: `--i:${nth};--x:${SHIFTS[nth % 7]}px;--r:${TURNS[nth % 7]}deg`,
  });
  const stroke = swash(760, 116, { seed: nth + 4, fill: PINK, edge: INK, dry: 13 });
  button.append(
    h('span.sw', { html: svg(760, 116, stroke, 'preserveAspectRatio="none"') }),
    doodlePic(icon, small ? 50 : 62, 'currentColor', 12, nth, 'ic'),
    h('span.tx', null, lettering(words, nth)),
  );
  if (sub) button.append(h('small', null, sub, lampsOf && h('span.count', { html: smallString(lampsOf) })));
  return button;
}

/**
 * The line below a word stays on the brush, and the brush on the curtain. In some languages it is written a little smaller
 * for that, and where this is not enough the lamps are left out: the words say how many.
 */
export function fitSubtitle(button: HTMLElement): void {
  const sub = button.querySelector('small');
  if (!sub) return;
  const end = (): number => sub.offsetLeft + sub.offsetWidth;
  const writeSmaller = (): boolean => {
    sub.style.fontSize = '';
    let size = parseInt(getComputedStyle(sub).fontSize);
    while (end() > STROKE_ENDS && size > 32) sub.style.fontSize = `${--size}px`;
    return end() <= STROKE_ENDS;
  };
  if (!writeSmaller()) {
    sub.querySelector('.count')?.remove();
    writeSmaller();
  }
  button.style.minWidth = `${Math.max(520, end() + 14)}px`;
}

/** The small entries share one line of the curtain, however long their words are. */
export function fitLowLine(low: HTMLElement): void {
  low.style.removeProperty('--fs');
  let size = 58;
  while (size > 38 && low.scrollWidth > LOW_LINE) {
    size -= 2;
    low.style.setProperty('--fs', `${size}px`);
  }
}

/** Your string as a row of dots: which lamps are lit, and which ones are out for tonight. */
function smallString({ sockets }: Run): string {
  const lamps = sockets.filter((lamp) => lamp !== null);
  const dots = lamps.map(({ dark }, nth) => {
    const x = 16 + nth * 28;
    const light = dark ? '#3a2d61' : '#ffc861';
    const shine = dark ? '' : spot(x - 2.6, 16, 2.6, '#fff', nth);
    return spot(x, 20, 12.5, INK, nth) + spot(x, 19, 8.6, light, nth + 2) + shine;
  });
  return svg(lamps.length * 28 + 6, 36, dots.join(''));
}
