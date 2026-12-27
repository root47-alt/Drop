import { nights } from '../../content/index.ts';
import { SIGNED } from '../../content/night0.ts';
import type { Beat, EndingId } from '../../content/types.ts';
import { SYMBOLS } from '../../game/duel.ts';
import { falseCredits } from '../credits.ts';
import { PRESETS } from '../draw.ts';
import { pose } from '../play.ts';
import { damp, inOutCubic, inOutQuad, lerp, outBack, outCubic, smooth } from '../../engine/ease.ts';
import { h } from '../../engine/dom.ts';
import { getLang, type T } from '../../engine/i18n.ts';
import { spaceless, words } from '../../engine/words.ts';
import { data, group, sheetBack, svg } from '../../ui/scrap.ts';
import { E } from '../../ui/strings_ending.ts';
import { misted, quilted, tin } from './bed.ts';
import { LEH, LEW, NBH, NBW, hangs, idcard, leg, notebook, type Zapper } from './buzz.ts';
import { cast } from './ink.ts';
import { calendar, leaf, note, rack } from './props.ts';
import { across, type Across } from './across.ts';
import { handset, knobs } from './handset.ts';
import { Silk, kneeLine, knees } from './silk.ts';
import { PLH6, PLW6, VH, VW, caseBack, caseFront, lamp6, pinned, plate6 } from './vitrine.ts';
import { bubble } from '../phone/shell.ts';
import { BENH, BENW, COUNTER, DUSTH, DUSTW, TILLH, TILLW, WATH, WATW, bench, cardigan, counterTop, ding, dustJar, gluedWing, lampWall, needle, till, wattHand } from './watts.ts';
import { noteDown, yourHand } from './awake.ts';
import { STH, STW, arriving, coffee, led } from './minute.ts';
import { FLH, FLW, LIH, LIW, flight, landing3, landing5, lift, street, type Lift } from './stairs.ts';
import { MOONLIGHT, embers, front, plate, steam, toast, toaster, under } from './kitchen.ts';
import { biro, click, pen, told, type Biro } from './pen.ts';
import { DH, DW, DX, DY, HALL_H, boot, boots, chain, door, hallSheet, slipped, stairwell, toes, umbrella, underDoor } from './hall.ts';
import { photo } from '../photo.ts';
import { Prop, bake, type Panel, type Stage } from './stage.ts';

/**
 * How each of the 14 endings is staged. The words are in src/content/endings.ts and stay there: a cue is found by the first words of a line (in English), by 'fx:window', 'pose:gone', 'wait' or 'ask:first option'.
 * '#2' means the second time, '>' in front means after the beat instead of before it. A cue that returns true has played the beat itself.
 * tests/endings.test.ts checks that every key still belongs to a line, so that a rewritten text cannot lose its picture without anybody noticing.
 */
export type Cue = (s: Stage, b: Beat) => unknown;
export interface Show { /** Starts in the dark with a new room. Without it the scene goes on from the last hand. */ cut?: boolean; enter?: (s: Stage) => unknown; cues: Record<string, Cue>; /** She asks for your name. `ask` opens the letters. */ named?: (s: Stage, ask: () => Promise<string>) => Promise<string>; /** Right after an answer was picked. */ picked?: (s: Stage, first: string, answer: string) => unknown; /** After the last line. */ leave?: (s: Stage) => unknown; /** The room behind the picture. Also where a skipped scene ends. */ rest: (s: Stage) => void }
/** What is heard under the picture: a piece of music and the air of the room. LIGHTS OUT has its light back and the night goes on. The music of WINNER was cut off, and nobody mentions it. */
export const UNDER: Record<EndingId, readonly [tune: string | null, air: string]> = { goodnight: ['gone', 'room'], lightsout: [null, 'room'], wrapped: ['gone', 'room'], window: ['gone', 'room'], threadbare: ['gone', 'room'], specimen: ['gone', 'room'], bzzt: ['gone', 'room'], sleep: ['gone', 'evening'], winner: [null, 'room'], onemore: ['last', 'room'], stairs: ['gone', 'dawn'], moonrise: ['moonrise', 'day'], knock: ['knock', 'day'], oldmaids: ['gone', 'room'] };
const done = (): true => true;
/** Follows a value slowly. */
const follow = (s: Stage, f: (v: number, t: number) => void, start = 0, secs = 0.14): { to: number } => { const o = { to: start }; let v = start, t = 0; s.tick((dt) => { t += dt; v = damp(v, o.to, secs, dt); f(v, t); }); f(v, 0); return o; };

// ================================================================ 1 GOOD NIGHT: what you see from under a blanket
const goodnight: Show = {
  cut: true,
  enter: async (s) => {
    const [a, b] = await Promise.all([quilted('top'), quilted('low')]); if (s.over) return; s.room({ bulbs: 1, peek: { eyes: 'wide', mouth: 'smile', ant: 'up', wings: 'open' } }); s.w.look(0, -36, 1.1, true); const up = s.put(a, {}, 'en-up'), low = s.put(b, {}, 'en-low'); let beat = 0;
    // 0 is shut, 1 as far as you dare. You breathe a little too well.
    gap = follow(s, (v, t) => { const b = Math.sin(t * 1.25) * 17 * Math.min(1, v * 3); up.set({ y: lerp(541, 9, v) - b, r: -0.6 }); low.set({ y: lerp(629, 1019, v) + b, r: 0.5 }); if (Math.floor((t * 1.25) / 6.283) !== beat) { beat = Math.floor((t * 1.25) / 6.283); s.g.snd.sfx('wind', { vol: 0.16, rate: 0.62 }); } }, 0, 0.16);
  },
  cues: {
    'fx:black': done, 'Under the blanket': (s) => { void s.lift(500); gap.to = 0.52; }, 'Somebody in there': (s) => { gap.to = 0.74; s.L.pose({ eyes: 'sly', ant: 'twitch' }); }, 'Good night, GORGEOUS': (s) => { s.L.pose({ eyes: 'happy', ant: 'up' }); s.L.nod(0.6); },
    'You say "you too"': (s) => { gap.to = 0; s.g.snd.sfx('press', { vol: 0.5 }); s.w.shake(0.1); s.L.pose({ eyes: 'wide' }); void s.g.wait(1500).then(() => { gap.to = 0.34; }); }, 'fx:wind': (s) => { gap.to = 0.8; s.L.pose({ eyes: 'closed' }); s.w.peek = false; s.w.flight = 4.6; s.w.fly = 0; s.g.snd.sfx('wing_flap', { vol: 0.5 }); },
  },
  leave: (s) => s.g.wait(500), rest: (s) => s.room({ bulbs: 1 }),
};
let gap = { to: 0 };

// ================================================================ 2 LIGHTS OUT: uncanny, then gentle
let quilt2: Promise<HTMLCanvasElement>;
const lightsout: Show = {
  enter: async (s) => {
    const { g, w, L } = s; w.windowOpen = false; quilt2 = g.wait(2600).then(() => quilted('knees')); const i = Math.max(0, w.bulbs.findIndex((b) => b.there)); L.pose({ body: 'sit', eyes: 'sly', mouth: 'grin', ant: 'right', wings: 'open' }); w.plug(i, 'warm'); w.flicker(0.8); g.snd.sfx('bulb_flicker'); g.snd.hum('proud'); g.ui.put('speech', E.cut); await g.wait(120); await s.typed(); g.snd.sfx('power_down'); w.snuff(i, false); g.ui.hush(); L.talk = 0; g.snd.music(null, undefined, 0.1); g.snd.ambience('dark'); s.dark(); await g.wait(500);
  },
  cues: {
    'fx:black': done, 'fx:silence': done, 'pose:sit': (s) => { s.w.look(0, -40, 1.12); },
    'There is only the moon': (s) => { s.g.playMusic('gone', 3); s.w.moon = 1; void s.tween(3600, (k) => { s.w.dusk = MOONLIT * k; }); s.L.wear = 0; s.L.pose({ wings: 'open', ant: 'calm' }); s.L.pop(); s.w.dust(16); },
    // The cards go into the tin one after the other, and the lid makes hardly any noise.
    'She puts the cards back': async (s) => {
      const t = tin(), inside = t.children[1] as HTMLElement, lid = t.children[3] as HTMLElement, p = s.put(t, { x: 2160, y: 866, k: 0.86 }, 'en-moonlit'); lid.style.transform = 'translate(150px, -176px) rotate(24deg)'; s.L.pose({ body: 'lean', eyes: 'calm', wings: 'calm' }); s.L.gaze = { x: 0.9, y: 0.4 }; void p.to({ x: 1722 }, 420, outCubic);
      void (async () => {
        await s.g.wait(380); for (let i = 0; i < 4 && !s.over; i++) { const c = s.put(h('img.en-card', { src: 'art/cards/back.webp', alt: '' }), { x: 1010, y: 720, k: 0.5, r: -14 }); s.g.snd.sfx('card_take', { vol: 0.22, rate: 0.9 }); void c.to({ x: 1708 + 9 * (i % 2), y: 640, k: 0.62, r: 8 }, 300, outCubic).then(() => { c.el.remove(); if (s.over) return; const e = h('img', { src: 'art/cards/back.webp', alt: '' }); inside.append(e); void s.tween(180, (k) => { e.style.transform = `translate(${(i % 2) * 8}px, ${(-60 + 226 * k + i * 4).toFixed(1)}px) rotate(${(8 - 5 * k).toFixed(1)}deg)`; }).then(() => { s.g.snd.sfx('card_place', { vol: 0.14, rate: 0.9 }); }); }); await s.g.wait(210); }
        await s.g.wait(520); if (s.over) return; await s.tween(420, (k) => { lid.style.transform = `translate(${(150 * (1 - k)).toFixed(1)}px, ${(-176 * (1 - k) - 26 * Math.sin(k * Math.PI)).toFixed(1)}px) rotate(${(24 * (1 - k)).toFixed(1)}deg)`; }, inOutQuad); s.g.snd.sfx('tap', { vol: 0.16, rate: 0.7 }); s.L.gaze = null; s.L.nod(0.5);
        const bed = await quilt2; if (s.over) return; const q = s.put(bed, { y: 1500 }, 'en-moonlit'); s.g.snd.sfx('page', { vol: 0.35, rate: 0.6 }); void q.to({ y: 1075 }, 1500, outCubic);
      })();
    },
    'pose:turn': (s) => { s.w.look(0, 0, 1); }, 'fx:window': (s) => { s.L.aside.x.to = 120; },
  },
  // You have found the switch.
  leave: async (s) => { const { g, w, L } = s; g.snd.sfx('press'); await g.wait(180); g.snd.music(null, undefined, 0.2); const r = g.run?.bulbs ?? []; w.dusk = w.moon = 0; w.setBulbs(r.map((b, i) => ({ ...b, on: i < 2 })), false); g.snd.sfx('bulb_on'); g.snd.ambience('room'); s.flash(0.7, [1, 0.93, 0.8], 700); w.flicker(0.5); L.jump(1); L.pose({ body: 'turn', ant: 'up', wings: 'open' }); L.wear = 5 - (g.run?.wings ?? 5); await g.wait(900); },
  rest: (s) => { s.room({ bulbs: 2, open: true, her: { body: 'turn', ant: 'up', wings: 'open' } }); },
};

// ================================================================ 3 WRAPPED UP: seen from inside
let silk3: Silk, lap3: Prop, phone3: Prop | null = null;
/** 0 is your knees, 1 the corners, 2 your arms, 3 nearly everything. */
const wind = (s: Stage, turn: 0 | 1 | 2 | 3): void => { const ms = silk3.lay(turn); for (let t = 0, i = 0; t < ms - 200; t += 300, i++) void s.g.wait(t).then(() => { if (!s.over) s.g.snd.sfx('scratch', { vol: 0.42 - i * 0.03, rate: 1.4 + 0.2 * (i % 3) }); }); if (turn) void s.g.wait(ms).then(() => { if (!s.over) silk3.frame.animate([{ transform: 'scale(1.03)' }, { transform: 'scale(.985)' }, {}], { duration: 420, easing: 'ease-out' }); }); };
const wrapped: Show = {
  cut: true, enter: async (s) => {
    s.room({ her: { body: 'lean', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'calm' } }); s.dark(); silk3 = new Silk(); await silk3.ready(); phone3 = null; s.tick((dt) => silk3.tick(dt)); s.put(h('div.en-cocoon', null, silk3.frame)); const e = h('div.en-lap', null, h('i', { html: knees() }), silk3.lap, h('i', { html: kneeLine() })); lap3 = s.put(e, { x: 960, y: 1400 }); s.box.prepend(lap3.el); void s.lift(600);
  },
  cues: {
    'It starts with your feet': (s) => { void lap3.to({ y: 1030 }, 900, outCubic); void s.g.wait(500).then(() => { if (!s.over) wind(s, 0); }); }, "It's only a LITTLE": (s) => { s.w.look(0, 60, 1.05); void s.said(0.7).then(() => lap3.to({ y: 950 }, 420)); }, 'She hums while she works': (s) => { s.g.playMusic('gone', 5); wind(s, 1); s.L.flutter(0.9); void s.tween(2600, (k) => { s.L.aside.x.to = Math.sin(k * 12.5) * 210 * (1 - k); }); }, 'I spent a whole WINTER': (s) => { s.w.look(0, -20, 1.06); s.L.aside.x.to = 0; void s.said(0.8).then(() => { if (!s.over) wind(s, 2); }); },
    'Your phone rings': (s) => { const { el, screen } = handset('noa', s.g.tr(E.noa), h('img', { src: 'art/av/noa.webp', alt: '' })); screen.classList.add('en-call'); screen.append(h('i.en-knobs', { html: knobs() })); phone3 = s.drop(el, { x: 1530, y: 1500, r: 24 }, { x: 1452, y: 600, r: 9, k: 0.6 }, 420, 'en-buzz'); s.box.prepend(phone3.el); for (const ms of [0, 900, 1800, 2700]) void s.g.wait(ms).then(() => { if (!s.over) s.g.snd.sfx('phone_buzz'); }); },
    "Nod if it's too tight": (s) => { void phone3?.out({ y: 1500, r: 30 }, 700); wind(s, 3); s.w.look(0, -46, 1.16); void lap3.to({ y: 1010 }, 700, outCubic); },
  },
  leave: async (s) => { s.L.blush = 0.7; s.L.nod(0.7); s.g.snd.hum('happy', { vol: 0.7 }); await s.g.wait(1100); }, rest: (s) => s.room({ her: { body: 'sit', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' } }),
};

// ================================================================ 4 SOMEONE ELSE'S WINDOW
const other: Show = {
  cut: true, enter: (s) => { s.room(); time = s.clock('3:04', { x: 960, y: 716, k: 1.25, r: -2 }); void s.lift(900); /* The house is painted while you look at the clock. */ over9 = s.g.wait(1300).then(() => across(s.g)); },
  cues: {
    'pose:gone': done, 'It is 3:04. Then': (s) => { void s.typed().then(() => s.g.wait(500)).then(() => time.time('3:05')); }, 'You check that': (s) => { void time.out({ y: 900 }); s.w.look(0, -70, 1.14); s.w.blow(); },
    'There is a light on across': async (s) => {
      s.g.playMusic('gone', 5); const a = await over9; if (s.over) return; house9 = a; const p = s.panel(a.el, 1240, 800, { x: 960, y: -500, r: 3 }); street9 = p; eye9 = [770, 470, 0.83]; frame9(); void p.to({ y: 430, r: -1.4 }, 520); s.g.snd.sfx('page', { rate: 0.8 });
      let t = 0; s.tick((dt) => { t += dt; /* Nobody can hold that many still. */ const q = Math.floor(t * 5); a.them(((q * 7) % 3) - 1, (((q * 5) % 4) - 1.5) * 0.28); }); void s.g.wait(1500).then(() => glide(s, [640, 452, 2.15], 2600));
    },
    'Across the table from them': (s) => { void glide(s, [900, 500, 1.85], 2000); void s.said(0.62).then(() => { if (s.over) return; house9.speak(); s.g.snd.sfx('ui_type', { vol: 0.4, rate: 0.7 }); }); void s.said(1).then(async () => { if (s.over) return; house9.answer(true); s.g.snd.hum('happy', { vol: 0.22, rate: 1.05 }); for (const k of [0.45, 1, 0.7, 1]) { house9.dim(k); await s.g.wait(110); } }); },
    // From here on it is a small light in a big dark house again.
    'She has her back to the moon': (s) => { house9.answer(false); void glide(s, [770, 470, 0.83], 3000, inOutQuad); void s.tween(3600, (k) => house9.dim(1 - 0.5 * k)); },
    'You still have her ID': (s) => { void street9.out({ y: -520, r: -6 }, 360); const p = s.id({ x: 1500, y: 1340, r: 40, k: 1.12 }); void p.to({ x: 960, y: 470, r: -5 }, 460); s.g.snd.sfx('card_place'); },
  },
  leave: (s) => s.g.wait(300), rest: (s) => s.room({ open: true }),
};
let time: ReturnType<Stage['clock']>, street9: Panel, over9: Promise<Across>, house9: Across;
/** What the panel shows of the house: middle and size. */
let eye9: [number, number, number] = [770, 470, 0.83], run9 = 0;
const frame9 = (): void => house9.look(...eye9, 1240, 800);
const glide = (s: Stage, to: [number, number, number], ms: number, ease = inOutCubic): Promise<void> => { const a = eye9, me = ++run9; /* Going closer means multiplying: that way it feels even. */ return s.tween(ms, (t) => { if (me !== run9) return; const k = a[2] * (to[2] / a[2]) ** t, u = a[2] === to[2] ? t : (1 / a[2] - 1 / k) / (1 / a[2] - 1 / to[2]); eye9 = [lerp(a[0], to[0], u), lerp(a[1], to[1], u), k]; frame9(); }, ease); };

// ================================================================ 5 THREADBARE
/** Everything for the shop is painted while the calendar is still on the screen. */
let shop5: Promise<HTMLCanvasElement>, wool5: ReturnType<typeof cardigan>, bell5: Prop;
const tap5 = async (s: Stage): Promise<void> => { for (let i = 0; i < 2; i++) { s.g.snd.sfx('bell', { vol: 0.7, rate: 1.3 + i * 0.05 }); void bell5.to({ y: 874, r: i ? -3 : 3 }, 70).then(() => bell5.to({ y: 868, r: 0 }, 180, outBack)); await s.g.wait(260); if (s.over) return; } };
const threadbare: Show = {
  cut: true, enter: (s) => { s.room({ wear: 5, her: { body: 'sit', eyes: 'away', mouth: 'grin', ant: 'droop', wings: 'droop' } }); void s.lift(600); shop5 = s.g.wait(500).then(lampWall); wool5 = shop5.then(() => cardigan()); },
  cues: {
    'Thursday comes': (s) => { const page = (): Prop => s.put(h('div.en-cal', null, h('i', { html: calendar() }), h('b', null, s.g.tr(E.thursday))), { x: 1560, y: 400, r: 4 }); page(); const top = page(); top.set({ y: -300 }); void top.to({ y: 400 }, 360); s.g.snd.sfx('page'); void s.typed().then(() => s.g.wait(260)).then(() => { s.g.snd.sfx('page', { rate: 1.3 }); void top.out({ x: 1840, y: 900, r: 62 }, 620); s.L.pose({ eyes: 'sad' }); }); },
    'There is somebody new': async (s) => {
      s.clear(); s.box.replaceChildren(); await Promise.all([shop5.then((c) => s.scenery(c)), wool5.then((c) => s.clothes(c)), s.board(data(counterTop()), ...COUNTER)]); if (s.over) return; s.w.showTable = 1; s.w.showBulbs = 0; s.w.setBulbs([], true); s.w.dusk = s.w.dawn = s.w.candle = 0; s.w.noon = 1; s.w.cut(); s.L.wear = 5; s.L.pose({ body: 'sit', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'droop' }); s.L.snap(); s.g.snd.sfx('bell'); s.g.playMusic('gone', 2.5);
      s.put(await bake(data(till()), TILLW, TILLH, 1.2), { x: 190, y: 700, k: 0.94 }); s.put(await bake(data(dustJar()), DUSTW, DUSTH, 1.2), { x: 1760, y: 800, k: 0.86 }); bell5 = s.put(ding(), { x: 1540, y: 868, k: 0.94 });
      const tag = s.put(h('div.en-tag', { style: { backgroundImage: sheetBack(236, 92, { seed: 5, line: 5, drop: 6, flecks: 0 }) } }, h('i', { html: needle() }), h('b', null, s.g.tr(E.trainee))), { x: 700, y: 760, r: 6, k: 0.86 }); s.tick(() => { const [x, y] = s.L.at(s.w.lumiCam, 742, 566); tag.set({ x, y }); }); void s.lift(700);
      // A new girl who has been told to be friendly: she rings for herself.
      void s.said(0.6).then(() => s.g.wait(200)).then(() => { if (s.over) return; s.L.pose({ eyes: 'happy', ant: 'up' }); void tap5(s); });
    },
    'I get a LUNCH break': (s) => { s.w.look(0, -20, 1.05); s.L.gaze = { x: 0.7, y: -0.9 }; void s.typed().then(() => { s.L.gaze = null; }); },
    'Behind her Watt has': async (s) => { const wing = await gluedWing(), p = s.panel(await bake(data(bench()), BENW, BENH, 1.1), BENW, BENH, { x: 2620, y: 452, r: 6 }); wing5 = s.put(wing); const hand = s.put(await bake(data(wattHand()), WATW, WATH, 1), {}, 'en-watt'); p.inner.append(wing5.el, hand.el); wing5.set({ x: 640, y: 474, r: -2, k: 0.8 }); bench5 = p; void p.to({ x: 980, r: -1.6 }, 460); s.g.snd.sfx('page', { rate: 0.8 }); /* The tip of the brush is in the lower left corner of the picture of the hand. */ const K = 0.66, tip = (x: number, y: number, r: number): void => { hand.set({ x: x + (WATW / 2 - 44) * K, y: y + (WATH / 2 - 520) * K, r, k: K }); }; let t = 0; tip(702, 486, 0); s.tick((dt) => { t += dt; const q = t % 4.2, on = q < 2.6, m = on ? 0 : Math.sin(((q - 2.6) / 1.6) * Math.PI); tip(702 + (on ? Math.sin(t * 7) * 22 : 40 * m), 486 + (on ? Math.cos(t * 7) * 7 - Math.sin(t * 7) * 12 : -50 * m), on ? Math.sin(t * 7) * 1.6 : 5 * m); }); },
    '"Fourteen years,"': (s) => { void bench5.to({ k: 1.24, x: 930, y: 452, r: -0.6 }, 3000, inOutQuad); void wing5.to({ r: 0.5, k: 0.83 }, 3000, inOutQuad); s.g.snd.hum('hmm', { vol: 0.4, rate: 0.6 }); },
  },
  leave: async (s) => { await s.g.wait(400); await s.tween(300, (k) => { s.g.gfx.post.fade = k; }); s.box.replaceChildren(); s.home(); s.undress(); s.w.board = null; s.dark(); threadbare.rest(s); await s.lift(300); }, rest: (s) => s.room({ wear: 5, her: { eyes: 'happy', mouth: 'smile', ant: 'droop', wings: 'droop' } }),
};
let wing5: Prop, bench5: Panel;

// ================================================================ 6 SPECIMEN
const specimen: Show = {
  cut: true, enter: async (s) => {
    s.room({ her: { body: 'sit', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm' } }); s.dark(); run6 = 0; lit6 = false; const [f, off, on] = await Promise.all([bake(data(caseFront()), VW, VH, 1.25), bake(data(caseBack(false)), VW, VH), bake(data(caseBack(true)), VW, VH)]); if (s.over) return;
    const dull = s.solid(off), bright = s.solid(on); box6 = h('div.en-case', null, h('i.en-lamp6', { html: lamp6(false) }), h('i.en-lamp6.on', { html: lamp6(true) }), f); case6 = s.put(box6, { x: 1690, y: -640, r: 3 });
    s.tick(() => { const { x, y, k, r } = case6.at; box6.classList.toggle('lit', lit6); s.w.stand = { tex: lit6 ? bright : dull, x, y, k, r: (r * Math.PI) / 180 }; }); void s.lift(500); return s.g.wait(300);
  },
  cues: {
    // It lands beside her, half out of the picture.
    'fx:thud': (s) => { void case6.to({ y: 560 }, 330, (k) => k * k).then(() => { s.w.shake(0.5); s.w.dust(18); s.L.jump(1.1); s.L.pose({ eyes: 'wide', ant: 'up' }); s.L.gaze = { x: 0.9, y: 0 }; void case6.to({ r: 0.8 }, 260); }); },
    'She is inside before': (s) => {
      const me = ++run6, on = (): boolean => !s.over && me === run6, L = s.L; L.gaze = null; void (async () => {
        L.jump(1.4); L.pose({ wings: 'flap', eyes: 'happy', mouth: 'grin', ant: 'up' }); s.g.snd.sfx('wing_flap'); L.aside.s.to = 0.75; await s.tween(300, (k) => { L.aside.x.snap(((case6.at.x - 960) / 1.16) * k); }); s.g.snd.sfx('flop', { vol: 0.5 }); void s.tween(560, (k) => { case6.set({ x: lerp(1690, 960, k), r: 0.8 * (1 - k) }); L.aside.x.snap((case6.at.x - 960) / 1.16); }, outBack).then(() => { L.aside.x.snap(0); });
        await s.g.wait(640); if (!on()) return; lit6 = true; s.g.snd.sfx('bulb_on'); s.w.flicker(0.4); void pose(s.g, { body: 'sit', eyes: 'happy', mouth: 'grin', wings: 'calm', ant: 'up' });
        await s.said(0.55); if (!on()) return; void wave6(s); await s.g.wait(1500); for (const p of [{ body: 'sit', eyes: 'closed', mouth: 'smirk', wings: 'open', ant: 'up' }, { body: 'back', eyes: 'away', mouth: 'pout', wings: 'fold', ant: 'left' }, { body: 'sit', eyes: 'sly', mouth: 'smile', wings: 'open', ant: 'right' }] as const) { if (!on()) return; void pose(s.g, p); L.tilt(p.ant === 'left' ? -0.12 : p.ant === 'right' ? 0.12 : 0); await s.g.wait(560); if (!on()) return; s.snapshot(); await s.g.wait(260); } L.tilt(0);
      })();
    },
    'The label faces outward': (s) => { run6++; s.L.aside.s.to = 0.75; const l = s.put(h('div.en-label', { style: { width: `${PLW6}px`, height: `${PLH6}px` } }, h('i', { html: plate6() }), h('b', null, s.g.tr(E.label))), { x: 960, y: 800, k: 0.2 }, 'en-lab'); s.g.snd.sfx('press'); void l.to({ k: 1 }, 260); void pose(s.g, { body: 'sit', eyes: 'wide', mouth: 'smile', ant: 'twitch', wings: 'calm' }); s.L.gaze = { x: 0, y: 1 }; s.L.tilt(0.14); label6 = l; void s.said(1).then(() => s.g.wait(500)).then(() => { if (s.over) return; s.L.tilt(-0.14); s.L.pose({ eyes: 'cross', mouth: 'flat' }); }); },
    'CLOTHES moth?': (s) => { s.L.gaze = null; s.L.tilt(0); s.w.shake(0.25); s.L.shake(1); void case6.to({ r: -1.2 }, 90).then(() => case6.to({ r: 0 }, 300)); void label6.to({ r: 5 }, 260); }, 'lumi, 26. signing out': (s) => { s.g.ui.hush('speech'); s.write('page'); s.leaf(); },
    // She is out of it as fast as she was in it, and gives it a push.
    'pose:gone': (s) => { s.g.ui.hush(); lit6 = false; s.g.snd.sfx('bulb_off'); s.g.snd.sfx('wing_flap'); s.w.shake(0.2); void case6.to({ x: 1730, r: 1.4 }, 520, outBack); void label6.to({ x: 1730, r: 8 }, 520, outBack); s.w.flight = 4.4; s.w.fly = 0; }, '>pose:gone': (s) => s.g.wait(2600),
    'You put a sweater': (s) => {
      s.g.playMusic('gone', 5); s.write('air'); const box = h('div.en-pinned', null, h('i', { html: pinned(false) }), h('i', { html: pinned(true) })); void case6.to({ x: 960, r: 0 }, 460); void label6.to({ x: 960, r: 5 }, 460); void (async () => {
        await s.g.wait(560); if (s.over) return; box6.prepend(box); lit6 = true; s.g.snd.sfx('bulb_on'); for (let i = 0; i < 6 && !s.over; i++) { s.g.snd.sfx('press', { vol: 0.35, rate: 1.3 + 0.1 * (i % 3) }); await s.g.wait(70); }
        await s.said(0.66); if (s.over) return; s.w.noon = 0.9; s.w.setBulbs([], true); await s.g.wait(700); if (s.over) return; box.classList.add('b'); s.g.snd.sfx('scratch', { vol: 0.6, rate: 1.3 }); void case6.to({ r: 0.5 }, 90).then(() => case6.to({ r: 0 }, 240));
      })();
    },
  },
  leave: (s) => s.g.wait(500), rest: (s) => s.room({ open: true, noon: 0.9, bulbs: 0 }),
};
let case6: Prop, box6: HTMLElement, label6: Prop, run6 = 0, lit6 = false;
/** Three times left and right, behind the glass. */
const wave6 = async (s: Stage): Promise<void> => { const e = h('i.en-palm', {}, h('img', { src: 'art/cards/inner.webp', alt: '' })); box6.prepend(e); s.g.snd.hum('happy', { vol: 0.5 }); const at = (y: number, r: number): void => { e.style.transform = `translateY(${y}px) rotate(${r}deg)`; }; await s.tween(200, (k) => at(420 * (1 - k), 10)); await s.tween(1050, (k) => at(0, 10 + 17 * Math.sin(k * Math.PI * 6))); await s.tween(200, (k) => at(420 * k, 10)); e.remove(); };

// ================================================================ 7 BZZT: a lamp that is no lamp
/** Down she goes, and up goes the leg. `late` is how long the leg needs to remember. The lamp makes no noise at all: what one hears is her. */
const kick = async (s: Stage, late: number, lazy = false): Promise<void> => {
  s.L.pose({ body: 'flop', eyes: 'closed', mouth: 'open', ant: 'twitch', wings: 'droop' }); s.g.snd.sfx('flop', { vol: lazy ? 0.6 : 1 }); s.w.shake(lazy ? 0.1 : 0.3); await leg7.to({ y: 1190, r: -4 }, 120, inOutQuad); await s.g.wait(late); if (s.over || !bit7) return;
  s.g.snd.sfx('wing_flap', { vol: 0.4, rate: lazy ? 0.7 : 1.2 }); await leg7.to({ y: lazy ? 668 : 588, r: lazy ? 11 : -4 }, lazy ? 900 : 260, lazy ? inOutQuad : outBack); if (!lazy) void s.tween(900, (k) => { leg7.set({ r: -4 + Math.sin(k * 30) * 9 * (1 - k) }); });
};
const bzzt: Show = {
  cut: true,
  enter: async (s) => {
    const [z, l, n] = await Promise.all([hangs(), bake(data(leg()), LEW, LEH), bake(data(notebook()), NBW, NBH)]); if (s.over) return; s.room({ her: { body: 'sit', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' } }); bit7 = true; lamp7 = z; zap7 = s.put(z.el, { x: 330, y: 214, k: 0.78 }, 'en-hangs'); s.L.gaze = { x: -0.9, y: -0.4 };
    const hole = h('div.en-behind'); s.box.append(hole); leg7 = s.put(l, { x: 1345, y: 1190, r: -4 }); hole.append(leg7.el); id7 = s.put(idcard(s.g, true), { x: 1690, y: 886, k: 0.72, r: -16 }); s.put(n, { x: 1748, y: 942, k: 0.84, r: 3 }); return s.lift(500);
  },
  cues: {
    'fx:plug': async (s) => { s.g.snd.sfx('plug'); await s.g.wait(420); if (s.over) return true; lamp7.lit(true); s.w.moon = 0.34; s.L.pop(); s.L.pose({ eyes: 'wide' }); await s.g.wait(700); s.L.gaze = null; return true; },
    'BZZT!': async (s, b) => { s.flash(0.6, [0.55, 0.8, 1], 420); lamp7.zap(); s.L.shiver(1); void kick(s, 160); s.g.snd.hum('gasp'); await s.g.ui.line('speech', (b as { say: never }).say); return true; },
    // One takes a closer look at it. It really does look like a lamp.
    'It was blue': (s) => { s.g.ui.hush('speech'); void zap7.to({ x: 300, y: 336, k: 1.16, r: 3 }, 520).then(() => zap7.to({ r: 0 }, 900)); void s.said(0.72).then(() => { if (bit7) void s.tween(800, (k) => { leg7.set({ r: -4 + Math.sin(k * 25) * 7 * (1 - k) }); }); }); },
    // The second time nothing flashes, and one sees how it is done.
    'The first time': (s) => { void zap7.to({ x: 330, y: 214, k: 0.78 }, 420); void (async () => { await s.said(0.47); if (!bit7) return; void leg7.to({ y: 1190, r: -4 }, 200, inOutQuad); s.L.pose({ body: 'sit', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' }); await s.g.wait(1250); if (bit7) await kick(s, 900, true); })(); },
    'pose:sit': async (s) => { bit7 = false; await leg7.to({ y: 1190 }, 220, inOutQuad); s.w.look(0, -50, 1.14); }, 'The third time': (s) => { s.L.gaze = { x: -0.8, y: -0.5 }; void s.typed().then(() => { if (!s.over) s.L.gaze = { x: 0, y: 0.2 }; }); },
    'who is it for?': (s) => { s.L.gaze = { x: -0.8, y: -0.3 }; }, 'You said mosquitoes': (s) => { s.L.gaze = { x: 0, y: 0 }; void s.said(0.55).then(() => { if (!s.over) s.L.gaze = { x: -0.7, y: -0.4 }; }); },
    // She sees it sticking out of your notebook, and she takes it. She does not say a word.
    'fx:window': async (s) => { const { g, L } = s; g.ui.hush(); s.w.look(0, 0, 1); L.gaze = { x: 0.9, y: 0.7 }; await g.wait(760); if (s.over) return; g.snd.sfx('page', { vol: 0.5 }); L.pose({ body: 'lean' }); await id7.to({ x: 1500, y: 846, r: -7 }, 300, outCubic); await g.wait(200); if (s.over) return; g.snd.sfx('card_take'); void id7.out({ x: 1230, y: 812, k: 0.44, r: -26 }, 360); await g.wait(460); L.gaze = null; L.pose({ body: 'turn', wings: 'fold', ant: 'flat' }); await g.wait(620); },
    'pose:gone': async (s) => { await s.g.wait(300); await s.leap(0); if (s.over) return true; s.outside({ eyes: 'calm', mouth: 'smile', ant: 'flat', wings: 'calm' }); await s.g.wait(500); return true; }, 'fx:window#2': done,
    // The window has its handle inside. It takes two tries.
    'She took her ID': (s) => {
      const { g, w, L } = s, shut = (vol: number): void => { w.windowOpen = false; void g.wait(150).then(() => { g.snd.sfx('window_close', { vol }); w.shake(0.16 * vol); }); };
      void (async () => { await s.said(0.5); if (s.over) return; shut(1); await g.wait(760); if (s.over) return; g.snd.sfx('window_open', { vol: 0.3, rate: 1.3 }); w.windowOpen = true; L.pose({ eyes: 'wide' }); await g.wait(300); if (s.over) return; shut(0.7); L.pose({ eyes: 'calm' }); await s.typed(); await g.wait(500); if (!s.over) L.gaze = { x: -0.9, y: -0.2 }; })();
    },
  },
  // She looks at the blue light once more. Then there is only the blue light, and then you pull the plug.
  leave: async (s) => { const { g, w, L } = s; w.windowOpen = false; L.pose({ eyes: 'closed' }); await g.wait(420); g.snd.sfx('wing_flap', { vol: 0.35 }); await s.tween(260, (k) => { L.show = 1 - k; }); w.peek = false; await g.wait(900); lamp7.lit(false); g.snd.sfx('plug', { vol: 0.8, rate: 0.8 }); w.moon = 0; await g.wait(500); }, rest: (s) => s.room(),
};
let zap7: Prop, lamp7: Zapper, leg7: Prop, id7: Prop, bit7 = true;

// ================================================================ 8 SLEEP MODE
const sleep: Show = {
  cut: true, enter: (s) => { s.room(); s.w.look(0, 30, 1.06, true); const { el, screen } = handset('lumi', 'Lumi', photo(s.g, { pose: { eyes: 'happy', mouth: 'grin', ant: 'up', wings: 'open' }, zoom: 1.9, y: 60 }, 220, 220)); const p = s.put(el, { x: 960, y: 1800, r: -3 }), say = h('div.en-say', { style: { backgroundImage: `url("${data(svg(400, 176, bubble(400, 176, 4, '#fff6e4', { ink: 7, tail: 1 })))}")` } }, h('span')); screen.append(say); chat8 = say.firstElementChild as HTMLElement; phone8 = p; void p.to({ y: 700 }, 460); void s.lift(500); return s.g.wait(260); },
  cues: {
    'pose:gone': done, 'You write "haha"': (s) => { const ha = s.g.tr(E.haha); chat8.parentElement!.classList.add('on'); void (async () => { await s.g.wait(500); for (const ch of ha) { chat8.textContent += ch; s.g.snd.sfx('ui_type'); await s.g.wait(240); } await s.g.wait(500); await s.lids(0.55, 700); await s.lids(0.3, 500); s.g.snd.hum('sleepy', { vol: 0.35, rate: 0.8 }); await s.lids(1, 1100); })(); },
    'fx:black': async (s) => { await s.lids(1, 260); s.dark(); s.shut = 0; void phone8.out({}, 60); s.w.look(0, 0, 1, true); return true; }, 'fx:tap': (s) => { s.g.snd.sfx('tap', { vol: 0.5 }); }, '3:04. Something taps': (s) => { const t = s.put(led('3:04'), { x: 960, y: 420, a: 0, k: 2.6 }); void t.to({ a: 1 }, 700, inOutQuad); clock8 = t; void s.g.wait(1300).then(() => s.g.snd.sfx('tap', { vol: 0.5, pan: -0.1 })); }, wait: (s) => { void clock8.out({}, 700); },
    'fx:dawn': (s) => { s.room({ noon: 0.8, dusk: 1, bulbs: 0 }); s.dark(); s.g.snd.ambience('evening'); s.clock('4:07', { x: 1742, y: 868, r: 2, k: 0.74 }, true); note8 = s.put(noteDown(), { x: 178, y: 958, r: -3, k: 0.8 }); return true; }, 'fx:light': async (s) => { s.shut = 1; s.g.gfx.post.fade = 0; s.w.black = false; await s.lids(0.4, 700); await s.lids(0.75, 380); await s.lids(0, 700); return true; },
    'i played for both': (s) => { s.g.playMusic('gone', 6); void note8.out({ x: 300, y: 640, k: 1.4, r: 4 }, 220); s.write('page'); s.leaf(3); }, 'And on the back of your left hand': (s) => { s.write('air'); s.g.ui.hush(); hand8 = s.put(h('div.en-hands', null, h('i', { html: yourHand(false, false) }), h('i', { html: yourHand(true) }), h('i', { html: yourHand(false) })), { x: 930, y: 1860, r: -4, k: 0.93 }); void hand8.to({ y: 612 }, 620); grip(0); s.g.snd.hum('curious', { vol: 0.5 }); },
    'You close your hand': (s) => { void (async () => { for (let i = 0; i < 9 && !s.over; i++) { grip(1); void hand8.to({ k: 0.89, r: -7 }, 120); s.g.snd.sfx('press', { vol: 0.3 }); if (!i) s.g.snd.hum('happy', { vol: 0.6 }); await s.g.wait(1300); grip(2); void hand8.to({ k: 0.93, r: -4 }, 200); if (!i) s.g.snd.hum('sleepy', { vol: 0.7 }); await s.g.wait(1700); } })(); },
  },
  leave: (s) => hand8.out({ y: 1860 }, 360), rest: (s) => s.room({ noon: 0.8, dusk: 1, bulbs: 0 }),
};
let chat8: HTMLElement, phone8: Prop, clock8: Prop, note8: Prop, hand8: Prop;
const grip = (i: number): void => { [...hand8.el.querySelector('.en-hands')!.children].forEach((e, k) => { (e as HTMLElement).style.visibility = k === i ? '' : 'hidden'; }); };

// ================================================================ 9 WINNER
const winner: Show = {
  enter: (s) => { const { w, L } = s; for (const [id, c] of w.cards) if (c.sym !== 'blackout' && !w.hers.includes(id)) { c.alpha = 0; } w.you.length = 0; let one = [...w.cards.values()].find((c) => c.sym === 'blackout'); if (!one) { one = w.add({ id: 900, sym: 'blackout', bow: false }, 'lumi'); one.jump(960, 700); } for (const id of [...w.cards.keys()]) if (id !== one.id) w.cards.delete(id); w.hers.length = 0; w.hers.push(one.id); w.ritual = 0; w.selected = -1; w.layout(); one.flip.to = 1; card9 = one.id; L.hands = 'cards'; },
  cues: {
    'She holds the Blackout': (s) => { s.w.look(0, 30, 1.12); s.L.gaze = { x: 0, y: 1 }; const c = s.w.cards.get(card9); if (c) { c.s.to = 1.08; c.y.to += 52; } /* The mouth goes on laughing, because it is painted on. The eyes stop. */ void s.said(0.3).then(() => { if (!s.over) s.L.pose({ eyes: 'sad', ant: 'droop', wings: 'calm' }); }); },
    'You wait for "one more"': (s) => { s.L.pose({ eyes: 'calm' }); s.L.gaze = { x: 0, y: 0 }; void s.said(0.5).then(() => { if (s.over) return; s.L.pose({ eyes: 'sad' }); s.L.gaze = { x: 0.2, y: 1 }; }); }, 'pose:': (s) => { s.w.look(0, 0, 1); }, 'She sits back down': (s) => { const c = s.w.cards.get(card9); if (c) { c.flip.to = 0; c.s.to = 0.86; } s.L.gaze = null; s.w.look(0, -40, 1.1); },
    'Oh, LOOK! Credits!': (s) => { s.w.look(0, 0, 1); s.L.jump(0.8); },
  },
  leave: async (s) => { s.w.clearCards(); s.L.hands = 'arms'; await falseCredits(s.g, { host: s.box, over: () => s.over }); }, rest: (s) => s.room({ open: true, her: { eyes: 'happy', mouth: 'grin', ant: 'right', wings: 'open' } }),
};
let card9 = -1;

// ================================================================ 10 ONE MORE GAME: it is always the same minute
/** 3:04, and it stays 3:04. The bus is painted while she deals. */
let nine10: ReturnType<typeof arriving>, card10: Prop | null = null;
const onemore: Show = {
  enter: (s) => {
    const { g, w, L } = s; w.clearCards(); w.ritual = 0; L.hands = 'cards'; card10 = null; nine10 = g.wait(1200).then(arriving); time = s.clock('3:04', { x: 180, y: 872, r: -2, k: 0.74 }); void time.set({ x: -300 }).to({ x: 180 }, 420); let id = 100, t = 0, n = 0, pile = 0, round = 0;
    // Hands that nobody will remember. The cards come up from the table and go back to it, a little faster every time, and never in front of her eyes: she wants to be looked at.
    s.tick((dt) => {
      const low = g.ui.lines.tell.on; t -= dt;
      if (t <= 0) {
        const quick = Math.max(0.55, 1 - round * 0.12); if (!pile && n < 9) { const mine = n++ % 2 === 1, c = w.add({ id: id++, sym: mine ? SYMBOLS[(id * 5) % SYMBOLS.length] : 'blackout', bow: false }, mine ? 'you' : 'lumi'); c.jump(960, mine ? 760 : 930, 0.4, 0.7); (mine ? w.you : w.hers).push(c.id); g.snd.sfx('card_deal', { vol: 0.35 }); t = 0.13 * quick; }
        else if (!pile) { pile = 1; t = 1.6 * quick; }
        else { const mine = w.you.length >= w.hers.length, c = (mine ? w.you : w.hers).pop(); if (c === undefined) { pile = n = 0; round++; t = 0.5 * quick; } else { const v = w.cards.get(c)!; v.zone = 'fly'; v.flip.to = 0; v.to(960, 1240, mine ? 0.5 : -0.4, 0.8); void g.wait(420).then(() => w.cards.delete(c)); g.snd.sfx('card_take', { vol: 0.25 }); t = 0.09 * quick; } }
        w.layout();
      }
      // While somebody tells something, your own cards wait below, and not half behind the words.
      for (const c of w.you) { const v = w.cards.get(c); if (v) v.y.to = Math.min(v.y.to, 1090) + (low ? 260 : 0); }
    });
  },
  cues: {
    // She lays a card over the clock. Later it has slipped off, and it did not help.
    "Don't look at the clock": (s) => { void s.said(0.4).then(() => { if (s.over) return; card10 = s.drop(h('img.en-card', { src: 'art/cards/back.webp', alt: '' }), { x: 760, y: 700, r: 40, k: 0.7 }, { x: 176, y: 866, r: -8, k: 1 }, 380); s.g.snd.sfx('card_place'); void s.g.wait(330).then(() => { void time.to({ r: 3, k: 0.71 }, 90).then(() => time.to({ r: -2, k: 0.74 }, 200)); }); }); },
    'Much later': async (s) => {
      s.g.ui.hush('speech'); await s.lids(1, 220); await s.g.wait(500); if (s.over) return; void card10?.out({ x: 60, y: 1320, r: -60 }, 420); card10 = null; const cup = await coffee(); if (s.over) return; s.drop(cup, { x: 1730, y: 1400 }, { x: 1744, y: 842, k: 0.8, r: 0 }, 420); void s.lids(0, 360).then(() => { void time.to({ r: 2, k: 0.82 }, 180).then(() => time.to({ r: -2, k: 0.74 }, 260)); });
    },
    'Down in the street': async (s) => { const { el, bus } = await nine10; if (s.over) return; const p = s.panel(el, STW, STH, { x: -520, y: 262, r: -5 }); bus.style.transform = 'translateX(-700px)'; void p.to({ x: 452, y: 268, r: 1.6, k: 0.9 }, 420); s.g.snd.sfx('page', { rate: 0.8 }); s.g.snd.sfx('wind', { vol: 0.3, rate: 1.3 }); let t = 0; s.tick((dt) => { t += dt; bus.style.transform = `translate(${(-112 - 588 * Math.exp(-t / 3.2)).toFixed(1)}px, ${(Math.sin(t * 46) * 0.9).toFixed(1)}px)`; }); },
    'Last one. I PROMISE': (s) => { s.w.look(0, -24, 1.06); },
  },
  leave: (s) => s.g.wait(200), rest: (s) => s.room({ open: true, her: { eyes: 'happy', mouth: 'smile', ant: 'right', wings: 'droop' } }),
};
/** When she has turned to the moon it lights her face. Without this little bit more her eyes keep the pink glow of the dark, and that look is for LIGHTS OUT. */
const MOONLIT = 0.42;

// ================================================================ 11 THE STAIRS
/** The lift and the staircase are painted while she still looks at the moon. */
let lift11: Promise<Lift>, flight11: ReturnType<typeof flight>, panel11: Panel | null = null;
const stairs: Show = {
  enter: (s) => { s.L.hands = 'arms'; s.L.wear = Math.max(s.L.wear, 4); panel11 = null; lift11 = s.g.wait(900).then(lift); flight11 = lift11.then(() => flight(s.g)); },
  cues: {
    'pose:turn': (s) => { s.w.look(0, -60, 1.12); s.g.snd.sfx('wing_open'); s.w.dusk = MOONLIT; s.L.aside.x.to = 150; }, 'is there an elevator?': (s) => { s.w.look(0, 0, 1); s.L.aside.x.to = 0; s.L.gaze = { x: 0.2, y: 0 }; },
    'There is. It has a light': async (s) => {
      const l = await lift11; if (s.over) return; l.set({ cab: -1, gate: 1, spill: 0, dial: -66 }); const p = (panel11 = s.panel(l.el, LIW, LIH, { x: 2320, y: 446, r: 7 })); void p.to({ x: 1576, r: 1.4 }, 480); s.g.snd.sfx('page', { rate: 0.7 }); s.L.aside.x.to = -150; s.L.gaze = { x: 1, y: -0.1 }; s.L.pose({ ant: 'right' });
      // It comes from above, with the light first.
      void s.g.wait(260).then(() => s.tween(1000, (k) => l.set({ cab: k - 1, spill: Math.max(0, k * 1.6 - 0.6), dial: -66 + 92 * k }), outCubic)).then(async () => { if (s.over) return; s.g.snd.sfx('bell', { vol: 0.5, rate: 0.8 }); s.L.pose({ eyes: 'wide', ant: 'right' }); await s.g.wait(160); if (s.over) return; s.g.snd.sfx('cord', { vol: 0.6, rate: 0.7 }); await s.tween(460, (k) => l.set({ gate: 1 - 0.75 * k }), outBack); });
    },
    // She lets it go, and the light with it.
    'pose:': async (s) => { const l = await lift11; s.L.gaze = null; s.L.pose({ eyes: 'closed', ant: 'up' }); await s.g.wait(420); if (s.over) return true; s.g.snd.sfx('cord', { vol: 0.5, rate: 0.6 }); await s.tween(340, (k) => l.set({ gate: 0.25 + 0.75 * k })); s.g.snd.sfx('bell', { vol: 0.3, rate: 0.66 }); await s.tween(900, (k) => l.set({ cab: k, spill: Math.max(0, 1 - k * 1.7), dial: 26 + 50 * k }), inOutQuad); await s.g.wait(260); void panel11?.out({ x: 2380, r: 6 }, 420); s.L.aside.x.to = 0; return true; },
    "She can't fly": async (s) => {
      const f = await flight11; if (s.over) return; f.step(7); const p = (panel11 = s.panel(f.el, FLW, FLH, { x: 960, y: 1500, r: 5 }, 5)); void p.to({ x: 1010, y: 440, r: -1.2 }, 460); s.g.snd.sfx('page', { rate: 0.8 });
      // One step after the other. The last ones are on the landing, and then the corner is too dark to see more.
      void s.g.wait(420).then(async () => { for (let n = 6; n > -9 && !s.over && panel11 === p; n--) { s.g.snd.sfx('tap', { vol: 0.3 * Math.min(1, (n + 10) / 9), rate: 0.62 }); await s.tween(n < 0 ? 240 : 190, (k) => f.step(n + 1 - k, Math.sin(k * Math.PI) * (n < 0 ? 5 : 11))); await s.g.wait(n < 0 ? 70 : 120); } });
    },
    'fifth floor.': (s) => { void panel11?.out({ x: 2500, r: 4 }, 420); panel11 = null; s.post(landing5(), '3:41'); }, 'third floor.': (s) => { s.post(landing3(), '4:58', { r: 8 }); void s.typed().then(() => s.g.wait(500)).then(() => s.lids(0.62, 900)).then(() => s.lids(0.3, 260)).then(() => s.lids(0.8, 1100)); },
    'fx:black': async (s) => { s.g.ui.hush(); await s.lids(1, 500); s.dark(); s.w.dusk = 0; s.box.replaceChildren(); s.write('air'); return true; }, 'fx:light': async (s) => { s.shut = 1; s.g.gfx.post.fade = 0; s.w.dawn = 0.6; s.w.cut(); s.w.black = false; await s.lids(0, 900); s.g.playMusic('gone', 3); return true; }, 'outside. the moon waited': (s) => { s.post(street(), '6:12'); void s.tween(3400, (k) => { s.w.dawn = 0.6 + 0.4 * k; }, outCubic); },
  },
  leave: (s) => s.g.wait(200), rest: (s) => s.room({ dawn: 1, bulbs: 0, open: true }),
};

// ================================================================ 12 MOONRISE
/** What she writes on the glass, in mirror writing. The same words as the line that follows (the unit test compares them). */
export const FOG = { en: "sorry i'm late. there was a light on.", es: 'perdón por la tardanza. había una luz prendida.' };
/** "9:02: "coffee?"" and so on: the messages inside a line of the narrator go to the phone, the rest stays with him. Every language has its own marks around what somebody says: “ ”, 「 」. */
export const messages = (text: string): { rest: string; list: { time: string; text: string }[] } => { const list: { time: string; text: string }[] = []; const rest = text.replace(/(\d+)(?:[:：]|時)(\d+)分?\s*[:：]?\s*["“「『]([^"”」』]+)["”」』][、，,。]?\s*/g, (_, h: string, m: string, t: string) => { list.push({ time: `${h}:${m.padStart(2, '0')}`, text: t }); return ''; }).trim(); return { rest, list }; };
/** What Noa answers in one line: Noa: "how much" */
export const answer = (text: string): string | null => /^[^\s:：“「『"]{1,12}\s*[:：]?\s*["“「『](.+)["”」』]$/.exec(text.trim())?.[1] ?? null;
const buzz: Cue = async (s, b) => { if (!('tell' in b)) return false; const m = messages(s.g.tr(b.tell)); if (!m.list.length) return false; const g = s.g; if (m.rest) g.ui.put('tell', m.rest); else g.ui.hush(); for (const x of m.list) { await g.wait(520); if (s.over) return true; s.strip(x.text, x.time); void phone12?.to({ r: -1.6 }, 60).then(() => phone12?.to({ r: -0.6 }, 160)); } await g.wait(200); await g.ui.next(); return true; };
const reply: Cue = async (s, b) => { if (!('tell' in b)) return false; const m = answer(s.g.tr(b.tell)); if (!m) return false; await s.g.wait(700); s.strip(m, '12:07'); await s.g.wait(200); await s.g.ui.next(); return true; };
/** She looks at both sides of her hands. */
const palms = (s: Stage): void => { s.L.gaze = { x: -0.3, y: 1 }; void s.g.wait(1100).then(() => { if (s.over) return; s.L.gaze = { x: 0.3, y: 1 }; s.L.tilt(0.05); }); };
/** What stands in the notebook by now: how she signed in when she came for the lamp, and on the last night. In the second week those are the lines of the second week. */
const signed = (again: boolean): T[] => { const l = nights[7]; return [again ? SIGNED.again : SIGNED.lamp, ...((again && l.enterAgain) || l.enter).flatMap((b) => ('write' in b && b.write.en.startsWith('lumi, 26.') ? [b.write] : []))]; };
const moonrise: Show = {
  enter: (s) => { s.L.hands = 'arms'; s.w.windowOpen = false; s.w.showBulbs = 1; id12 = spoon12 = leaf12 = phone12 = null; fall12 = false; lie12 = () => {}; },
  cues: {
    'Her hands are empty': palms, 'She puts the cards down': (s) => { s.g.snd.sfx('card_place'); palms(s); }, 'oh. i won.': (s) => { s.L.gaze = null; s.L.tilt(0); }, 'i did win.': (s) => { s.L.gaze = null; s.L.tilt(0); s.L.nod(0.4); }, 'This is where she puts out': (s) => { void s.tween(3000, (k) => { s.L.gaze = { x: -1 + 2 * k, y: -1 }; }).then(() => { s.L.gaze = null; }); },
    // Only now, when she turns round, does the week's tune begin, and it begins with her alone.
    'pose:turn': (s) => { s.g.snd.music(null); s.g.playMusic('moonrise', 0.3); s.w.dusk = MOONLIT; s.L.gaze = null; s.L.aside.x.to = 250; s.L.aside.y.to = 40; s.w.look(-40, -70, 1.14); }, 'The moon. It has been there': (s) => { s.w.look(-30, -130, 1.3); s.w.burst('dot', 960, 300, 10, [0.9, 0.92, 1], { v: 60, g: 6, s: 0.1, life: 3 }); },
    'She lifts a finger': (s) => { void s.typed().then(() => { if (s.over) return; s.L.pose({ body: 'sit', eyes: 'calm', ant: 'up' }); s.w.look(-20, -60, 1.12); s.L.aside.x.to = 230; }); }, 'First things first': (s) => { s.L.pose({ eyes: 'sly', ant: 'twitch' }); s.L.nod(0.6); },
    'You breathe on it': async (s) => {
      const { g, w } = s; g.snd.sfx('wind', { vol: 0.4, rate: 0.7 }); s.L.pose({ body: 'turn', ant: 'up' }); w.look(-30, -110, 1.26); const m = await misted(words(g.tr(FOG), getLang()), getComputedStyle(g.ui.lines.writing.el).fontFamily); if (s.over) return;
      const tex = s.solid(m.canvas), q = w.stand = { tex, x: 842, y: 373, k: 0.4, r: -0.05, a: 0 }; let t = -0.9, last = -1; s.box.classList.add('en-fogged'); void s.tween(1100, (k) => { q.k = 0.4 + 0.4 * k; q.a = 0.74 * k; }, outCubic); void g.wait(900).then(() => { if (!s.over) g.snd.sfx('scratch', { vol: 0.35, rate: 1.4 }); });
      s.tick((dt) => { t += dt; const n = Math.min(40, Math.floor(t * 14)); if (n > last && w.stand === q) { last = n; m.write(t); g.gfx.update(tex, m.canvas); } });
    },
    'She waits, in case': (s) => { s.L.pose({ ant: 'flat' }); void s.g.wait(1700).then(() => s.L.pose({ ant: 'calm' })); },
    // She stands at the window with her back to you: first the leaves swing out, then hers do.
    'fx:window': (s) => { const q = s.w.stand; if (q) void s.tween(420, (k) => { q.a = 0.74 * (1 - k); q.y = 373 - 40 * k; }).then(() => { if (s.w.stand === q) s.w.stand = null; }); s.box.classList.remove('en-fogged'); s.w.look(-20, -50, 1.1); s.L.aside.x.to = 215; }, 'pose:sit#2': async (s) => { s.g.snd.sfx('wing_open', { vol: 0.3 }); await s.g.wait(420); return true; },
    'She opens the window as far': (s) => { void s.said(0.48).then(() => { if (s.over) return; s.L.pose({ ant: 'up', wings: 'open' }); s.L.pop(); s.w.dust(26); s.g.snd.sfx('wing_open'); s.w.look(-10, -20, 1.03); }); }, "ask:It's dark now. You never what?": (s) => { s.L.pose({ body: 'sit', eyes: 'calm', ant: 'calm' }); s.L.aside.x.to = 190; s.L.aside.y.to = 0; s.w.look(20, -50, 1.12); },
    // You hold it up so that one can read it. She pushes it back flat, over the table.
    'You hold out her ID': (s) => {
      const big = s.id({ x: 560, y: 1380, k: 0.98, r: 7 }, 'en-moonlit'), { g, L } = s; id12 = big; L.gaze = { x: -0.8, y: 0.5 };
      void (async () => {
        await big.to({ y: 640, r: -4 }, 420); await s.said(0.4); await g.wait(500); if (s.over || id12 !== big) return; L.pose({ body: 'lean', eyes: 'happy' }); g.snd.sfx('card_take', { rate: 0.8 }); void big.out({ x: 700, y: 800, k: 0.5, r: -10 }, 260); const flat = (id12 = s.put(idcard(g, true), { x: 760, y: 838, k: 0.66, r: 5, a: 0 }, 'en-moonlit')); await flat.to({ a: 1 }, 200); g.snd.sfx('page', { vol: 0.5, rate: 0.8 }); await flat.to({ x: 190, y: 940, k: 0.88, r: -9 }, 760, inOutCubic); if (s.over) return; L.pose({ body: 'sit' }); L.gaze = null;
      })();
    },
    "about the dark. there's a moon": (s) => { s.L.gaze = null; void id12?.out({ y: 1300 }, 300); id12 = null; },
    // One look at the sky, one deep breath, and off the sill.
    'pose:gone': async (s) => {
      const { g, L, w } = s; g.ui.hush(); L.pose({ body: 'turn', eyes: 'calm', ant: 'up', wings: 'fold' }); L.aside.x.to = 0; L.aside.y.to = 60; w.look(-20, -80, 1.16); await g.wait(1300); await s.leap(60); if (s.over) return true; w.blow(); w.look(-10, -110, 1.26); await g.wait(500); return true;
    },
    'fx:hum#2': (s) => { s.g.snd.hum('sing_dark', { vol: 0.4 }); void s.g.wait(2600).then(() => { if (!s.over) s.g.snd.hum('sing_dark', { vol: 0.16, rate: 1 }); }); return true; }, 'You can hear her humming': (s) => { void s.g.wait(4200).then(() => { if (!s.over) s.g.snd.music(null, undefined, 3.2); }); },
    'Dark, and quiet': (s) => { s.w.dusk = 0; s.w.look(0, 0, 1); }, 'The fridge starts to hum': (s) => { s.g.snd.hum('sing', { vol: 0.42, rate: 0.52 }); }, 'One floor down': (s) => { s.g.snd.hum('sing_dark', { vol: 0.5, rate: 0.66 }); s.w.shake(0.05); }, 'You close your eyes': (s) => { void s.typed().then(() => s.lids(1, 1800)); },
    'fx:black': async (s) => { s.g.ui.hush(); await s.lids(1, 420); s.dark(); s.shut = 0; return true; }, 'fx:dawn': (s) => { s.room({ noon: 1, bulbs: 0, open: true }); s.dark(); s.w.showBulbs = 0; s.g.snd.ambience('day'); return s.g.wait(300).then(done); }, 'fx:light': async (s) => { s.shut = 1; s.g.gfx.post.fade = 0; s.w.black = false; await s.lids(0.5, 900); await s.lids(0.8, 300); await s.lids(0, 900); return true; },
    'You wake at noon': (s) => { s.put(idcard(s.g, true), { x: 180, y: 944, k: 0.88, r: -8 }); }, // the deposit is still here
    // It comes in by the window that she left open, rocks on the air, and lies there when you read that it does.
    'There is a leaf': async (s) => {
      const art = h('i', { html: leaf() }), dark = h('i.en-under', { html: svg(330, 130, cast(24, 18, 270, 78, 4)) }), p = s.put(h('div.en-leaf', null, dark, art), { x: 900, y: 330, k: 0.3 }), { g } = s; leaf12 = p; fall12 = true;
      lie12 = () => { fall12 = false; art.style.transform = 'scaleY(.6)'; dark.style.opacity = '1'; };
      void s.tween(1500, (k) => { if (!fall12) return; const u = 1 - (1 - k) ** 1.4, sway = Math.sin(k * 11) * (1 - k); p.set({ x: 900 + 816 * u + sway * 130, y: 330 + 618 * k ** 1.3 - Math.abs(sway) * 50, r: sway * 52 + 6 * k, k: 0.3 + 0.55 * k }); art.style.transform = `scaleY(${1 - 0.4 * smooth(0.72, 1, k)})`; dark.style.opacity = String(smooth(0.8, 1, k)); }, (k) => k).then(() => { if (fall12) g.snd.sfx('card_place', { vol: 0.3 }); });
      await g.wait(420); if (s.over) return;
      // You really do count them. After the third one there is a small silence.
      void (async () => { await s.said(0.36); if (s.over || !fall12) return; const r = rack(); spoon12 = s.drop(r.el, { x: 1450, y: -240 }, { x: 1450, y: 196, r: -1.5, k: 1 }, 420); await g.wait(620); for (let i = 0; i < 6; i++) { if (s.over || !fall12) return; if (r.ding(i)) g.snd.sfx('bell', { vol: 0.16, rate: 1.5 + i * 0.09 }); await g.wait(i === 3 ? 620 : 300); } })();
    },
    // The page she signed on her first and on her last night, on the same place of the table. You lean over it, and for a moment after the last word nobody says anything.
    'Your notebook lies open': (s) => { lie12(); /* Somebody who taps fast gets here while the leaf is still in the air. */ void spoon12?.out({ y: -260 }, 260); spoon12 = null; s.w.slates.blank('book', signed(!!s.g.run?.again)); s.g.snd.sfx('page', { vol: 0.35 }); s.w.look(0, 0, 1.7); void leaf12?.to({ x: 1716, y: 948, r: 6, k: 0.85 }, 300); },
    'last correction.': (s) => { s.g.ui.hush('tell'); }, '>last correction.': async (s) => { await s.g.wait(1300); s.g.ui.hush('writing'); await s.g.wait(220); /* without its page the line would stand in the air */ s.w.slates.away('book'); s.w.look(0, 0, 1); await s.g.wait(260); },
    'Six messages from Noa': async (s, b) => { phone12 = s.drop(handset('noa', s.g.tr(E.noa), h('img', { src: 'art/av/noa.webp', alt: '' })).el, { x: 960, y: 1800, r: 14 }, { x: 950, y: 690, r: -0.6, k: 1 }, 460); await s.g.wait(420); return buzz(s, b); }, '10:15:': buzz, '11:31:': buzz, '11:32:': buzz,
    'Noa: "who is this"': reply, 'Noa: "how much"': reply, 'Noa: "with your WIRING': reply,
    'And one new post': (s) => { s.clear(); void phone12?.out({ y: 1800 }, 300); void leaf12?.out(); const p = s.post('art/post/moon.webp', '12:09', { x: 960 }, true); void s.g.wait(500).then(() => p.to({ k: 1.03, r: -1.2 }, 9000, inOutQuad)); s.g.snd.music(null); s.g.playMusic('moonrise', 1.2); }, "it's so big out here": (s) => { s.g.ui.hush('tell'); },
  },
  picked: (s, first, answer) => { if (first === 'I slept.') { s.strip(answer, '12:06', true); return s.g.wait(500); } },
  leave: (s) => s.g.wait(300), rest: (s) => { s.room({ noon: 1, bulbs: 0, open: true }); s.w.showBulbs = 0; },
};
let lie12 = (): void => {}, id12: Prop | null = null, spoon12: Prop | null = null, leaf12: Prop | null = null, phone12: Prop | null = null, fall12 = false;

// ================================================================ 13 KNOCK KNOCK
let pen13: Biro | null = null, found13: Prop | null = null, hall13: HTMLElement | null = null, leaf13: HTMLElement | null = null, open13 = false, plate13: Prop | null = null, bread13: HTMLElement[] = [], page13: Prop | null = null, toes13: HTMLElement | null = null, chain13: HTMLElement | null = null; const eye13 = { x: 0, y: 0, k: 1, secs: 0.3 };
/** Where you look in your hall. The room behind the door has its own camera, which moves a little less: that is the depth. */
const look13 = (s: Stage, at: 'door' | 'floor' | 'her' | 'switch' | 'face', secs = 0.3): void => { const [x, y, k] = { door: [0, -30, 1.02], floor: [0, -372, 1.2], her: [0, 96, 1.27], switch: [-300, -20, 1.24], face: [0, 170, 1.42] }[at]; Object.assign(eye13, { x, y, k, secs }); const u = { door: [0, 0, 1], floor: [0, 60, 1.1], her: [0, -74, 1.22], switch: [40, 0, 1.1], face: [0, -110, 1.34] }[at]; s.w.look(u[0], u[1], u[2]); };
/** Your hall. The door is shut until somebody opens it, and behind it is the staircase with her in front of it. */
const hall = async (s: Stage): Promise<void> => {
  const [wall, leaf] = await Promise.all([bake(data(hallSheet()), 1920, HALL_H, 1.2), bake(data(door()), DW, DH + 10, 1.2), s.scenery(data(stairwell()))]); s.room({ bulbs: 0, table: 0, dawn: 0.86 }); s.dark(); s.w.showBulbs = 0; s.L.drawn = s.g.run?.mouth7 ?? PRESETS[4]; s.L.hands = 'none'; const d = h('div.en-door', null, leaf); d.style.left = `${DX}px`; d.style.top = `${DY}px`; toes13 = h('i.en-toes', { html: toes() }); open13 = false;
  hall13 = h('div.en-hall', null, h('i.en-night'), wall, h('div.en-lit', null, h('i', { html: underDoor() }), toes13), h('i.en-wet', { html: umbrella() + '<b></b><b></b><b></b>' }), h('div.en-doorway', null, d), chain13 = h('i.en-chain', { html: chain(true) })); leaf13 = d; s.box.prepend(hall13); look13(s, 'door', 0.01); const at = { x: 0, y: -30, k: 1.02 }, e = hall13; s.tick((dt) => { at.x = damp(at.x, eye13.x, eye13.secs, dt); at.y = damp(at.y, eye13.y, eye13.secs, dt); at.k = damp(at.k, eye13.k, eye13.secs, dt); e.style.transform = `translate(${at.x}px, ${at.y}px) scale(${at.k})`; });
};
const swing = async (s: Stage): Promise<void> => { const from = open13 ? 1 : 0, to = open13 ? 0 : 1; open13 = !open13; if (chain13 && to && !chain13.classList.contains('loose')) { look13(s, 'door', 0.2); s.g.snd.sfx('scratch', { vol: 0.5, rate: 2.4 }); await s.g.wait(260); chain13.classList.add('loose'); chain13.innerHTML = chain(false); s.g.snd.sfx('press', { vol: 0.5, rate: 1.6 }); await s.g.wait(240); } s.g.snd.sfx('door'); if (to) { s.w.outside = false; s.L.show = 1; void page13?.out(); page13 = null; hall13!.classList.add('open'); look13(s, 'her', 0.34); } else look13(s, 'door', 0.34); await s.tween(to ? 760 : 520, (k) => { const v = from + (to - from) * k; leaf13!.style.transform = `perspective(2400px) rotateY(${-86 * v}deg)`; hall13!.style.setProperty('--dim', String(1 - v)); }, to ? outCubic : inOutCubic); if (!to) hall13!.classList.remove('open'); };
/** A page comes in under the door. It lies in the light until the next one is there or the door opens. */
const slip = (s: Stage, seed: number): void => { look13(s, 'floor', 0.2); void page13?.to({ x: 1270, y: 1128, r: 9, k: 0.8 }, 300); const e = h('i.en-slip', { html: slipped(seed) }); hall13!.querySelector('.en-doorway')!.before(e); const p = page13 = new Prop(s.g, e, { x: 957, y: 950, k: 0.56, r: 0 }); void s.g.wait(180).then(() => { s.g.snd.sfx('page'); void p.to({ x: 946 + seed * 10, y: 1094, k: 0.78, r: seed * 5 - 8 }, 460, outCubic); }); };
/** She moves her weight from one boot to the other. */
const shift = (s: Stage, x: number): void => { if (toes13) toes13.style.transform = `translateX(${x}px)`; void s; };
/** Twice, like it says on no sign: her boots on your mat, in a frame of their own. */
const wipe = async (s: Stage): Promise<void> => {
  const one = h('i.en-boot', { html: svg(230, 400, group(boot(1), 10, 30)) }), two = h('i.en-boot', { html: svg(230, 400, group(boot(4), 10, 30)) }); one.style.left = '142px'; two.style.left = '330px'; const p = s.panel(h('div', null, h('i', { html: svg(700, 430, boots()) }), one, two), 700, 430, { x: -400, y: 560, k: 0.92, r: -9 }, 5); void p.to({ x: 372, r: -2.2 }, 340); await s.g.wait(420);
  for (const [e, x] of [[one, -34], [two, 34], [one, -34], [two, 34]] as const) { if (s.over) break; s.L.aside.x.to = x * 0.6; s.L.jump(0.2); e.animate([{ transform: 'none' }, { transform: `translate(${x * 0.4}px, -26px) rotate(${x * 0.12}deg)`, offset: 0.25 }, { transform: `translate(${x}px, 6px)`, offset: 0.55 }, { transform: `translate(${-x * 0.5}px, 4px)`, offset: 0.8 }, { transform: 'none' }], { duration: 400, easing: 'ease-in-out' }); s.g.snd.sfx('scratch', { vol: 0.4, rate: 0.8 }); await s.g.wait(410); } s.L.aside.x.to = 0;
};
/** What is eaten of the slice in front. */
let eaten13 = 0, second13: HTMLElement | null = null, toaster13: Prop | null = null; const light13 = (s: Stage, m: string): string => (s.w.noon > 0.4 ? m : under(m, ...MOONLIGHT));
const crunch = (s: Stage, n: number): void => { const e = bread13.at(-1); if (!e || n <= eaten13) return; eaten13 = n; e.innerHTML = toast(n, 280, bread13.length > 1, bread13.length * 4); s.g.snd.sfx('scratch', { vol: 0.6, rate: 1.9 }); s.w.shake(0.05); e.animate([{ transform: 'scale(1.12, .92)' }, {}], { duration: 200 }); };
/** The lever goes down. It is the only warm light in the room, and nobody mentions it. */
const lever = (s: Stage, x = 1600): void => { const e = h('div.en-toaster', null, h('i', { html: light13(s, toaster(false)) }), h('i.en-ember', { html: embers() }), h('i.en-sl', { html: toast(0, 236, false, 4) }), h('i.en-sl.two', { html: toast(0, 236, false, 8) }), h('i', { html: light13(s, front(false)) }), h('i.en-ember', { html: front(true) })); toaster13 = s.drop(e, { x, y: 1420, r: 4 }, { x, y: 796, k: 1.02 }, 420); void s.g.wait(480).then(() => { if (s.over) return; e.classList.add('on'); s.g.snd.sfx('press', { rate: 0.7 }); }); };
const pop = (s: Stage): void => { const e = toaster13?.el.querySelector('.en-toaster'); if (!e || e.classList.contains('up')) return; e.classList.remove('on'); e.classList.add('up'); s.g.snd.sfx('toast'); s.w.shake(0.1); s.L.pop(); };
/** Two slices on one plate. You eat both, and she gets both. */
const serve = (s: Stage): void => { void toaster13?.out({ y: 1400, r: 6 }, 260); eaten13 = 0; const one = h('i.en-toast', { html: toast(0, 280, false, 4) }), two = second13 = h('i.en-toast.back', { html: toast(0, 280, false, 8) }); bread13 = [one]; plate13 = s.drop(h('div.en-plate', null, h('i', { html: light13(s, plate()) }), two, one, h('i.en-steam', { html: steam() })), { x: 1590, y: 1360 }, { x: 1590, y: 872, r: -1.5, k: 1 }, 440); };
const again13 = (s: Stage): void => { const e = second13; if (!e) return; bread13.at(-1)?.animate([{}, { opacity: 0 }], { duration: 260, fill: 'forwards' }); second13 = null; eaten13 = 0; bread13.push(e); e.classList.remove('back'); void s.g.wait(320).then(() => { e.innerHTML = toast(0, 280, true, 8); s.g.snd.sfx('lipstick', { vol: 0.5, rate: 0.7 }); }); };
const inside = async (s: Stage): Promise<void> => { s.g.ui.hush(); await s.tween(260, (k) => { s.g.gfx.post.fade = k; if (hall13) hall13.style.opacity = String(1 - k); }); s.dark(); s.box.replaceChildren(); hall13 = null; s.home(); s.room({ bulbs: 0, moon: 1, dusk: MOONLIT, her: { body: 'sit', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm' } }); s.L.drawn = s.g.run?.mouth7 ?? PRESETS[4]; s.L.wear = 1; s.dark(); s.g.playMusic('knock', 2.4); await s.lift(700); };
const knock: Show = {
  cut: true, enter: async (s) => { hall13 = leaf13 = toes13 = chain13 = null; pen13 = found13 = plate13 = page13 = toaster13 = null; second13 = null; bread13 = []; s.write('page'); const c = s.g.ui.title('3:04', E.nine); s.g.snd.music(null, undefined, 1); s.g.snd.ambience('dark'); c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' }); await tap(s, 2500); c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }); await s.g.wait(440); c.remove(); s.room({ bulbs: 0, moon: 1 }); s.dark(); },
  cues: {
    'fx:black#1': done, 'wait#1': done, 'Nine days later. 3:04': async (s, b) => { void s.lift(1100); const t = s.g.tr((b as { tell: never }).tell); await s.g.ui.line('tell', t.split(/(?<=[.。])\s*/).slice(2).join(spaceless(getLang()) ? '' : ' ')); return true; }, 'You were asleep': async (s) => { s.g.ui.hush(); await s.tween(220, (k) => { s.g.gfx.post.fade = k; }); await hall(s); await s.lift(360); },
    'fx:page#1': (s) => { slip(s, 1); return s.g.wait(420).then(done); }, 'lumi, 26. here for:': (s) => { s.leaf(41); if (found13) { void found13.out({ x: 300, y: 700, k: 1.1 }, 260); found13 = null; pen13 ??= pen(s); } }, 'It stops there': (s) => { [[200, 0], [480, 0], [900, -14], [1100, -14], [1300, -14], [2300, 0]].forEach(([ms, x], i) => void s.g.wait(ms).then(() => { shift(s, x); if (i % 5 !== 2 && i < 5) s.g.snd.sfx('lipstick', { vol: 0.5, rate: 1.5 }); })); }, 'fx:page': done, 'A second piece of paper': (s) => { slip(s, 2); }, 'Your hand finds the switch': (s) => { look13(s, 'switch', 0.4); s.g.snd.sfx('ui_move', { vol: 0.5, rate: 0.6 }); void s.typed().then(() => s.g.wait(500)).then(() => { if (!open13) look13(s, 'door', 0.5); }); },
    'fx:door': async (s) => { s.g.ui.hush(); if (!open13) { s.L.pose({ body: 'back', eyes: 'calm', mouth: 'smile', ant: 'up', wings: 'fold' }); s.w.outside = false; s.L.snap(); } await swing(s); if (!open13) s.w.outside = true; return true; }, 'It has rained': (s) => { s.g.snd.ambience('rain'); s.L.wet = 0; }, 'She keeps it shut': (s) => { s.L.nod(0.5); },
    'She has a page for yes': (s) => { const n = s.put(note('cross'), { x: 1196, y: 1300, r: 6 }), y = s.put(h('div.en-flip', null, h('i', { html: note('tick') }), h('i', { html: svg(230, 280, note('tick').replace(/<path[^>]*2f7a52[^>]*>/, '')) })), { x: 692, y: 1300, r: -7 }); void n.to({ y: 748 }, 360); void y.to({ y: 742 }, 360); void s.typed().then(() => { y.el.classList.add('on'); s.g.snd.sfx('page'); s.L.pose({ eyes: 'happy' }); void n.out({ y: 1300 }, 420); void s.g.wait(1500).then(() => y.out({ y: 1300 }, 400)); }); },
    'She nods. You can hear': (s) => { s.L.nod(1); for (let i = 0; i < 6; i++) void s.g.wait(900 + i * 260).then(() => s.g.snd.sfx('tap', { vol: 0.5 - i * 0.07, rate: 0.7 + (i % 3 === 2 ? 0.25 : 0) })); }, 'fx:black#2': async (s) => { s.g.ui.hush(); await s.tween(400, (k) => { s.g.gfx.post.fade = k; hall13!.style.opacity = String(1 - k); }); s.w.black = true; return true; }, '3:04, one night later': async (s) => { hall13!.style.opacity = '1'; s.w.black = false; await s.lift(300); s.g.gfx.post.fade = 0; },
    "hi. it's tomorrow.": (s) => { slip(s, 1); }, 'You had already taken': (s) => { s.L.pop(); }, 'She wipes her feet': async (s) => { if (!open13) await swing(s); void wipe(s); },
    'pose:sit': async (s) => { await inside(s); return true; }, 'hi, gorgeous.': (s) => { s.L.blush = 0.5; }, 'You look over at the lamp': (s) => { s.w.look(-150, -120, 1.12); void s.typed().then(() => s.w.look(0, -20, 1.04)); s.L.gaze = { x: 0, y: 0 }; },
    'fx:toast#1': (s) => { lever(s); return s.g.wait(500).then(done); }, 'You make toast. It is': (s) => { void s.said(0.8).then(() => { if (!s.over) pop(s); }); }, 'She pulls her chair in': (s) => { pop(s); serve(s); s.L.nod(0.4); }, 'You tell her exactly': (s) => { crunch(s, 1); }, 'You bite it next to': (s) => { crunch(s, 1); s.L.pose({ ant: 'up' }); s.L.shiver(0.5); s.L.pop(); }, 'i like that corner.': (s) => { crunch(s, 1); }, 'ask:The butter is still deciding.': (s) => { crunch(s, 1); }, 'You get to the middle': (s) => { crunch(s, 2); s.L.blush = 0.6; }, 'One slice takes': (s) => { crunch(s, 3); void s.typed().then(() => s.g.wait(300)).then(() => { if (!s.over) crunch(s, 4); }); }, 'fx:toast#2': (s) => { again13(s); return s.g.wait(500).then(done); }, 'The second slice': (s) => { crunch(s, 1); void s.g.wait(1200).then(() => { if (!s.over) crunch(s, 3); }); },
    // It is getting light, and nobody has put a lamp on.
    'Later she finds the paper': (s) => {
      void plate13?.out({ y: 1250 }, 300); const p = found13 = s.put(slipped(1), { x: 186, y: 1250, k: 0.62, r: 16 }, 'en-moonlit'), { g } = s; void (async () => { await p.to({ y: 936 }, 360, outCubic); s.L.gaze = { x: -0.8, y: 0.9 }; await s.said(0.55); for (const [r, k] of [[2, 0.7], [-7, 0.77]]) { if (s.over) return; g.snd.sfx('page', { vol: 0.35, rate: 0.8 }); await p.to({ r, k }, 300); await g.wait(260); } p.el.classList.add('day'); await s.typed(); if (!s.over) s.L.gaze = null; })();
      s.g.snd.ambience('dawn'); void s.tween(9000, (k) => { s.w.noon = Math.max(0, (k - 0.25) / 0.75); s.w.dusk = MOONLIT * (1 - smooth(0.55, 0.95, k)); }); // the moon stays until the day can do without it
      }, 'i know how this one': (s) => { s.leaf(); pen13 = pen(s); }, "what's your name?": (s) => { s.leaf(); pen13 = pen(s); },
    'She puts the pen away': (s) => { const at = pen13?.drop(), { g } = s; pen13 = null; s.L.nod(0.4); if (!at) return; const p = s.put(biro(), { x: at.x + 113, y: at.y + 119 }); void p.to({ x: 186, y: 924, r: 22 }, 420, outCubic).then(() => { g.snd.sfx('tap', { vol: 0.4, rate: 1.4 }); }); void s.said(0.5).then(async () => { if (s.over) return; click(g); await g.wait(420); await p.out({ x: 90, y: 1240, r: 74 }, 340); }); },
    'The mouth you drew opens': (s) => { s.w.look(0, -84, 1.34); s.L.gaze = { x: 0, y: 0 }; s.g.snd.ambience(null); void s.said(0.3).then(() => { if (!s.over) s.L.gape = 0.55; }); }, '{name}.': (s) => { s.w.noon = 1; s.L.blush = 0.9; [1, 0.5, 0.95, 0.35, 0.5].forEach((k, i) => void s.g.wait(i * 130).then(() => { if (!s.over) s.L.gape = k; })); }, 'You put in two more slices': (s) => { s.L.gape = 0; lever(s, 1560); s.g.playMusic('knock', 1.2); s.g.snd.ambience('day'); s.w.shake(0.06); s.L.pose({ eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' }); s.L.pop(); s.w.look(0, -30, 1.12); s.L.gaze = null; },
  },
  named: (s, ask) => told(s, ask, pen13),
  leave: async (s) => { s.w.look(0, 0, 1); pop(s); s.L.jump(0.8); await s.g.wait(1100); }, rest: (s) => { s.home(); s.room({ bulbs: 0, noon: 1, wear: 1, her: { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' } }); s.w.showBulbs = 0; s.L.drawn = s.g.run?.mouth7 ?? PRESETS[4]; s.L.blush = 0.5; },
};
const tap = (s: Stage, ms: number): Promise<void> => new Promise((r) => { let on = true; const end = (): void => { if (on) { on = false; off(); r(); } }; const off = s.g.listen({ down: () => { end(); return true; }, key: (k) => { if (k !== 'ok') return false; end(); return true; } }); void s.g.wait(ms).then(end); });

// ================================================================ 14 OLD MAIDS
const oldmaids: Show = {
  cut: true,
  enter: (s) => { const { w, L } = s; s.room({ bulbs: 0, dawn: 1, open: true, her: { body: 'sit', eyes: 'calm', mouth: 'none', ant: 'droop', wings: 'fold' } }); s.dark(); L.hands = 'cards'; /* A hand as it can really be: what she holds, you hold too, and one of yours is the Blackout. */ (['cat', 'teacup', 'snail', 'cake'] as const).forEach((sym, i) => { const c = w.add({ id: 300 + i, sym, bow: false }, 'lumi'); w.hers.push(c.id); c.alpha = 0.86; }); (['snail', 'blackout', 'cat', 'cake', 'teacup'] as const).forEach((sym, i) => { const c = w.add({ id: 310 + i, sym, bow: false }, 'you'); w.you.push(c.id); c.alpha = 0.86; }); w.layout(); for (const c of w.cards.values()) { c.jump(c.x.to, c.y.to, c.r.to, c.s.to); c.flip.snap(c.flip.to); c.dim = 0.35; } void s.lift(1600); },
  cues: {
    'The cards are so worn': (s) => { const all = [...s.w.cards.values()]; s.g.snd.sfx('card_hover', { vol: 0.4 }); void s.tween(1800, (k) => { for (const c of all) c.worn = k; }); void s.typed().then(() => { s.L.gaze = { x: 0.9, y: -0.6 }; return s.g.wait(1200); }).then(() => { s.L.gaze = null; }); }, "take your time.": (s) => { s.w.look(0, -30, 1.08); }, 'The window is open': (s) => { s.w.look(0, 0, 1); s.w.blow(); s.g.snd.sfx('wind', { vol: 0.4 }); }, 'She hums the tune': (s) => { s.L.pose({ eyes: 'closed', ant: 'calm' }); s.g.playMusic('gone', 3); void s.g.wait(2300).then(() => { if (!s.over) s.g.snd.hum('sing', { vol: 0.35, rate: 0.7 }); }); },
    "It is somebody's turn": (s) => { s.L.pose({ eyes: 'calm' }); const id = s.w.you[1]; s.w.liftedYou = id; s.w.layout(); },
  },
  leave: (s) => s.g.wait(500), rest: (s) => { s.room({ bulbs: 0, dawn: 1, open: true, her: { eyes: 'sly', mouth: 'none', ant: 'calm', wings: 'fold' } }); },
};

export const shows: Record<EndingId, Show> = { goodnight, lightsout, wrapped, window: other, threadbare, specimen, bzzt, sleep, winner, onemore, stairs, moonrise, knock, oldmaids };
/** Where a beat's cue is looked up. */
export function nameOf(b: Beat): string { return 'fx' in b ? `fx:${b.fx}` : 'say' in b ? b.say.en : 'write' in b ? b.write.en : 'tell' in b ? b.tell.en : 'paper' in b ? b.paper.en : 'pose' in b ? `pose:${b.pose.body ?? ''}` : 'wait' in b ? 'wait' : 'ask' in b ? `ask:${b.ask[0].t.en}` : ''; }
