/** How she comes in: a short scene, once for every night that a player reaches. (The scenes: src/content/visits.ts) */
import './visit.css';
import { keyOfLesson } from '../content/lessons.ts';
import { BEFORE_THE_FIRST_CARD, VISITS } from '../content/visits.ts';
import type { Game } from '../game.ts';
import { drawMouth } from '../scenes/drawing/drawmouth.ts';
import { sayWhereItIs, showSouvenir } from '../scenes/drawing/souvenir.ts';
import { lift, toBlack } from '../scenes/fade.ts';
import { play } from '../scenes/play.ts';
import { hurry } from '../ui/corners.ts';
import { cutin } from '../ui/cutin.ts';
import { askForChoice } from './asking.ts';
import type { CardTable } from './cardtable.ts';
import { wearThisWeek } from './hermouth.ts';
import { readTheFirstPage } from './pause/howto.ts';
import { wantsScenes } from './scenes.ts';

/** Between the cold green of moonlight (1) and the warm one of lamps (0). */
const USUAL_COLOUR = 0.5;

/** From here one sees all of her, from the antennae to her arms on the table, above the narrator's words. */
const SEAT = { x: 0, y: 85, zoom: 0.87 } as const;

/** This is what stands in the save as soon as a scene has been seen, or skipped. */
const seen = (night: number): string => `visit.${night}`;

/** Not for robots, and not where only the cards count. */
export const isVisitDue = (table: CardTable, night: number): boolean =>
  night in VISITS && hasScenes(table) && !table.g.data.taught.includes(seen(night));

/** A robot has no time for them. */
export const hasScenes = ({ g, run, choose }: CardTable): boolean =>
  choose === askForChoice && wantsScenes(run, g.data.settings);

/** Begins and ends in the dark. A click on the button in the corner breaks it off at once, and so does the switch in the options. */
export async function playVisit(table: CardTable, night: number): Promise<void> {
  const { g, sounds } = table;
  await toBlack(g, g.world.black ? 0 : 300);
  table.showOnlyHer();
  const backToTheCards = leanBack(g);
  setTheStage(table);
  const skip = new SkipButton(table);
  await play(g, VISITS[night], {
    isOver: () => skip.isPressed || !hasScenes(table),
    power: (isOn) => table.power(isOn ? 1 : 0),
    music: () => sounds.play(0),
    camera: () => skip.hideWhile(() => drawHerMouth(g)),
  });
  if (night === 0 && !skip.isPressed) await offerTheRules(g);
  skip.remove();
  await toBlack(g, 260);
  backToTheCards();
  setTheStage(table);
  g.first(seen(night));
  g.store();
  await lift(g, 320);
}

/** She has asked: "Cards?" Whoever wants to see first how it works gets the first page of the comic. */
async function offerTheRules(g: Game): Promise<void> {
  const { justDeal, showMe, theRules, andNow } = BEFORE_THE_FIRST_CARD;
  const suggested = 1;
  const answer = await g.ui.choose([{ t: justDeal }, { t: showMe }], suggested);
  g.ui.hush();
  if (answer !== suggested) return;
  await play(g, theRules);
  await readTheFirstPage(g);
  g.first(keyOfLesson('light')); // the page has told about volts and amps
  await play(g, andNow);
}

/** You draw her mouth, and she keeps it on. */
async function drawHerMouth(g: Game): Promise<void> {
  const mouth = await drawMouth(g);
  wearThisWeek(g, mouth);
  g.store();
  await g.wait(400);
  await showSouvenir(g, mouth);
  sayWhereItIs(g);
  await g.wait(300);
}

/** From a little further away. What comes back moves your chair to where it was. */
function leanBack({ world, ui }: Game): () => void {
  const usualChair = world.chair;
  world.chair = SEAT;
  ui.root.classList.add('visit');
  return () => {
    world.chair = usualChair;
    ui.root.classList.remove('visit');
  };
}

/** She sits at the empty table, the lamps burn, and nothing is left of what the scene has put there. */
function setTheStage(table: CardTable): void {
  const { g } = table;
  const { world, ui } = g;
  const { lumi } = world;
  ui.hush();
  cutin(g, null);
  world.dustWriting.clear();
  world.things.clear();
  world.candle = world.full = world.moon = 0;
  world.outside = world.peek = world.windowOpen = false;
  world.sitBack(true);
  world.cut();
  lumi.hands = 'arms';
  lumi.gaze = null;
  lumi.colour = USUAL_COLOUR;
  lumi.hang = lumi.smear = 0;
  lumi.pose({ body: 'sit', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm' });
  lumi.snap();
  table.power(1);
}

/** ">>" in the corner. While she gives you the lipstick it is out of the way: you are the one who ends that. */
class SkipButton {
  isPressed = false;
  private takeAway: () => void;

  constructor(private readonly table: CardTable) {
    this.takeAway = this.put();
  }

  async hideWhile(scene: () => Promise<void>): Promise<void> {
    this.remove();
    await scene();
    this.takeAway = this.put();
  }

  remove(): void {
    this.takeAway();
  }

  private put(): () => void {
    return hurry(this.table.g, () => this.press());
  }

  private press(): void {
    const { ui } = this.table.g;
    this.isPressed = true;
    ui.fast = true;
    ui.answerFirst();
  }
}
