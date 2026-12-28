/** Contact sheet for everything that is drawn as SVG: lab-logo.html shows the logo, lab-logo.html?show=ink the papers, strokes and doodles. */
import { logo } from '../ui/logo.ts';
import { doodle, INK, PAPER, paper, peg, PINK, svg, swash, tape, type Doodle } from '../ui/scrawl.ts';

// prettier-ignore
const DOODLES: Doodle[] = ['moth', 'bulb', 'star', 'moon', 'heart', 'spiral', 'arrow', 'toast', 'lips', 'eye', 'bus', 'cards', 'cross', 'tick'];

const wishes = new URLSearchParams(location.search);
if (wishes.get('show') === 'ink') showInk();
else showLogo(wishes.get('bg') ?? '#241640');
Object.assign(window, { __ready: true });

function showLogo(background: string): void {
  document.body.style.background = background;
  put(logo({ width: 1100, lit: true }), 20, 20);
  put(logo({ width: 640, lit: false }), 1180, 20);
  put(logo({ width: 300, lit: true }), 1180, 360);
  put(logo({ width: 300, lit: false }), 1520, 360);
}

function showInk(): void {
  put(svg(620, 420, paper(620, 420, { seed: 1, ruled: 58, holes: 'l', eaten: 'tr' })), 20, 20);
  put(svg(420, 300, paper(420, 300, { seed: 2, torn: 'b' })), 680, 20);
  put(svg(300, 380, paper(300, 380, { seed: 3, torn: 'tb', fill: '#ffd9e6' })), 1140, 20);
  const bites: [number, number, number][] = [
    [300, 160, 19],
    [90, 330, 12],
  ];
  put(svg(420, 420, paper(420, 420, { seed: 5, holes: 't', bites })), 1470, 20);
  put(svg(560, 110, swash(560, 110, { seed: 1, edge: PINK })), 20, 470);
  put(svg(560, 110, swash(560, 110, { seed: 2, fill: PINK, edge: INK })), 20, 600);
  put(svg(420, 90, swash(420, 90, { seed: 3, fill: PAPER, edge: INK })), 20, 730);
  put(svg(180, 54, tape(180, 54, 2)), 640, 480);
  put(svg(60, 110, peg(2)), 860, 470);
  DOODLES.forEach((kind, i) => {
    const [column, row] = [i % 9, Math.floor(i / 9)];
    put(svg(110, 110, doodle(kind, PAPER, 5, i + 1)), 640 + column * 135, 600 + row * 130);
  });
}

function put(drawing: string, x: number, y: number): void {
  const place = document.createElement('div');
  place.style.cssText = `position:absolute;left:${x}px;top:${y}px`;
  place.innerHTML = drawing;
  document.getElementById('app')!.append(place);
}
