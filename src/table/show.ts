/** What every event of the rules looks like. One small function for each of them. */
import { TABLE } from '../content/table.ts';
import { canTalk, isDarkCard } from '../rules/claims.ts';
import { lampKind } from '../rules/lamps.ts';
import type { Event, LampChange, Run } from '../rules/model.ts';
import { allFreshSlips } from '../rules/slips.ts';
import { actingLamp } from '../rules/sockets.ts';
import { stickerKind } from '../rules/stickers.ts';
import type { CardTable } from './cardtable.ts';
import { countAgain } from './moments/again.ts';
import { celebrateJackpot, sendToHerHead } from './moments/charge.ts';
import { flopDown } from './moments/flop.ts';
import { giveLight } from './moments/gift.ts';
import { lightsOut } from './moments/lightsout.ts';
import { showNightCard } from './moments/nightcard.ts';
import { powerCut } from './moments/powercut.ts';
import { stillSober } from './moments/sober.ts';
import { showTrick } from './moments/tricks.ts';
import { weekIsWon } from './moments/won.ts';
import { amount } from './numbers.ts';
import { pointAtCards, pointAtWords } from './pointing.ts';
import type { Step } from './steps.ts';
import { isVisitDue, playVisit } from './visit.ts';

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

/** What the papers say before a round begins: nothing is on the meter yet, and nobody has lied. */
const beforeTheRound = (run: Run): Run => ({
  ...run,
  table: { ...run.table, meter: { volts: 0, amps: 1 }, slips: allFreshSlips(run) },
});

const SHOWS: { [Type in Event['type']]: Show<Type> } = {
  // ---------------------------------------------------------------- a night and its rounds
  async night(table, { limit, paid }, run) {
    const { hud, strand, mood, sounds, signs, sleeper } = table;
    sleeper.wakeUp();
    table.g.world.lumi.drawn = null; // a mouth that you have drawn lasts for one night
    if (isVisitDue(table, run.night)) await playVisit(table, run.night);
    hud.el.classList.remove('gone');
    strand.show(run);
    hud.show(beforeTheRound({ ...run, dust: run.dust - paid }));
    mood.show(0, limit);
    signs.show(run);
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
    partners.catchUp(run);
    mood.rest();
    if (!isDarkCard(run)) signs.contact(true); // nobody points in the dark
    if (shuffled) await fan.shuffle(run.table.fan);
    hud.slips.show(run.table.slips);
    const fresh = shuffled ? claims : fan.keepTags(claims);
    fan.makeRoom(claims);
    await pointAtCards(table, fresh, run);
    signs.show(run);
    hud.say(g.tr(run.table.free ? TABLE.freeCard : TABLE.pickCard));
    mood.light([]);
  },

  // ---------------------------------------------------------------- a card
  async reveal({ fan, hud, g, pace }, { card, blackouts, claims }, run) {
    pace.start();
    hud.say(null);
    hud.chalk.clear();
    fan.judge(claims);
    if (!run.table.magic.honest) hud.slips.spend(claims);
    await fan.takeOut(card, blackouts.includes(card));
    await g.wait(120);
  },

  async pair(table, { picture, volts, nth, meter }, run) {
    const { g, fan, partners, hud } = table;
    const { taken } = fan;
    if (taken) await partners.pair(taken, picture.id);
    else countAgain(table, nth, run);
    await hud.floats.fly(`+${volts} V`, [960, 620], hud.meter.voltsAt, 'volts');
    hud.meter.show(meter);
    if (taken) partners.toThePile(taken, picture.id);
    fan.taken = null;
    if (nth > 1) await g.wait(60);
  },

  async caught({ g, hud, mood, sounds }, { part, amps, meter }) {
    const at = mood.mouthOf(part, 0);
    mood.caught();
    sounds.caught(amps);
    hud.floats.pop(g.tr(amps > 1 ? TABLE.inARow : TABLE.caught, { n: amps }), at, 'caught');
    await hud.floats.fly(`+${amps} A`, at, hud.meter.ampsAt, 'amps');
    hud.meter.show(meter);
    hud.meter.showRow(amps);
  },

  'got away'({ hud, sounds }) {
    hud.meter.showRow(0);
    sounds.gotAway();
  },

  async bow({ hud, sounds }, { meter }) {
    sounds.bow();
    await hud.floats.fly('x1.5', [960, 600], hud.meter.ampsAt, 'times');
    hud.meter.show(meter);
  },

  async 'in the dark'({ hud, sounds }, { meter }) {
    sounds.inTheDark();
    await hud.floats.fly('+4 A', [960, 600], hud.meter.ampsAt, 'amps');
    hud.meter.show(meter);
  },

  async lamp({ g, strand, hud, sounds, pace }, { socket, change, meter }, run) {
    const ms = pace.next();
    strand.flare(socket);
    const id = actingLamp(run, socket)?.id ?? 'warm';
    sounds.lamp(socket, change, id);
    const label = labelOf(change, !!lampKind(id).label);
    const [x, y] = strand.at(socket);
    if (label) hud.floats.pop(label.text, [x, y + 96], label.look);
    if (change.dust) hud.pockets.addDust(change.dust);
    hud.meter.show(meter);
    await g.wait(ms);
  },

  async sticker({ g, hud, sounds, pace }, { sticker, meter }, run) {
    const ms = pace.next();
    const { volts, amps, dust } = stickerKind(sticker);
    const text = volts ? `+${volts} V` : amps ? `+${amps} A` : dust ? `+${dust}` : '★';
    const look = volts ? 'volts' : amps ? 'amps' : 'dust';
    hud.floats.pop(text, [1050, 560], look);
    if (dust) hud.pockets.addDust(dust);
    sounds.stickerWorks();
    hud.meter.show(meter);
    hud.meter.showTricks(run.table.magic);
    await g.wait(ms);
  },

  'fresh slips'({ hud, sounds }, { part }, run) {
    sounds.freshSlips();
    hud.slips.fresh(part, run.table.slips[part]);
  },

  // ---------------------------------------------------------------- the Blackout
  async 'free blackout'({ g, hud, mood, sounds }) {
    mood.triumph();
    sounds.freeBlackout();
    hud.floats.pop(g.tr(TABLE.freeOne), [960, 520], 'big');
    await g.wait(700);
  },

  async umbrella({ g, hud, strand, sounds }, { socket }) {
    if (socket === null) sounds.umbrella();
    else {
      sounds.fliesBack();
      strand.flare(socket);
    }
    hud.floats.pop(g.tr(socket === null ? TABLE.dripsOff : TABLE.fliesBack), [960, 520], 'big');
    await g.wait(700);
  },

  blackout: (table, _event, run) => powerCut(table, run),

  async words(table, { claims }, run) {
    const { g, hud, mood, partners, sounds, words, signs } = table;
    hud.slips.show(run.table.slips);
    signs.show(run);
    partners.duck(true);
    if (canTalk(run)) {
      words.open();
      sounds.bubbles();
      await g.wait(260);
      await pointAtWords(table, claims, run);
      mood.light([]);
    }
    mood.triumph();
  },

  async bribe(table, { claim, dust }, run) {
    table.hud.pockets.addDust(-dust);
    await pointAtWords(table, [claim], run);
  },

  async word({ g, hud, mood, partners, sounds, words }, { word, works, claims }, run) {
    hud.say(null);
    words.say(word, claims);
    if (word) sounds.say(word);
    hud.slips.spend(claims);
    await g.wait(420);
    sounds.word(works);
    hud.floats.pop(g.tr(works ? TABLE.itWorked : TABLE.itDidNot), [960, 420], 'big', 1100);
    if (works) mood.sulk();
    else mood.triumph();
    await g.wait(700);
    words.close();
    partners.duck(false);
  },

  async 'charge lost'({ g, hud, sounds }, { saved }) {
    sounds.chargeLost(saved > 0);
    const text = saved ? g.tr(TABLE.saved, { n: amount(saved) }) : g.tr(TABLE.chargeLost);
    hud.floats.pop(text, hud.meter.voltsAt, 'big', 1100);
    if (!saved) hud.meter.show({ volts: 0, amps: 1 });
    await g.wait(600);
  },

  async 'lamp out'({ g, strand, sounds }, _event, run) {
    strand.show(run);
    sounds.lampOut();
    await g.wait(260);
  },

  // ---------------------------------------------------------------- to her head
  jackpot: celebrateJackpot,

  async switch({ fan, hud, signs, sounds, pace }, { claims }, run) {
    pace.start();
    hud.say(null);
    fan.judge(claims);
    sounds.switchDown();
    signs.contact(true);
    void fan.turnOver();
    await hud.meter.clack();
  },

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

/** What jumps out of a lamp when it answers. `collects`: this lamp wears a label with what it has collected. */
function labelOf(
  { times, volts, amps, dust, grown, shows }: LampChange,
  collects: boolean,
): { text: string; look: string } | null {
  if (shows) return { text: String(shows), look: 'grown' };
  if (times > 1) return { text: `x${times}`, look: 'times' };
  if (volts > 0) return { text: `+${volts} V`, look: 'volts' };
  if (amps > 0) return { text: `+${amps} A`, look: 'amps' };
  if (dust > 0) return { text: `+${dust}`, look: 'dust' };
  if (grown > 0 && collects) return { text: `+${grown}`, look: 'grown' };
  return null;
}
