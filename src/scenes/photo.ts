/** Photos of her: for the pages, for your collection and for pictures that you save. The puppet on the stage keeps her pose meanwhile. */
import type { Strokes } from '../art/drawnmouth.ts';
import { Lumi, MID, type Hands, type Held } from '../art/lumi.ts';
import type { Pose } from '../content/types.ts';
import { defaultPost, place, type Mat, type RGB } from '../engine/gfx.ts';
import { H, W } from '../engine/stage.ts';
import type { Game } from '../game.ts';

export interface PhotoOpt {
  pose?: Pose;
  /** A mouth that the player drew, and how far the rain has moved it. */
  drawn?: Strokes | null;
  smear?: number;
  /** How green she is, 0 to 1. */
  colour?: number;
  hands?: Hands;
  /** What she holds, with the gesture `hold` or `dangle`. */
  held?: Held | null;
  /** 1: so full of light that there are spirals in her eyes. */
  dizzy?: number;
  /** She sits at the table, and her arms rest on it. */
  table?: boolean;
  /** 1 shows her from the waist up with her wings, 1.9 only her face. */
  zoom?: number;
  /** Moves the picture, in pixels of the stage. */
  x?: number;
  y?: number;
  tilt?: number;
  /** 0 dark with shining eyes, 1 lit. */
  lit?: number;
  /** The colour behind her, or the window at night. */
  back?: RGB | 'night';
  /** Only her, cut out, with nothing behind her. */
  bare?: boolean;
}

const BLACK: RGB = [0, 0, 0];
const WHITE: RGB = [1, 1, 1];
const EVENING: RGB = [0.13, 0.07, 0.24];
/** What the camera does to the picture: a little, or nothing at all when she is cut out. */
const SOFT = { vignette: 0.28, grain: 0.03, bloom: 0.35 };
const PLAIN = { vignette: 0, grain: 0, bloom: 0, paper: 0 };

export function photo(g: Game, look: PhotoOpt = {}, width = 480, height = 480): HTMLCanvasElement {
  const { gfx } = g;
  const onTheStage = gfx.post;
  gfx.post = { ...defaultPost(), ...(look.bare ? PLAIN : SOFT) };
  const her = sitForIt(g, look);
  const camera = cameraFor(look);
  const shoot = (): HTMLCanvasElement => {
    her.draw(camera);
    if (look.table) {
      g.world.tableInPhoto(camera, (look.lit ?? 1) > 0.5 ? [0.94, 0.9, 0.95] : [0.4, 0.36, 0.6]);
      her.onTable(camera);
    }
    her.dangling(camera);
    gfx.end();
    return developed(gfx.canvas, width, height, !!look.bare);
  };

  let picture: HTMLCanvasElement;
  if (look.bare) {
    gfx.begin(BLACK);
    const onBlack = shoot();
    gfx.begin(WHITE);
    picture = cutOut(onBlack, shoot());
  } else {
    drawBehindHer(g, look);
    picture = shoot();
  }
  gfx.post = onTheStage;
  g.world.draw();
  return picture;
}

/** A second puppet for the photos. */
let twin: Lumi | null = null;

function sitForIt(g: Game, look: PhotoOpt): Lumi {
  const { lumi } = g.world;
  const her = (twin ??= new Lumi(g.gfx, lumi.rig, lumi.tex));
  Object.assign(her.gestures, lumi.gestures); // they arrive one by one after the start
  const lit = look.lit ?? 1;
  const fromBehind = { color: [1, 0.3, 0.62] as RGB, k: 0.3 + 0.6 * lit };
  her.light = {
    lit,
    tint: lit > 0.5 ? [1, 0.98, 0.98] : [0.5, 0.5, 0.8],
    shade: [0.045, 0.02, 0.1],
    rims: [
      { x: -7, y: -6, ...fromBehind },
      { x: 7, y: -6, ...fromBehind },
    ],
  };
  her.still = true;
  her.gaze = { x: 0, y: 0 };
  her.drawn = look.drawn ?? null;
  her.smear = look.smear ?? 0;
  her.colour = look.colour ?? 0.5;
  her.dizzy = look.dizzy ?? 0;
  her.hands = look.hands ?? 'arms';
  her.held = look.held ?? null;
  her.pose({ body: 'sit', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm', ...look.pose });
  for (let i = 0; i < 40; i++) her.update(0.05);
  her.snap();
  her.update(0.001);
  her.redraw();
  return her;
}

function cameraFor({ zoom = 1, x = 0, y = 0, tilt = 0 }: PhotoOpt): Mat {
  const size = 1.12 * zoom;
  return place(W / 2 + x, H / 2 + y, tilt, size, size, MID.x, MID.y + 90 / zoom);
}

function drawBehindHer(g: Game, { back = EVENING, lit = 1 }: PhotoOpt): void {
  const { gfx, world } = g;
  if (back === 'night') {
    const { night } = world.tex;
    const size = Math.max(W / night.w, H / night.h) * 1.1;
    gfx.begin(BLACK);
    gfx.sprite(night, place(W / 2, H / 2, 0, size, size, night.w / 2, night.h / 2), {
      tint: [0.62, 0.55, 0.68],
    });
    return;
  }
  const { glow } = world.art;
  gfx.begin(back);
  gfx.sprite(glow, place(W / 2, H * 0.42, 0, 1500 / glow.w, 1500 / glow.h, glow.w / 2, glow.h / 2), {
    tint: [1, 0.32, 0.6],
    alpha: 0.42 * lit,
    blend: 'add',
  });
}

/** The middle of the stage in the format that was asked for. `isToBeCut`: its pixels will be read again. */
function developed(
  stage: HTMLCanvasElement,
  width: number,
  height: number,
  isToBeCut: boolean,
): HTMLCanvasElement {
  const picture = document.createElement('canvas');
  picture.width = width;
  picture.height = height;
  const sharpness = stage.width / W;
  const w = Math.min(W, (H * width) / height);
  const h = Math.min(H, (W * height) / width);
  const from = [((W - w) / 2) * sharpness, ((H - h) / 2) * sharpness, w * sharpness, h * sharpness] as const;
  const pen = picture.getContext('2d', { willReadFrequently: isToBeCut })!;
  pen.drawImage(stage, ...from, 0, 0, width, height);
  return picture;
}

/** She was taken once on black and once on white: what differs between the two is not her. */
function cutOut(onBlack: HTMLCanvasElement, onWhite: HTMLCanvasElement): HTMLCanvasElement {
  const { width, height } = onBlack;
  const pen = onBlack.getContext('2d')!;
  const picture = pen.getImageData(0, 0, width, height);
  const dark = picture.data;
  const light = onWhite.getContext('2d')!.getImageData(0, 0, width, height).data;
  for (let i = 0; i < dark.length; i += 4) {
    const seenThrough = Math.max(
      0,
      light[i] - dark[i],
      light[i + 1] - dark[i + 1],
      light[i + 2] - dark[i + 2],
    );
    const cover = 255 - seenThrough;
    dark[i + 3] = cover < 6 ? 0 : cover;
    if (cover < 6 || cover > 249) continue;
    for (let j = i; j < i + 3; j++) dark[j] = Math.min(255, (dark[j] * 255) / cover);
  }
  pen.putImageData(picture, 0, 0);
  return onBlack;
}
