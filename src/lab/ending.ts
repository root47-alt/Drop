import { ending as find, endings, nights } from '../content/index.ts';
import type { EndingId } from '../content/types.ts';
import type { Game } from '../game.ts';
import type { Run } from '../game/run.ts';
import { credits, falseCredits, news, type Roll } from '../scenes/credits.ts';
import { lastHand, usual } from '../scenes/ending.ts';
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
export function weekFor(g: Game, id: EndingId): Run { const q = g.q, r = usual(g, id, Number(q.get('seed') ?? 7), q.has('again')); r.trust = Number(q.get('trust') ?? 0); r.noes = Number(q.get('noes') ?? 0); r.why = (q.get('why') ?? 'dark') as Run['why']; return r; }
export function showEnding(g: Game): void {
  if (g.q.has('name')) g.data.name = g.q.get('name')!; const id = (find(g.q.get('ending') as EndingId)?.id ?? 'moonrise') as EndingId, e = find(id)!, at = g.q.get('at'); if (g.q.has('have')) g.data.endings = endings.slice(0, Number(g.q.get('have'))).map((x) => x.id); g.run = weekFor(g, id);
  const n = g.run.night; if (n === nights.length - 1) g.data.nights[n] ??= structuredClone(g.run); // whoever sees one of these has reached the last night, and gets the credits after it
  if (at === 'poster' || at === 'wall') { g.flow(async (x) => { x.world.lumi.pose({ body: 'sit' }); x.world.setBulbs(x.run!.bulbs); const s = new Stage(x); s.close(); shows[id].rest(s); /* the room as the scene leaves it */ if (at === 'wall') void x.wait(1500).then(() => document.querySelector<HTMLElement>('.en-side .dark')?.click()); const fresh = !x.data.endings.includes(id); if (fresh) x.data.endings.push(id); await hang(x, e, { fresh, wall: true }); }); return; }
  if (at === 'picture') { void draw(g, e).then((c) => { c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; c.className = 'en-wall'; g.ui.layer.append(c); }); return; }
  if (at === 'credits' || at === 'news' || at === 'false') { g.flow(async (x) => { lastHand(x, at === 'false' ? 'winner' : id); if (at === 'false') { x.world.clearCards(); x.world.lumi.hands = 'arms'; await falseCredits(x); } else if (at === 'news') await news(x); else await credits(x, (x.q.get('roll') ?? 'room') as Roll); x.spot = 'over'; }); return; }
  g.flow(async (x) => { lastHand(x, id); if (id !== 'lightsout') await finish(x, id); else if (await noLight(x)) await week(x); });
}
