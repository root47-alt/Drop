/**
 * The house rule FINGERS IN HER EARS, as one sees it: you hold the Blackout and would like to say something, but she
 * puts her cards down, stops her ears and sings until it is over.
 */
import type { CardTable } from '../cardtable.ts';

/** So long she sings on when the light is back, because in the dark one hardly sees her fingers. */
const SINGS_ON_MS = 950;
/** Her notes rise beside her head, outside of her hands: how far from the middle, how high, and when. */
const NOTES = [
  { sign: '♪', aside: -330, up: 190, after: 0 },
  { sign: '♫', aside: 350, up: 240, after: 260 },
  { sign: '♪', aside: -390, up: 300, after: 560 },
] as const;
const NOTE_MS = 1300;

/** The Blackout stays where it lies, so one still sees who has pointed at it. */
export function stopsHerEars({ fan, mood }: CardTable): void {
  fan.layAside();
  mood.sing(true);
}

/** The light is back, and she has not noticed. Then she clears the Blackout away and is ready to talk. */
export async function singsOn(table: CardTable): Promise<void> {
  const { fan, g, mood, sounds } = table;
  stopsHerEars(table);
  sounds.hum('sing', 0.6);
  for (const note of NOTES) void rise(table, note);
  await g.wait(SINGS_ON_MS);
  mood.sing(false);
  fan.putAway();
}

async function rise(
  { g, hud, mood }: CardTable,
  { sign, aside, up, after }: (typeof NOTES)[number],
): Promise<void> {
  const [x, y] = mood.mouthOf('mouth', 0);
  await g.wait(after);
  hud.floats.pop(sign, [x + aside, y - up], 'song', NOTE_MS);
}
