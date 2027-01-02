/**
 * What one can see all the time: house rules on her, on the light and on the table, and tricks that still work.
 * Nothing here is said in words only.
 */
import { isDarkCard } from '../rules/claims.ts';
import { isBeyondHope } from '../rules/hope.ts';
import { isLastNight } from '../rules/night.ts';
import { afterSwitch } from '../rules/odds.ts';
import { houseRule, type HouseRuleId } from '../rules/houserules.ts';
import type { Part, Run } from '../rules/model.ts';
import { pairsBeforeTheSwitch } from '../rules/round.ts';
import { touchedSocket } from '../rules/sockets.ts';
import { Snow } from '../scenes/snow.ts';
import { GLASS } from '../scenes/world.ts';
import type { CardTable } from './cardtable.ts';
import { wattsForNext, type Step } from './hud/prize.ts';
import { isCornered } from './nerves.ts';
import { wantsScenes } from './scenes.ts';
import { weatherOf } from './weather.ts';

/** The power that is left while the contact is loose. */
const LOOSE_CONTACT = 0.12;
/** The power that is left while you hold the Blackout and look for a word: enough for her eyes and her teeth. */
const BLACKOUT = 0.15;
const DAWN = 0.35;
/** The cold light goes out by itself so many seconds after nobody keeps it on any more. */
const COLD_FOR = 0.5;
/** The upper part of the window. Below it she sits in front of the glass. */
const SKY = { w: GLASS.w, h: GLASS.h * 0.55 };

/** Something small that comes again and again. */
interface Habit {
  every: number;
  act: () => void;
}

export class Signs {
  private habits: Habit[] = [];
  private isCold = false;
  private snow: Snow | null = null;
  private time = 0;
  /** The round that was judged last, and whether the night was lost by then. */
  private judged = { round: '', isLost: false };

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
    const silent = tonight.flatMap((id) => houseRule(id).silent ?? []);
    this.nerves(isCornered(run));
    mood.silence(silent);
    hud.slips.silence(silent);
    const holdsTheSwitch = isTonight('handOnSwitch') && table.pairs < pairsBeforeTheSwitch(run);
    g.world.holdsOnTo = holdsTheSwitch ? hud.meter.herHand.grip : null;
    this.habits = [];
    if (isTonight('openBook')) this.habits.push({ every: 1.1, act: () => mood.fidget() });
    if (isTonight('earsShut')) this.habits.push({ every: 1.5, act: () => this.hum() });
    if (mood.isNervous) this.habits.push({ every: 1.6, act: () => this.lookAway() });
  }

  /** She has nothing but lies left, or she has got over it. */
  nerves(isNervous: boolean): void {
    this.table.mood.isNervous = isNervous;
    this.table.sounds.nerves(isNervous);
  }

  /** While you think, she cannot always look at you. */
  private lookAway(): void {
    const { g, mood } = this.table;
    if (g.spot === 'table' && Math.random() < 0.6) void mood.glanceAside();
  }

  private showInTheRoom(run: Run, isTonight: (id: HouseRuleId) => boolean): void {
    const { g, strand } = this.table;
    g.world.full = isTonight('fullMoon') ? 1 : 0;
    g.world.dawn = isTonight('hurry') ? DAWN : 0;
    strand.touched = touchedSocket(run);
    this.showTheWeather(run);
    if (run.phase === 'word') this.blackout();
    else this.contact(!isDarkCard(run));
  }

  private showTheWeather(run: Run): void {
    const weather = weatherOf(run);
    this.table.g.world.rain = weather === 'rain' ? 1 : 0;
    this.letItSnow(weather === 'snow');
  }

  /** The night in which nothing starts for free is a cold one. */
  private letItSnow(isCold: boolean): void {
    const { gfx, world } = this.table.g;
    this.isCold = isCold;
    if (isCold) this.snow ??= new Snow(gfx, world.art.dot, SKY);
    world.weather = isCold ? this.snow : null;
  }

  /** The night is over: nothing of it follows her into the next scene, or you into the shop. */
  rest(): void {
    const { g, strand, hud } = this.table;
    this.habits = [];
    this.nerves(false);
    this.letItSnow(false);
    hud.head.putOut();
    hud.layOut();
    g.world.full = g.world.dawn = g.world.rain = 0;
    g.world.holdsOnTo = null;
    strand.touched = null;
  }

  /** You hold the Blackout: the light stays away until it is decided. Whatever a loose contact does, now nobody hears it. */
  blackout(): void {
    this.table.power(BLACKOUT);
    this.table.sounds.contact(true);
  }

  /** The light goes out before every third pair. The switch gives the loose contact a good shake, and it is back. */
  contact(holds: boolean): void {
    this.table.power(holds ? 1 : LOOSE_CONTACT);
    this.table.sounds.contact(holds);
  }

  /** Tricks you have used, for as long as they work. */
  private showTricks(run: Run): void {
    const { fan, hud } = this.table;
    const { magic } = run.table;
    for (const card of magic.seen) fan.open(card);
    fan.tieBow(magic.bow);
    this.judgeTags(run);
    hud.showTricks(magic);
  }

  /**
   * Nobody has to guess about these tags: she has had her present or her drink, or you look through the glass.
   * `only`: this part has just pinned a tag, and all others stay as they are.
   */
  judgeTags({ phase, table: { magic, claims, wordClaims } }: Run, only?: Part): void {
    const { fan, words } = this.table;
    const isCertain = ({ part }: { part: Part }): boolean =>
      (magic.seesLies || magic.honest || magic.sweet === part) && (!only || part === only);
    if (phase === 'word') words.judge(wordClaims.filter(isCertain));
    else fan.tags.judge(claims.filter(isCertain));
  }

  /** The charge at the switch, in the tube over her head and beside the switch. The decision to stop should not need a calculator. */
  private showWhatWaits(run: Run): void {
    const { head, meter } = this.table.hud;
    const missingPairs = pairsBeforeTheSwitch(run) - run.table.pairs;
    const prospect = afterSwitch(run);
    const isLost = this.isLost(run) && !prospect.dust;
    head.promise(prospect.head);
    meter.show(run);
    meter.wayOut.offer(isLost);
    if (isLost) meter.prize.clear();
    else if (missingPairs > 0) meter.prize.missingPairs(missingPairs);
    else this.showPrize(run);
  }

  /** Judged before the first card of a round, and then it stays like that: what you find out later must not tell you anything. */
  private isLost(run: Run): boolean {
    const round = `${run.night}/${run.stats.nightsLost}/${run.round}`;
    if (round !== this.judged.round) {
      this.judged = { round, isLost: !run.table.pairs && isBeyondHope(run) };
    }
    return this.judged.isLost;
  }

  /**
   * What stopping brings, and what the next goal needs. After the last night of the week nobody sells anything any more,
   * and with just cards she says nothing in her sleep.
   */
  private showPrize(run: Run): void {
    const { g, hud } = this.table;
    const { prize } = hud.meter;
    const prospect = afterSwitch(run);
    const { dust, next, head, sentences } = prospect;
    if (!dust) return prize.clear();
    const isHeard = wantsScenes(run, g.data.settings);
    const step = (times: number, brings: number, says: number): Step => ({
      times,
      dust: isLastNight(run) ? null : brings,
      sentences: isHeard ? says : 0,
    });
    const now = step(Math.floor(head / run.limit), dust, sentences);
    prize.steps(now, next && step(next.times, next.dust, next.sentences), wattsForNext(run, prospect));
  }

  private update(dt: number): void {
    const before = this.time;
    this.time += dt;
    if (!this.table.isPlaying) return;
    if (this.isCold) this.table.g.world.fridge = COLD_FOR;
    for (const { every, act } of this.habits) {
      if (Math.floor(this.time / every) !== Math.floor(before / every)) act();
    }
  }

  /** She cannot hear you, she is busy with a song. The notes never fly over something that has to be read. */
  private hum(): void {
    const { g, hud, mood } = this.table;
    if (g.ui.waiting || document.querySelector('.tb-lesson, .tb-tip, .tb-tonight')) return;
    const [x, y] = mood.mouthOf('mouth', 0);
    const side = Math.random() < 0.5 ? -1 : 1;
    const aside = g.world.lumi.hands === 'ears' ? 330 : 190; // not over her hands
    hud.floats.pop(
      Math.random() < 0.5 ? '♪' : '♫',
      [x + side * aside, y - 60 - Math.random() * 90],
      'song',
      1500,
    );
  }
}
