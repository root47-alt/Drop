/** Nothing at the table is dead, and she least of all: her mouth, an antenna or a wing gives a start when you poke it. */
import type { Pt } from '../engine/stage.ts';
import type { Part } from '../rules/model.ts';
import { onEye } from '../ui/poke.ts';
import type { CardTable } from './cardtable.ts';

/** An eye blinks wherever you poke it, not only at this table: see ui/poke.ts. */
type Ticklish = Exclude<Part, 'eyes'>;
type Place = [x: number, y: number];

/** The middle of each part in the picture of her, and how near to it you have to press, on the stage. */
const PLACES: Record<Ticklish, { middles: Place[]; reach: number }> = {
  mouth: { middles: [[566, 470]], reach: 46 },
  antennae: {
    middles: [
      [379, 103],
      [761, 98],
    ],
    reach: 95,
  },
  wings: {
    middles: [
      [250, 330],
      [890, 330],
    ],
    reach: 95,
  },
};
const TICKLISH = Object.keys(PLACES) as Ticklish[];

/** You have pressed a place where there is neither a card nor a lamp. Perhaps it is a part of her. */
export function pokeHer(table: CardTable, p: Pt): void {
  const { mood, voice } = table;
  const part = partUnder(table, p);
  if (!part) return;
  mood.watch([p.x, p.y]);
  if (part !== 'eyes') giveAStart(table, part);
  voice.idling.notices('poked');
}

/** Which part of her is under the pointer? */
export function partUnder({ g }: CardTable, { x, y }: Pt): Part | undefined {
  const { lumi, lumiCam } = g.world;
  if (onEye(g, x, y)) return 'eyes';
  return partAt([x, y], (place) => lumi.at(lumiCam, ...place));
}

/** Which part of her is there? `onStage` tells where a place in the picture of her is just now. */
export function partAt([x, y]: Place, onStage: (place: Place) => Place): Ticklish | undefined {
  return TICKLISH.find((part) => {
    const { middles, reach } = PLACES[part];
    return middles.map(onStage).some(([partX, partY]) => Math.hypot(x - partX, y - partY) < reach);
  });
}

/** Only a start: whatever this part points at, it goes on pointing there. It sounds the way it does when she uses it. */
function giveAStart({ g, sounds }: CardTable, part: Ticklish): void {
  const { lumi } = g.world;
  sounds.speak(part);
  switch (part) {
    case 'mouth':
      return lumi.pop();
    case 'antennae':
      return lumi.shiver(0.6);
    case 'wings':
      return lumi.flutter(0.5);
  }
}
