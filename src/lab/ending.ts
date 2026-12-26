import { ending as find, endings } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import type { Game } from '../game.ts';
import { newRun, type Run } from '../game/run.ts';
import { credits, falseCredits, news, type Roll } from '../scenes/credits.ts';
import { PRESETS } from '../scenes/draw.ts';
import { draw, hang } from '../scenes/ending/poster.ts';
import { shows } from '../scenes/ending/shows.ts';
import { Stage } from '../scenes/ending/stage.ts';
import { finish, noLight, week } from '../scenes/week.ts';

/**
 * Developer switch: ?ending=moonrise starts an ending with the kind of week that leads to it.
 * &at=poster | wall | credits | false | news | picture jumps to one screen. &have=5 fills the wall with the first five endings.
 * &at=credits takes &roll=room | moon | door.
 * &name=Robin: she has asked for it in an earlier week.
 * &trust=5&noes=2 decides whether KNOCK KNOCK follows MOONRISE. &why=dark is the answer of night 0. &again: she remembers.
 */
const NIGHT: Record<EndingId, number> = { goodnight: 0, lightsout: 4, wrapped: 5, window: 4, threadbare: 6, specimen: 4, bzzt: 5, sleep: 5, winner: 7, onemore: 7, stairs: 7, moonrise: 7, knock: 7, oldmaids: 12 };
export function weekFor(g: Game, id: EndingId): Run {
  const q = g.q, r = newRun(Number(q.get('seed') ?? 7), q.has('again')); r.night = NIGHT[id]; r.trust = Number(q.get('trust') ?? 0); r.noes = Number(q.get('noes') ?? 0); r.why = (q.get('why') ?? 'dark') as Run['why']; r.flags['met'] = true; r.mouth3 = PRESETS[1]; r.mouth7 = PRESETS[4]; if (id === 'oldmaids') r.endless = true;
  const n = { lightsout: 0, moonrise: 0, stairs: 0, knock: 0, oldmaids: 0, winner: 6, onemore: 4 }[id as 'winner'] ?? 5; while (r.bulbs.length < Math.max(n, 6)) r.bulbs.push({ kind: r.bulbs.length % 4 === 3 ? 'rose' : 'warm', on: true }); r.bulbs.forEach((b, i) => { b.on = i < n; }); r.wings = id === 'threadbare' ? 0 : id === 'stairs' ? 2 : 4; return r;
}
/** The table at the moment when the last hand is over, for the endings that go on from there. */
function before(g: Game, id: EndingId): void {
  const w = g.world, L = w.lumi, r = g.run!; w.setBulbs(r.bulbs, true); w.windowOpen = r.night === 7; L.wear = 5 - r.wings; L.drawn = r.night === 7 ? r.mouth7 : null; const dark = !r.bulbs.some((b) => b.on); L.pose({ body: 'sit', eyes: dark ? 'calm' : 'happy', mouth: dark ? 'none' : 'laugh', ant: 'right', wings: dark ? 'calm' : 'open' }); L.snap(); g.snd.ambience(dark ? 'dark' : 'room'); if (!dark) g.playMusic(id === 'winner' || id === 'onemore' ? 'last' : 'duel');
  if (id === 'winner') { w.hers.push(1); w.add({ id: 1, sym: 'blackout', bow: false }, 'lumi').jump(960, 700); L.hands = 'cards'; } if (id === 'moonrise' || id === 'stairs' || id === 'onemore') { for (const [i, z] of [[1, 'you'], [2, 'you']] as const) { w[z].push(i); w.add({ id: i, sym: i === 1 ? 'blackout' : 'bell', bow: false }, z).jump(960, 1100); } } w.layout();
}
export function showEnding(g: Game): void {
  if (g.q.has('name')) g.data.name = g.q.get('name')!; const id = (find(g.q.get('ending') as EndingId)?.id ?? 'moonrise') as EndingId, e = find(id)!, at = g.q.get('at'); if (g.q.has('have')) g.data.endings = endings.slice(0, Number(g.q.get('have'))).map((x) => x.id); g.run = weekFor(g, id);
  if (at === 'poster' || at === 'wall') { g.flow(async (x) => { x.world.lumi.pose({ body: 'sit' }); x.world.setBulbs(x.run!.bulbs); const s = new Stage(x); s.close(); shows[id].rest(s); /* the room as the scene leaves it */ if (at === 'wall') void x.wait(1500).then(() => document.querySelector<HTMLElement>('.en-side .dark')?.click()); const fresh = !x.data.endings.includes(id); if (fresh) x.data.endings.push(id); await hang(x, e, { fresh, wall: true }); }); return; }
  if (at === 'picture') { void draw(g, e).then((c) => { c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; g.ui.layer.append(c); }); return; }
  if (at === 'credits' || at === 'news' || at === 'false') { g.flow(async (x) => { before(x, at === 'false' ? 'winner' : id); if (at === 'false') { x.world.clearCards(); x.world.lumi.hands = 'arms'; await falseCredits(x); } else if (at === 'news') await news(x); else await credits(x, (x.q.get('roll') ?? 'room') as Roll); x.spot = 'over'; }); return; }
  g.flow(async (x) => { before(x, id); if (id !== 'lightsout') await finish(x, id); else if (await noLight(x)) await week(x); });
}
