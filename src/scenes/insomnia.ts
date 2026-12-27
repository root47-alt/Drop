import { insomnia } from '../content/index.ts';
import { clear, h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { nextNight, sleepless } from '../game/run.ts';
import { S } from '../ui/strings.ts';
import { M } from '../ui/strings_menu.ts';
import { ending } from './ending.ts';
import { lampShop } from './evening.ts';
import { runNight, skippable } from './night.ts';
import { play, toBlack } from './play.ts';
import { seed, title } from './title.ts';

/** Endless nights: house rules pile up, lights carry over, and Watt charges a little more every time you wake him. Start it with `g.run = sleepless(seed); g.flow(insomniac)`. */
export async function insomniac(g: Game, hand = 0, /** The night is over and Watt is waiting. */ shop = false, /** "Again" on the end card: you have not even got up. She does not ask where you have been. */ awake = false): Promise<void> {
  const r = g.run!; if (r.night === 1 && !hand && !r.seen.hands && !awake) { g.world.outside = true; g.world.setBulbs([], true); await play(g, g.data.best ? insomnia.intro.filter((b) => !('paper' in b)) /* how it works is explained once */ : insomnia.intro); g.ui.hush(); }
  for (;; shop = false) {
    if (shop) { await lampShop(g); nextNight(r); delete r.flags.eve; g.checkpoint(); continue; }
    const x = await runNight(g, hand); hand = 0; if (x.end) { await ending(g, x.end); return void g.flow(title); } if (x.dark) { clear(g.ui.hud); /* the rules of the house hang in the light */ return dawnForTwo(g); }
    g.data.best = Math.max(g.data.best, r.night); g.tally('sleepless'); if (r.night >= 5) g.unlock('insomnia-5'); if (r.night >= 12) g.unlock('insomnia-12'); g.checkpoint();
    if (r.night === 12) { await ending(g, 'oldmaids', { keep: true }); g.run = r; } r.flags.eve = true; g.checkpoint(); await lampShop(g); nextNight(r); delete r.flags.eve; g.checkpoint();
  }
}
/** The last light is gone, and that is all right. */
async function dawnForTwo(g: Game): Promise<void> {
  g.atTable = true; /* this is still her night: a prize waits for the black after it */ const r = g.run!, best = r.night > g.data.best; g.data.best = Math.max(g.data.best, r.night); g.snd.music(null, undefined, 0.5); g.snd.sfx('power_down'); g.snd.ambience('dark'); g.tally('dark'); g.unlock('dark'); await play(g, insomnia.over); g.ui.hush(); g.run = null; g.checkpoint(); await toBlack(g, 500); await g.awards(); g.atTable = false;
  const card = h('div.card', null, h('div.name', null, g.tr(S.lasted)), h('div.clock', null, g.tr(S.night, { n: r.night })), h('div.name.small', null, g.tr(best ? S.newBest : M.insomniaBest, { n: g.data.best }))); g.ui.top.append(card); g.snd.sfx(best ? 'reward' : 'page'); card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' });
  // Whoever cannot sleep wants to go again at once, and the card stays for as long as you look at it.
  await skippable(g, 900); if (await g.ui.choose([{ t: M.sleepless, sub: M.sleeplessSub }, { t: M.toTitle }], { cols: 2 })) return void g.flow(title);
  await toBlack(g, 200); g.run = sleepless(seed()); g.flow((x) => insomniac(x, 0, false, true));
}
