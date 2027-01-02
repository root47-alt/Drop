/** You have drawn her mouth. Somebody takes a photo of it: you see it for a moment, then it goes into your collection. */
import type { Drawn } from '../../art/drawnmouth.ts';
import { isReadyMade } from '../../art/readymouths.ts';
import { DRAWING } from '../../content/drawing.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import { smooth } from '../../engine/ease.ts';
import type { Key } from '../../engine/input.ts';
import type { Game } from '../../game.ts';
import { logo } from '../../ui/logo.ts';
import { face, thick } from '../../ui/loud.ts';
import { cap, note } from '../../ui/parts.ts';
import { INK, doodle, edges, paper, svg, tape, wob } from '../../ui/scrawl.ts';
import { photo } from '../photo.ts';
import './souvenir.css';

/** So long you may look at it. A click or OK is enough. */
const LOOK_MS = 2600;
const FLIGHT_MS = 520;

export async function showSouvenir(g: Game, mouth: Drawn): Promise<void> {
  const { dir, snd } = g;
  const { layer } = g.ui;
  const picture = await souvenirPicture(g, mouth, g.data.mouths.length);
  if (g.dir !== dir) return; // the player has left while it was being made
  const photoOfHer = h('div.tm-souvenir', null, picture);
  snd.sfx('t_photo');
  if (g.data.settings.flash) layer.append(flashOfTheCamera());
  layer.append(photoOfHer);
  photoOfHer.animate([{ transform: 'translate(300px, -820px) rotate(24deg)' }, {}], {
    duration: 420,
    easing: 'cubic-bezier(.2,1.25,.4,1)',
  });
  await lookAtIt(g);
  snd.sfx('card_take');
  // It flies to the button in the corner: behind it is everything that you have.
  await dir.tween(
    FLIGHT_MS,
    (part) => {
      const [x, y] = [-1464 * part, -398 * part];
      photoOfHer.style.transform = `translate(${x}px, ${y}px) rotate(${4 - part * 24}deg) scale(${1 - 0.9 * part})`;
    },
    (part) => smooth(0, 1, part),
  );
  photoOfHer.remove();
}

const COMES_AND_GOES_MS = 380;
const ABOVE: Keyframe = { transform: 'translate(-50%, -1100px) rotate(14deg)' };
/** An arrow does not close it: it wants to go on to the next thing. */
const CLOSES: readonly Key[] = ['ok', 'back', 'menu'];

/** From her page of the collection, as often as you like. It hangs there until you have seen enough of it. */
export async function showSouvenirAgain(g: Game, mouth: Drawn): Promise<void> {
  const photoOfHer = h('div.tm-souvenir.again', null, await souvenirPicture(g, mouth, nthMouth(g, mouth)));
  const curtain = h('div.tm-souvenir-curtain', null, photoOfHer, h('span.away', null, cap('back')));
  g.ui.layer.append(curtain);
  g.snd.sfx('page');
  photoOfHer.animate([ABOVE, {}], { duration: COMES_AND_GOES_MS, easing: 'cubic-bezier(.2,1.2,.4,1)' });
  let hasSeenEnough = false;
  const stopListening = g.listen({
    down: () => (hasSeenEnough = true),
    key: (key) => {
      hasSeenEnough ||= CLOSES.includes(key);
      return true; // Nothing behind the photo hears a key, and as long as it still hangs there not even one too many.
    },
  });
  await g.dir.until(() => hasSeenEnough);
  g.snd.sfx('card_take');
  curtain.classList.add('goes');
  await photoOfHer.animate([{}, ABOVE], { duration: COMES_AND_GOES_MS, easing: 'ease-in' }).finished;
  stopListening();
  curtain.remove();
}

/** The same face as on the day when it was taken. */
const nthMouth = (g: Game, mouth: Drawn): number => g.data.mouths.indexOf(mouth) + 1;

function flashOfTheCamera(): HTMLElement {
  const flash = h('div.tm-snap', { onanimationend: () => flash.remove() });
  return flash;
}

async function lookAtIt(g: Game): Promise<void> {
  let isEnough = false;
  const stopListening = g.listen({
    down: () => (isEnough = true),
    key: (key) => key === 'ok' && (isEnough = true),
  });
  for (let ms = 0; ms < LOOK_MS && !isEnough; ms += 100) await g.wait(100);
  stopListening();
}

/** The first time nobody knows what that button is good for. */
export function sayWhereItIs(g: Game): void {
  const tag = h('div.nook.l', null, h('span', null, g.tr(DRAWING.inYourCollection)));
  g.ui.layer.append(tag);
  note(tag, { seed: 6, drop: 5, line: 4, bow: 0.6 });
  tag.classList.add('on', 'now');
  g.snd.sfx('page', { vol: 0.6 });
  g.ui.root.querySelector('.corner.menu')?.animate([{ transform: 'scale(1.35) rotate(-10deg)' }, {}], {
    duration: 300,
    easing: 'cubic-bezier(.2,1.7,.4,1)',
  });
  void g.wait(2600).then(() => tag.remove());
}

// ---------------------------------------------------------------- the picture
const SIZE = 1080;
/** The photo lies a little crooked on its paper. */
const TURN = -1.2;
const DEGREE = Math.PI / 180;
/** Another face for every new mouth. */
const FACES: readonly Pose[] = [
  { eyes: 'happy', ant: 'up' },
  { eyes: 'sly', ant: 'calm' },
  { eyes: 'wide', ant: 'twitch' },
  { eyes: 'closed', ant: 'droop' },
  { eyes: 'calm', ant: 'left' },
  { eyes: 'away', ant: 'flat' },
  { eyes: 'cross', ant: 'flat' },
];

/** A taped photo on pink paper, one line in her hand below it, and the logo in the corner. */
async function souvenirPicture(g: Game, mouth: Drawn, nth: number): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const pen = canvas.getContext('2d')!;
  const herself = photo(
    g,
    {
      pose: { ...FACES[nth % FACES.length], wings: 'open', hands: 'chin' },
      drawn: mouth,
      zoom: 1.36,
      y: 20,
      back: 'night',
      table: true,
    },
    960,
    860,
  );
  await paint(pen, wallpaper() + sheetOfPaper());
  pen.save();
  pen.translate(SIZE / 2, SIZE / 2);
  pen.rotate(TURN * DEGREE);
  pen.translate(-SIZE / 2, -SIZE / 2);
  pen.drawImage(herself, 74, 66, 932, 835);
  pen.restore();
  await paint(pen, frameAndLogo());
  await writeBelow(pen, g.tr(isReadyMade(mouth) ? DRAWING.chosenByYou : DRAWING.drawnByYou));
  return canvas;
}

async function paint(pen: CanvasRenderingContext2D, drawing: string): Promise<void> {
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(svg(SIZE, SIZE, drawing))}`;
  await image.decode();
  pen.drawImage(image, 0, 0, SIZE, SIZE);
}

/** Moths and lips on pink, sixteen of them. */
function wallpaper(): string {
  const doodles = Array.from({ length: 16 }, (_, nth) => {
    const row = Math.floor(nth / 4);
    const x = (nth % 4) * 280 - 20 + (row % 2) * 120;
    const y = row * 280 - 10;
    const turn = Math.round(wob(nth, 6) * 30);
    const what = doodle(nth % 2 ? 'moth' : 'lips', '#ff7fb2', 5, nth % 4);
    return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(1.1)">${what}</g>`;
  });
  return `<rect width="${SIZE}" height="${SIZE}" fill="#ff5c9b"/>${doodles.join('')}`;
}

const sheetOfPaper = (): string => {
  const sheet = paper(1012, 1030, { seed: 5, fill: '#fffaf0', drop: 16, line: 7, bow: 0.5 });
  return `<g transform="translate(34 24) rotate(${TURN} 500 500)">${sheet}</g>`;
};

function frameAndLogo(): string {
  const frame = edges(
    [
      [73, 65],
      [1007, 67],
      [1006, 901],
      [74, 902],
    ],
    9,
    4,
    12,
  );
  return (
    `<g transform="rotate(${TURN} 540 540)">${frame}</g>` +
    `<g transform="translate(420 2) rotate(2)">${tape(240, 66, 5)}</g>` +
    `<g transform="translate(664 846) rotate(-3) scale(${384 / 1360})">${logo({ lit: true, wire: false })}</g>`
  );
}

async function writeBelow(pen: CanvasRenderingContext2D, text: string): Promise<void> {
  const LETTERS = 64;
  const WIDEST = 530;
  const font = `${LETTERS}px ${face('hand')}`;
  await document.fonts.load(font, text).catch(() => {}); // another hand will do as well
  pen.save();
  pen.translate(92, 988);
  pen.rotate(-0.035);
  pen.font = font;
  pen.fillStyle = pen.strokeStyle = INK;
  pen.fillText(text, 0, 0, WIDEST);
  if (thick()) {
    pen.lineWidth = LETTERS * thick();
    pen.strokeText(text, 0, 0, WIDEST);
  }
  pen.restore();
}
