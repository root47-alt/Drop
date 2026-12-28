/** How she comes in: a short scene, once for every night that a player reaches. (The scenes: src/content/visits.ts) */
import { BEFORE_THE_FIRST_CARD, VISITS } from '../content/visits.ts';
import type { Game } from '../game.ts';
import { drawMouth } from '../scenes/draw.ts';
import { lift, play, toBlack } from '../scenes/play.ts';
import { hurry } from '../ui/corners.ts';
import { cutin } from '../ui/cutin.ts';
import { askForChoice } from './asking.ts';
import type { CardTable } from './cardtable.ts';
import { lookItUp } from './pause/howto.ts';

/** Between the cold green of moonlight (1) and the warm one of lamps (0). */
const USUAL_COLOUR = 0.5;

/** This is what stands in the save as soon as a scene has been seen, or skipped. */
const seen = (night: number): string => `visit.${night}`;

/** A robot has no time for this. */
export const isVisitDue = ({ g, choose }: CardTable, night: number): boolean =>
  night in VISITS && choose === askForChoice && !g.data.taught.includes(seen(night));

/** Begins and ends in the dark. A click on the button in the corner breaks it off at once. */
export async function playVisit(table: CardTable, night: number): Promise<void> {
  const { g, sounds } = table;
  await toBlack(g, g.world.black ? 0 : 300);
  table.showOnlyHer();
  setTheStage(table);
  const skip = new SkipButton(table);
  await play(g, VISITS[night], {
    isOver: () => skip.isPressed,
    power: (isOn) => table.power(isOn ? 1 : 0),
    music: () => sounds.play(0),
    camera: () => skip.hideWhile(() => drawMouth(g)),
  });
  if (night === 0 && !skip.isPressed) await offerTheRules(g);
  skip.remove();
  await toBlack(g, 260);
  setTheStage(table);
  g.first(seen(night));
  g.store();
  await lift(g, 320);
}

/** She has asked: "Cards?" Whoever wants to see first how it works gets the whole comic. */
async function offerTheRules(g: Game): Promise<void> {
  const { justDeal, showMe, theRules, andNow } = BEFORE_THE_FIRST_CARD;
  const answer = await g.ui.choose([{ t: justDeal }, { t: showMe }]);
  g.ui.hush();
  if (answer === 0) return;
  await play(g, theRules);
  await lookItUp(g);
  await play(g, andNow);
}

/** She sits at the empty table, the lamps burn, and nothing is left of what the scene has put there. */
function setTheStage(table: CardTable): void {
  const { g } = table;
  const { world, ui } = g;
  const { lumi } = world;
  ui.hush();
  cutin(g, null);
  world.slates.clear();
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
