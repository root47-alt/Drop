/**
 * A new night: one wide pull of the brush over the empty table, below her elbows, so that one sees all of her while she
 * waves. It says which night it is, how much light she can take, and in one dry line how her day was
 * (src/content/nights.ts).
 * What is different tonight stands on white paper, and that flies to its place on the wall.
 */
import type { NightText } from '../../content/nights.ts';
import { SHOP } from '../../content/shop.ts';
import { TABLE } from '../../content/table.ts';
import { h } from '../../engine/dom.ts';
import { inCubic, lerp, outBack } from '../../engine/ease.ts';
import { getLang, tr } from '../../engine/i18n.ts';
import { glue } from '../../engine/words.ts';
import type { Game } from '../../game.ts';
import { houseRule } from '../../rules/houserules.ts';
import type { Run } from '../../rules/model.ts';
import { NIGHTS } from '../../rules/night.ts';
import { rankFrom } from '../../rules/ranks.ts';
import { note } from '../../ui/parts.ts';
import { INK, PINK, group, swash, uri } from '../../ui/scrawl.ts';
import type { CardTable } from '../cardtable.ts';
import { postcardOf } from '../frame/postcard.ts';
import { watts } from '../numbers.ts';
import { payDust } from './flop.ts';
import './nightcard.css';

/** The stroke is longer than the stage is wide: it comes from outside, and only its dry end can be seen. */
const STROKE = { w: 2080, h: 250 };
/** Milliseconds for the brush, for the number that counts up, and for getting out of the way. */
const PULL = 260;
const COUNT = 520;
const LEAVE = 220;
/** So long it stands there, and a little longer for every letter. */
const STAND = 900;
const PER_LETTER = 26;
/** First one reads that the thunder is late, and then it comes. */
const SOUND_AFTER = 1300;
/** From the middle of the big paper to the middle of the small one on the wall. */
const TO_THE_WALL = { x: -190, y: 20, scale: 0.55 };

export async function showNightCard(table: CardTable, run: Run, paid: number): Promise<void> {
  const { g, hud } = table;
  const { again, story, sound } = table.voice.startNight(run);
  if (g.ui.fast) return;
  g.dir.hold();
  const isAtOnce = mayDealAtOnce(table, run, again);
  const limit = h('b', null, watts(0));
  const stroke = h(
    `div.tb-card${isAtOnce ? '.above' : ''}`,
    { style: { backgroundImage: strokeAcross(run.night + 3) } },
    h(
      'div.first',
      null,
      h('h2', null, nameOf(run, again)),
      h('div.limit', null, g.tr(TABLE.sheCanTake), limit),
      paid > 0 && h('div.paid', null, `+${paid}`, h('i.jar')),
    ),
    story.length > 0 && h('p', null, glue(getLang(), ...story.map((text) => g.tr(text)))),
    !again && newPlace(run),
  );
  hud.el.append(stroke);
  await pullTheBrush(g, stroke);
  void countUp(g, limit, run.limit);
  letHear(table, sound);
  const rules = run.tonight.length ? rulesOfTonight(table, run) : null;
  const isPinned = rules && pin(g, rules);
  const wipe = (): Promise<void> => wipeAway(g, stroke);
  const hang = (): Promise<void> | null => rules && flyToTheWall(g, rules);
  if (isAtOnce) return void whileSheDeals(table, [stroke, rules], () => Promise.all([wipe(), hang()]));

  await isPinned;
  const isRulePaperNews = !knowsTheRules(run);
  if (!isRulePaperNews) void whileSheDeals(table, [stroke, rules], hang);
  await Promise.all([toRead(g, isRulePaperNews ? [stroke, rules] : [stroke]), payDust(table, paid)]);
  await Promise.all([wipe(), isRulePaperNews && hang()]);
}

type Papers = readonly (HTMLElement | null)[];

const toRead = (g: Game, papers: Papers): Promise<void> =>
  g.wait(STAND + PER_LETTER * papers.map((paper) => paper?.textContent ?? '').join('').length);

/** You can choose a card already, and when you do, the papers make room. */
const whileSheDeals = (table: CardTable, papers: Papers, makeRoom: () => unknown): Promise<unknown> =>
  Promise.race([toRead(table.g, papers), aCardIsTaken(table)]).then(makeRoom);

/** They stood on her note at Watt's. In the very first run there is time to read them once more. */
const knowsTheRules = ({ gentle }: Run): boolean => !gentle;

/** "Just cards": from tonight on your light is enough for something bigger. A postcard comes from there. */
function newPlace({ night, justCards }: Run): HTMLElement | null {
  const rank = justCards && rankFrom(night + 1);
  return rank ? h('i.postcard', { style: { backgroundImage: postcardOf(rank) } }) : null;
}

/** In the week one sees how far it is to the end. "Just cards" has none, and no more has the time after the week. */
function nameOf({ night, justCards }: Run, again: boolean): string {
  const n = night + 1;
  const isInTheWeek = n <= NIGHTS && !justCards;
  return again ? tr(SHOP.onceMore, { n }) : tr(isInTheWeek ? TABLE.nightOf : TABLE.night, { n, all: NIGHTS });
}

/**
 * Whoever plays again wants cards, and quickly. So on the first night, which pays no dust, the stroke hangs above her
 * head and the rule of the house beside her, and she deals while you read.
 */
const mayDealAtOnce = ({ lessons }: CardTable, run: Run, again: boolean): boolean =>
  run.night === 0 && !again && !lessons.next;

const aCardIsTaken = ({ g, fan }: CardTable): Promise<void> => g.dir.until(() => !!fan.taken);

// ------------------------------------------------------------------ the brush

async function pullTheBrush(g: Game, stroke: HTMLElement): Promise<void> {
  g.snd.sfx('draw', { vol: 0.7, rate: 0.8 });
  await g.dir.tween(PULL, (k) => uncover(stroke, 0, k));
  g.snd.sfx('stamp', { vol: 0.6 });
}

async function wipeAway(g: Game, stroke: HTMLElement): Promise<void> {
  g.snd.sfx('draw', { vol: 0.35, rate: 1.15 });
  await g.dir.tween(LEAVE, (k) => uncover(stroke, k, 1));
  stroke.remove();
}

/** What can be seen of the stroke: from one part of its length to another. A postcard sticks out at the top. */
function uncover(el: HTMLElement, from: number, to: number): void {
  el.style.clipPath = `inset(-60% ${(1 - to) * 100}% -20% ${from * 100}%)`;
}

function strokeAcross(seed: number): string {
  const { w, h: height } = STROKE;
  const pull = (fill: string): string => swash(w, height - 14, { seed, fill, dry: 17, run: 0.3 });
  return uri(w, height, group(pull(PINK), 0, 14) + pull(INK));
}

const countUp = (g: Game, place: HTMLElement, limit: number): Promise<void> =>
  g.dir.tween(COUNT, (k) => {
    place.textContent = watts(limit * k);
  });

function letHear({ g, sounds }: CardTable, sound: NightText['sound']): void {
  if (sound === 'thunder') g.snd.sfx('thunder', { delay: SOUND_AFTER });
  if (sound === 'humming') sounds.hum('sing', 0.6, SOUND_AFTER);
}

// ------------------------------------------------------------------ the rules of the house

function rulesOfTonight({ g, hud }: CardTable, run: Run): HTMLElement {
  const lines = run.tonight.map(houseRule).map(({ name, text }) => {
    return h('div', null, h('b', null, g.tr(name)), h('p', null, g.tr(text)));
  });
  const paper = h('div.tb-tonight', null, ...lines);
  hud.el.append(paper);
  note(paper, { seed: run.night + 3, drop: 14 });
  return paper;
}

function pin(g: Game, paper: HTMLElement): Promise<void> {
  g.snd.sfx('page', { vol: 0.8 });
  return g.dir.tween(
    PULL,
    (k) => moveTo(paper, { x: 0, y: lerp(-700, 0, k), scale: 1, turn: lerp(7, -2, k) }),
    outBack,
  );
}

async function flyToTheWall(g: Game, paper: HTMLElement): Promise<void> {
  const { x, y, scale } = TO_THE_WALL;
  await g.dir.tween(
    LEAVE,
    (k) => moveTo(paper, { x: x * k, y: y * k, scale: lerp(1, scale, k), turn: -2 }),
    inCubic,
  );
  paper.remove();
}

interface Pose {
  x: number;
  y: number;
  scale: number;
  turn: number;
}

function moveTo(paper: HTMLElement, { x, y, scale, turn }: Pose): void {
  paper.style.transform = `translate(${x}px, ${y}px) scale(${scale}) rotate(${turn}deg)`;
}
