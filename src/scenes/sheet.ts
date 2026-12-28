import type { CardFace } from '../art/cards.ts';
import { STAMP, bulbUrl, iconUrl } from '../art/icons.ts';
import { clear, h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import type { Outcome } from '../game/run.ts';
import { PARTS, type Part, type Voice } from '../game/talk.ts';
import { paperShape } from '../ui/ink.ts';
import { S } from '../ui/strings.ts';
import type { HandEnd } from './duel.ts';

/** After a hand the paper tells everything: who pointed at what, who was acting. Stamps come down one by one. */
export async function resultSheet(g: Game, e: HandEnd, o: Outcome, known: Record<Part, 'real' | 'acting' | '?'>, sym: ReadonlyMap<number, CardFace>): Promise<void> {
  const s = e.s, hidden = s.cfg.hidden; const rows = PARTS.filter((p) => !hidden.includes(p) && !(p === 'mouth' && s.cfg.mouth === 'none')); const sheet = h('div.sheet', { 'data-clear': '1' }); clear(g.ui.top); g.ui.top.append(sheet);
  sheet.append(h('h2', { class: o.won ? 'won' : o.nobody ? '' : 'lost' }, g.tr(o.won ? S.win : o.nobody ? S.nobody : S.lose)));
  // Why: on the first night, and whenever the Blackout is the card to have.
  if (!o.nobody && (s.cfg.lucky || (g.run!.night === 1 && !g.run!.endless))) sheet.append(h('p', null, g.tr(s.lumi.some((c) => c.sym === 'blackout') ? S.leftHer : S.leftYou)));
  const stamps: { el: HTMLElement; acting: boolean }[] = []; const lies: HTMLElement[] = [];
  sheet.append(h('div.heads', null, h('span', null, g.tr(S.pointed)), h('span', null, g.tr(S.was)))); const box = h('div.rows'); sheet.append(box); const lie = (v: Voice, odd: number): boolean => !v.real && v.card !== null && v.card !== odd && !(v.part === 'mouth' && s.cfg.mouth === 'paint'); const wrong = s.evidence.find((x) => x.blackout && x.voices.some((v) => lie(v, x.oddId)));
  for (const p of rows) {
    const blank = p === 'mouth' && s.cfg.mouth === 'paint', caught = s.caught.includes(p), acting = !blank && !caught && (p === 'mouth' || s.cfg.acting.includes(p)); const ev = s.evidence.filter((x) => x.voices.some((v) => v.part === p && v.card !== null)).slice(-6);
    const row = h('div.r', null, h('span.ic', { style: `background-image:${iconUrl(p, 96, STAMP[p])}` }), h('span.cards', null, ...ev.map((x) => { const v = x.voices.find((y) => y.part === p)!, k: CardFace = v.card === x.oddId ? 'blackout' : sym.get(v.card!) ?? 'blackout'; const el = h(`span.th${k === 'blackout' ? '.odd' : ''}${lie(v, x.oddId) ? '.false' : ''}`, { style: `background-image:${g.world.art.urls[k]}` }, x.fed ? h('i.lit', { style: { backgroundImage: bulbUrl('warm') } }) : null); /* you had given her a light: whoever acted was honest for this one card */ if (x === wrong && lie(v, x.oddId)) lies.push(el); return el; })));
    const st = h(`span.st${blank ? '.blank-face' : caught ? '.caught' : acting ? '.acting' : '.real'}`, null, g.tr(blank ? S.noIdea : caught ? S.caught : acting ? S.acting : S.real)); if (known[p] !== '?' && p !== 'mouth') st.classList.add('known'); row.append(st); box.append(row); stamps.push({ el: st, acting });
  }
  const n = o.out.length; /* what really goes out: with two lights left she cannot take three */ sheet.append(h('div.pay', null, o.won ? (o.dust ? g.tr(o.bright ? S.plusBright : S.plusDust, { n: o.dust }) : ' ') : o.nobody ? ' ' : n === 0 ? g.tr(S.pay0) : n === 1 ? g.tr(S.pay1) : g.tr(S.payN, { n })));
  const note = !o.won && !o.nobody && lies.length ? h('div.lie-note', null, g.tr(S.lie)) : null; if (note) sheet.append(note); // its line is there from the start, or the paper would grow under your eyes
  sheet.style.backgroundImage = paperShape(sheet.offsetWidth, sheet.offsetHeight, 4); g.snd.sfx('page'); /* whoever has seen enough clicks, and all of it lies there at once */ let quick = false; const beat = async (ms: number): Promise<void> => { if (!quick) quick = await g.ui.rest(ms); }; await beat(420);
  for (const x of stamps) { x.el.classList.add('on'); g.snd.sfx('stamp', { rate: x.acting ? 0.92 : 1.1 }); g.world.shake(0.07); await beat(190); }
  if (note) { await beat(160); g.snd.sfx('reveal', { vol: 0.8 }); lies.forEach((x) => x.classList.add('lie')); note.classList.add('on'); await beat(700); }
}
