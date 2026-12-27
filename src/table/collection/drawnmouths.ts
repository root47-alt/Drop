/** The mouths that somebody has drawn for her in the old story. Choose one, and she wears it. */
import { COLLECTION } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Drawn } from '../../game/run.ts';
import { note } from '../../ui/parts.ts';
import { INK, line, svg } from '../../ui/scrawl.ts';
import type { Showcase } from './showcase.ts';

/** So many of them find room next to each other, the newest first. */
const MOST = 7;

/** A row of little papers, or nothing: whoever plays only the new game has none. */
export function lipstickMarks(g: Game, showcase: Showcase): HTMLElement[] {
  const mouths = [...g.data.mouths].reverse().slice(0, MOST);
  if (!mouths.length) return [];
  const papers = mouths.map((mouth, nth) => {
    const paper = h('button.co-mouth', { html: drawing(mouth) });
    requestAnimationFrame(() => note(paper, { seed: nth + 40, drop: 5, line: 4 }));
    paper.addEventListener('pick', () => showcase.wearMouth(mouth));
    return paper;
  });
  return [h('div.co-subject.co-mouths', null, h('span', null, g.tr(COLLECTION.yourMouths)), ...papers)];
}

/** Her lips fill the paper, however small they were drawn. */
function drawing(mouth: Drawn): string {
  const points = mouth.flat();
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  const scale = Math.min(62 / Math.max(20, Math.max(...xs) - left), 34 / Math.max(10, Math.max(...ys) - top));
  const strokes = mouth.map((stroke, nth) => {
    const large = stroke.map(([x, y, width]) => [
      (x - left) * scale + 28,
      (y - top) * scale + 30,
      width * scale,
    ]);
    return line(large as [number, number, number][], INK, nth + 2, 0.6);
  });
  return svg(118, 98, strokes.join(''));
}
