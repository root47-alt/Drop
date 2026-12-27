/** The mouths that somebody has drawn for her in the old story. Choose one, and she wears it. */
import { COLLECTION } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Drawn } from '../../game/run.ts';
import { INK, line, svg } from '../../ui/scrawl.ts';
import { onPaper } from '../frame/onpaper.ts';
import type { Showcase } from './showcase.ts';

/** So many of them find room next to each other, the newest first. */
const MOST = 7;
const PAPER = { width: 118, height: 98 };
/** Below the paper lies its shadow, so the middle is a little higher than half. */
const MIDDLE = { x: 59, y: 46 };
/** So large her lips are drawn at most. */
const ROOM = { width: 62, height: 34 };

/** A row of little papers, or nothing: whoever plays only the new game has none. */
export function lipstickMarks(g: Game, showcase: Showcase): HTMLElement[] {
  const mouths = [...g.data.mouths].reverse().slice(0, MOST);
  if (!mouths.length) return [];
  const papers = mouths.map((mouth, nth) => {
    const paper = onPaper(h('button.co-mouth', { html: drawing(mouth) }), {
      seed: nth + 40,
      drop: 5,
      line: 4,
    });
    paper.addEventListener('pick', () => showcase.wearMouth(mouth));
    return paper;
  });
  return [h('div.co-subject.co-mouths', null, h('span', null, g.tr(COLLECTION.yourMouths)), ...papers)];
}

/** Her lips fill the paper, however small they were drawn, and lie in the middle of it. */
function drawing(mouth: Drawn): string {
  const [across, down] = [reach(mouth, 0), reach(mouth, 1)];
  const scale = Math.min(ROOM.width / Math.max(20, across.size), ROOM.height / Math.max(10, down.size));
  const strokes = mouth.map((stroke, nth) => {
    const large = stroke.map(([x, y, width]): [number, number, number] => [
      MIDDLE.x + (x - across.middle) * scale,
      MIDDLE.y + (y - down.middle) * scale,
      width * scale,
    ]);
    return line(large, INK, nth + 2, 0.6);
  });
  return svg(PAPER.width, PAPER.height, strokes.join(''));
}

/** How far the lips reach across or down, and where their middle is. */
function reach(mouth: Drawn, axis: 0 | 1): { size: number; middle: number } {
  const all = mouth.flat().map((point) => point[axis]);
  const [least, most] = [Math.min(...all), Math.max(...all)];
  return { size: most - least, middle: (least + most) / 2 };
}
