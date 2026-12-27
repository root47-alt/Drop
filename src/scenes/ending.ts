import { ending as find } from '../content/index.ts';
import type { Beat, EndingId } from '../content/types.ts';
import { clear } from '../engine/dom.ts';
import { inOutQuad } from '../engine/ease.ts';
import { getLang } from '../engine/i18n.ts';
import { small } from '../engine/words.ts';
import type { Game } from '../game.ts';
import { holds, newRun, type Run } from '../game/run.ts';
import '../ui/ending.css';
import { PRESETS } from './draw.ts';
import { dress, options } from './night.ts';
import { effects, humFor, play, pose, toBlack } from './play.ts';
import { corner } from '../ui/corners.ts';
import { M } from '../ui/strings_menu.ts';
import { hang, type Way } from './ending/poster.ts';
import { UNDER, nameOf, shows, type Cue, type Show } from './ending/shows.ts';
import { Stage } from './ending/stage.ts';

/** Finds the cue of a beat: the n-th 'fx:window' first, then any 'fx:window', and words by how they begin. */
export function cueOf(show: Show, b: Beat, count: Record<string, number>, after = false): Cue | undefined {
  const n = nameOf(b), pre = after ? '>' : '', words = 'say' in b || 'write' in b || 'tell' in b || 'paper' in b; if (!n) return undefined; if (words) { const k = Object.keys(show.cues).find((x) => x.startsWith(pre) && x.length > pre.length && n.startsWith(x.slice(pre.length))); return k ? show.cues[k] : undefined; }
  return show.cues[`${pre}${n}#${count[n] ?? 1}`] ?? show.cues[pre + n];
}
const never = new Promise<never>(() => {});
const copy = <A>(x: A): A => JSON.parse(JSON.stringify(x)) as A;

/** Plays the beats of an ending with its pictures. The lines, poses and sounds themselves are those of play.ts. */
async function perform(g: Game, s: Stage, show: Show, beats: readonly Beat[], count: Record<string, number>): Promise<void> {
  for (const b of beats) {
    if (s.over) return never; if ('if' in b) { await perform(g, s, show, (g.run && holds(g.run, b.if) ? b.then : b.else) ?? [], count); continue; } const n = nameOf(b); count[n] = (count[n] ?? 0) + 1;
    const cue = cueOf(show, b, count); if (cue && (await cue(s, b)) === true) { if (s.over) return never; continue; } if (s.over) return never;
    if ('ask' in b) {
      g.ui.hush('tell', 'paper'); if (b.id === 'name' && s.o.name) { s.corner?.classList.add('off'); const name = await (show.named ? show.named(s, s.o.name) : s.o.name()); if (s.over) return never; s.corner?.classList.remove('off'); if (g.run) g.run.words.name = name; g.data.name = name; g.store(); continue; }
      const k = await g.ui.choose(b.ask.map((c) => ({ t: c.t }))), c = b.ask[k]; if (s.over) return never; g.ui.hush(); await show.picked?.(s, b.ask[0].t.en, g.tr(c.t)); if (s.over) return never; if (c.do) effects(g, c.do); if (c.then) await perform(g, s, show, c.then, count);
    } else if (('say' in b && b.say.en.includes('{name}')) || ('write' in b && b.write.en.includes('{name}'))) {
      // Her own writing is always lowercase, also when she writes your name.
      const name = g.run?.words.name || g.data.name || 'Robin'; if (b.pose) void pose(g, b.pose); if ('say' in b) { humFor(g, b.pose, 0.5); await g.ui.line('speech', b.say, { name }); } else { s.leaf(41); g.snd.sfx('pencil', { vol: 0.5 }); await g.ui.line('writing', b.write, { name: small(name, getLang()) }); }
    } else { if ('write' in b && s.hand === 'page' && !cue) s.leaf(); await play(g, [b], s.o); }
    if (s.over) return never; await cueOf(show, b, count, true)?.(s, b);
  }
}

/** Takes the last hand off the table. */
async function sweep(g: Game, keep: boolean): Promise<void> {
  const w = g.world, L = w.lumi; g.ui.hush(); g.ui.closeChoice(); clear(g.ui.hud); clear(g.ui.top); g.spot = ''; g.tension(false); g.stage.root.style.cursor = ''; w.finger = null; w.holding = -1; w.selected = -1; w.hush = 0; w.ritual = 0; L.gaze = null; L.still = false; L.handSmile = 0; L.blush = 0; L.costume = null; for (const b of w.bulbs) { b.stake = 0; b.hold = 0; b.hot = 0; } w.look(0, 0, 1);
  if (keep) return; const all = [...w.cards.values()]; for (const c of all) { c.zone = c.zone === 'lumi' ? 'lumi' : 'fly'; c.to(c.x.to, c.y.to + 60, c.r.to, c.s.to * 0.9); } await g.dir.tween(g.ui.fast ? 60 : 320, (k) => { for (const c of all) c.alpha = 1 - k; }, inOutQuad); w.clearCards(); L.hands = 'arms';
}

export interface EndOpt { /** The week goes on after this one (Insomnia, and the first time the lights go out). */ keep?: boolean; /** Buttons under the picture. */ ways?: Way[]; /** Without the wall with all the pictures. */ wall?: boolean; /** Shown once more out of the album: nothing is saved. Runs when the picture hangs. */ again?: () => void }
/**
 * An ending from its first line to the picture on the wall. Resolves with the button that was pressed under the picture.
 * It may also be called without a run (the album shows one again): then a sensible week is made up and thrown away.
 */
export async function ending(g: Game, id: EndingId, o: EndOpt = {}): Promise<string> {
  const e = find(id), show = shows[id]; if (!e) return 'on'; const kept = g.run, fresh = !g.data.endings.includes(id); if (!g.run) { g.run = newRun(7); g.run.night = 7; } if (id === 'knock' && g.data.name) { g.run.flags.named = true; g.run.words.name = g.data.name; } /* She has asked before. */ if (fresh) g.data.endings.push(id); if (kept && !o.again) g.data.was[id] = copy(kept); if (kept) g.store(); g.finale = id; // THE STAIRS: her wings do not carry her, and pose() asks for it here
  await sweep(g, id === 'winner'); const s = new Stage(g, options(g)); g.world.slates.budge(null); if (show.cut) { if (!g.world.black) await toBlack(g, 360); clear(g.ui.layer); g.world.noon = g.world.dusk = g.world.dawn = 0; g.snd.music(null, undefined, 0.8); g.snd.ambience('room'); }
  // The way out: everything that runs is finished at once, and the picture comes.
  let left!: () => void; const skipped = new Promise<void>((r) => { left = r; }), leave = (): void => { if (s.over || g.ui.root.querySelector('.letters')) return; s.over = true; g.snd.sfx('page'); left(); }, skip = g.ui.corner('skip', leave); skip.classList.add('en-solid'); s.corner = skip; s.undo(corner(g, skip, { word: M.skip, go: leave, sure: !o.again }));
  const all = (async () => { await show.enter?.(s); if (s.over) return never; await perform(g, s, show, e.beats, {}); g.ui.hush(); if (!s.over) await show.leave?.(s); })(); await Promise.race([all, skipped]); skip.remove();
  if (s.over) { g.ui.hush(); g.ui.closeChoice(); g.dir.rush(); await g.dir.frame(); await g.dir.frame(); g.dir.hold(); await toBlack(g, 160); s.close(); show.rest(s); g.world.black = false; g.gfx.post.fade = 0; } else { s.over = true; s.close(); }
  g.ui.hush(); clear(g.ui.top); const [tune, air] = UNDER[id]; g.snd.ambience(air); if (tune) g.playMusic(tune, 3); else g.snd.music(null, undefined, 1.2); o.again?.(); const way = await hang(g, e, { fresh, ...(o.ways ? { ways: o.ways } : {}), ...(o.wall === undefined ? {} : { wall: o.wall }), again: !!o.again });
  g.finale = null; if (o.again) { g.run = null; return way; } g.run = o.keep ? kept : null; if (o.keep || !kept) g.store(); else g.checkpoint(); return way;
}

// ================================================================ once more
/** The night on which an ending usually comes, and how many lights are on then. */
const USUAL: Record<EndingId, readonly [night: number, lights: number]> = { goodnight: [0, 5], lightsout: [4, 0], wrapped: [5, 5], window: [4, 5], threadbare: [6, 5], specimen: [4, 5], bzzt: [5, 5], sleep: [5, 5], winner: [7, 6], onemore: [7, 4], stairs: [7, 0], moonrise: [7, 0], knock: [7, 0], oldmaids: [12, 0] };
/** A week that leads to this ending. The one that is really running may stand in a dark room, or there is none. She wears the last mouth that was drawn for her. */
export function usual(g: Game, id: EndingId, seed = 7, again = false): Run {
  const [night, on] = USUAL[id], r = newRun(seed, again), own = g.data.mouths.at(-1); r.night = night; r.why = 'dark'; r.flags['met'] = r.met = true; r.mouth3 = own ?? PRESETS[1]; r.mouth7 = own ?? PRESETS[4]; r.endless = id === 'oldmaids'; r.wings = id === 'threadbare' ? 0 : id === 'stairs' ? 2 : 4;
  while (r.bulbs.length < Math.max(on, 6)) r.bulbs.push({ kind: r.bulbs.length % 4 === 3 ? 'rose' : 'warm', on: true }); r.bulbs.forEach((b, i) => { b.on = i < on; }); return r;
}
/** The room at the moment when the last hand is over: some endings go on from there, the others begin in the dark. Everything that belongs to a night (bulbs, what she has left here, the window, her clothes) comes from `dress`, as in the story. */
export function lastHand(g: Game, id: EndingId): void {
  const w = g.world, L = w.lumi, r = g.run!; dress(g); w.outside = w.peek = w.black = false; g.gfx.post.fade = 0; if (id === 'moonrise' || id === 'stairs') w.beanOn = 0; const dark = !r.bulbs.some((b) => b.on); L.pose({ body: 'sit', eyes: dark ? 'calm' : 'happy', mouth: dark ? 'none' : 'laugh', ant: 'right', wings: dark ? 'calm' : 'open' }); L.snap(); g.snd.ambience(dark ? 'dark' : 'room'); if (!dark) g.playMusic(id === 'winner' || id === 'onemore' ? 'last' : 'duel');
  if (id === 'winner') { w.hers.push(1); w.add({ id: 1, sym: 'blackout', bow: false }, 'lumi').jump(960, 700); L.hands = 'cards'; } if (id === 'moonrise' || id === 'stairs' || id === 'onemore') { for (const [i, z] of [[1, 'you'], [2, 'you']] as const) { w[z].push(i); w.add({ id: i, sym: i === 1 ? 'blackout' : 'bell', bow: false }, z).jump(960, 1100); } } w.layout(); w.cut(); if (shows[id].cut) { w.black = true; g.gfx.post.fade = 1; }
}
/** An ending once more, out of the album, in the light and with the things of the evening when it was seen. The week that is really running is not touched. `up` runs when the picture hangs. */
export async function rerun(g: Game, id: EndingId, up: () => void): Promise<void> { const was = g.data.was[id]; g.run = was ? copy(was) : usual(g, id); lastHand(g, id); await ending(g, id, { wall: false, again: up }); }
