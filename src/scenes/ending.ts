import { ending as find } from '../content/index.ts';
import type { Beat, EndingId } from '../content/types.ts';
import { clear } from '../engine/dom.ts';
import { inOutQuad } from '../engine/ease.ts';
import type { Game } from '../game.ts';
import { holds, newRun } from '../game/run.ts';
import '../ui/ending.css';
import { options } from './night.ts';
import { effects, humFor, play, pose, toBlack } from './play.ts';
import { hang, type Way } from './ending/poster.ts';
import { UNDER, nameOf, shows, type Cue, type Show } from './ending/shows.ts';
import { Stage } from './ending/stage.ts';

/** Finds the cue of a beat: the n-th 'fx:window' first, then any 'fx:window', and words by how they begin. */
export function cueOf(show: Show, b: Beat, count: Record<string, number>, after = false): Cue | undefined {
  const n = nameOf(b), pre = after ? '>' : '', words = 'say' in b || 'write' in b || 'tell' in b || 'paper' in b; if (!n) return undefined; if (words) { const k = Object.keys(show.cues).find((x) => x.startsWith(pre) && x.length > pre.length && n.startsWith(x.slice(pre.length))); return k ? show.cues[k] : undefined; }
  return show.cues[`${pre}${n}#${count[n] ?? 1}`] ?? show.cues[pre + n];
}
const never = new Promise<never>(() => {});

/** Plays the beats of an ending with its pictures. The lines, poses and sounds themselves are those of play.ts. */
async function perform(g: Game, s: Stage, show: Show, beats: readonly Beat[], count: Record<string, number>): Promise<void> {
  for (const b of beats) {
    if (s.over) return never; if ('if' in b) { await perform(g, s, show, (g.run && holds(g.run, b.if) ? b.then : b.else) ?? [], count); continue; } const n = nameOf(b); count[n] = (count[n] ?? 0) + 1;
    const cue = cueOf(show, b, count); if (cue && (await cue(s, b)) === true) { if (s.over) return never; continue; } if (s.over) return never;
    if ('ask' in b) {
      g.ui.hush('tell', 'paper'); if (b.id === 'name' && s.o.name) { s.corner?.classList.add('off'); const name = await s.o.name(); if (s.over) return never; s.corner?.classList.remove('off'); if (g.run) g.run.words.name = name; g.data.name = name; g.store(); continue; }
      const k = await g.ui.choose(b.ask.map((c) => ({ t: c.t }))), c = b.ask[k]; if (s.over) return never; g.ui.hush(); await show.picked?.(s, b.ask[0].t.en, g.tr(c.t)); if (s.over) return never; if (c.do) effects(g, c.do); if (c.then) await perform(g, s, show, c.then, count);
    } else if (('say' in b && b.say.en.includes('{name}')) || ('write' in b && b.write.en.includes('{name}'))) {
      // Her own writing is always lowercase, also when she writes your name.
      const name = g.run?.words.name || g.data.name || 'Robin'; if (b.pose) void pose(g, b.pose); if ('say' in b) { humFor(g, b.pose, 0.5); await g.ui.line('speech', b.say, { name }); } else { s.leaf(41); g.snd.sfx('pencil', { vol: 0.5 }); await g.ui.line('writing', b.write, { name: name.toLowerCase() }); }
    } else { if ('write' in b && s.hand === 'page' && !cue) s.leaf(); await play(g, [b], s.o); }
    if (s.over) return never; await cueOf(show, b, count, true)?.(s, b);
  }
}

/** Takes the last hand off the table. */
async function sweep(g: Game, keep: boolean): Promise<void> {
  const w = g.world, L = w.lumi; g.ui.hush(); g.ui.closeChoice(); clear(g.ui.hud); clear(g.ui.top); g.spot = ''; g.tension(false); g.stage.root.style.cursor = ''; w.finger = null; w.holding = -1; w.selected = -1; w.hush = 0; w.ritual = 0; L.gaze = null; L.still = false; L.handSmile = 0; L.blush = 0; L.costume = null; for (const b of w.bulbs) { b.stake = 0; b.hold = 0; b.hot = 0; } w.look(0, 0, 1);
  if (keep) return; const all = [...w.cards.values()]; for (const c of all) { c.zone = c.zone === 'lumi' ? 'lumi' : 'fly'; c.to(c.x.to, c.y.to + 60, c.r.to, c.s.to * 0.9); } await g.dir.tween(g.ui.fast ? 60 : 320, (k) => { for (const c of all) c.alpha = 1 - k; }, inOutQuad); w.clearCards(); L.hands = 'arms';
}

export interface EndOpt { /** The week goes on after this one (Insomnia, and the first time the lights go out). */ keep?: boolean; /** Buttons under the picture. */ ways?: Way[]; /** Without the wall with all the pictures. */ wall?: boolean }
/**
 * An ending from its first line to the picture on the wall. Resolves with the button that was pressed under the picture.
 * It may also be called without a run (the album shows one again): then a sensible week is made up and thrown away.
 */
export async function ending(g: Game, id: EndingId, o: EndOpt = {}): Promise<string> {
  const e = find(id), show = shows[id]; if (!e) return 'on'; const kept = g.run, fresh = !g.data.endings.includes(id); if (!g.run) { g.run = newRun(7); g.run.night = 7; } if (id === 'knock' && g.data.name) { g.run.flags.named = true; g.run.words.name = g.data.name; } /* She has asked before. */ if (fresh) g.data.endings.push(id); if (kept) g.store(); g.finale = id; // THE STAIRS: her wings do not carry her, and pose() asks for it here
  await sweep(g, id === 'winner'); const s = new Stage(g, options(g)); if (show.cut) { if (!g.world.black) await toBlack(g, 360); clear(g.ui.layer); g.world.noon = g.world.dusk = g.world.dawn = 0; g.snd.music(null, undefined, 0.8); g.snd.ambience('room'); }
  // The way out: everything that runs is finished at once, and the picture comes.
  let left!: () => void; const skipped = new Promise<void>((r) => { left = r; }), skip = g.ui.corner('skip', () => { if (s.over || g.ui.root.querySelector('.letters')) return; s.over = true; g.snd.sfx('page'); left(); }); skip.classList.add('en-solid'); s.corner = skip; s.undo(() => skip.remove());
  const all = (async () => { await show.enter?.(s); if (s.over) return never; await perform(g, s, show, e.beats, {}); g.ui.hush(); if (!s.over) await show.leave?.(s); })(); await Promise.race([all, skipped]); skip.remove();
  if (s.over) { g.ui.hush(); g.ui.closeChoice(); g.dir.rush(); await g.dir.frame(); await g.dir.frame(); g.dir.hold(); g.gfx.post.lids = 0; await toBlack(g, 160); s.close(); show.rest(s); g.world.black = false; g.gfx.post.fade = 0; } else { s.over = true; s.close(); }
  g.ui.hush(); clear(g.ui.top); const [tune, air] = UNDER[id]; g.snd.ambience(air); if (tune) g.playMusic(tune, 3); else g.snd.music(null, undefined, 1.2); const way = await hang(g, e, { fresh, ...(o.ways ? { ways: o.ways } : {}), ...(o.wall === undefined ? {} : { wall: o.wall }) });
  g.finale = null; g.run = o.keep ? kept : null; if (o.keep || !kept) g.store(); else g.checkpoint(); return way;
}
