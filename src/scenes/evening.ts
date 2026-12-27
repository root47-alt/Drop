import { evenings, eveningsAgain, quietNight, secondThought } from '../content/index.ts';
import type { EndingId, Reply, T } from '../content/types.ts';
import { clear } from '../engine/dom.ts';
import type { Key } from '../engine/input.ts';
import type { Game } from '../game.ts';
import { MAX_TRICKS, SOCKETS, apply, newRun, shop, sleepless, topUp, train, type EveningPlan, type Run } from '../game/run.ts';
import { Nav } from '../ui/nav.ts';
import { S } from '../ui/strings.ts';
import { P } from '../ui/strings_phone.ts';
import { options } from './night.ts';
import { photo, type PhotoOpt } from './photo.ts';
import { lift, play, toBlack } from './play.ts';
import { Chat } from './phone/chat.ts';
import { Desk } from './phone/desk.ts';
import { Glows, NoLights } from './phone/feeds.ts';
import { GAIN, Plans, box, moreActs, type Plan } from './phone/plans.ts';
import { Phone, ready } from './phone/shell.ts';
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
function room(g: Game, warm: boolean): void { const w = g.world, r = g.run!; g.ui.hush(); clear(g.ui.hud); clear(g.ui.top); w.clearCards(); w.outside = true; w.peek = false; w.candle = 0; w.noon = 0; w.dawn = 0; w.windowOpen = false; w.dusk = warm ? 1 : 0.4; w.showBulbs = 1; w.showTable = 1; w.look(0, 26, 1.07, true); w.setBulbs(r.bulbs, true); for (let i = 0; i < 60; i++) w.update(0.05); }

export async function evening(g: Game): Promise<EndingId | null> {
  const r = g.run!, w = g.world, day = Math.max(1, Math.min(6, r.night)), e = { ...evenings[day - 1], ...(r.again ? eveningsAgain[day] : undefined) };
  // She decides now what to train for the coming night, so that @nolights tells the truth about it. And the empty sockets are filled now, so that a bulb you add tonight is really one more.
  const part = train(r), old = r.bulbs.map((b) => ({ ...b })); topUp(r, r.night + 1); const filled = r.bulbs.map((b, i) => (old[i]?.on === b.on ? null : old[i])); const level = levelOf(r.att), face = portrait(g, level, day); room(g, true);
  const desk = new Desk(g), live = desk.live, phone = new Phone(g, live, { level: day === 6 ? Math.min(level, 3) : level, battery: BATTERY[day - 1], clock: CLOCK });
  let refused = false, end: EndingId | null = null, nav: Nav | null = null; const feed = new NoLights(g, phone, live, e, part, () => r.trust);
  const does = (x: Reply['do']): void => { apply(r, x); feed.refresh(); plans.refresh(); };
  const chat = new Chat(g, phone, live, {
    script: e, chat: e.chat, noa: e.noa, soft: day === 6, level, face, poster: day === 6 ? null : poster(g, level),
    onReply: (x) => { does(x.do); g.tally('replies'); if (day === 6 && x.kind === 'no' && secondThought) { refused = true; void chat.second(secondThought).then(() => { refused = false; }); } }, onRead: () => { does(e.onRead.do); g.tally('read'); },
    onNote: (t) => { feed.note(t); phone.notify(t, () => phone.open('nolights')); }, canPay: () => r.dust >= (e.unknown?.cost ?? 0), turn: (mine) => { if (g.input.mode !== 'keys' || !nav?.on || (mine ? nav.el && nav.el !== chat.log : nav.el && nav.open(nav.el))) return; nav.focus(mine ? chat.firstReply() : chat.log, true); }, onOffer: () => { r.dust -= e.unknown!.cost; end = e.unknown!.ending; g.snd.sfx('pay'); },
  });
  phone.add(chat); phone.add(new Glows(g, phone, live, e, face)); phone.add(feed); if (e.watt) phone.add(store(g, desk, phone, e.watt, () => plans));
  const plans = new Plans(g, live, papers(g, day, filled.filter((b) => b !== null).length), () => [g.tr(P.once), g.tr(P.before)], [], filled); desk.root.append(plans.el, phone.el); live.again(); nav = drive(g, desk, phone, chat);
  g.playMusic('phone'); g.snd.ambience('evening'); void lift(g, 500); const step = (dt: number): void => { desk.step(dt); phone.step(dt); plans.step(dt); }; g.ticks.add(step); await g.wait(260); desk.cover(); phone.enter(); plans.enter(); g.snd.sfx('page', { vol: 0.5 }); g.snd.sfx('ui_open', { delay: 120 });
  await g.dir.until(() => !!plans.chosen || !!end); nav.on = false;

  // ---------------------------------------------------------------- the decision, played in the room
  if (end) { phone.leave(); plans.go(); await toBlack(g, 700); return finish(g, desk, nav, step, end); }
  const k = plans.chosen as EveningPlan; plans.go(); desk.clear(); w.look(0, 0, 1); let props: HTMLElement[] = []; if (k === 'write') { phone.aside(); chat.late(day); phone.run(LATE[day - 1]); w.dusk = 0.25; } else { phone.leave(); props = k === 'visit' ? bus(desk.root, e.visit) : stairs(desk.root, day); } await g.wait(620);
  const x = await play(g, e[k], options(g)); if (k === 'write') r.stayed++; g.tally(k); away(props); if (x) return finish(g, desk, nav, step, x);
  // The sixth evening: you said no, and she keeps to it. The same paper still lies on the phone, in case you meant something else.
  if (refused) {
    g.ui.hush(); phone.leave(); w.dusk = 0; g.snd.music(null, undefined, 1.2); await g.wait(500); await play(g, quietNight, options(g)); g.ui.hush(); chat.once(); phone.time = '3:04'; phone.aside(0.8, true); phone.buzz(0.6); nav.on = true; await g.dir.until(() => !refused); nav.on = false; await g.wait(300); await g.dir.until(() => chat.calm); await g.wait(1500);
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
    { id: 'fix', title: P.fix, gain: () => (lit() ? P.plusDust : P.plusLight), mark: () => (lit() ? GAIN.dust() : GAIN.light()), note: () => (lit() ? g.tr(P.string) : spares ? g.tr(P.spares, { n: spares }) : null), why: P.fixWhy, warn: () => (lit() ? null : moreActs(g)), instead: true, draw: drawFix(), extra: holes(), paper: { fill: '#fff6e4', torn: 'tr', amp: 11, rule: '#b9c8e8', boil: true }, at: { x: 8, y: 764, r: -1.1, w: 806, h: 290 } },
  ];
}
/** The shop with everything that has to happen when something is sold: it flies out of the phone and into your room. */
function store(g: Game, desk: Desk, phone: Phone, line: T, plans: () => Plans): Shop {
  const r = g.run!; const s: Shop = new Shop(g, phone, desk.live, line, shop(r), (w, from) => {
    if (w.kind === 'ask') return; const gift = w.kind === 'gift' ? document.createElement('i') : null; if (gift) { gift.className = 'ph-gift'; gift.style.backgroundImage = from.style.backgroundImage; gift.style.visibility = 'hidden'; plans().el.append(gift); }
    const a = box(from), i = w.kind === 'bulb' ? r.bulbs.findIndex((b, k) => b.on && !g.world.bulbs[k].on) : r.tricks.length - 1, to = w.kind === 'gift' ? gift! : plans().target(w.kind, Math.max(0, i)); const b = box(to), z = g.stage.scale, o = box(desk.root), up = g.stage.turned; const p = (q: DOMRect): [number, number] => (up ? [(q.top + q.height / 2 - o.top) / z, (o.right - q.right + q.width / 2) / z] : [(q.left + q.width / 2 - o.left) / z, (q.top + q.height / 2 - o.top) / z]); const [ax, ay] = p(a), [bx, by] = p(b);
    const f = document.createElement('i'); f.className = 'ph-fly'; f.style.cssText = `left:${ax - 80}px;top:${ay - 80}px;width:160px;height:160px;`; f.style.backgroundImage = from.style.backgroundImage; desk.root.append(f); const fly = f.animate([{ transform: 'none' }, { transform: `translate(${(bx - ax) * 0.45}px, ${Math.min(ay, by) - ay - 90}px) rotate(160deg) scale(1.1)`, offset: 0.5 }, { transform: `translate(${bx - ax}px, ${by - ay}px) rotate(352deg) scale(.6)` }], { duration: 460, easing: 'ease-in-out' });
    fly.onfinish = () => { f.remove(); if (gift) { gift.style.visibility = ''; gift.animate([{ transform: 'scale(1.2,.8)' }, { transform: 'scale(.94,1.08)' }, { transform: 'none' }], { duration: 240 }); g.snd.sfx('tap', { rate: 0.6 }); plans().refresh(); return; } plans().refresh(); if (w.kind === 'bulb') { g.snd.sfx('bulb_on'); if (i >= 0) g.world.plug(i, w.id); desk.again(); } else g.snd.sfx('trick'); }; if (w.kind === 'bulb') g.snd.sfx('bulb_squeak', { delay: 200 });
  }); return s;
}
/** Keys, pad and taps beside the phone. The shoulder button (or N) turns to the next app; left of everything are the tabs, and up and down stay on them. */
function drive(g: Game, desk: Desk, phone: Phone, chat: Chat | null): Nav {
  const inside = (): HTMLElement | null | undefined => (phone.app === 'chat' && chat ? chat.firstReply() ?? chat.log : ['.ph-shut.can', '.ware:not(.sold)', '.ph-post', '.hit'].map((q) => phone.apps.get(phone.app)!.el.querySelector<HTMLElement>(q)).find((e) => !!e) ?? phone.tab(phone.app));
  const key = (k: Key): boolean => {
    if (k === 'note') { phone.turn(1); return true; } if (k === 'back' && phone.app !== 'chat') { phone.open('chat'); return true; } const e = nav.el; if (!e || !nav.open(e)) return false; const up = k === 'up' ? -1 : k === 'down' ? 1 : 0;
    // The three papers are a list of their own: down from the last one leads nowhere.
    if (e.matches('.ph-plan')) { if (!up) return false; const l = [...desk.root.querySelectorAll<HTMLElement>('.ph-plan')], to = l[l.indexOf(e) + up]; if (to) nav.focus(to); return true; } if (!phone.el.contains(e)) return false;
    if (e.classList.contains('ph-tab')) { if (up) { const l = [...phone.apps.keys()]; nav.focus(phone.tab(l[l.indexOf(phone.app) + up]) ?? e); return true; } if (k === 'left') return true; if (k !== 'right' && k !== 'ok') return false; nav.focus(inside()); return true; }
    // Something to read moves under the frame. Only when there is no more of it the focus goes on.
    if (e.matches('.ph-log, .ph-notes') && up) { const t = e.scrollTop, s = up < 0 ? t : e.scrollHeight - e.clientHeight - t; if (s > 4) { e.scrollTop = t + up * Math.min(s, 220); return true; } if (e.matches('.ph-log') && up > 0) { const r = chat?.firstReply(); if (r) nav.focus(r); return true; } if (up < 0 && !e.matches('.ph-log')) return true; }
    if (k === 'left' && !e.matches('.ware:not(:first-of-type), .ph-buy, .ph-face')) { nav.focus(phone.tab(phone.app)); return true; } return false;
  };
  const nav: Nav = new Nav(g, desk.root, { key, first: inside }); g.listen({ down: () => nav.on && (phone.apps.get(phone.app)?.hurry?.() ?? false) }); const end = nav.end.bind(nav), open = nav.open.bind(nav); nav.end = () => { end(); desk.end(); }; nav.open = (e) => ready(e) && open(e); return nav;
}

/** Only Watt's shop, for Insomnia. He is awake as well, but it costs. */
export async function lampShop(g: Game): Promise<void> {
  const r = g.run!; room(g, false); const desk = new Desk(g), phone = new Phone(g, desk.live, { level: levelOf(r.att), battery: 1 + ((r.night * 37) % 99), clock: '3:03' }); const line = evenings[[2, 5, 3][r.night % 3]].watt ?? evenings[1].watt!;
  const plans = new Plans(g, desk.live, [{ id: 'sleep', title: P.sleep, gain: () => ({ en: '', es: '' }), why: P.sleepWhy, draw: drawSleep(), paper: { fill: '#dcd3f7', torn: 'tr', amp: 11, boil: true }, at: { x: 14, y: r.rules.length > 2 ? 748 : r.rules.length ? 560 : 470, r: -1.6, w: 806, h: 290 } }], () => [g.tr(S.night, { n: r.night + 1 })], r.rules); const s = store(g, desk, phone, line, () => plans); phone.app = 'shop'; phone.add(s); desk.root.append(plans.el, phone.el); desk.live.again(); const nav = drive(g, desk, phone, null);
  g.playMusic('phone'); void lift(g, 400); const step = (dt: number): void => { desk.step(dt); phone.step(dt); plans.step(dt); }; g.ticks.add(step); await g.wait(160); desk.cover(); phone.enter(); plans.enter(); phone.open('shop'); await g.dir.until(() => !!plans.chosen); nav.on = false; plans.go(); phone.leave(); desk.clear(); await toBlack(g, 600); finish(g, desk, nav, step, null);
}

/** For the test tools: window.eve(3, { att: 7, trust: 4 }) goes straight to an evening, day 0 to the shop of Insomnia. */
if (import.meta.env.DEV) Object.assign(window, { eve: (day: number, o: Partial<Run> = {}) => { const g = (window as unknown as { game: Game }).game, r = day ? newRun(7, !!o.again) : sleepless(7); Object.assign(r, { night: day || 5 }, o); g.run = r; g.flow(async (x) => { x.world.black = true; x.gfx.post.fade = 1; Object.assign(window, { __eve: null }); const e = day ? await evening(x) : await lampShop(x); Object.assign(window, { __eve: e ?? 'done' }); }); } });
