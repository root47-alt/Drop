import type { TrickId } from '../content/types.ts';
import { Director } from '../engine/director.ts';
import type { Key } from '../engine/input.ts';
import type { Game } from '../game.ts';
import { canFeed, isRisky } from '../game/duel.ts';
import { blackoutOdds, newBelief } from '../game/infer.ts';
import { lights, newRun, price, sleepless } from '../game/run.ts';

import { usable } from '../game/tricks.ts';
import type { Act, Duel, Robot } from '../scenes/duel.ts';
import type { Option } from '../ui/ui.ts';
import { insomniac } from '../scenes/insomnia.ts';
import { week } from '../scenes/week.ts';

/**
 * Plays the real game without a person: ?robot=notes&weeks=5
 * It clicks through every scene, plays the cards with the knowledge a person has, and writes down what happened.
 * Time is not real: the clock is stepped as fast as the scenes can follow, and pictures are only drawn when asked for.
 * With &pace it reads like a person: text at normal speed, every line to its end, and a moment of thinking before every decision (THINK). `clock` in the report says how many minutes each night takes that way.
 */
export type Skill = 'blind' | 'reason' | 'notes';
export interface Log { week: number; end: string; nights: number; dark: number; dust: number; att: number; trust: number; wings: number; error?: string }
export interface Report { logs: Log[]; errors: string[]; choices: Record<string, number>; seconds: number; done: boolean; /** Minutes for each night and the evening after it, with `pace`. */ clock?: Record<number, number> }
/** Seconds that somebody looks at her, or at the buttons, before deciding. */
const THINK = { point: 7, lift: 4, hold: 5, honest: 3, choice: 4 };

export function brain(skill: Skill, rnd: () => number): Robot {
  const least = (v: number[]): number => { const m = Math.min(...v); const l = v.map((_, i) => i).filter((i) => v[i] <= m + 1e-9); return l[Math.floor(rnd() * l.length)]; };
  const odds = (d: Duel): number[] => blackoutOdds(skill === 'notes' ? d.belief : newBelief(d.s.cfg.acting.length, d.s.cfg.hidden, [...d.s.cfg.honest, ...d.s.caught]), d.s);
  return {
    point(d): Act {
      const s = d.s, ids = s.lumi.map((c) => c.id); if (skill === 'blind' || !isRisky(s)) return { take: ids[Math.floor(rnd() * ids.length)] };
      const ctx = { before: d.before, wool: d.wool, letter: d.letter, lifted: null }; const o = odds(d), sign = s.cfg.lucky ? -1 : 1; const v = o.map((x, i) => (d.peeked(ids[i]) && !s.cfg.lucky ? (s.lumi[i].sym === 'blackout' ? 9 : -1) : x * sign)); const best = Math.min(...v);
      if (d.torch) return { take: ids[v.indexOf(Math.max(...v))] };
      if (best > 0.3) for (const t of ['photo', 'sugar', 'flashlight'] as TrickId[]) if (d.g.run!.tricks.includes(t) && usable(s, t, ctx) === 'ok') return { trick: t };
      if (!d.o.practice && !d.o.candle && !d.o.quiet && d.g.run!.night >= 2 && best > 0.3 && canFeed(s, lights(d.g.run!)) && lights(d.g.run!) > price(s) + 1 && rnd() < 0.6) return { feed: d.g.world.bulbs.findIndex((b) => b.on) };
      return { take: ids[least(v)] };
    },
    lift(d, asked) {
      const ids = d.s.you.map((c) => c.id), odd = d.s.you.find((c) => c.sym === 'blackout')!.id; if (d.o.practice) return odd; const rest = ids.filter((x) => x !== odd && x !== asked), any = rest.length ? rest[Math.floor(rnd() * rest.length)] : -1;
      if (asked < 0 || skill === 'blind') return rnd() < 0.55 ? odd : rnd() < 0.4 ? any : -1; return d.g.run!.reader.lift < 0 !== d.s.cfg.lucky ? odd : any;
    },
    /** Reads her note: what she thinks HOLD ON means, and says what sends her to the Blackout (or away from it, when it wins). */
    hold(d, asked) { if (skill === 'blind') return rnd() < 0.5; const odd = d.s.you.find((c) => c.sym === 'blackout')!.id, take = (asked === odd) !== d.s.cfg.lucky, looks = d.s.cfg.lucky ? 1 : -1; return take === (d.g.run!.reader.hold === looks); },
    honest() { return rnd() < 0.5; },
  };
}

/** Which button it presses. Reads the open question and picks, a little at random but not blindly. */
function chooser(g: Game, rnd: () => number, tally: Record<string, number>, script: number[]): (o: Option[], pick: (i: number) => void) => void {
  return (opts, pick) => { const open = opts.map((o, i) => (o.off ? -1 : i)).filter((i) => i >= 0); if (!open.length) return; const kind = open.filter((i) => !opts[i].dark), from = kind.length && rnd() < 0.92 ? kind : open; /* a dark button is a last warning */ let i = script.length ? script.shift()! : from[Math.floor(rnd() * from.length)]; if (!open.includes(i)) i = open[0]; const label = g.tr(opts[i].t); tally[label] = (tally[label] ?? 0) + 1; void Promise.resolve().then(() => pick(i)); };
}

const tick = (() => { const c = new MessageChannel(); const q: (() => void)[] = []; c.port1.onmessage = () => q.shift()?.(); return () => new Promise<void>((r) => { q.push(r); c.port2.postMessage(0); }); })();

export async function robot(g: Game, o: { skill: Skill; weeks: number; seed: number; again?: boolean; endless?: boolean; from?: number; script?: number[]; fast?: boolean; limit?: number; pace?: boolean }): Promise<Report> {
  let s = (o.seed * 2654435761) >>> 0; const rnd = (): number => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rep: Report = { logs: [], errors: [], choices: {}, seconds: 0, done: false }; Object.assign(window, { __report: rep }); const t0 = performance.now(); const w = window as unknown as { __error?: string };
  addEventListener('error', (e) => rep.errors.push(String(e.message))); addEventListener('unhandledrejection', (e) => rep.errors.push(String((e as PromiseRejectionEvent).reason?.stack ?? (e as PromiseRejectionEvent).reason)));
  g.snd.setMuted(true); g.robot = brain(o.skill, rnd); g.ui.onChoice = chooser(g, rnd, rep.choices, [...(o.script ?? [])]); if (o.fast !== false) { g.paused = true; g.ui.speed = 50; }
  const spend = (secs: number): void => { const n = g.run?.night ?? 0, c = rep.clock!; c[n] = (c[n] ?? 0) + secs / 60; };
  if (o.pace) { rep.clock = {}; g.ui.speed = 1; g.ui.auto = 1.1; const b = g.robot, slow = g.ui.onChoice; g.robot = { point: (d) => { spend(THINK.point); return b.point(d); }, lift: (d, a) => { spend(THINK.lift); return b.lift(d, a); }, hold: (d, a) => { spend(THINK.hold); return b.hold(d, a); }, honest: (...a) => { spend(THINK.honest); return b.honest(...a); } }; g.ui.onChoice = (...a) => { spend(THINK.choice); slow?.(...a); }; }
  for (let k = 0; k < o.weeks; k++) {
    const before = [...g.data.endings]; let dark = 0, over = false; w.__error = undefined; g.data.endings = []; const n0 = g.data.n.dark ?? 0; g.run = o.endless ? sleepless(o.seed * 1000 + k) : newRun(o.seed * 1000 + k, !!o.again); g.run.night = o.from ?? (o.endless ? 1 : 0); g.finale = null; let nights = 0, last = { dust: 0, att: 0, trust: 0, wings: 0 };
    g.flow(o.endless ? insomniac : (x) => week(x)); const flow = g.dir as Director; let stuck = performance.now(), mark = '', beat = 0;
    while (!over) {
      if (o.fast !== false) { g.ui.fast = !o.pace; g.step(0.05); if (o.pace) spend(0.05); await tick(); } else await new Promise((r) => requestAnimationFrame(r)); if (g.dir !== flow) { over = true; break; } const nav = g.navs.at(-1); if (nav?.on && !g.ui.choosing && !g.ui.waiting && ++beat % (o.pace ? 80 : 6) === 0) { g.ui.fast = true; /* its two clicks come close together in real time */ const l = nav.auto(rnd); g.ui.fast = !o.pace && o.fast !== false; if (l) { rep.choices[l] = (rep.choices[l] ?? 0) + 1; stuck = performance.now(); } } if (g.run) { nights = Math.max(nights, g.run.night); last = { dust: g.run.dust, att: Math.round(g.run.att * 10) / 10, trust: g.run.trust, wings: g.run.wings }; }
      const now = `${g.run?.night}/${g.run?.hand}/${g.data.n.hands}/${Object.values(g.ui.lines).map((l) => l.text).join('|').length}/${Object.keys(rep.choices).length}/${g.world.cards.size}/${g.run?.dust}`; if (now !== mark) { mark = now; stuck = performance.now(); }
      if (w.__error) { rep.errors.push(`week ${k}: ${w.__error}`); over = true; } if (performance.now() - stuck > (o.limit ?? 6000)) { rep.errors.push(`week ${k}: stuck at night ${g.run?.night} hand ${g.run?.hand} spot "${g.spot}" text "${g.ui.lines.speech.text}" / "${g.ui.lines.tell.text}" / "${g.ui.lines.paper.text}"`); over = true; }
      if (g.dir !== flow) over = true;
    }
    dark = (g.data.n.dark ?? 0) - n0; rep.logs.push({ week: k, end: g.data.endings.at(-1) ?? (o.endless ? 'slept' : '?'), nights, dark, ...last, ...(w.__error ? { error: w.__error } : {}) }); g.data.endings = [...new Set([...before, ...g.data.endings])]; g.dir.kill();
  }
  rep.seconds = (performance.now() - t0) / 1000; rep.done = true; return rep;
}

/** Mashes buttons: random clicks, taps and keys on whatever is open, menus included. ?monkey=30 (seconds). Finds crashes and dead ends that a careful robot never sees. */
export async function monkey(g: Game, secs: number, seed: number): Promise<Report> {
  let s = seed >>> 0; const rnd = (): number => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; const pick = <A>(l: readonly A[]): A => l[Math.floor(rnd() * l.length)];
  const rep: Report = { logs: [], errors: [], choices: {}, seconds: 0, done: false }; Object.assign(window, { __report: rep }); addEventListener('error', (e) => rep.errors.push(String(e.error?.stack ?? e.message))); addEventListener('unhandledrejection', (e) => rep.errors.push(String((e as PromiseRejectionEvent).reason?.stack ?? (e as PromiseRejectionEvent).reason)));
  g.snd.setMuted(true); const t0 = performance.now(), w = window as unknown as { __error?: string }; const keys: Key[] = ['left', 'right', 'up', 'down', 'ok', 'ok', 'ok', 'back', 'menu', 'light', 'trick', 'note'];
  while (performance.now() - t0 < secs * 1000) {
    await new Promise((r) => requestAnimationFrame(r)); const k = rnd();
    if (k < 0.3) { const l = [...g.stage.ui.querySelectorAll<HTMLButtonElement>('button:not([disabled])')].filter((e) => e.getClientRects().length && !e.closest('.off, [data-danger]')); if (l.length) { const e = pick(l); const n = (e.textContent || e.className).slice(0, 26); rep.choices[n] = (rep.choices[n] ?? 0) + 1; e.click(); } }
    else if (k < 0.6) { const x = pick(keys); g.input.press(x); } else if (k < 0.8) g.input.tap({ x: rnd() * 1920, y: rnd() * 1080 });
    if (w.__error) { rep.errors.push(w.__error); w.__error = undefined; }
  }
  rep.seconds = (performance.now() - t0) / 1000; rep.done = true; return rep;
}
