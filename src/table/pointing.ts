/** Her parts speak one after the other: each moves, a chalk line shows where it points, and a tag stays there. */
import type { Claim, Part, Run, WordClaim } from '../rules/model.ts';
import type { CardTable } from './cardtable.ts';
import { mustLie } from '../rules/slips.ts';

const TO_THE_TAG_MS = 130;
/** From a tag to the next part of her. If there are many of them, they follow each other faster. */
const NEXT_PART_MS = 130;
const NEXT_OF_MANY_MS = 90;
const MANY = 3;
/** The last tag hangs, and you can choose at once. */
const LAST_PART_MS = 50;

export async function pointAtCards(
  table: CardTable,
  claims: readonly Omit<Claim, 'lie'>[],
  run: Run,
): Promise<void> {
  for (const [nth, claim] of claims.entries()) {
    const slips = run.table.slips[claim.part];
    await speak(table, claim.part, run, table.fan.spot(claim.card), () => table.fan.tags.hang(claim, slips));
    await letItSink(table, claim.part, claims.length, nth);
  }
}

export async function pointAtWords(
  table: CardTable,
  claims: readonly Omit<WordClaim, 'lie'>[],
  run: Run,
): Promise<void> {
  for (const [nth, claim] of claims.entries()) {
    const slips = run.table.slips[claim.part];
    await speak(table, claim.part, run, table.words.tagPlace(claim.word), () =>
      table.words.tag(claim, slips),
    );
    await letItSink(table, claim.part, claims.length, nth);
  }
}

async function speak(
  { g, mood, sounds, signs, hud }: CardTable,
  part: Part,
  run: Run,
  to: readonly [x: number, y: number],
  pin: () => void,
): Promise<void> {
  const { slips, magic } = run.table;
  mood.speak(part);
  if (part === 'eyes') mood.watch(to);
  sounds.speak(part);
  hud.chalk.draw(mood.mouthOf(part, to[0]), to);
  await g.wait(TO_THE_TAG_MS);
  pin();
  signs.judgeTags(run, part);
  const cannotLie = magic.honest || magic.sweet === part;
  if (mustLie(slips[part]) && !cannotLie) sounds.sureLie();
  else sounds.tag();
}

/** A moment to look at the tag, before the next part moves. What her eyes say is their look itself, so that one stays. */
async function letItSink({ g, mood }: CardTable, part: Part, count: number, nth: number): Promise<void> {
  const isLast = nth === count - 1 && part !== 'eyes';
  await g.wait(isLast ? LAST_PART_MS : count >= MANY ? NEXT_OF_MANY_MS : NEXT_PART_MS);
  mood.watch(null);
}
