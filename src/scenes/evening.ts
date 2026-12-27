import { evenings, eveningsAgain, quietNight, secondThought } from '../content/index.ts';
import type { Beat, EndingId, Reply, T } from '../content/types.ts';
import { clear, h } from '../engine/dom.ts';
import { onLang, tr } from '../engine/i18n.ts';
import type { Key } from '../engine/input.ts';
import type { Game } from '../game.ts';
import { MAX_TRICKS, SOCKETS, apply, holds, newRun, shop, sleepless, topUp, train, type Bulb, type EveningPlan, type Run } from '../game/run.ts';
import { Nav } from '../ui/nav.ts';
import { S } from '../ui/strings.ts';
import { M } from '../ui/strings_menu.ts';
import { P } from '../ui/strings_phone.ts';
import { options, skippable } from './night.ts';
import { photo, type PhotoOpt } from './photo.ts';
import { lift, play, toBlack } from './play.ts';
import { jot } from './roll.ts';
import { Chat } from './phone/chat.ts';
import { Desk } from './phone/desk.ts';
import { Glows, NoLights } from './phone/feeds.ts';
import { GAIN, Plans, box, moreActs, type Plan } from './phone/plans.ts';
import { Phone, gone, ready } from './phone/shell.ts';
import { away, bus, stairs } from './phone/props.ts';
import { Shop } from './phone/shop.ts';
import { PINK, g as grp, paint } from './phone/draw.ts';
import { coffee, drawFix, drawSleep, drawVisit, drawWrite, heartSticker, holes, kiss } from './phone/things.ts';

/**
 * The hour between two nights: your phone, the lamp shop, and one decision on torn paper.
 * Nothing here has to be done except the decision, and nothing here waits for anything else: a player in a hurry taps one paper twice.
 */
const BATTERY = [84, 71, 58, 46, 12, 100], CLOCK = '20:47', /** How long you write, in minutes: until the last bus, until half past one, until 2:40 ... */ LATE = [225, 283, 353, 265, 313, 253];
/** How far she has moved in, 0 to 5. It decides what is stuck on the phone and how close her picture is. */
export const levelOf = (att: number): number => (att < 2 ? 0 : att < 4 ? 1 : att < 6 ? 2 : att < 8 ? 3 : att < 9 ? 4 : 5);
/** A camera on one point of her. */
const at = (px: number, py: number, zoom: number, pose: PhotoOpt['pose'], tilt = 0): PhotoOpt => { const z = 1.12 * zoom; return { pose, tilt, zoom, x: (566 - px) * z, y: (430 + 90 / zoom - py) * z }; };
/** Her profile picture. Shy at first, then every evening a little nearer to the camera. There is always something in front of her mouth: a sticker, or the edge of the picture. */
export function portrait(g: Game, level: number, day: number): HTMLCanvasElement {
  const r = g.run!, o = day === 6 ? at(566, 410, 1.6, { eyes: 'calm', mouth: 'none', ant: 'calm' }) : [at(712, 452, 1.3, { eyes: 'away', mouth: 'none', ant: 'droop' }, 0.2), at(560, 420, 1.45, { eyes: 'happy', mouth: 'smile', ant: 'up' }, -0.06), at(560, 408, 1.9, { eyes: 'sly', mouth: 'smile', ant: 'up' }, 0.1), at(562, 300, 3.3, { eyes: 'happy', mouth: 'smile' }, -0.05), at(562, 336, 4.8, { eyes: 'wide', mouth: 'grin' }, 0.04), at(632, 374, 7.6, { eyes: 'wide', mouth: 'grin' })][level];
  const c = photo(g, { ...o, wear: 5 - r.wings, back: day === 6 ? [0.16, 0.11, 0.3] : [0.62, 0.16, 0.36] }, 480, 480); if (day < 6 && (level === 1 || level === 2)) paint(c.getContext('2d')!, heartSticker(PINK, 2), level === 1 ? 243 : 254, level === 1 ? 266 : 290, 0.24, level === 1 ? 0.86 : 1.06); return c;
}
/** From the third step on she is also your wallpaper: the same face in four pinks, printed by somebody who had no other colours left. Her eyes look over the edge of your answers. */
function poster(g: Game, level: number): HTMLCanvasElement | null {
  if (level < 3) return null; const c = photo(g, { ...[at(562, 292, 2.7, { eyes: 'happy', mouth: 'smile' }, -0.05), at(562, 312, 3.5, { eyes: 'wide', mouth: 'grin' }, 0.04), at(626, 356, 6.2, { eyes: 'wide', mouth: 'grin' })][level - 3], wear: 5 - g.run!.wings, back: [0.5, 0.2, 0.36] }, 620, 810), k = c.getContext('2d')!, d = k.getImageData(0, 0, 620, 810), q = d.data;
  const pinks = [[168, 30, 86], [214, 78, 134], [234, 122, 168], [250, 170, 201]]; for (let i = 0; i < q.length; i += 4) { const l = q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11, p = pinks[l < 38 ? 0 : l < 96 ? 1 : l < 158 ? 2 : 3]; q[i] = p[0]; q[i + 1] = p[1]; q[i + 2] = p[2]; } k.putImageData(d, 0, 0); return c;
}
/** Nobody is there. The sun has just gone behind the house across the street. */
function room(g: Game, warm: boolean): void { const w = g.world, r = g.run!; g.ui.hush(); clear(g.ui.hud); w.clearCards(); w.outside = true; w.peek = false; w.candle = 0; w.noon = 0; w.dawn = 0; w.windowOpen = false; w.dusk = warm ? 1 : 0.4; w.showBulbs = 1; w.showTable = 1; for (const on of ['glass', 'fog', 'table', 'square', 'book', 'bill', 'roll', 'note'] as const) w.slates.away(on); /* what she wrote last night: a day has gone over it, and the bus would drive through the words */ w.slates.budge(1766); w.look(0, 26, 1.07, true); w.setBulbs(r.bulbs, true); for (let i = 0; i < 60; i++) w.update(0.05); }

/** Two seconds of black with the time on it: the night is over, and it is not morning. Everything heavy is made ready below it. */
function card(g: Game): { over: Promise<void>; off: () => Promise<void> } {
  /* also when somebody comes straight from the title */ g.world.black = true; g.gfx.post.fade = 1; g.ui.hush(); clear(g.ui.top); const night = g.run!.night, name = h('div.name.small'), write = (): void => { name.textContent = tr(M.whereEve, { n: night }); }, off = onLang(write), c = h('div.card', null, h('div.clock', null, CLOCK), name); write(); g.ui.top.append(c); c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); g.snd.sfx('phone_buzz', { vol: 0.4 });
  return { over: g.wait(60).then(async () => { await skippable(g, 1900); }), off: async () => { c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); await g.wait(260); off(); c.remove(); } };
}
/**
 * The long night. What she writes stands on the phone, in her own hand when it is her own hand: a few big lines between all the scribbling, and each of them waits for you.
 * Everything else happens in the room as always.
 */
async function writing(g: Game, phone: Phone, chat: Chat, beats: readonly Beat[]): Promise<EndingId | null> {
  for (const b of beats) {
    if ('if' in b) { const e = await writing(g, phone, chat, (holds(g.run!, b.if) ? b.then : b.else) ?? []); if (e) return e; }
    else if ('say' in b || 'write' in b) { const own = 'write' in b, t = own ? b.write : b.say; g.ui.hush('tell'); phone.near(0.86); await chat.line(t, own); jot(own ? 'writing' : 'speech', t); await g.ui.next(); chat.went(); phone.near(0.66); }
    else { const e = await play(g, [b], options(g)); if (e) return e; }
  } return null;
}

export async function evening(g: Game): Promise<EndingId | null> {
  const r = g.run!, w = g.world, day = Math.max(1, Math.min(6, r.night)), e = { ...evenings[day - 1], ...(r.again ? eveningsAgain[day] : undefined) };
  const black = card(g); await g.wait(40);
  // She decides now what to train for the coming night, so that @nolights tells the truth about it. And the empty sockets are filled now, so that a bulb you add tonight is really one more.
  const part = train(r), old = r.bulbs.map((b) => ({ ...b })); topUp(r, r.night + 1); const filled = r.bulbs.map((b, i) => (old[i]?.on === b.on ? null : old[i])), spares = filled.filter((b) => b !== null).length;
  // The sixth night of the first week ends with your hand on the last bulb. The others were out then, whatever you had: she has put them back.
  if (day === 6 && !r.again) { let one = false; r.bulbs.forEach((b, i) => { if (!b.on) return; if (one) filled[i] = { ...(filled[i] ?? b), on: false }; one = true; }); } const level = levelOf(r.att), face = portrait(g, level, day); room(g, true);
  const desk = new Desk(g), live = desk.live, phone = new Phone(g, live, { level: day === 6 ? Math.min(level, 3) : level, battery: BATTERY[day - 1], clock: CLOCK });
  let refused = false, end: EndingId | null = null, nav: Nav | null = null; const feed = new NoLights(g, phone, live, e, part, () => r.trust);
  const does = (x: Reply['do']): void => { apply(r, x); feed.refresh(); plans.refresh(); };
  const again = (): void => { if (soon === Infinity) return; soon = Infinity; plans.light(); if (e.lights) { const t = e.lights; feed.note(t); phone.notify(t, () => phone.open('nolights')); } };
  const chat = new Chat(g, phone, live, {
    script: e, chat: e.chat, noa: e.noa, soft: day === 6, level, face, poster: day === 6 ? null : poster(g, level),
    onReply: (x) => { does(x.do); g.tally('replies'); if (day === 6 && x.kind === 'no' && secondThought) { refused = true; void chat.second(secondThought).then(() => { refused = false; }); } }, onRead: () => { does(e.onRead.do); g.tally('read'); },
    onNote: (t) => { feed.note(t); phone.notify(t, () => phone.open('nolights')); }, canPay: () => r.dust >= (e.unknown?.cost ?? 0), turn: (mine) => { if (g.input.mode !== 'keys' || !nav?.on || (mine ? nav.el && nav.el !== chat.log : nav.el && nav.open(nav.el))) return; nav.focus(mine ? chat.firstReply() : chat.log, true); }, onOffer: () => { r.dust -= e.unknown!.cost; end = e.unknown!.ending; g.snd.sfx('pay'); },
  });
  phone.add(chat); phone.add(new Glows(g, phone, live, e, face)); phone.add(feed); if (e.watt) phone.add(store(g, desk, phone, e.watt, () => plans, () => again()));
  const plans = new Plans(g, live, papers(g, day, spares), () => [g.tr(P.once), g.tr(P.before)], [], filled); desk.root.append(plans.el, phone.el); live.again(); nav = drive(g, desk, phone, chat, plans);
  // Lights that were out this morning burn again. She has done it, she says so in small letters, and it happens when the chat is quiet: soon after you have answered, or when you have looked at your answers for a while. And before you hang up another one.
  let soon = spares || day === 6 && !r.again ? 9 : Infinity; const back = (dt: number): void => { if (chat.asked && !plans.chosen && (soon -= dt * (g.ui.fast ? 12 : chat.answered && chat.calm ? 6 : 1)) <= 0) again(); };
  nav.on = false; gone(desk.root, true); await black.over; await black.off(); gone(desk.root, false); nav.on = true;
  g.playMusic('phone'); g.snd.ambience('evening'); void lift(g, 500); const step = (dt: number): void => { desk.step(dt); phone.step(dt); plans.step(dt); back(dt); }; g.ticks.add(step); await g.wait(260); desk.cover(); phone.enter(); plans.enter(); g.snd.sfx('page', { vol: 0.5 }); g.snd.sfx('ui_open', { delay: 120 });
  await g.dir.until(() => !!plans.chosen || !!end); nav.on = false;

  // ---------------------------------------------------------------- the decision, played in the room
  if (end) { phone.leave(); plans.go(); await toBlack(g, 700); return finish(g, desk, nav, step, end); }
  const k = plans.chosen as EveningPlan, full = day > 1 && r.tricks.length >= MAX_TRICKS; plans.go(); desk.clear(); w.look(0, 0, 1); let props: HTMLElement[] = []; if (k === 'write') { phone.aside(); chat.late(day); phone.run(LATE[day - 1]); w.dusk = 0.25; } else { phone.leave(); props = k === 'visit' ? bus(desk.root, e.visit, full) : stairs(desk.root, day); } await g.wait(620);
  if (full) r.flags.full = true; const x = await (k === 'write' ? writing(g, phone, chat, e[k]) : play(g, e[k], options(g))); delete r.flags.full; if (k === 'write') r.stayed++; g.tally(k); away(props); if (x) return finish(g, desk, nav, step, x);
  // The sixth evening: you said no, and she keeps to it. The same paper still lies on the phone, in case you meant something else.
  if (refused) {
    g.ui.hush(); phone.leave(); w.dusk = 0; g.snd.music(null, undefined, 1.2); await g.wait(500); await play(g, quietNight, options(g)); g.ui.hush(); chat.once(); phone.time = '3:04'; phone.aside(true); phone.buzz(0.6); nav.on = true; await g.dir.until(() => !refused); nav.on = false; await g.wait(300); await g.dir.until(() => chat.calm); await g.wait(1500);
  }
  g.ui.hush(); phone.leave(); await toBlack(g, 700); return finish(g, desk, nav, step, null);
}
function finish(g: Game, desk: Desk, nav: Nav, step: (dt: number) => void, e: EndingId | null): EndingId | null { g.ticks.delete(step); nav.end(); desk.end(); g.world.dusk = 0; g.world.look(0, 0, 1, true); g.ui.hush(); return e; }

/** The three papers of the week. What stands on them is what happens, also when your pockets or the sockets are full. */
function papers(g: Game, day: number, /** Bulbs that you have put in anyway, because sockets were empty. */ spares: number): Plan[] {
  const r = g.run!, full = (): boolean => r.tricks.length >= MAX_TRICKS, lit = (): boolean => r.bulbs.length >= SOCKETS && r.bulbs.every((b) => b.on), /* A moon lamp takes a socket too, although it is not one of your lights. */ gain = (): T => (day === 1 || full() ? P.plusDust : P.plusTrick), mark = (): string => (day === 1 || full() ? GAIN.dust() : GAIN.trick()), note = (): string | null => (day > 1 && full() ? g.tr(P.pockets) : null);
  return [
    { id: 'write', title: P.write, gain, mark, note, why: P.writeWhy, warn: () => (r.stayed >= 3 ? g.tr(P.tired) : null), draw: drawWrite(), extra: r.stayed >= 3 ? '' : grp(kiss('#ff5a92', 3), 'translate(404 226) rotate(-9) scale(.8)'), paper: { fill: '#ffd3e2', torn: 'br', amp: 11, boil: true }, at: { x: 14, y: 214, r: -1.8, w: 806, h: 288 } },
    { id: 'visit', title: P.visit, gain, mark, note, why: P.visitWhy, draw: drawVisit(), left: true, extra: coffee(), paper: { fill: '#fff0bf', torn: 'tl', amp: 11, grid: '#e6cf8c', boil: true }, at: { x: 34, y: 484, r: 1.4, w: 812, h: 290 } },
    { id: 'fix', title: P.fix, gain: () => (lit() ? P.plusDust : P.plusLight), mark: () => (lit() ? GAIN.dust() : GAIN.light()), note: (waiting) => (lit() ? g.tr(P.string) : spares && waiting ? g.tr(P.spares, { n: Math.min(spares, waiting) }) : null) /* once they burn they are yours, and the sum is right without them */, why: P.fixWhy, warn: () => (lit() ? null : moreActs(g)), instead: true, draw: drawFix(), extra: holes(), paper: { fill: '#fff6e4', torn: 'tr', amp: 11, rule: '#b9c8e8', boil: true }, at: { x: 8, y: 764, r: -1.1, w: 806, h: 290 } },
  ];
}
/** The shop with everything that has to happen when something is sold: it flies out of the phone and into your room. */
function store(g: Game, desk: Desk, phone: Phone, line: T, plans: () => Plans, /** The sockets that have been filled light up first. */ before?: () => void): Shop {
  const r = g.run!; const s: Shop = new Shop(g, phone, desk.live, line, shop(r), (w, from) => {
    if (w.kind === 'ask') return; if (w.kind === 'bulb') before?.(); const gift = w.kind === 'gift' ? document.createElement('i') : null; if (gift) { gift.className = 'ph-gift'; gift.style.backgroundImage = from.style.backgroundImage; gift.style.visibility = 'hidden'; plans().el.append(gift); }
    const a = box(from), i = w.kind === 'bulb' ? r.bulbs.findIndex((b, k) => b.on && !g.world.bulbs[k].on) : r.tricks.length - 1, to = w.kind === 'gift' ? gift! : plans().target(w.kind, Math.max(0, i)); const b = box(to), z = g.stage.scale, o = box(desk.root), up = g.stage.turned; const p = (q: DOMRect): [number, number] => (up ? [(q.top + q.height / 2 - o.top) / z, (o.right - q.right + q.width / 2) / z] : [(q.left + q.width / 2 - o.left) / z, (q.top + q.height / 2 - o.top) / z]); const [ax, ay] = p(a), [bx, by] = p(b);
    const f = document.createElement('i'); f.className = 'ph-fly'; f.style.cssText = `left:${ax - 80}px;top:${ay - 80}px;width:160px;height:160px;`; f.style.backgroundImage = from.style.backgroundImage; desk.root.append(f); const fly = f.animate([{ transform: 'none' }, { transform: `translate(${(bx - ax) * 0.45}px, ${Math.min(ay, by) - ay - 90}px) rotate(160deg) scale(1.1)`, offset: 0.5 }, { transform: `translate(${bx - ax}px, ${by - ay}px) rotate(352deg) scale(.6)` }], { duration: 460, easing: 'ease-in-out' });
    fly.onfinish = () => { f.remove(); if (gift) { gift.style.visibility = ''; gift.animate([{ transform: 'scale(1.2,.8)' }, { transform: 'scale(.94,1.08)' }, { transform: 'none' }], { duration: 240 }); g.snd.sfx('tap', { rate: 0.6 }); plans().refresh(); return; } plans().refresh(); if (w.kind === 'bulb') { g.snd.sfx('bulb_on'); if (i >= 0) g.world.plug(i, w.id); desk.again(); } else g.snd.sfx('trick'); }; if (w.kind === 'bulb') g.snd.sfx('bulb_squeak', { delay: 200 });
  }); return s;
}
/**
 * Keys, pad and taps beside the phone. Q and E, the shoulders of a pad or Tab turn to the next app, as in every book of this game, and Back leads to her chat.
 * On the phone: left of everything are the tabs, and up and down stay on them. Beside it: your lights, your pockets and the papers, one below the other. Left from there is the phone again.
 */
function drive(g: Game, desk: Desk, phone: Phone, chat: Chat | null, plans: Plans): Nav {
  const inside = (): HTMLElement | null | undefined => (phone.app === 'chat' && chat ? chat.start : ['.ware:not(.sold)', '.ph-post', '.hit'].map((q) => phone.apps.get(phone.app)!.el.querySelector<HTMLElement>(q)).find((e) => !!e) ?? phone.tab(phone.app));
  let tall = false; const key = (k: Key): boolean => {
    tall = k === 'up' || k === 'down'; if (k === 'back') { /* from a paper to the phone, from another app or person to her chat, and there it ends */ const on = !!nav.el && phone.el.contains(nav.el), away = phone.app !== 'chat' && !!chat; if (away) phone.open('chat'); if (away || chat?.home() || !on) nav.focus(inside(), true); else nav.nod(-12, 0); return true; }
    const e = nav.el; if (!e || !nav.open(e) || !phone.el.contains(e)) return false; const up = k === 'up' ? -1 : k === 'down' ? 1 : 0;
    if (k === 'ok' && e.matches('.ph-face')) { e.click(); nav.focus(inside(), true); return true; }
    // OK on something to read: it is written faster, or there is something to answer, or there is nothing more.
    if (k === 'ok' && e.matches('.ph-log, .ph-notes')) { if (phone.apps.get(phone.app)?.hurry?.()) return true; const r = phone.app === 'chat' ? chat?.firstReply() : null; if (r) nav.focus(r); else nav.nod(0, 9); return true; }
    if (e.classList.contains('ph-tab')) { if (up) { const l = [...phone.apps.keys()], to = phone.tab(l[l.indexOf(phone.app) + up]); if (to) nav.focus(to); else nav.nod(0, up * 9); return true; } if (k === 'left') { nav.nod(-12, 0); return true; } if (k !== 'right' && k !== 'ok') return false; nav.focus(inside()); return true; }
    // Something to read moves under the frame. Only when there is no more of it the focus goes on.
    if (e.matches('.ph-log, .ph-notes') && up) { const t = e.scrollTop, s = up < 0 ? t : e.scrollHeight - e.clientHeight - t; if (s > 4) { e.scrollTop = t + up * Math.min(s, 220); return true; } if (e.matches('.ph-log') && up > 0) { const r = chat?.firstReply(); if (r) nav.focus(r); else nav.nod(0, 9); return true; } if (up < 0 && !e.matches('.ph-log')) { nav.nod(0, -9); return true; } } return false;
  };
  const nav: Nav = new Nav(g, desk.root, { key, first: inside, rows: () => plans.rows(), edge: (k) => { if (k !== 'left' || !nav.el) return false; nav.focus(phone.el.contains(nav.el) ? phone.tab(phone.app) : inside()); return true; }, turn: (d) => { const tab = !!nav.el?.classList.contains('ph-tab'); phone.turn(d); /* also from the papers and bulbs: whoever turns the pages of the phone means the phone */ nav.focus(tab ? phone.tab(phone.app) : inside(), true); } });
  const off = g.listen({ down: (p) => { phone.poke(p); return nav.on && (phone.apps.get(phone.app)?.hurry?.() ?? false); } }), end = nav.end.bind(nav), open = nav.open.bind(nav), list = nav.list.bind(nav); nav.end = () => { off(); end(); desk.end(); }; nav.open = (e) => ready(e) && open(e);
  /** Messages that all fit on the glass need no stop of their own while an answer is open: from the first answer up you want to go to the faces. */
  const idle = (x: HTMLElement): boolean => x.matches('.ph-log') && x !== nav.el && !!chat?.firstReply() && x.scrollHeight - x.clientHeight < 5;
  /* Up and down never lead off the phone, and its tabs are only reached over the left edge: always the one that is open. */ nav.list = () => { const e = nav.el; return e && phone.el.contains(e) && !e.matches('.ph-tab') ? list().filter((x) => !x.matches('.ph-tab') && !idle(x) && (!tall || phone.el.contains(x))) : list(); }; return nav;
}

/** Only Watt's shop, for Insomnia. He is awake as well, but it costs. */
export async function lampShop(g: Game): Promise<void> {
  const r = g.run!; g.world.black = true; g.gfx.post.fade = 1; clear(g.ui.top); room(g, false); const desk = new Desk(g), phone = new Phone(g, desk.live, { level: levelOf(r.att), battery: 1 + ((r.night * 37) % 99), clock: '3:03' }); const line = evenings[[2, 5, 3][r.night % 3]].watt ?? evenings[1].watt!;
  const plans = new Plans(g, desk.live, [{ id: 'sleep', title: P.sleep, gain: () => ({ en: '', es: '' }), why: P.sleepWhy, draw: drawSleep(), paper: { fill: '#dcd3f7', torn: 'tr', amp: 11, boil: true }, at: { x: 14, y: r.rules.length > 2 ? 748 : r.rules.length ? 560 : 470, r: -1.6, w: 806, h: 290 } }], () => [g.tr(S.night, { n: r.night + 1 })], r.rules); const s = store(g, desk, phone, line, () => plans); phone.app = 'shop'; phone.add(s); desk.root.append(plans.el, phone.el); desk.live.again(); const nav = drive(g, desk, phone, null, plans);
  g.playMusic('phone'); void lift(g, 400); const step = (dt: number): void => { desk.step(dt); phone.step(dt); plans.step(dt); }; g.ticks.add(step); await g.wait(160); desk.cover(); phone.enter(); plans.enter(); phone.open('shop'); await g.dir.until(() => !!plans.chosen); nav.on = false; plans.go(); phone.leave(); desk.clear(); await toBlack(g, 600); finish(g, desk, nav, step, null);
}

/** For the test tools: window.eve(3, { att: 7, trust: 4 }) goes straight to an evening, day 0 to the shop of Insomnia. */
if (import.meta.env.DEV) Object.assign(window, { eve: (day: number, o: Partial<Run> = {}) => { const g = (window as unknown as { game: Game }).game, r = day ? newRun(7, !!o.again) : sleepless(7); Object.assign(r, { night: day || 5 }, o); g.run = r; g.flow(async (x) => { x.world.black = true; x.gfx.post.fade = 1; Object.assign(window, { __eve: null }); const e = day ? await evening(x) : await lampShop(x); Object.assign(window, { __eve: e ?? 'done' }); }); } });
