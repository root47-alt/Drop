/** What every event of the rules looks like. One small function for each of them. */
import { TABLE } from '../content/table.ts';
import { isDarkCard } from '../rules/claims.ts';
import { NO_MAGIC } from '../rules/dealing.ts';
import type { Event, Run } from '../rules/model.ts';
import { wattsOf } from '../rules/round.ts';
import { allFreshSlips } from '../rules/slips.ts';
import { stickerKind } from '../rules/stickers.ts';
import type { CardTable } from './cardtable.ts';
import { FLIGHT_MS } from './hud/floats.ts';
import { countAgain } from './moments/again.ts';
import { celebrateJackpot, flipTheSwitch, sendToHerHead } from './moments/charge.ts';
import { getNervous } from './moments/cornered.ts';
import { askForAWord, hearYourWord, payAPart } from './moments/duel.ts';
import { flopDown } from './moments/flop.ts';
import { giveLight } from './moments/gift.ts';
import { answerOfALamp } from './moments/lamp.ts';
import { lightsOut } from './moments/lightsout.ts';
import { showNightCard } from './moments/nightcard.ts';
import { powerCut } from './moments/powercut.ts';
import { stillSober } from './moments/sober.ts';
import { showTrick } from './moments/tricks.ts';
import { tellHowItEnded } from './moments/verdict.ts';
import { weekIsWon } from './moments/won.ts';
import { isCornered } from './nerves.ts';
import { watts } from './numbers.ts';
import { pointAtCards } from './pointing.ts';
import type { Step } from './steps.ts';
import { isVisitDue, playVisit } from './visit.ts';
import { besideHer, ROOM_BESIDE_HER, THE_PAIR } from './ways.ts';

/** What a pair gives flies faster every time that the same pair counts again. */
const AGAIN_FASTER = 0.72;
/** So long "Caught!" stands beside her. */
const CAUGHT_MS = 900;

type EventOf<Type extends Event['type']> = Extract<Event, { type: Type }>;
type Show<Type extends Event['type']> = (
  table: CardTable,
  event: EventOf<Type>,
  run: Run,
) => Promise<void> | void;

export async function showStep(table: CardTable, { event, run }: Step): Promise<void> {
  const show = SHOWS[event.type] as Show<Event['type']>;
  await show(table, event, run);
}

/** What the papers say before a round begins: nothing is on the meter yet, nobody has lied, and no trick works. */
const beforeTheRound = (run: Run): Run => ({
  ...run,
  table: {
    ...run.table,
    meter: { volts: 0, amps: 1 },
    pairs: 0,
    slips: allFreshSlips(run),
    magic: NO_MAGIC,
  },
});

const SHOWS: { [Type in Event['type']]: Show<Type> } = {
  // ---------------------------------------------------------------- a night and its rounds
  async night(table, { limit, paid }, run) {
    const { g, hud, strand, mood, sounds, signs, sleeper } = table;
    sleeper.wakeUp();
    if (isVisitDue(table, run.night)) await playVisit(table, run.night);
    g.world.cut(); // You come from Watt's: the table is there at once, and does not slide in below her.
    hud.el.classList.remove('gone');
    strand.show(run);
    // What still lies on the table of the rules is the last round of the night before.
    const fresh = beforeTheRound({ ...run, dust: run.dust - paid });
    hud.show(fresh);
    mood.show(0, limit);
    signs.show(fresh);
    sounds.play(0);
    await showNightCard(table, run, paid);
  },

  async deal({ g, fan, partners, strand, hud, sounds, pace }, { kissed }, run) {
    fan.taken = null;
    pace.start();
    strand.show(run);
    hud.show(beforeTheRound(run));
    for (const socket of kissed) {
      strand.flare(socket);
      sounds.kissedLamp();
      await g.wait(120);
    }
    partners.lay(run);
    await fan.deal(run.table.fan);
  },

  async points(table, { claims, shuffled }, run) {
    const { g, fan, partners, hud, mood, signs } = table;
    fan.putBack();
    partners.duck(false);
    partners.catchUp(run);
    mood.rest();
    if (!isDarkCard(run)) signs.contact(true); // nobody points in the dark
    if (shuffled) {
      hud.say(g.tr(TABLE.shuffles));
      await fan.shuffle(run.table.fan);
    }
    hud.slips.show(run.table.slips);
    const fresh = shuffled ? claims : fan.tags.keep(claims);
    fan.makeRoom(claims);
    await pointAtCards(table, fresh, run);
    if (isCornered(run) && !mood.isNervous) await getNervous(table);
    signs.show(run);
    hud.askForACard(run);
    mood.light([]);
  },

  // ---------------------------------------------------------------- a card
  async reveal({ fan, hud, g, pace }, { card, blackouts, claims }, run) {
    pace.start();
    hud.say(null);
    hud.chalk.clear();
    fan.tags.judge(claims);
    hud.slips.spend(claims, run.table.magic);
    await fan.takeOut(card, blackouts.includes(card));
    await g.wait(120);
  },

  async pair(table, { picture, volts, nth }, run) {
    const { g, fan, partners, hud } = table;
    const { taken } = fan;
    if (taken) await partners.pair(taken, picture.id);
    else countAgain(table, nth, run);
    const ms = FLIGHT_MS * AGAIN_FASTER ** (nth - 1);
    await hud.floats.fly(`+${volts} V`, THE_PAIR, hud.meter.voltsAt, 'volts', ms);
    hud.meter.show(run);
    if (taken) partners.toThePile(taken, picture.id);
    fan.taken = null;
    if (nth > 1) await g.wait(60);
  },

  async caught({ g, hud, lessons, mood, sounds }, { part, amps }, run) {
    mood.caught();
    sounds.caught(amps);
    const word = g.tr(amps > 1 ? TABLE.inARow : TABLE.caught, { n: amps });
    // You may still be reading the paper of a lesson on one side of her.
    const place = besideHer(part, lessons.side === 'right' ? 'left' : 'right');
    hud.floats.pop(word, place, 'caught', CAUGHT_MS, ROOM_BESIDE_HER);
    await hud.floats.fly(`+${amps} A`, THE_PAIR, hud.meter.ampsAt, 'amps');
    hud.meter.show(run);
    hud.meter.showRow(amps);
  },

  'got away'({ hud, sounds }) {
    hud.meter.showRow(0);
    sounds.gotAway();
  },

  async bow({ hud, sounds }, _event, run) {
    sounds.bow();
    await hud.floats.fly('x1.5', THE_PAIR, hud.meter.ampsAt, 'times');
    hud.meter.show(run);
  },

  async 'in the dark'({ hud, sounds }, _event, run) {
    sounds.inTheDark();
    await hud.floats.fly('+4 A', THE_PAIR, hud.meter.ampsAt, 'amps');
    hud.meter.show(run);
  },

  lamp(table, event, run) {
    const { release } = table;
    return release.isOn ? release.answer(event, run) : answerOfALamp(table, event, run);
  },

  async sticker({ g, hud, sounds, pace }, { sticker }, run) {
    const ms = pace.next();
    const { volts, amps, dust } = stickerKind(sticker);
    const text = volts ? `+${volts} V` : amps ? `+${amps} A` : dust ? `+${dust}` : '★';
    const look = volts ? 'volts' : amps ? 'amps' : 'dust';
    hud.floats.pop(text, THE_PAIR, look);
    if (dust) hud.pockets.addDust(dust);
    sounds.stickerWorks();
    hud.meter.show(run);
    hud.meter.showTricks(run.table.magic);
    await g.wait(ms);
  },

  'fresh slips'({ hud, sounds }, { part }, run) {
    sounds.freshSlips();
    hud.slips.fresh(part, run.table.slips[part]);
  },

  // ---------------------------------------------------------------- the Blackout
  'free blackout'(table) {
    table.mood.triumph();
    table.sounds.freeBlackout();
    return tellHowItEnded(table, TABLE.freeOne);
  },

  umbrella(table, { socket }) {
    if (socket === null) table.sounds.umbrella();
    else {
      table.sounds.fliesBack();
      table.strand.flare(socket);
    }
    return tellHowItEnded(table, socket === null ? TABLE.dripsOff : TABLE.fliesBack);
  },

  blackout: (table, _event, run) => powerCut(table, run),

  words: askForAWord,
  bribe: payAPart,
  word: hearYourWord,

  'charge lost'(table, { saved }, run) {
    if (!wattsOf(run.table.meter)) return; // There was nothing to lose.
    table.sounds.chargeLost(saved > 0);
    table.hud.meter.drain();
    return tellHowItEnded(table, saved ? TABLE.saved : TABLE.chargeLost, { watts: watts(saved) });
  },

  async 'lamp out'({ g, strand, sounds }, _event, run) {
    strand.show(run);
    sounds.lampOut();
    await g.wait(260);
  },

  // ---------------------------------------------------------------- to her head
  jackpot: celebrateJackpot,

  switch: flipTheSwitch,

  'to her head': sendToHerHead,
  'she flops': flopDown,
  'still sober': stillSober,
  'lights out': lightsOut,
  won: weekIsWon,

  // ---------------------------------------------------------------- small things
  'burned down'({ strand, sounds }, _event, run) {
    sounds.burnedDown();
    strand.show(run);
  },

  gift: giveLight,

  async trick(table, event, run) {
    await showTrick(table, event, run);
    table.signs.show(run);
  },

  'kiss under glass'({ sounds }) {
    sounds.kissedLamp();
  },

  'kiss moves'({ strand, sounds }, { to }, run) {
    strand.show(run);
    strand.flare(to);
    sounds.kissedLamp();
  },
};
