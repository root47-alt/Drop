/** What stands on the curtain of the title: only what makes sense for this player right now. */
import { START, TITLE } from '../content/frame.ts';
import { demo } from '../content/demo.ts';
import type { Pose } from '../content/types.ts';
import { DEMO, openStore } from '../demo.ts';
import { h } from '../engine/dom.ts';
import type { T } from '../engine/i18n.ts';
import { weigh } from '../engine/words.ts';
import type { Game } from '../game.ts';
import { dailyOf, dayOf } from '../rules/daily.ts';
import type { Run } from '../rules/model.ts';
import { FIRST_PLAN, isNewcomer, newOnTheWall, type DayResult } from '../rules/profile.ts';
import { stringKind } from '../rules/strings.ts';
import { collectionPage } from '../table/collection.ts';
import { mayStartAnew, resumeRun, startPlan } from '../table/flow.ts';
import { inWatts } from '../table/numbers.ts';
import { startPage } from '../table/start.ts';
import { doodlePic, lettering } from '../ui/parts.ts';
import { INK, PINK, spot, svg, swash, type Doodle } from '../ui/scrawl.ts';
import { M } from '../ui/strings_menu.ts';

type Scene = (g: Game) => Promise<void>;

/** What the title does for its entries. */
export interface TitleActions {
  /** The lamp goes out, and a run begins. */
  leaveFor: (scene: Scene) => void;
  /** Another page on the same curtain. Nothing goes dark. */
  turnTo: (scene: Scene) => void;
  /** Something lies over the title for a while. */
  open: (page: () => Promise<void>) => void;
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
    ...(isNew ? [] : [tonight(g, title)]), // it may be the hardest tariff
    collection(g, title),
    ...(DEMO ? [store()] : []),
    ...forever,
  ];
}

const firstRun = (title: TitleActions): Entry => ({
  text: M.first,
  icon: 'moon',
  go: 'new',
  look: { eyes: 'happy', ant: 'up', wings: 'open' },
  pick: () => title.leaveFor(startPlan(FIRST_PLAN)),
});

/** Under "Continue", if the run is over already. */
const WHAT_WAITS: Partial<Record<Run['phase'], T>> = { won: TITLE.sheSleeps, lost: TITLE.billWaits };

function goOn(g: Game, run: Run, title: TitleActions): Entry {
  const where = { n: run.night + 1, string: g.tr(stringKind(run.start).name) };
  return {
    text: M.cont,
    sub: g.tr(WHAT_WAITS[run.phase] ?? TITLE.running, where),
    lampsOf: run,
    icon: 'cards',
    go: 'continue',
    look: { eyes: 'happy', ant: 'up', wings: 'open' },
    pick: () => title.leaveFor(resumeRun(run)),
  };
}

const play = (title: TitleActions): Entry => ({
  text: M.first,
  icon: 'bulb',
  go: 'play',
  look: { eyes: 'sly', ant: 'up', wings: 'calm' },
  pick: () => title.turnTo(startPage),
});

/** The run of the day. The first try counts, and every further one is for fun. */
function tonight(g: Game, title: TitleActions): Entry {
  const { day, start, tariff, fullMoon } = dailyOf(dayOf(new Date()));
  const result = g.data.profile.days[day];
  const kind = { string: g.tr(stringKind(start).name), n: tariff };
  return {
    text: TITLE.daily,
    sub: result ? wayOfTheDay(g, result) : g.tr(fullMoon ? TITLE.dailyMoon : TITLE.dailyNew, kind),
    icon: 'moon',
    go: 'daily',
    look: { eyes: 'wide', ant: 'twitch', wings: 'calm' },
    pick: () =>
      title.open(async () => {
        if (await mayStartAnew(g)) title.leaveFor(startPlan({ start, tariff, day }));
      }),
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

const store = (): Entry => ({
  text: demo.store,
  icon: 'moth',
  go: 'store',
  look: { eyes: 'wide', ant: 'up', wings: 'open' },
  pick: () => openStore(),
});

const options = (title: TitleActions): Entry => ({
  text: M.options,
  icon: 'spiral',
  go: 'options',
  small: true,
  look: { eyes: 'calm', ant: 'left', wings: 'calm' },
  pick: title.options,
});

const credits = (title: TitleActions): Entry => ({
  text: M.credits,
  icon: 'moth',
  go: 'credits',
  small: true,
  look: { eyes: 'happy', ant: 'up', wings: 'open' },
  pick: title.credits,
});

const quit = (title: TitleActions): Entry => ({
  text: M.quit,
  icon: 'arrow',
  small: true,
  danger: true,
  look: { eyes: 'wide', ant: 'droop', wings: 'fold' },
  pick: title.quit,
});

// ------------------------------------------------------------------ how a line looks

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
