/** She asks about the Blackout in your hand, a part of her takes your dust, and your word works or it does not. */
import { TABLE } from '../../content/table.ts';
import { canTalk } from '../../rules/claims.ts';
import type { Event, Run } from '../../rules/model.ts';
import { wattsOf } from '../../rules/round.ts';
import type { CardTable } from '../cardtable.ts';
import { watts } from '../numbers.ts';
import { pointAtWords } from '../pointing.ts';
import { HER_HAND } from '../ways.ts';
import { tellHowItEnded } from './verdict.ts';

type EventOf<Type extends Event['type']> = Extract<Event, { type: Type }>;

const BUBBLES_MS = 260;
const NEXT_FLAKE_MS = 110;
const SAID_MS = 420;

/** She asks: mine or yours? If you have just given her a lamp, she thinks again, and only the tags change. */
export async function askForAWord(
  table: CardTable,
  { claims, nth }: EventOf<'words'>,
  run: Run,
): Promise<void> {
  const { hud, mood, partners, words, signs } = table;
  hud.slips.show(run.table.slips);
  signs.show(run);
  partners.duck(true);
  if (!canTalk(run)) return mood.triumph();
  if (words.isOpen) words.clearTags();
  else await openBubbles(table);
  words.count(claims.length, nth);
  await pointAtWords(table, claims, run);
  mood.light([]);
  if (run.table.magic.honest) mood.touched();
  else mood.triumph();
}

async function openBubbles({ g, fan, sounds, words }: CardTable): Promise<void> {
  fan.cleanTaken();
  words.open();
  sounds.bubbles();
  await g.wait(BUBBLES_MS);
}

/** Dust loosens every tongue: one more part of her points at a word. */
export async function payAPart(table: CardTable, { claim, dust }: EventOf<'bribe'>, run: Run): Promise<void> {
  const { mood, voice } = table;
  voice.hush(); // the new tag may hang where her words stand
  await giveDust(table, dust);
  await pointAtWords(table, [claim], run);
  mood.light([]);
  mood.triumph();
}

async function giveDust({ g, hud, sounds }: CardTable, dust: number): Promise<void> {
  const purse = hud.pockets.dustAt;
  const flights = Array.from({ length: dust }, async (_, nth) => {
    await g.wait(nth * NEXT_FLAKE_MS);
    hud.pockets.addDust(-1);
    await hud.floats.fly('✦', purse, HER_HAND, 'dust');
    sounds.flakeLands(nth);
  });
  await Promise.all(flights);
}

/** You have said it, or your letter has spoken for you. The tags show who lied, and she takes the Blackout back or not. */
export async function hearYourWord(
  table: CardTable,
  { word, works, claims }: EventOf<'word'>,
  run: Run,
): Promise<void> {
  const { g, hud, mood, sounds, words } = table;
  hud.say(null);
  words.say(word, claims);
  if (word) sounds.say(word);
  hud.slips.spend(claims, run.table.magic);
  await g.wait(SAID_MS);
  sounds.word(works);
  if (works) mood.sulk();
  else mood.triumph();
  if (works) bringTheLightBack(table);
  await tellHowItEnded(table, works ? TABLE.itWorked : TABLE.itDidNot);
  words.close();
}

/** The round is over, and all your light is gone, or half of it. Only then do the lamps come on again. */
export async function loseTheCharge(
  table: CardTable,
  { saved }: EventOf<'charge lost'>,
  run: Run,
): Promise<void> {
  const { hud, sounds } = table;
  const hadSomethingToLose = wattsOf(run.table.meter) > 0;
  if (hadSomethingToLose) {
    sounds.chargeLost(saved > 0);
    if (!saved) hud.meter.count({ volts: 0, amps: 1 });
    await tellHowItEnded(table, saved ? TABLE.saved : TABLE.chargeLost, { watts: watts(saved) });
  }
  table.power(1);
}

/** Every lamp jumps on at once. That is what you have played for. */
function bringTheLightBack(table: CardTable): void {
  table.power(1);
  table.strand.flareAll();
}
