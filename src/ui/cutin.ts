import { h } from '../engine/dom.ts';
import { have } from '../demo.ts';
import { tr } from '../engine/i18n.ts';
import type { CutName } from '../content/types.ts';
import { t } from '../content/t.ts';
import { kiss } from '../art/cards.ts';
import type { Game } from '../game.ts';
import { paperShape } from './ink.ts';
import { whole } from './loud.ts';
import { reflection } from './spoon.ts';

/** Small pictures that the story puts in front of you: her ID card, a page from the moth guide, a hand from the wardrobe. One at a time. */
interface Place { x: number; y: number; w: number; r: number; sfx: string; /** Drawn by hand below instead of being just a picture. */ make?: (g: Game, img: HTMLElement) => HTMLElement }
const PLACE: Record<CutName, Place> = {
  id: { x: 70, y: 120, w: 660, r: -4, sfx: 'page', make: card }, tin: { x: 130, y: 330, w: 460, r: -5, sfx: 'tap' },
  hand: { x: 610, y: 70, w: 700, r: 0, sfx: 'door' }, report: { x: 1290, y: 110, w: 580, r: 3, sfx: 'page' }, guide: { x: 1345, y: 70, w: 520, r: 3, sfx: 'page', make: page },
  bike: { x: 1400, y: 560, w: 330, r: 5, sfx: 'tap' }, leaf: { x: 770, y: 500, w: 380, r: -6, sfx: 'tap' }, toast: { x: 140, y: 470, w: 400, r: -3, sfx: 'tap' }, spoon: { x: 90, y: 120, w: 540, r: -3, sfx: 'tap', make: mirror }, fridge: { x: 610, y: 70, w: 700, r: 0, sfx: 'fridge' },
};
const TXT = {
  name: t('Name', 'Nombre'), lumi: t('Lumi', 'Lumi'), age: t('Age', 'Edad'), eyes: t('Eyes', 'Ojos'), eyes2: t('2, and 4 on the wings', '2, y 4 en las alas'), home: t('Address', 'Domicilio'), home2: t('nearest light', 'la luz más cercana'), sign: t('Signature', 'Firma'),
  luna: t('Luna moth', 'Polilla luna'), latin: 'Actias luna', text: t('Adults have no mouth. They live for about a week.', 'Los adultos no tienen boca. Viven más o menos una semana.'),
};
/** Her ID. The photo is the only official one in which somebody holds toast. */
export function card(_g: Game, img: HTMLElement): HTMLElement {
  const row = (a: string, b: string) => h('div.ci-row', null, h('small', null, a), h('b', null, ...whole(b))); const print = h('img.ci-kiss', { src: kiss().toDataURL(), alt: '' });
  return h('div.ci-card', { style: { backgroundImage: paperShape(660, 430, 5, '#ffd9e6') } }, h('div.ci-photo', null, img), h('div.ci-rows', null, row(tr(TXT.name), tr(TXT.lumi)), row(tr(TXT.age), '26'), row(tr(TXT.eyes), tr(TXT.eyes2)), row(tr(TXT.home), tr(TXT.home2)), h('div.ci-row.sign', null, h('small', null, tr(TXT.sign)), print)));
}
/** The page that is missing from your moth guide. Printed text, so it is polite and wrong. */
function page(_g: Game, img: HTMLElement): HTMLElement { return h('div.ci-page', null, img, h('div.ci-print', null, h('b', null, tr(TXT.luna)), h('i', null, TXT.latin), h('p', null, ...whole(tr(TXT.text))))); }

/** The spoon, with her in it. */
function mirror(g: Game, img: HTMLElement): HTMLElement { return h('div.ci-spoon', null, img, reflection(g)); }

let shown: HTMLElement | null = null;
export function cutin(g: Game, name: CutName | null): void {
  const old = shown; shown = null; if (old?.isConnected) { const a = old.animate([{ opacity: 1 }, { opacity: 0, transform: `${old.style.transform} translateY(40px)` }], { duration: 180, fill: 'forwards' }); a.onfinish = () => old.remove(); } if (!name) return;
  const p = PLACE[name], img = h('img', { src: `art/cut/${name}.webp`, alt: '', draggable: 'false' }), el = h(`div.cutin.ci-${name}`, { style: { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, transform: `rotate(${p.r}deg)` } }, p.make ? p.make(g, img) : img);
  // Without its painting a picture says nothing: then the words have to do. The card and the page still work without.
  img.onerror = () => { if (p.make) img.remove(); else el.remove(); };
  g.ui.hud.append(el); g.snd.sfx(p.sfx, { vol: 0.6 }); el.animate([{ opacity: 0, transform: `rotate(${p.r * 3 + 5}deg) translateY(90px) scale(1.06)` }, { opacity: 1, transform: `rotate(${p.r - 1.5}deg) translateY(-10px) scale(1)`, offset: 0.7 }, { opacity: 1, transform: `rotate(${p.r}deg)` }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1)' }); shown = el;
}
/** Somebody taps on the picture, twice: it gives way a little. */
export function tapped(g: Game): void {
  const el = shown; if (!el?.isConnected) return; const at = el.style.transform, soft = `${at} translate(5px, 4px) rotate(1.4deg)`; el.animate([{ transform: at }, { transform: soft, offset: 0.14 }, { transform: at, offset: 0.4 }, { transform: at, offset: 0.5 }, { transform: soft, offset: 0.64 }, { transform: at }], { duration: 640, easing: 'ease-out' }); for (const n of [0, 1]) g.snd.sfx('tap', { vol: 0.4 - n * 0.1, rate: 1.5, delay: 60 + n * 320 });
}
/** She turns the spoon over: on its back she is the right way up. */
export function spoonBack(g: Game): void {
  const el = shown?.querySelector<HTMLElement>('.ci-spoon'); if (!el || el.dataset.back) return; el.dataset.back = '1'; const other = reflection(g, true), edge = { transform: 'scaleX(.04)' }, flat = { transform: 'none' }; g.snd.sfx('tap', { vol: 0.35, rate: 1.7 });
  el.animate([flat, edge], { duration: 160, easing: 'ease-in' }).onfinish = () => { const img = el.querySelector('img'); if (img) img.style.transform = 'scaleX(-1)'; el.querySelector('canvas')?.replaceWith(other); el.animate([edge, flat], { duration: 220, easing: 'cubic-bezier(.2,1.4,.4,1)' }); };
}
/** On which side of her a picture is: -1 left, 1 right, 0 nowhere. */
export const cutSide = (): number => (shown?.isConnected ? Math.sign(shown.offsetLeft + shown.offsetWidth / 2 - 960) : 0);
/** Loads the paintings before they are needed. */
let warm = false;
export function warmCutins(): void { if (warm) return; warm = true; for (const n of Object.keys(PLACE)) if (have(`art/cut/${n}.webp`)) new Image().src = `art/cut/${n}.webp`; }
