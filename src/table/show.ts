/** What every event of the rules looks like. One small function for each of them. */
import { TABLE } from '../content/table.ts';
import type { Event, Run } from '../rules/model.ts';
import type { CardTable } from './cardtable.ts';
import { amount } from './numbers.ts';
import type { Step } from './steps.ts';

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

const SHOWS: { [Type in Event['type']]: Show<Type> } = {
  // ---------------------------------------------------------------- a night and its rounds
  async night({ g, hud, strand, mood }, { night, limit }, run) {
    strand.show(run);
    hud.show(run);
    hud.head.show(0, limit);
    mood.show(0, limit);
    hud.say(`${g.tr(TABLE.night, { n: night + 1 })}: ${g.tr(TABLE.canTake, { n: amount(limit) })}`);
    await g.wait(900);
  },

  async deal({ g, fan, partners, strand, hud }, { kissed }, run) {
    fan.taken = null;
    strand.show(run);
    hud.show({ ...run, table: { ...run.table, meter: { volts: 0, amps: 1 } } });
    for (const socket of kissed) {
      strand.flare(socket);
      g.snd.sfx('bulb_kiss', { vol: 0.5 });
      await g.wait(120);
    }
    partners.lay(run);
    await fan.deal(run.table.fan);
  },

  async points({ g, fan, hud, mood }, { claims }, run) {
    fan.putBack();
    mood.rest();
    await fan.shuffle(run.table.fan);
    hud.slips.show(run.table.slips);
    for (const claim of claims) {
      const to = fan.spot(claim.card);
      mood.speak(claim.part);
      hud.chalk.draw(mood.mouthOf(claim.part, to[0]), to);
      await g.wait(130);
      fan.tag(claim, run.table.slips[claim.part]);
      g.snd.sfx('stamp', { vol: 0.5 });
      await g.wait(170);
    }
    hud.say(g.tr(run.table.free ? TABLE.freeCard : TABLE.pickCard));
    mood.light([]);
  },

  // ---------------------------------------------------------------- a card
  async reveal({ fan, hud, g }, { card, claims }, run) {
    hud.say(null);
    hud.chalk.clear();
    fan.judge(claims, run.table.slips);
    await fan.takeOut(card);
    await g.wait(120);
  },

  async pair({ g, fan, partners, hud }, { picture, volts, nth, meter }) {
    const { taken } = fan;
    if (taken) await partners.pair(taken, picture.id);
    await hud.floats.fly(`+${volts} V`, [960, 620], hud.meter.voltsAt, 'volts');
    hud.meter.show(meter);
    if (taken) partners.toThePile(taken, picture.id);
    fan.taken = null;
    if (nth > 1) await g.wait(60);
  },

  async caught({ g, hud, mood }, { part, meter }) {
    mood.caught();
    g.snd.sfx('called', { vol: 0.8 });
    hud.floats.pop(g.tr(TABLE.caught), mood.mouthOf(part, 0), 'caught');
    await hud.floats.fly('+1 A', mood.mouthOf(part, 0), hud.meter.ampsAt, 'amps');
    hud.meter.show(meter);
  },

  bow({ hud }, { meter }) {
    hud.meter.show(meter);
  },

  async 'in the dark'({ hud }, { meter }) {
    await hud.floats.fly('+4 A', [960, 600], hud.meter.ampsAt, 'amps');
    hud.meter.show(meter);
  },

  async lamp({ g, strand, hud }, { socket, change, meter }) {
    strand.flare(socket);
    g.snd.note(socket);
    const label = labelOf(change);
    const [x, y] = strand.at(socket);
    if (label) hud.floats.pop(label.text, [x, y + 96], label.look);
    await g.wait(170);
    hud.meter.show(meter);
  },

  sticker({ hud }, { meter }) {
    hud.meter.show(meter);
  },

  'fresh slips'({ hud }, { part }) {
    hud.slips.fresh(part);
  },

  // ---------------------------------------------------------------- the Blackout
  async 'free blackout'({ g, hud, mood }) {
    mood.triumph();
    hud.floats.pop(g.tr(TABLE.freeOne), [960, 520], 'big');
    await g.wait(700);
  },

  async umbrella({ g, hud }) {
    hud.floats.pop(g.tr(TABLE.dripsOff), [960, 520], 'big');
    await g.wait(700);
  },

  async blackout({ g, hud, mood }) {
    mood.triumph();
    g.snd.sfx('blackout_take', { vol: 0.9 });
    g.snd.hum('proud', { vol: 0.6 });
    g.world.shake(0.8);
    hud.floats.pop(g.tr(TABLE.blackout), [960, 420], 'big', 1300);
    await g.wait(700);
  },

  words() {
    // The two words come up with the question (asking.ts).
  },

  async word({ g, hud, mood }, { works }) {
    hud.floats.pop(g.tr(works ? TABLE.itWorked : TABLE.itDidNot), [960, 420], 'big', 1100);
    if (works) mood.sulk();
    else mood.triumph();
    await g.wait(700);
  },

  async 'charge lost'({ g, hud }, { saved }) {
    g.snd.sfx('power_down', { vol: 0.9 });
    hud.floats.pop(g.tr(saved ? TABLE.saved : TABLE.chargeLost), hud.meter.voltsAt, 'big', 1100);
    if (!saved) hud.meter.show({ volts: 0, amps: 1 });
    await g.wait(600);
  },

  async 'lamp out'({ g, strand }, { socket }, run) {
    strand.show(run);
    g.snd.sfx('bulb_off', { vol: 0.7 });
    await g.wait(260);
  },

  // ---------------------------------------------------------------- to her head
  async jackpot({ g, hud }, { meter }) {
    g.snd.sfx('reward', { vol: 0.8 });
    hud.floats.pop(g.tr(TABLE.jackpot), [960, 420], 'big', 1200);
    hud.meter.show(meter);
    await g.wait(600);
  },

  async switch({ fan, hud }, { claims }, run) {
    hud.say(null);
    fan.judge(claims, run.table.slips);
    await hud.meter.clack();
  },

  async 'to her head'({ g, hud, mood }, { before, after, limit }) {
    g.snd.sfx('rise', { vol: 0.7 });
    g.snd.hum('giggle', { vol: 0.5 });
    await hud.head.fill(before, after, limit);
    mood.show(after, limit);
    await g.wait(500);
  },

  async 'she flops'({ g, fan, partners, hud, mood }, { overload, dust }) {
    fan.clear();
    partners.clear();
    mood.flop();
    if (overload >= 2)
      hud.floats.pop(g.tr(TABLE.overload, { n: Math.floor(overload) }), [960, 300], 'big', 1600);
    g.world.dust?.(60);
    await hud.floats.fly(`+${dust}`, [960, 700], [1700, 330], 'dust', 700);
    g.snd.sfx('dust', { vol: 0.8 });
    await g.wait(900);
  },

  async 'still sober'({ g, fan, partners, strand, hud, mood }, { takes }, run) {
    fan.clear();
    partners.clear();
    mood.triumph();
    hud.say(g.tr(TABLE.sheTakes));
    for (const { socket } of takes) strand.flare(socket);
    await g.wait(600);
    strand.show(run);
    await g.wait(900);
  },

  async 'lights out'({ g, hud }) {
    hud.say(g.tr(TABLE.lightsOut));
    g.snd.sfx('power_down');
    await g.wait(1200);
  },

  async won({ g, hud }) {
    hud.say(g.tr(TABLE.won));
    await g.wait(1200);
  },

  // ---------------------------------------------------------------- small things
  'burned down'({ strand }, _event, run) {
    strand.show(run);
  },

  async gift({ g, strand, mood }, { socket }, run) {
    strand.flare(socket);
    g.world.lumi.flutter(1);
    g.snd.hum('happy', { vol: 0.5 });
    await g.wait(300);
    strand.show(run);
    mood.rest();
  },

  async trick({ g, hud, fan }, { trick, card }, run) {
    g.snd.sfx('trick', { vol: 0.7 });
    hud.pockets.show(run);
    if (trick === 'flashlight' && card !== undefined) fan.view(card).seen = true;
    await g.wait(300);
  },

  'kiss moves'({ strand }, _event, run) {
    strand.show(run);
  },
};

/** What a lamp has done, in one short label. */
function labelOf(change: EventOf<'lamp'>['change']): { text: string; look: string } | null {
  if (change.times > 1) return { text: `x${change.times}`, look: 'times' };
  if (change.volts) return { text: `+${change.volts} V`, look: 'volts' };
  if (change.amps) return { text: `+${change.amps} A`, look: 'amps' };
  if (change.dust) return { text: `+${change.dust}`, look: 'dust' };
  if (change.grown) return { text: `+${change.grown}`, look: 'grown' };
  return null;
}
