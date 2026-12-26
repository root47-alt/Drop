import { logo } from '../ui/logo.ts';
import { doodle, paper, peg, pin, scribble, svg, swash, tape, type Doodle } from '../ui/scrawl.ts';
/** Contact sheet for everything that is drawn as SVG: lab-logo.html?show=ink */
const q = new URLSearchParams(location.search), app = document.getElementById('app')!; const put = (s: string, x: number, y: number): void => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${x}px;top:${y}px`; d.innerHTML = s; app.append(d); };
if (q.get('show') === 'ink') {
  put(svg(620, 420, paper(620, 420, { seed: 1, ruled: 58, holes: 'l', ear: 'tr' })), 20, 20); put(svg(420, 300, paper(420, 300, { seed: 2, torn: 'b' })), 680, 20); put(svg(300, 380, paper(300, 380, { seed: 3, torn: 'tb', fill: '#ffd9e6' })), 1140, 20); put(svg(420, 420, paper(420, 420, { seed: 5, grid: 42, ear: 'br', cup: [300, 120, 70] })), 1470, 20);
  put(svg(560, 110, swash(560, 110, { seed: 1, edge: '#ff3d8b' })), 20, 470); put(svg(560, 110, swash(560, 110, { seed: 2, fill: '#ff3d8b', edge: '#07050b' })), 20, 600); put(svg(420, 90, swash(420, 90, { seed: 3, fill: '#fff3dc', edge: '#07050b' })), 20, 730); put(svg(420, 70, scribble(420, 70)), 20, 840); put(svg(180, 54, tape(180, 54, 2)), 640, 480); put(svg(60, 110, peg(2)), 860, 470); put(svg(44, 44, pin()), 950, 490);
  (['moth', 'bulb', 'star', 'moon', 'heart', 'spiral', 'arrow', 'toast', 'lips', 'eye', 'cup', 'zzz', 'cat', 'bus', 'cards', 'cross', 'tick', 'note', 'crown', 'letter'] as Doodle[]).forEach((k, i) => put(svg(110, 110, doodle(k, '#fff3dc', 5, i + 1)), 640 + (i % 9) * 135, 600 + Math.floor(i / 9) * 130));
}
else { document.body.style.background = q.get('bg') ?? '#241640'; put(logo({ width: 1100, lit: true }), 20, 20); put(logo({ width: 640, lit: false }), 1180, 20); put(logo({ width: 300, lit: true }), 1180, 360); put(logo({ width: 300, lit: false }), 1520, 360); }
Object.assign(window, { __ready: true });
