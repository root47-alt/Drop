/** What every event of the rules looks like. One small function for each of them. */
import { TABLE } from '../content/table.ts';
import { isDarkCard } from '../rules/claims.ts';
import { NO_MAGIC } from '../rules/dealing.ts';
import type { Event, Run } from '../rules/model.ts';
import { allFreshSlips } from '../rules/slips.ts';
import { stickerKind } from '../rules/stickers.ts';
import type { CardTable } from './cardtable.ts';
import { countAgain } from './moments/again.ts';
import { celebrateJackpot, doubleTheSum, flipTheSwitch, sendToHerHead } from './moments/charge.ts';
import { getNervous } from './moments/cornered.ts';
import { askForAWord, hearYourWord, loseTheCharge, payAPart } from './moments/duel.ts';
import { flopDown } from './moments/flop.ts';
import { flyToTheMeter, untilNumbersLand } from './moments/gain.ts';
import { giveLight } from './moments/gift.ts';
import { answerOfALamp } from './moments/lamp.ts';
import { putOutALamp } from './moments/lampout.ts';
import { lightsOut } from './moments/lightsout.ts';
import { showNightCard } from './moments/nightcard.ts';
import { powerCut } from './moments/powercut.ts';
import { stillSober } from './moments/sober.ts';
import { showTrick } from './moments/tricks.ts';
import { tellHowItEnded } from './moments/verdict.ts';
import { weekIsWon } from './moments/won.ts';
import { isCornered } from './nerves.ts';
import { pointAtCards } from './pointing.ts';
import type { Step } from './steps.ts';
import { isVisitDue, playVisit } from './visit.ts';
import { OTHER } from './voice/room.ts';
import { besideHer, ROOM_BESIDE_HER, THE_PAIR } from './ways.ts';

/** So long "Caught!" stands beside her. */
const CAUGHT_MS = 900;
/** One looks at a card for a moment before its partner comes, and a little longer at a Blackout. */
const LOOK_MS = { pair: 60, blackout: 120 } as const;

type EventOf<Type extends Event['type']> = Extract<Event, { type: Type }>;
type Show<Type extends Event['type']> = (
  table: CardTable,
  event: EventOf<Type>,
  run: Run,
) => Promise<void> | void;

export async function showStep(table: CardTable, { event, run }: Step): Promise<void> {
  const show = SHOWS[event.type] as Show<Event['type']>;
  await untilNumbersLand(table, event);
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
    const isBlackout = blackouts.includes(card);
    await fan.takeOut(card, isBlackout);
    await g.wait(isBlackout ? LOOK_MS.blackout : LOOK_MS.pair);
  },

  async pair(table, { picture, volts, nth }, run) {
    const { fan, partners, strand } = table;
    const { taken } = fan;
    strand.count(run);
    if (taken) await partners.pair(taken, picture.id);
    else countAgain(table, nth, run);
    await flyToTheMeter(table, `+${volts} V`, 'volts', run);
    if (taken) partners.toThePile(taken, picture.id);
    fan.taken = null;
  },

  async caught(table, { part, amps }, run) {
    const { g, hud, lessons, mood, sounds, strand, voice } = table;
    mood.caught();
    strand.count(run);
    sounds.caught(amps);
    const word = g.tr(amps > 1 ? TABLE.inARow : TABLE.caught, { n: amps });
    // On one side of her you may still be reading the paper of a lesson, or she is going to say something there.
    const side = OTHER[lessons.side ?? voice.nextSide ?? 'left'];
    hud.floats.pop(word, besideHer(part, side), 'caught', CAUGHT_MS, ROOM_BESIDE_HER);
    await flyToTheMeter(table, `+${amps} A`, 'amps', run);
    hud.meter.showRow(amps);
  },

  'got away'({ hud, sounds }) {
    hud.meter.showRow(0);
    sounds.gotAway();
  },

  bow(table, _event, run) {
    table.sounds.bow();
    return flyToTheMeter(table, 'x1.5', 'times', run);
  },

  'in the dark'(table, _event, run) {
    table.sounds.inTheDark();
    return flyToTheMeter(table, '+4 A', 'amps', run);
  },

  lamp(table, event, run) {
    const { release, strand } = table;
    strand.count(run);
    return release.isOn ? release.answer(event, run) : answerOfALamp(table, event, run);
  },

  async sticker({ g, hud, sounds, pace }, { sticker }, run) {
    const ms = pace.nextAnswer();
    const { volts, amps, dust } = stickerKind(sticker);
    const text = volts ? `+${volts} V` : amps ? `+${amps} A` : dust ? `+${dust}` : '★';
    const look = volts ? 'volts' : amps ? 'amps' : 'dust';
    hud.floats.pop(text, THE_PAIR, look);
    if (dust) hud.pockets.addDust(dust);
    sounds.stickerWorks();
    hud.meter.show(run);
    hud.showTricks(run.table.magic);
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

  'charge lost': loseTheCharge,

  'lamp out': putOutALamp,

  // ---------------------------------------------------------------- to her head
  jackpot: celebrateJackpot,
  doubled: doubleTheSum,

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
    // A letter has brought the light back already, although she still holds the Blackout.
    if (event.trick !== 'letter') table.signs.show(run);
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
