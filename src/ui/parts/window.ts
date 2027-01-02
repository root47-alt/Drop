/** A sheet of paper over the frozen game. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { Nav, type NavOpt } from '../nav.ts';
import { paper, svg, tape, type Sheet } from '../scrawl.ts';
import './window.css';

export interface Pane {
  el: HTMLElement;
  /** The paper. What it says is up to the caller. */
  page: HTMLElement;
  nav: Nav;
  close: () => void;
  /** Resolves when it is closed. */
  done: Promise<void>;
}

/** The options without a comment go on to its Nav, see there. */
interface WinOpt extends Pick<NavOpt, 'round' | 'turn' | 'edge' | 'bare' | 'key'> {
  /** The size of the paper. */
  w: number;
  h: number;
  /** Its corner on the stage. Without it the paper lies in the middle. */
  x?: number;
  y?: number;
  /** How crooked it lies, in degrees. */
  rot?: number;
  sheet?: Sheet;
  /** False: no sticky tape holds it. */
  tape?: boolean;
  cls?: string;
  /** How dark the game behind it becomes, 0 to 1. */
  dim?: number;
  /** The side of the screen from which it flies in. */
  from?: keyof typeof FLIES_IN;
  /** Where the focus starts. Asked again once the page has been filled by the caller. */
  first?: (page: HTMLElement) => HTMLElement | null;
  /** See Nav. Asked while the page may still be empty. */
  rows?: (page: HTMLElement) => HTMLElement[][];
  onClose?: () => void;
}

/** Where it comes from and goes to, in percent of its own size. */
const FLIES_IN = {
  left: [-140, 6],
  right: [140, 6],
  top: [0, -130],
  bottom: [0, 130],
} as const;
/** So long it flies away (window.css). */
const AWAY_MS = 260;

export function win(g: Game, o: WinOpt): Pane {
  const page = sheetOfPaper(o);
  const dim = h('div.tm-dim', { style: `--dim:${o.dim ?? 0.62}` });
  const el = h(`div.tm.tm-win${o.cls ? `.${o.cls}` : ''}`, null, dim, page);
  g.ui.root.append(el);

  let isOpen = true;
  let resolve = (): void => {};
  const done = new Promise<void>((isDone) => (resolve = isDone));
  const close = (): void => {
    if (!isOpen) return;
    isOpen = false;
    nav.end();
    el.classList.add('out');
    g.snd.sfx('page', { vol: 0.5, rate: 0.9 });
    o.onClose?.();
    resolve();
    setTimeout(() => el.remove(), AWAY_MS);
  };

  const { round, turn, edge, bare, key } = o;
  const first = (): HTMLElement | null => o.first?.(page) ?? null;
  const rows = o.rows && ((): HTMLElement[][] => o.rows!(page));
  const nav: Nav = new Nav(g, el, { modal: true, back: close, first, rows, round, turn, edge, bare, key });
  // By then the caller has filled the page.
  queueMicrotask(() => {
    if (isOpen && !nav.el && g.input.mode === 'keys') nav.focus(first() ?? nav.list()[0], true);
  });
  return { el, page, nav, close, done };
}

function sheetOfPaper(o: WinOpt): HTMLElement {
  const { w: width, h: height, rot = -1, from = 'bottom' } = o;
  const { x = (1920 - width) / 2, y = (1080 - height) / 2 } = o;
  const [flyX, flyY] = FLIES_IN[from];
  const place = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
  const sheet = paper(width, height, { seed: 3, drop: 14, line: 6, ...o.sheet });
  return h(
    'div.tm-page',
    { style: `${place};--r:${rot}deg;--fx:${flyX}%;--fy:${flyY}%` },
    h('div.tm-paper', { html: svg(width, height, sheet) }),
    o.tape === false ? null : stickyTape(width / 2),
  );
}

const stickyTape = (middle: number): HTMLElement =>
  h('div.tm-tape', {
    html: svg(210, 62, tape(210, 62, 4)),
    style: `left:${middle - 105}px;top:-24px;transform:rotate(2deg)`,
  });
