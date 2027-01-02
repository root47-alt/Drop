/** She asks about the Blackout in your hand, a part of her takes your dust, and your word works or it does not. */
import { TABLE } from '../../content/table.ts';
import { canTalk } from '../../rules/claims.ts';
import type { Event, Run, Word } from '../../rules/model.ts';
import { wattsOf } from '../../rules/round.ts';
import type { CardTable } from '../cardtable.ts';
import { watts } from '../numbers.ts';
import { pointAtWords } from '../pointing.ts';
import { HER_HAND, ON_THE_TABLE } from '../ways.ts';
import { singsOn } from './ears.ts';
import { bringTheLightBack } from './letter.ts';
import { FADING_MS, tellHowItEnded } from './verdict.ts';

type EventOf<Type extends Event['type']> = Extract<Event, { type: Type }>;

const BUBBLES_MS = 260;
const NEXT_FLAKE_MS = 110;
const SAID_MS = 420;
/** "She takes it back!" stands on the table for so long, and she begins to shuffle a little before it is gone. */
const SOLVED_MS = 1000;
const SHUFFLES_AFTER_MS = 700;
const STARS = { count: 26, colour: [1, 0.84, 0.45], pace: { v: 520, g: 900, s: 0.5, life: 0.75 } } as const;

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
  if (!canTalk(run)) return; // She does not ask, she sings.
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
  const { hud, mood, voice } = table;
  voice.hush(); // the new tag may hang where her words stand
  await giveDust(table, dust);
  hud.meter.show(run); // some lamps turn dust into light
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
  if (word) words.reveal(word, works);
  if (works) await sheHasToTakeIt(table, word);
  else {
    mood.triumph();
    await tellHowItEnded(table, TABLE.itDidNot);
  }
  words.close();
}

/** You have solved it! Everything you have collected in this round is still yours, and it hops for joy. */
async function sheHasToTakeIt(table: CardTable, word: Word | null): Promise<void> {
  const { g, hud, mood, words } = table;
  bringTheLightBack(table);
  if (word) mood.sulk();
  else mood.touched(); // Nobody sulks about a love letter.
  g.world.shake(0.5);
  hud.meter.cheer();
  if (word) g.world.burst('star', ...words.outerEnd(word), STARS.count, [...STARS.colour], STARS.pace);
  hud.floats.banner(g.tr(TABLE.itWorked), ON_THE_TABLE, 'gold.low', SOLVED_MS);
  await g.wait(SHUFFLES_AFTER_MS);
}

/** The round is over, and all your light is gone, or half of it. Only then do the lamps come on again. */
export async function loseTheCharge(
  table: CardTable,
  { saved }: EventOf<'charge lost'>,
  run: Run,
): Promise<void> {
  const { g, hud, sounds } = table;
  const hadSomethingToLose = wattsOf(run.table.meter) > 0;
  hud.say(null);
  if (hadSomethingToLose) {
    sounds.chargeLost(saved > 0);
    hud.meter.drain();
    await tellHowItEnded(table, saved ? TABLE.saved : TABLE.chargeLost, { watts: watts(saved) });
    if (saved) await g.wait(FADING_MS); // What is saved flies to her head from the same place.
  }
  table.power(1);
  if (!canTalk(run)) await singsOn(table);
}
