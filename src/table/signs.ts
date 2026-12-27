/**
 * What one can see all the time: house rules on her, on the light and on the table, and tricks that still work.
 * Nothing here is said in words only.
 */
import { isDarkCard } from '../rules/claims.ts';
import { isLastNight } from '../rules/night.ts';
import { afterSwitch } from '../rules/odds.ts';
import { HOUSE_RULES, type HouseRuleId, type HouseRuleKind } from '../rules/houserules.ts';
import type { Part, Run } from '../rules/model.ts';
import { pairsBeforeTheSwitch } from '../rules/round.ts';
import type { CardTable } from './cardtable.ts';

/** The power that is left while the contact is loose. */
const LOOSE_CONTACT = 0.12;
const DAWN = 0.35;

/** Something small that comes again and again. */
interface Habit {
  every: number;
  act: () => void;
}

export class Signs {
  private habits: Habit[] = [];
  private time = 0;

  constructor(private readonly table: CardTable) {
    table.g.ticks.add((dt) => this.update(dt));
  }

  /** Brings everything up to date. It may be called at any time, also for a run that was just loaded. */
  show(run: Run): void {
    const isTonight = (id: HouseRuleId): boolean => run.tonight.includes(id);
    this.showOnHer(run, isTonight);
    this.showInTheRoom(run, isTonight);
    this.showTricks(run);
    this.showWhatWaits(run);
  }

  private showOnHer(run: Run, isTonight: (id: HouseRuleId) => boolean): void {
    const { tonight, table } = run;
    const { mood, hud, g } = this.table;
    mood.silence(silentPart(tonight));
    const holdsTheSwitch = isTonight('handOnSwitch') && table.pairs < pairsBeforeTheSwitch(run);
    hud.meter.guard(holdsTheSwitch);
    g.world.guard = holdsTheSwitch ? 1 : 0;
    this.habits = [];
    if (isTonight('openBook')) this.habits.push({ every: 1.1, act: () => mood.fidget() });
    if (isTonight('earsShut')) this.habits.push({ every: 1.5, act: () => this.hum() });
    if (isTonight('coldStart')) this.habits.push({ every: 2.8, act: () => this.breathe() });
  }

  private showInTheRoom(run: Run, isTonight: (id: HouseRuleId) => boolean): void {
    const { g, strand } = this.table;
    g.world.full = isTonight('fullMoon') ? 1 : 0;
    g.world.dawn = isTonight('hurry') ? DAWN : 0;
    strand.touched = isTonight('stickyFinger') ? 0 : null;
    this.contact(!isDarkCard(run));
  }

  /** The light goes out before every third pair. The switch gives the loose contact a good shake, and it is back. */
  contact(holds: boolean): void {
    this.table.power(holds ? 1 : LOOSE_CONTACT);
    this.table.sounds.contact(holds);
  }

  /** Tricks you have used, for as long as they work. */
  private showTricks(run: Run): void {
    const { fan, hud } = this.table;
    const { magic, claims, slips } = run.table;
    for (const card of magic.seen) fan.open(card);
    fan.tieBow(magic.bow);
    const isCertain = ({ part }: { part: Part }): boolean =>
      magic.seesLies || magic.honest || magic.sweet === part;
    fan.judge(claims.filter(isCertain), slips);
    hud.meter.showTricks(magic);
  }

  /** The charge at the switch, in the tube over her head. The decision to stop should not need a calculator. */
  private showWhatWaits(run: Run): void {
    const { head, meter } = this.table.hud;
    const prospect = afterSwitch(run);
    head.promise(prospect.head);
    const missingPairs = pairsBeforeTheSwitch(run) - run.table.pairs;
    if (missingPairs > 0) meter.showMissingPairs(missingPairs);
    else meter.showProspect(prospect, run.limit, !isLastNight(run));
  }

  private update(dt: number): void {
    const before = this.time;
    this.time += dt;
    for (const { every, act } of this.habits) {
      if (Math.floor(this.time / every) !== Math.floor(before / every)) act();
    }
  }

  /** She cannot hear you, she is busy with a song. */
  private hum(): void {
    const { hud, mood } = this.table;
    const [x, y] = mood.mouthOf('mouth', 0);
    const side = Math.random() < 0.5 ? -1 : 1;
    hud.floats.pop(
      Math.random() < 0.5 ? '♪' : '♫',
      [x + side * 190, y - 60 - Math.random() * 90],
      'song',
      1500,
    );
  }

  /** It is so cold that one can see her breath. */
  private breathe(): void {
    const { g, mood } = this.table;
    const [x, y] = mood.mouthOf('mouth', 0);
    g.world.fridge = 3;
    g.world.burst('dot', x, y + 14, 9, [0.8, 0.9, 1], { v: 70, g: -46, s: 0.5, life: 1.3 });
  }
}

function silentPart(rules: readonly HouseRuleId[]): Part | null {
  const kinds: readonly HouseRuleKind[] = rules.map((id) => HOUSE_RULES[id]);
  return kinds.find(({ silent }) => silent)?.silent ?? null;
}
