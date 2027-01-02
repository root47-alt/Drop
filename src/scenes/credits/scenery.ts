/** What one sees beside the bill: Lumi at the table, the sky she has flown into, or the kitchen table on the morning after KNOCK KNOCK. */
import { READY_MADE } from '../../art/readymouths.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { hangHouseLamps } from '../../table/frame/houselamps.ts';
import type { Strand } from '../../table/strand.ts';

export type CreditsKind = 'room' | 'moon' | 'door';

export interface Scenery {
  /** How she sits there while nothing concerns her. `null`: she is not here. */
  readonly atRest: Pose | null;
  /** The lamps over her, if they are lit. */
  readonly lamps: Strand | null;
  /** Something moves by itself. `seconds`: since the beginning. */
  move?: (seconds: number) => void;
}

/** She sits to the right of the bill. Moving the camera alone would show where the room ends. */
const SEAT = { x: -175, y: 6, zoom: 1.14 };
const HER_CHAIR_ASIDE = 225;
/** Close to the window, where the moon stands. */
const AT_THE_WINDOW = { x: -492, y: -282, zoom: 1.9 };
/** It is late, and only these lamps are still on. */
const STILL_LIT = [1, 3, 5];
/** Beside the bill she sits below this socket. Whatever hung there would look like a hat. */
const OVER_HER_HEAD = 4;

/** Everything stands in its place at once, and in the dark. Whatever comes after the credits puts the room back in order (World.reset). */
export function setTheScenery(g: Game, kind: CreditsKind, page: HTMLElement): Scenery {
  const scenery = SCENERIES[kind](g, page);
  g.world.lumi.snap();
  g.world.cut();
  return scenery;
}

const SCENERIES: Record<CreditsKind, (g: Game, page: HTMLElement) => Scenery> = {
  room(g) {
    const atRest: Pose = { eyes: 'closed', mouth: 'smile', ant: 'calm', wings: 'calm' };
    const lamps = hangHouseLamps(g);
    lamps.take(OVER_HER_HEAD);
    lamps.hangings.forEach((_, socket) => STILL_LIT.includes(socket) || lamps.putOut(socket));
    sitDown(g, atRest);
    g.snd.ambience('room');
    g.playMusic('title', 1.5);
    g.snd.layer('keys', 1); // without a run the piano is silent
    return { atRest, lamps };
  },

  moon(g) {
    const { world } = g;
    world.moon = 1;
    world.windowOpen = true;
    world.outside = true;
    world.lumi.pose({ body: 'gone', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm' });
    world.look(AT_THE_WINDOW.x, AT_THE_WINDOW.y, AT_THE_WINDOW.zoom, true);
    g.snd.ambience('dark');
    g.playMusic('moonrise', 1.5);
    return { atRest: null, lamps: null, move: (seconds) => flyOverTheMoon(g, seconds) };
  },

  door(g, page) {
    // Her breakfast stands between her elbows, so her hands stay up at her chin.
    const atRest: Pose = { eyes: 'calm', mouth: 'smile', ant: 'up', wings: 'open', hands: 'chin' };
    const breakfast = h('img.cr-breakfast', { src: 'art/credits/breakfast.webp', alt: '' });
    g.world.noon = 1;
    g.world.lumi.drawn = g.data.mouths.at(-1) ?? READY_MADE[4];
    sitDown(g, { ...atRest, eyes: 'happy' });
    page.append(breakfast);
    g.snd.ambience('day');
    g.playMusic('knock', 1.5);
    // The plate lies on top of the picture of the room, so it has to come out of the dark by itself.
    const comeOutOfTheDark = (): void => {
      breakfast.style.opacity = `${1 - g.gfx.post.fade}`;
    };
    return { atRest, lamps: null, move: comeOutOfTheDark };
  },
};

function sitDown({ world }: Game, pose: Pose): void {
  world.lumi.pose({ body: 'sit', ...pose });
  world.lumi.aside.snap(HER_CHAIR_ASIDE);
  world.look(SEAT.x, SEAT.y, SEAT.zoom, true);
}

/** She stays where the moon is behind her, and drifts a little to and fro. */
function flyOverTheMoon({ world }: Game, seconds: number): void {
  world.outside = true;
  world.lumi.show = 1;
  world.flown = 0.6 + 0.09 * Math.sin(seconds * 0.55);
}

/** She closes her eyes, and the last lamps go out. */
export function goodNight(g: Game, { lamps }: Scenery): void {
  if (!lamps || g.ui.fast) return;
  g.world.lumi.pose({ eyes: 'closed', mouth: 'smile', ant: 'droop', wings: 'fold' });
  lamps.power = 0;
}
