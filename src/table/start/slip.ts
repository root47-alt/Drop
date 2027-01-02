/** The paper of the start page: what hangs on the chosen string, and what the chosen tariff adds. */
import { ON_ITS_WAY } from '../../content/collection.ts';
import { FOUR_NIGHTS } from '../../content/demo.ts';
import { START } from '../../content/frame.ts';
import { JUST_CARDS } from '../../content/justcards.ts';
import { CAN_BE_WON } from '../../edition.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { DEEDS } from '../../rules/deeds.ts';
import type { Goal } from '../../rules/goals.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import { nextRank } from '../../rules/ranks.ts';
import { stringKind, type StringId } from '../../rules/strings.ts';
import { TARIFFS } from '../../rules/tariffs.ts';
import { broughtBy } from '../frame/brought.ts';
import { PaperSlip } from '../frame/paperslip.ts';
import { colourLine } from '../shop/lampwords.ts';
import { inColours } from '../shop/paper.ts';
import type { Mode } from './modes.ts';

export class Slip extends PaperSlip {
  constructor(private readonly g: Game) {
    super();
  }

  show(start: StringId, tariff: number): void {
    if (!CAN_BE_WON) return this.showHowLong(start);
    const heading = this.nameOf(tariff);
    if (tariff > 1) heading.append(h('small', null, this.g.tr(START.andBefore)));
    this.write(...this.about(start), heading, h('p', null, this.g.tr(TARIFFS[tariff - 1])));
  }

  /** Instead of the only tariff: how long a run is. */
  private showHowLong(start: StringId): void {
    const { heading, again } = FOUR_NIGHTS;
    this.write(...this.about(start), h('h3', null, this.g.tr(heading)), h('p', null, this.g.tr(again)));
  }

  /** It is not here yet. Instead of the tariff stands the deed that opens it, or when it comes. */
  showLocked(start: StringId): void {
    const { g } = this;
    const deed = stringKind(start).deed!;
    const isOnItsWay = g.data.profile.doneEarly.includes(deed);
    const how = isOnItsWay
      ? [h('p.fr-red', null, g.tr(ON_ITS_WAY.comesSoon))]
      : [h('h3', null, g.tr(START.stringLocked)), h('p.fr-red', null, g.tr(DEEDS[deed].text))];
    this.write(...this.about(start), ...how);
  }

  /** What one lamp of a string does. */
  showLamp(id: LampId): void {
    const { g } = this;
    const { name, text } = lampKind(id);
    const does = h('p', null, ...inColours(g.tr(text)));
    this.write(h('h2', null, g.tr(name)), does, ...colourLine(g, id, true));
  }

  /** There is room for more strings than this player has heard of. */
  showRoomForMore(): void {
    this.write(h('h2', null, '?'), h('p', null, this.g.tr(START.roomForMore)));
  }

  /** What something on the list brings. */
  showWhatItBrings(goal: Goal): void {
    const about = broughtBy(this.g, goal).flatMap(({ kind, name, text }) => [
      h('small.fr-kind', null, kind),
      h('h2', null, name),
      h('p', null, ...inColours(text)),
    ]);
    this.write(...about);
  }

  /** Somebody tried a tariff that is not open yet. */
  showLockedTariff(start: StringId, tariff: number): void {
    const how = [this.g.tr(START.tariffLocked, { n: tariff - 1 })];
    if (tariff > 2) how.push(this.g.tr(START.orSkipOne, { n: tariff - 2 }));
    this.write(...this.about(start), this.nameOf(tariff), ...how.map((way) => h('p.fr-red', null, way)));
  }

  /** Somebody has turned to the other tag: what is different there. */
  showMode(mode: Mode): void {
    const { g } = this;
    if (mode === 'week')
      return this.write(h('h2', null, g.tr(JUST_CARDS.week)), h('p', null, g.tr(JUST_CARDS.whatTheWeekIs)));
    const farthest = g.data.profile.bestNight;
    this.write(
      ...this.aboutJustCards(),
      h('h3', null, `${g.tr(JUST_CARDS.farthest)}: ${farthest}`),
      h('p', null, whatIsNext(g, farthest)),
    );
  }

  /** "Just cards" opens with the first week that is won. */
  showLockedMode(): void {
    this.write(...this.aboutJustCards(), h('p.fr-red', null, this.g.tr(JUST_CARDS.opens)));
  }

  private aboutJustCards(): HTMLElement[] {
    const { g } = this;
    return [h('h2', null, g.tr(JUST_CARDS.name)), h('p', null, g.tr(JUST_CARDS.what)), h('hr')];
  }

  private about(start: StringId): HTMLElement[] {
    const { name, text } = stringKind(start);
    return [h('h2', null, this.g.tr(name)), h('p', null, this.g.tr(text)), h('hr')];
  }

  private nameOf(tariff: number): HTMLElement {
    return h('h3', null, this.g.tr(START.tariff, { n: tariff }));
  }
}

/** What a run lights up that goes farther than all the others so far. */
export function whatIsNext(g: Game, farthest: number): string {
  const next = nextRank(farthest);
  if (!next) return g.tr(JUST_CARDS.nothingBigger);
  return `${g.tr(JUST_CARDS.next, { n: next.from })} ${g.tr(next.name)}`;
}
