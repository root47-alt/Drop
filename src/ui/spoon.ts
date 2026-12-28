/** What a spoon shows: her, the way she looks just now, upside down. */
import { clamp, lerp, smooth } from '../engine/ease.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { photo } from '../scenes/photo.ts';

/** The painting is a square of so many pixels, and there its bowl is. */
const PAINTING = 810;
const BOWL = { x: 419, y: 438, rx: 272, ry: 332 };
/** The photo of her that the spoon bends. */
const PHOTO = 640;

/** With the mouth that she wears, smeared or drawn by you. When the moon fills the window, it fills the spoon as well. */
export function reflection(g: Game): HTMLElement {
  const { lumi, bigMoon } = g.world;
  const { eyes, mouth = 'smile', ant = 'calm' } = lumi.lastPose;
  const herself = photo(
    g,
    {
      pose: {
        eyes: eyes && eyes !== 'closed' && eyes !== 'away' ? eyes : 'calm',
        mouth,
        ant,
        wings: bigMoon ? 'fold' : 'open',
      },
      drawn: lumi.drawn,
      smear: lumi.smear,
      colour: lumi.colour,
      hands: 'none',
      bare: true,
      zoom: bigMoon ? 0.66 : 0.98,
      y: bigMoon ? 228 : 82,
    },
    PHOTO,
    PHOTO,
  );
  const pen = herself.getContext('2d')!;
  if (bigMoon) drawMoonBehind(pen, bigMoon);

  const canvas = h('canvas.ci-lips') as HTMLCanvasElement;
  canvas.width = canvas.height = PAINTING;
  const inTheBowl = bent(pen.getImageData(0, 0, PHOTO, PHOTO));
  canvas.getContext('2d')!.putImageData(inTheBowl, BOWL.x - BOWL.rx, BOWL.y - BOWL.ry);
  return canvas;
}

function drawMoonBehind(pen: CanvasRenderingContext2D, moon: CanvasImageSource): void {
  const radius = PHOTO * 0.43;
  pen.globalCompositeOperation = 'destination-over';
  pen.drawImage(moon, PHOTO * 0.5 - radius, PHOTO * 0.42 - radius, radius * 2, radius * 2);
  pen.fillStyle = '#2c2452';
  pen.fillRect(0, 0, PHOTO, PHOTO);
}

/** The photo the way the hollow side of a spoon shows it: upside down, big in the middle and small toward the rim. */
function bent({ data: photo }: ImageData): ImageData {
  const { rx, ry } = BOWL;
  const picture = new ImageData(rx * 2, ry * 2);
  const { data } = picture;
  const middle = PHOTO / 2;
  for (let y = 0; y < ry * 2; y++) {
    for (let x = 0; x < rx * 2; x++) {
      const toTheRim = ((x - rx) / rx) ** 2 + ((y - ry) / ry) ** 2;
      if (toTheRim >= 1) continue;
      const shrink = (-middle / ry) * (0.6 + 0.46 * toTheRim);
      const fromX = clamp(middle + (x - rx) * shrink, 0, PHOTO - 1.01);
      const fromY = clamp(middle + (y - ry) * shrink, 0, PHOTO - 1.01);
      const to = (y * rx * 2 + x) * 4;
      for (let part = 0; part < 4; part++) data[to + part] = between(photo, fromX, fromY, part);
      dullLikeMetal(data, to, toTheRim);
    }
  }
  return picture;
}

/** One part of the colour (red, green, blue, cover) between four pixels of the photo. */
function between(photo: Uint8ClampedArray, x: number, y: number, part: number): number {
  const [left, top] = [Math.floor(x), Math.floor(y)];
  const at = (top * PHOTO + left) * 4 + part;
  const below = at + PHOTO * 4;
  const upper = lerp(photo[at], photo[at + 4], x - left);
  const lower = lerp(photo[below], photo[below + 4], x - left);
  return lerp(upper, lower, y - top);
}

/** Metal takes a little of every colour, and at the rim it shows nothing any more. */
function dullLikeMetal(data: Uint8ClampedArray, at: number, toTheRim: number): void {
  const gray = data[at] * 0.3 + data[at + 1] * 0.59 + data[at + 2] * 0.11;
  for (let part = at; part < at + 3; part++) data[part] = lerp(data[part], gray, 0.22) * 0.95;
  data[at + 3] *= 1 - smooth(0.7, 0.99, toTheRim);
}
