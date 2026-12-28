/** Her parts speak one after the other: each moves, a chalk line shows where it points, and a tag stays there. */
import type { Claim, Part, Run, WordClaim } from '../rules/model.ts';
import type { CardTable } from './cardtable.ts';
import { mustLie } from './tags.ts';

const TO_THE_TAG_MS = 130;
const NEXT_PART_MS = 170;

export async function pointAtCards(
  table: CardTable,
  claims: readonly Omit<Claim, 'lie'>[],
  run: Run,
): Promise<void> {
  for (const claim of claims) {
    const slips = run.table.slips[claim.part];
    await speak(table, claim.part, run, table.fan.spot(claim.card), () => table.fan.tags.hang(claim, slips));
  }
}

export async function pointAtWords(
  table: CardTable,
  claims: readonly Omit<WordClaim, 'lie'>[],
  run: Run,
): Promise<void> {
  for (const claim of claims) {
    const slips = run.table.slips[claim.part];
    await speak(table, claim.part, run, table.words.tagPlace(claim.word), () =>
      table.words.tag(claim, slips),
    );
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
  await g.wait(NEXT_PART_MS);
  mood.watch(null);
}
