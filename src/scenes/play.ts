import type { Bark, Beat, Effects, EndingId, Fx, Pose, Stage, TrickId } from '../content/types.ts';
import { iconUrl } from '../art/icons.ts';
import { hand } from '../art/items.ts';
import { h } from '../engine/dom.ts';
import { outCubic, inOutQuad } from '../engine/ease.ts';
import { getLang, marked, type T } from '../engine/i18n.ts';
import { vibrate } from '../engine/input.ts';
import { TILDE, small } from '../engine/words.ts';
import type { Game } from '../game.ts';
import { apply, holds, lights } from '../game/run.ts';
import { habit } from '../content/habits.ts';
import { items } from '../content/index.ts';
import { cutSide, cutin } from '../ui/cutin.ts';
import { closeUp } from '../ui/closeup.ts';
import { blotShape, paperShape } from '../ui/ink.ts';
import { whole } from '../ui/loud.ts';
import { S } from '../ui/strings.ts';
import { direct, inscribe, remains, scribble } from './stagehand.ts';
import { trickText } from './hud.ts';

/** Plays what the writers wrote: lines, poses, sounds, choices. Returns an ending when a choice leads to one. */
export interface PlayOpt { /** What { fx: 'camera' } does here. On nights 3 and 7 the player draws her mouth. */ camera?: () => Promise<void>; /** A choice with { id: 'name' } opens the letters. */ name?: () => Promise<string>; /** Night music, for { fx: 'music' }. */ music?: () => void; /** Your lamps go out, or on again. */ power?: (on: boolean) => void; /** The scene is broken off before the next beat. */ isOver?: () => boolean }

const HUM: Record<string, string> = { happy: 'happy', sly: 'sly', wide: 'gasp', sad: 'sad', closed: 'sleepy', away: 'hmm', cross: 'sulk', calm: 'curious', fluster: 'hiccup' };
/** The hum she makes with a line. She cannot speak, so this is her voice. A line with a ~ is sung. */
export function humFor(g: Game, p?: Pose, loud = 1, say?: T): void { const L = g.world.lumi; const m = say && TILDE.test(g.tr(say)) ? 'coo' : p?.mouth === 'laugh' ? 'giggle' : p?.mouth === 'grin' && p.eyes !== 'sly' ? 'proud' : HUM[p?.eyes ?? L.lastPose.eyes ?? 'calm'] ?? 'happy'; g.snd.hum(m, { vol: loud }); }

/** Your lamp hangs up on the left, the window is behind her. Beyond 1 her lids cut the irises, so that one sees at once where she looks. */
const LOOK = { you: { x: 0, y: 0.12 }, lamp: { x: -1.35, y: -1.2 }, window: { x: 1.4, y: -0.5 }, table: { x: 0, y: 1.4 }, candle: { x: -1.45, y: 1 }, hand: { x: -1.35, y: 1.35 }, ceiling: { x: 0.12, y: -1.8 }, paper: { x: -1.4, y: 0.5 }, fridge: { x: 1.45, y: 0.2 }, phone: { x: -1.45, y: 1.25 } };
/** A paper stands on her left hand's side or on the other one, she looks where it is. */
const toward = (l: keyof typeof LOOK): { x: number; y: number } => (l === 'paper' && cutSide() > 0 ? { x: -LOOK.paper.x, y: LOOK.paper.y } : LOOK[l]);
/** Poses that move her in or out of the room also move the darkness. */
export async function pose(g: Game, p: Pose, ms = 0): Promise<void> {
  const w = g.world, L = w.lumi, before = L.body; if (p.body === 'turn' && !w.count && !w.candle && g.run?.night === 7 && !g.run.endless && !w.moon) { w.moon = 1; g.snd.sfx('rise', { vol: 0.35 }); } if (p.body === 'gone' && before !== 'gone' && w.moon && g.finale !== 'stairs') { w.fly = 0; p = { ...p, wings: 'flap' }; } if (p.body === 'gone' && before !== 'gone') cutin(g, null); if (p.body) { w.outside = p.body === 'gone'; w.peek = p.body === 'gone' && !!p.eyes && p.eyes !== 'closed'; if (w.black) void lift(g); }
  if (p.item) { void hand(g.gfx, L, p.item); p = { hands: 'hold', ...p }; } else if (p.hands === 'hold') L.held = null;
  if (p.look) L.gaze = toward(p.look); else if (p.eyes) L.gaze = null; L.pose(p); if (p.body === 'gone' && (w.peek || w.fly >= 0)) L.show = 1; if (p.mouth === 'wobble' && g.run?.night === 3 && !g.run.endless && !g.run.mouth3) L.smear = 0.85; if (p.body === 'sit' && before === 'gone') { L.snapIn(); g.snd.sfx('wing_flap', { vol: 0.7 }); } if (p.wings === 'flap' || p.wings === 'open') g.snd.sfx(p.wings === 'flap' ? 'wing_flap' : 'wing_open', { vol: 0.45 }); else if (p.wings === 'fold') g.snd.sfx('wing_fold', { vol: 0.4 }); if (p.ant === 'twitch') g.snd.sfx('ant_twitch', { vol: 0.5 });
  if (ms) await g.wait(ms);
}
export async function lift(g: Game, ms = 900): Promise<void> { const w = g.world; if (!w.black) return; w.black = false; const from = g.gfx.post.fade; await g.dir.tween(ms, (k) => { g.gfx.post.fade = from * (1 - k); }, inOutQuad); }
export async function toBlack(g: Game, ms = 500): Promise<void> { const w = g.world; cutin(g, null); /* the dust you just got is counted before the curtain falls, and does not float over the title of the next night */ if (g.purse.counting) { await g.wait(900); g.purse.pin(false); } w.black = true; const from = g.gfx.post.fade; await g.dir.tween(ms, (k) => { g.gfx.post.fade = from + (1 - from) * k; }, outCubic); }

export async function fx(g: Game, f: Fx, o: PlayOpt = {}): Promise<void> {
  const job = direct(g, f); if (job) return job;
  const w = g.world, s = g.snd, post = g.gfx.post, flash = (k: number, c: [number, number, number], ms: number) => { if (!g.data.settings.flash) k *= 0.25; post.flash = c; post.flashK = k; void g.dir.tween(ms, (t) => { post.flashK = k * (1 - t); }, outCubic); };
  switch (f) {
    case 'tap': s.sfx('tap', { pan: -0.1 }); await g.wait(380); return;
    case 'knock': s.sfx('knock'); w.shake(0.12); await g.wait(420); return;
    case 'thud': s.sfx('thud'); if (w.lumi.hang) { w.lumi.hang = 0; w.lumi.pose({ body: 'flop' }); w.lumi.jump(1.2); w.dust(18); } w.shake(0.5); await g.wait(500); return;
    case 'fall': s.sfx('crash'); w.shake(1); await g.wait(700); return;
    case 'fridge': s.sfx('fridge'); flash(0.22, [0.7, 0.85, 1], 1600); await g.wait(400); return;
    case 'flicker': s.sfx('bulb_flicker'); w.flicker(0.7); await g.wait(500); return;
    case 'thunder': flash(0.5, [0.86, 0.88, 1], 700); s.sfx('thunder', { delay: 350 }); await g.wait(500); return;
    case 'power-off': s.sfx('power_down'); s.music(null, undefined, 0.3); s.ambience('dark'); w.showBulbs = 0; o.power?.(false); await g.wait(700); return;
    case 'moonlight': s.ambience('night'); w.showBulbs = 0; o.power?.(false); w.full = w.moon = 1; return;
    case 'power-on': s.sfx('power_up'); if (w.moon) w.lumi.colour = 0.5; w.candle = w.moon = 0; w.showBulbs = 1; o.power?.(true); w.flicker(0.9); flash(0.5, [1, 0.93, 0.8], 900); s.ambience('room'); w.shake(0.4); await g.wait(500); return;
    case 'dust': s.sfx('dust'); w.dust(); await g.wait(260); return;
    case 'kiss': s.sfx('bulb_kiss'); await g.wait(300); return;
    case 'bulb': { const i = w.bulbs.map((b, k) => (b.on ? k : -1)).filter((k) => k >= 0).pop(); if (i !== undefined && w.count > 1) { s.sfx('bulb_off'); w.snuff(i, false); } await g.wait(620); return; }
    case 'plug': { s.sfx('plug'); w.showBulbs = 1; await g.wait(260); const list = g.run?.bulbs ?? []; for (let i = 0; i < list.length; i++) if (list[i].on && !w.bulbs[i].on) { s.sfx('bulb_on', { rate: 0.94 + i * 0.05 }); w.plug(i, list[i].kind); await g.wait(130); } w.flicker(0.4); await g.wait(400); return; }
    case 'sparkle': s.sfx('dust'); w.burst('star', 960, 330, 18); return;
    case 'camera': if (o.camera) return o.camera(); s.sfx('t_photo'); flash(0.8, [1, 1, 1], 500); await g.wait(300); return;
    case 'page': s.sfx('page'); await g.wait(240); return;
    case 'door': s.sfx('door'); await g.wait(420); return;
    case 'window': s.sfx(w.windowOpen ? 'window_close' : 'window_open'); w.windowOpen = !w.windowOpen; w.shake(0.12); await g.wait(420); return;
    case 'wind': s.sfx('wind', { vol: 0.8 }); w.lumi.sway(3); w.blow(); await g.wait(420); return;
    case 'click': s.sfx('lipstick'); if (g.run?.night === 4) w.lumi.drawn = null; await g.wait(320); return;
    case 'near': w.look(0, -137, 1.2); await g.wait(260); return; // Her face and her bow. Her hands lie below the picture, or the narrator's words would lie on them.
    case 'far': w.sitBack(); await g.wait(260); return;
    case 'hang': w.lumi.hang = 1; return;
    case 'smear': w.lumi.smear = 0.85; return;
    case 'match': s.sfx('match'); s.ambience('candle'); w.candle = 1; await lift(g); return;
    case 'black': await toBlack(g, 420); if (w.fly >= 0) { w.fly = -1; w.lumi.show = 0; } return;
    case 'light': if (g.run?.night === 5 && !g.run.endless && !w.showBulbs) { s.sfx('match'); s.ambience('candle'); w.candle = 1; } await lift(g); return;
    case 'umbrella': if (!w.things.delete('umbrella')) w.things.add('umbrella'); await g.wait(200); return;
    case 'mug': w.things.add('mug'); s.sfx('tap', { vol: 0.8, rate: 0.6 }); w.shake(0.12); await g.wait(260); return;
    case 'scarf': w.things.add('scarf'); s.sfx('t_sweater', { vol: 0.7 }); w.bulbs[0].swing.kick(0.6); await g.wait(300); return;
    // On, off, on: while the line about it stands there.
    case 'bean': w.things.add('bean'); w.beanOn = 0; void (async () => { for (const on of [1, 0, 1]) { w.beanOn = on; s.sfx('bulb_on', { vol: on ? 0.4 : 0.25, rate: on ? 1.7 : 1.35 }); await g.wait(on ? 620 : 520); } })(); return;
    case 'stripe': w.stripe = 1; await g.wait(700); return;
    case 'rosy': w.rosy = 1; await g.wait(900); void g.wait(2600).then(() => { w.rosy = 0; }); return;
    case 'shake': w.shake(1); return;
    case 'pat': case 'pat-lamp': { // The hand comes from her: her arms leave the table for it.
      const lamp = f === 'pat-lamp', L = w.lumi, was = L.hands; if (was === 'arms') L.hands = 'none'; w.reachOver(lamp ? 'the lamp' : 'your head'); await g.wait(lamp ? 380 : 360); for (const n of [0, 1]) { w.nod(); if (lamp) { w.bulbs[0].swing.kick(n ? -0.7 : 0.8); s.sfx('bulb_squeak', { vol: 0.25 }); if (w.bulbs[0].on) w.bulbs[0].flick = 0.16; } s.sfx('pat', { rate: (lamp ? 1.35 : 1) + n * 0.07, ...(lamp ? { vol: 0.7, pan: -0.25 } : {}) }); await g.wait(lamp ? 320 : 420); } w.reachOver(null); await g.wait(220); if (L.hands === 'none') L.hands = was; await g.wait(120); return; }
    case 'tremble': for (const id of w.you) w.cards.get(id)!.shake = 1.5; vibrate(60); return; // Your hand, not hers.
    case 'hum': s.hum(w.lit < 0.35 ? 'sing_dark' : 'sing'); if (w.at === 'drapes') w.lumi.flutter(1.6); await g.wait(500); return;
    case 'silence': s.music(null, undefined, 0.25); w.lumi.still = true; await g.wait(300); w.lumi.still = false; return;
    case 'music': o.music?.(); return;
  }
}

/** Applies what a choice changed and shows the parts that are not secret. What wants a look of its own goes into `show`, and comes when her words about it are over. */
export function effects(g: Game, e: Effects, show: (() => Promise<unknown>)[] = []): EndingId | null {
  const r = g.run; if (!r) return e.ending ?? null; const a = apply(r, e), { trick } = a;
  if (trick) show.push(() => gift(g, trick)); else if (e.trick) show.push(() => { g.purse.gain(1); return g.ui.line('paper', S.full); }); if (a.dust > 0) g.purse.gain(a.dust);
  if (a.bulbs) { g.world.setBulbs(r.bulbs, false); g.snd.sfx('bulb_on'); const [x, y] = g.world.bulbAt(r.fresh?.i ?? r.bulbs.length - 1), e = h('div.plus', { style: { left: `${x}px`, top: `${y + 78}px` } }, g.tr(S.plusLight)); g.ui.top.append(e); void g.wait(2200).then(() => e.remove()); show.push(() => g.ui.rest(900)); } return a.ending ?? null;
}
/** A trick for your pocket. The first of its kind lies on the table until you have read what it does. Later you know it, and it only flies past. */
export async function gift(g: Game, id: TrickId): Promise<void> {
  const name = g.tr(items.tricks[id]?.name ?? id), first = g.first(`trick.${id}`), e = first ? h('div.newtrick', null, h('i', { style: { backgroundImage: iconUrl(id, 190) } }), h('div', null, h('small', null, g.tr(S.plusTrick, { x: '' }).replace(/[:：]?\s*$/, '')), h('b', null, name), h('span', null, ...whole(trickText(g, id)), h('i.mark')))) : h('div.newtrick.known', null, h('i', { style: { backgroundImage: iconUrl(id, 160) } }), h('b', null, name));
  g.ui.hush(); g.ui.top.append(e); if (first) e.style.backgroundImage = paperShape(e.offsetWidth, e.offsetHeight, 7); else (e.firstChild as HTMLElement).style.background = `${iconUrl(id, 160)} center / 62% no-repeat, ${blotShape(200, 4, '#1d1233', '#ff3d8b')} center / 100% 100% no-repeat`; g.snd.sfx('trick'); const at = first ? 'rotate(-1.5deg)' : 'rotate(4deg)';
  e.animate([{ transform: 'translate(-50%, 60px) rotate(9deg) scale(.7)', opacity: 0 }, { transform: `translate(-50%, 0) ${at}`, opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'forwards' }); await g.wait(320);
  if (first) { await g.wait(480); /* it is all there at once, so the click that would finish a line must not take it away unseen */ e.classList.add('ready'); await g.ui.next(); } else await g.ui.rest(850); // into the corner where your tricks lie during a hand
  g.snd.sfx('card_place', { vol: 0.6 }); e.animate([{ transform: `translate(-50%, 0) ${at}`, opacity: 1 }, { transform: 'translate(calc(-50% + 840px), 90px) rotate(16deg) scale(.22)', opacity: 0.2 }], { duration: 340, easing: 'ease-in', fill: 'forwards' }); await g.wait(330); e.remove();
}

/** Her handwriting, the papers and the picture of her mouth have their place on the left. Another picture that lies there is put away first. */
function clearLeft(g: Game): void { const c = g.ui.hud.querySelector<HTMLElement>('.cutin'); if (c && c.offsetLeft < 600) cutin(g, null); }

/** The directions beside a line. They start with it. When the reader is faster, the rest happens at once. */
function beside(g: Game, list: readonly Stage[] = [], o: PlayOpt, l = g.ui.lines.tell): () => void {
  let i = 0, over = false; const far = (): number => { const n = l.typing ? l.el.querySelectorAll('.c').length : 0; return n ? l.el.querySelectorAll('.c.in').length / n : 1; }; const one = async (b: Stage): Promise<void> => { if ('pose' in b) await pose(g, b.pose, over ? 0 : b.ms); else if ('fx' in b) await fx(g, b.fx, o); else if ('show' in b) cutin(g, b.show); else if ('at' in b) { if (!over) await g.dir.until(() => over || far() >= b.at); } else if ('wait' in b) { if (!over) await g.wait(b.wait); } else await inscribe(g, b); };
  void (async () => { await null; /* the pose of the line itself comes first */ while (!over && i < list.length) await one(list[i++]); })(); return () => { over = true; while (i < list.length) void one(list[i++]); g.world.slates.hurry(); };
}
/** Her inner voice and the printed rules stand where a paper is held up beside her: it goes down for them. */
export function besides(g: Game): void { const s = g.world.slates; for (const x of ['bill', 'roll', 'note'] as const) if (s.up(x)) s.away(x); }
export async function play(g: Game, beats: readonly Beat[] | null | undefined, o: PlayOpt = {}): Promise<EndingId | null> {
  const ui = g.ui, w = g.world; if (!beats) return null; const you = g.data.name ? { name: g.data.name } : undefined, soft = you && { name: small(you.name, getLang()) }; // she writes your name small, she says it with a capital
  for (let i = 0; i < beats.length; i++) {
    if (o.isOver?.()) return null;
    const b = beats[i]; if ('write' in b && (b.on === 'glass' || b.on === 'fog')) await fx(g, 'window-shut'); const done = beside(g, 'meanwhile' in b ? b.meanwhile : undefined, o, ui.lines['say' in b ? 'speech' : 'write' in b ? 'writing' : 'paper' in b ? 'paper' : 'tell']);
    if ('write' in b || 'paper' in b) clearLeft(g);
    if ('say' in b) { if (b.pose) void pose(g, b.pose); if (b.near) { clearLeft(g); closeUp(g, b.near); } humFor(g, b.pose, 1, b.say); ui.lines.speech.from = b.from ?? null; await ui.line('speech', b.say, you); if (b.near) closeUp(g, null); }
    else if ('write' in b) { const own = b.write.en === '{habit}' && g.run ? habit(g.run) : null, text = own?.text ?? b.write, v = own ? { ...soft, ...own.v } : soft; if (b.pose) void pose(g, b.pose); scribble(g, b.on); ui.put('writing', text, v); if (b.on) w.slates.write(b.on, ui.lines.writing, () => marked(text, v), { ...b, write: text, v }); else { w.slates.free(); besides(g); } const nx = beats[i + 1]; if (nx && 'fx' in nx && nx.fx === 'power-on') { await g.dir.until(() => !ui.lines.writing.typing); await g.wait(400); } else await ui.next(); }
    else if ('paper' in b) { if (b.pose) void pose(g, b.pose); besides(g); g.snd.sfx('page', { vol: 0.6 }); await ui.line('paper', b.paper); }
    else if ('tell' in b) { if (b.pose) void pose(g, b.pose); if (b.on) w.slates.leave(b.tell, w.arms.busy); await ui.line('tell', b.tell); }
    else if ('ask' in b) {
      ui.hush('tell', 'paper'); if (b.id === 'name' && o.name) { const n = await o.name(); if (g.run) g.run.words.name = n; g.data.name = n; g.store(); continue; }
      ui.fast = g.input.held.has('skip'); const k = await ui.choose(b.ask.map((c) => ({ t: c.t }))); const c = b.ask[k]; ui.hush(); if (g.run && b.id) g.run.words[b.id] = String(k); const show: (() => Promise<unknown>)[] = []; if (c.do) { const e = effects(g, c.do, show); if (e) return e; } const e = await play(g, c.then, o); if (e) return e; for (const f of show) await f();
    }
    else if ('pose' in b) { if (b.pose.body && b.pose.body !== w.lumi.body) ui.hush('speech'); /* a bubble must not hang where her mouth was */ await pose(g, b.pose, b.ms); }
    else if ('fx' in b) await fx(g, b.fx, o);
    else if ('at' in b) continue;
    else if ('wait' in b) { if (b.wait >= 900) ui.hush(); await g.wait(b.wait); }
    else if ('show' in b) cutin(g, b.show);
    else if ('do' in b) { const show: (() => Promise<unknown>)[] = [], e = effects(g, b.do, show); if (e) return e; for (const f of show) await f(); }
    else if ('if' in b) { const e = await play(g, g.run && holds(g.run, b.if) ? b.then : b.else, o); if (e) return e; }
    else await inscribe(g, b);
    done();
  }
  return null;
}

/** What a scene has done to the room, without its words: for a night that is played on after a break, or played again. `all` = also the things of the stagehand. After a break they are there already (World.kept). */
export function leaves(g: Game, beats: readonly Beat[] | null | undefined, all = false): void {
  const w = g.world, did: Fx[] = [], walk = (l: readonly Beat[] | null | undefined): void => { for (const b of l ?? []) { if ('if' in b) walk(g.run && holds(g.run, b.if) ? b.then : b.else); else if ('fx' in b) did.push(b.fx); else if ('meanwhile' in b) for (const x of b.meanwhile ?? []) if ('fx' in x) did.push(x.fx); } };
  walk(beats); if (did.includes('power-on')) { w.candle = 0; w.showBulbs = 1; g.snd.ambience('room'); } if (did.includes('stripe')) w.stripe = 1; if (all) remains(g, did);
}

/** A line during a hand. It does not stop the game: it stays long enough to be read and leaves by itself, or with `stay` when the player does the next thing. */
export function bark(g: Game, b: Bark | null, hold = 0, stay = false): void {
  if (!b) return; if (b.fx) { const f = b.fx; if (b.late) void g.dir.wait(b.late).then(() => fx(g, f)); else void fx(g, f); }
  // With cards in her hands she cannot turn her back: they would lie on it. She ducks instead, and comes up again.
  const L = g.world.lumi; if (b.pose?.body === 'turn') { void pose(g, { ...b.pose, body: 'low' }); void g.dir.wait((hold || 2.2) * 1000 + 200).then(() => { if (L.body === 'low') void pose(g, { body: 'sit' }); }); } else if (b.pose) void pose(g, b.pose);
  if (b.say) { humFor(g, b.pose, 0.8, b.say); g.ui.put('speech', b.say); g.ui.fadeAfter('speech', hold || 2.2); } else if (b.write) { g.snd.sfx('scratch', { vol: 0.4 }); g.ui.put('writing', b.write); g.world.slates.free(); g.ui.fadeAfter('writing', hold || 2.6); }
  if (stay && (b.say || b.write)) g.ui.lines[b.say ? 'speech' : 'writing'].stay = true;
}
export const lit = (g: Game): number => (g.run ? lights(g.run) : 1);
