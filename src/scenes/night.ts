import { extra, gifts, insomnia, items, nights, presents } from '../content/index.ts';
import { dusted } from '../content/faces.ts';
import type { Beat, EndingId, NightScript, RuleId, T, TrickId } from '../content/types.ts';
import { relight, short } from '../content/relight.ts';
import { iconUrl } from '../art/icons.ts';
import { clamp, outCubic } from '../engine/ease.ts';
import { vibrate } from '../engine/input.ts';
import type { Game } from '../game.ts';
import { questions, refill, sillies } from '../game/ask.ts';
import { liars } from '../game/duel.ts';
import { facts, newBelief, rehearsed, revealed, type Belief } from '../game/infer.ts';
import { addRule, apply, baseOf, doubleOffered, handsIn, hear, heard, hiddenBy, lights, MAX_TRICKS, offerRules, offerTricks, prepareHand, prizes, reward, ruleDue, settleHand, SOCKETS, startNight, wrapped, type Outcome, type Ready, type RewardKind, type Run } from '../game/run.ts';
import { wipeMouth } from '../game/tricks.ts';
import { cutin, warmCutins } from '../ui/cutin.ts';
import { closeUp, warmClose } from '../ui/closeup.ts';
import { changeText, S, TEACH } from '../ui/strings.ts';
import { E } from '../ui/strings_ending.ts';
import { hurry } from '../ui/corners.ts';
import { toCards } from './week.ts';
import { Duel, type HandEnd } from './duel.ts';
import { trickText } from './hud.ts';
import { besides, gift, leaves, play, pose, toBlack, type PlayOpt } from './play.ts';
import { drawMouth, letters } from './draw.ts';
import { colourOf, usual } from './stagehand.ts';
import { lastCards } from './finale.ts';
import { resultSheet } from './sheet.ts';
import type { Change } from '../game/talk.ts';

const TRACK = ['duel', 'duel', 'duel', 'duel', 'duel2', 'candle', 'duel2', 'last'] as const;
export const trackOf = (r: Run): string => r.endless ? (r.night % 2 ? 'duel2' : 'duel') : TRACK[r.night];
/** The script of tonight. Endless nights are put together from the Insomnia texts. */
export function nightOf(r: Run): NightScript {
  if (!r.endless) return nights[r.night]; const l = insomnia.nights, line = l[(r.night - 1) % Math.max(1, l.length)];
  return { id: r.night, title: S.night, clock: '3:04', enter: [{ fx: 'light' }, { fx: 'music' }, { pose: { body: 'sit', eyes: r.night % 3 ? 'happy' : 'sly', mouth: 'smile', ant: 'up', wings: 'open' }, ms: 500 }, ...(line ? [{ tell: line }] : [])], leave: [{ pose: { eyes: 'closed', mouth: 'smile', ant: 'droop', wings: 'fold' }, ms: 700 }, { fx: 'black' }], barks: insomnia.barks };
}
const copy = <A>(x: A): A => JSON.parse(JSON.stringify(x)) as A;

export function options(g: Game): PlayOpt {
  return { music: () => g.playMusic(g.run && !g.run.endless && g.run.night === 5 && !g.world.candle ? 'duel2' : g.run ? trackOf(g.run) : 'title'), name: () => letters(g), camera: () => (g.run && !g.run.endless && (g.run.night === 3 || g.run.night === 7) ? drawMouth(g) : Promise.resolve()) };
}
/** Prepares the room for a night: bulbs, wings, light, sound. */
export function dress(g: Game, first = false): void {
  const r = g.run!, w = g.world, L = w.lumi, n = r.night; w.noon = 0; w.dawn = 0; w.dusk = 0; w.stripe = 0; leftHere(w, r); w.candle = 0; w.candleNo = r.again ? 8 : 9; w.setBulbs(n === 1 && !r.endless && first ? r.bulbs.slice(0, 1) : r.bulbs, true); w.showBulbs = 1; w.showTable = 1; L.wear = 5 - r.wings; L.hands = 'arms'; L.drawn = r.endless ? null : n === 7 ? r.mouth7 : n === 3 || (n === 4 && !r.again) ? r.mouth3 : null; L.hang = n === 4 && !r.again && !r.endless && first ? 1 : 0; L.handSmile = 0; w.windowOpen = n === 7 && !r.endless; L.smear = 0; L.mouthAlpha = 1; w.outside = true; L.pose({ body: 'gone', eyes: 'calm', mouth: n === 0 ? 'none' : 'smile', ant: 'calm', wings: 'fold' }); worn(g); L.colour = colourOf(r); if (first) delete r.stage; w.restore(r.stage); const rain = r.endless ? n > 1 && n % 4 === 3 : n === 3; w.rain = rain ? 1 : 0; g.snd.ambience(rain ? 'rain' : 'room');
}
/** The clock and the name of the night, on black. */
export async function titleCard(g: Game): Promise<void> {
  const r = g.run!, s = nightOf(r), post = g.gfx.post; g.world.black = true; post.fade = 1; g.snd.music(null, undefined, 1); const c = g.ui.title(s.clock, r.flags.still && !r.night ? g.tr(E.still) : g.tr(s.title, { n: r.night })); g.snd.sfx('tap', { vol: 0.25 }); c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' });
  await g.ui.rest(2300); c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' }); await g.wait(480); c.remove();
}
/** Waits, but a tap is enough. */
export const skippable = (g: Game, ms: number): Promise<boolean> => g.ui.rest(ms);

export type NightResult = { end: EndingId } | { end: null; dark: boolean };
/** One night from the title card to dawn. Returns an ending when the week ends here. While it runs nothing else may ask for attention; what was earned meanwhile is shown on the black after it. */
export async function runNight(g: Game, from = 0): Promise<NightResult> { g.atTable = true; const x = await night(g, from); if (!x.end && !x.dark) await g.awards(); g.atTable = false; return x; }
async function night(g: Game, from: number): Promise<NightResult> {
  const r = g.run!, n = r.endless ? -1 : r.night, s = nightOf(r), w = g.world, o = options(g); let old: { s: HandEnd['s']; ready: Ready } | null = null, told = false;
  /** Between the cards a scene is told once a night. Whoever plays the night again gets the short way, and what the scene has done to the room. */
  const scene = async (key: string, beats: readonly Beat[] | null | undefined): Promise<EndingId | null> => {
    told = false; if (!beats?.length) return null; const k = heard(r, key) ? `${key}+` : key, x = k === key ? beats : heard(r, k) ? null : short[`${n}.${key}`]; if (!x) { leaves(g, beats, true); return null; } hear(r, k); told = true; const e = await play(g, x, o); cutin(g, null); /* what was shown belongs to the scene, not to the papers after it */ if (x !== beats) leaves(g, beats, true); return e;
  };
  warmCutins(); warmClose(); if (from === 0 && !r.met) {
    if (n === 1 && r.again) for (const k of ['mug', 'scarf', 'light']) if (g.data.taught.includes(`gift.${k}`)) r.flags[`has-${k}`] = true;
    if (!r.endless) g.data.nights[n] = copy({ ...r, retry: 0 }); startNight(r); g.checkpoint(); dress(g, true); await titleCard(g);
    const saw = `saw.${n}${r.again && s.enterAgain ? '.2' : ''}`, quick = !r.endless && g.data.taught.includes(saw) ? hurry(g, n ? undefined : () => toCards(g)) : null; /* an opening that you know may be run through */
    const e = await play(g, r.again && s.enterAgain ? s.enterAgain : s.enter, o); cutin(g, null); quick?.(); if (e) return { end: e }; if (!r.endless) g.first(saw); r.met = true; r.stage = w.kept; g.data.open = copy(r); g.checkpoint(); if (ruleDue(r)) await houseRule(g); await newBulb(g); if (n === 1 && r.again && r.flags['has-mug']) { await g.ui.line('tell', gifts.ownMug); g.ui.hush(); } if (GIVEN[n] === 0) await present(g, o);
  } else { // Coming back in the middle of a night, or trying it again: the same lights as before, no top-up. The hand by candle is a story, and is not played twice.
    r.hand = from || (heard(r, 'candle') ? 1 : 0); dress(g); if (n === 4) w.lumi.drawn = null; if (n === 6 && from >= 2) w.lumi.handSmile = 1; w.outside = false; w.lumi.pose({ body: 'sit', eyes: 'calm', mouth: w.lumi.handSmile ? 'none' : 'smile', ant: 'calm', wings: 'calm' }); w.lumi.snap(); w.black = false; g.gfx.post.fade = 0; if (n === 5 && !heard(r, 'before.1')) { w.candle = 1; w.showBulbs = 0; } if (!r.stage) w.restore(usual(r, r.hand)); for (let h = 1; h <= r.hand; h++) if (heard(r, `before.${h}`)) leaves(g, s.before?.[h]); o.music?.();
    if (from === 0 && r.retry) { if (w.candle) g.snd.sfx('match'); else { g.snd.sfx('power_up'); w.flicker(0.9); } await g.wait(500); await play(g, backOn(r), o); g.ui.hush(); } if (from === 0 && ruleDue(r)) await houseRule(g); if (from === 0 && GIVEN[n] === 0) await present(g, o); }

  let back = from > 0; while (r.hand < handsIn(r)) {
    const h = r.hand; if (h > 0 && GIVEN[n] === h) await present(g, o); if (h > 0) { const e = await scene(`before.${h}`, s.before?.[h]); if (e) return { end: e }; if (told) { r.stage = w.kept; g.checkpoint(); } } g.ui.hush();
    let double = false; if (doubleOffered(r)) { if (told || back) { back = false; void pose(g, { body: 'sit', eyes: 'calm', ant: 'calm', wings: 'calm' }); await g.ui.rest(900); } /* one breath between a story and a bet, and when you have only just sat down again */ double = await twoLights(g); }
    const ready = prepareHand(r, double); const special = ready.plan.special; if (special === 'candle') { w.candle = 1; w.showBulbs = 0; } if (old && ready.change && !special) await notice(g, ready.change, ready.cfg.acting.length, n === 2 && ready.change === 'less' && g.first('t.less') ? TEACH.less : undefined);
    if (h === 0 && ready.cfg.baseStake === 1 && !r.endless && n === 1) g.first('t.counts') && (await rule(g, TEACH.counts));

    const belief = carry(r, old, ready); const d = new Duel(g, {
      ready, belief, old: old && !special && liars(old.s).length ? liars(old.s) : null /* three times "was REAL" would tell nothing, and one of them has just been caught */, barks: special === 'candle' ? extra.candle : special === 'quiet' ? extra.quiet : s.barks, notes: !special || special === 'smile', practice: special === 'practice', candle: special === 'candle', quiet: special === 'quiet', asks: (r.endless || n === 4 || (n >= 5 && !special) || special === 'smile') && n !== 7,
      ...(special === 'candle' ? { tells: extra.tells } : {}), ...(special === 'smile' ? { middle: async (x: Duel) => { const L = w.lumi, off = (): void => { if (L.lastPose.mouth === 'none') { g.ticks.delete(off); L.handSmile = 1; } }; /* what is gone from her face is on her hand, before anybody mentions it */ g.ticks.add(off); await scene('smile', extra.smile); g.ticks.delete(off); cutin(g, null); L.handSmile = 1; x.setBarks(extra.quiet); w.lumi.pose({ mouth: 'none' }); return wipeMouth(x.s); } } : {}), ...(special === 'final' ? { last: (x: Duel) => lastCards(g, x) } : {}),
    });
    if (h === 0 && g.track !== trackOf(r)) g.playMusic(trackOf(r)); g.tuneMusic(); w.lumi.maskDown = true; const end = await d.play(); w.lumi.maskDown = false; if (special === 'final' && !end.stopped) await lastCards(g, d, true); if (special === 'final' || end.stopped) { const e = g.finale; if (e) return { end: e }; }
    old = { s: end.s, ready }; const o2 = await after(g, d, end, ready); if (o2.dark) { await d.tidy(); return { end: null, dark: true }; }
    if (special === 'candle') { hear(r, 'candle'); d.takeUp(); await play(g, end.lied ? extra.lied : extra.toldTruth, o); } if (special === 'quiet' && end.noticed) await play(g, extra.noticed, o);
    await d.tidy(); if (o2.rewards) for (let i = 0; i < o2.rewards; i++) { const e = await choosePrize(g, i > 0); if (e) return { end: e }; }
    const e = o2.nobody ? null : await scene(`${o2.won ? 'won' : 'lost'}.${h}`, (o2.won ? s.won : s.lost)?.[h]); if (e) return { end: e }; g.ui.hush(); r.hand = h + 1; r.stage = w.kept; g.checkpoint();
  }
  if (n === 7) return { end: g.finale ?? 'goodnight' }; if (GIVEN[n] === handsIn(r)) await present(g, o);
  const e = await play(g, r.again && s.leaveAgain ? s.leaveAgain : s.leave, o); if (e) return { end: e }; g.ui.hush(); await toBlack(g, 900); await g.wait(200); return { end: null, dark: false };
}
/** What she says when you have turned the lights back on: another line for every try, and nothing about a new bulb when there is none. */
function backOn(r: Run): readonly Beat[] { const last = relight.length - 1, i = r.retry > 2 ? last : [0, 1, 2, 3].map((k) => (r.night + r.retry + k) % last).find((k) => !heard(r, `relight.${k}`) && (k !== 2 || r.bulbs.length < SOCKETS)) ?? last; hear(r, `relight.${i}`); return relight[i]; }
/** What the player may know about the next hand: everything was shown after the last one, then she changed one thing. */
function carry(r: Game['run'], old: { s: HandEnd['s']; ready: Ready } | null, ready: Ready): Belief { const c = ready.cfg; return ready.plan.who ? revealed(c.acting) : !old || r!.hand === 0 || ready.burning.length || !ready.change || ready.plan.act !== undefined ? newBelief(c.acting.length, c.hidden, c.honest) : rehearsed(revealed(liars(old.s)), ready.change, c.acting.length, [...c.hidden, ...c.honest]); }

// ================================================================ between the hands
/** A rule on paper, between two hands. It waits for a click and goes to the others. */
async function rule(g: Game, text: T): Promise<void> { besides(g); const read = g.ui.line('paper', text); g.ui.keep(g.first('kept')); await read; g.ui.hush('paper'); }
/** What is different about her in the next hand. `why`: the rule behind it, which says the same and more. */
async function notice(g: Game, c: Change, n: number, why?: T): Promise<void> { const L = g.world.lumi; besides(g); g.snd.sfx('page'); g.world.lumi.pose({ eyes: 'sly', body: 'turn' }); void pose(g, { ant: 'twitch', wings: 'flap' }); if (why) await rule(g, why); else await g.ui.line('paper', changeText(c, n), { n }); g.ui.hush('paper'); L.pose({ body: 'sit', eyes: 'calm', ant: 'calm', wings: 'calm' }); }
async function twoLights(g: Game): Promise<boolean> {
  besides(g); void pose(g, { body: 'lean', eyes: 'sly', ant: 'up', wings: 'calm' }); g.snd.hum('sly'); const shout = g.ui.shout(S.double, 'stay small'); const r = g.run!, n = baseOf(r), lit = lights(r), cost = (x: number, p: number): string => `${g.tr(x >= lit ? S.lossAll : x === 1 ? S.loss1 : S.lossN, { n: x })}\n${g.tr(p === 1 ? S.gain1 : S.gainN, { n: p })}`; const k = await g.ui.choose([{ t: S.doubleNo, sub: cost(n, prizes(r, false)), big: true }, { t: S.doubleYes, sub: cost(n + 1, prizes(r, true)), big: true, dark: true }], { cols: 2 }); shout.remove(); g.ui.hush('paper'); if (k === 1) { g.tally('doubles'); g.snd.sfx('bulb_kiss'); g.world.flicker(0.3); g.world.lumi.jump(0.7); await g.wait(300); } g.world.lumi.pose({ body: 'sit' }); return k === 1;
}
async function houseRule(g: Game): Promise<void> {
  const r = g.run!; const two = offerRules(r); g.ui.hush(); g.snd.sfx('page'); g.ui.put('paper', S.rule); g.purse.pin(true); const k = await g.ui.choose(two.map((x) => ({ t: items.rules[x]?.name ?? x, sub: items.rules[x]?.rule, big: true, html: icon(x) })), { cols: 2, cls: 'wide' }); g.purse.pin(false); const id: RuleId = two[k], gone = addRule(r, id); g.tally('rule.' + id); g.ui.hush(); worn(g); if (gone) { g.snd.sfx('page', { rate: 0.8 }); g.ui.put('paper', S.ruleOut, { x: g.tr(items.rules[gone]?.name ?? gone) }); await g.ui.heard(); g.ui.hush(); } const say = items.rules[id]?.lumi; void pose(g, { eyes: 'sly', ant: 'up', wings: 'open' }); if (!say || heard(r, `rule.${id}`)) return; hear(r, `rule.${id}`); g.snd.hum('sly'); await g.ui.line('speech', say); g.ui.hush();
}
/** A bulb that was not there last night. She sees it before she sees you, for a slow second, and you see it too. Coloured ones speak for themselves in the hand they burn in; without her mouth on, and before the last hand, she says nothing. */
async function newBulb(g: Game): Promise<void> {
  const r = g.run!, w = g.world, f = r.fresh, L = w.lumi; if (!f || (r.night === 5 && !r.endless)) return; delete r.fresh; const say = items.bulbs[f.kind]?.lumi, k = `quip.${f.kind}`; if (!say || r.flags[k] || (r.night === 7 && !r.endless) || !r.bulbs[f.i]?.on || r.bulbs[f.i].kind !== f.kind || f.kind === 'rose' || f.kind === 'mint' || f.kind === 'violet') return; r.flags[k] = true;
  g.ui.hush(); const b = w.bulbs[f.i], [x, y] = w.bulbAt(f.i); b.swing.kick(0.8); g.snd.sfx('bulb_squeak', { vol: 0.5 }); void pose(g, { body: 'sit', eyes: 'wide', ant: 'up', wings: 'calm' }); L.gaze = { x: clamp((x - 960) / 420, -1, 1), y: clamp((y - 430) / 260, -1, 0) }; b.glow.kick(3); w.look(clamp((x - 960) * 0.3, -110, 110), -58, 1.14); await g.wait(1200); g.snd.hum('sly'); void pose(g, { mouth: f.kind === 'warm' || f.kind === 'night' ? 'smile' : 'pout' }); const back = (): void => { L.gaze = null; w.look(0, 0, 1); }; void g.dir.wait(800).then(back); await g.ui.line('speech', say); back(); g.ui.hush();
}
const icon = (x: RuleId | TrickId): string => `<i class="pic" style='background-image:${iconUrl(x, 150)}'></i>`;
/** Before which hand she gets what you bought at Watt's. Night 5: when the light is back. Night 6: after the last hand, when nobody is playing any more. */
const GIVEN: Partial<Record<number, number>> = { 4: 0, 5: 2, 6: 3, 7: 0 };
async function present(g: Game, o: PlayOpt): Promise<void> {
  const r = g.run!, id = wrapped(r)[0], x = presents.find((p) => p.id === id); if (!id || !x) return; r.flags[`has-${id}`] = true; g.first(`gift.${id}`); apply(r, id === 'light' ? { trust: 1 } : { att: 1 }); g.tally('gifts'); g.ui.hush(); await play(g, x.given, o); g.ui.hush(); g.checkpoint();
}
/** What of hers is in your room by now. On night 3 she leaves the umbrella, on night 4 she has to come back for it. */
function leftHere(w: Game['world'], r: Run): void { const n = r.endless ? r.night + 2 : r.night, all = r.endless || r.again; w.things.clear(); if (n > 1 || all) w.things.add('toaster'); if (n > 2 || all) w.things.add('leaves'); if (n > 3 || all) w.things.add('spoons'); if (n === 4) w.things.add('umbrella'); if (r.endless && r.night > 2) w.things.add('slippers'); for (const [k, x] of [['mug', 'mug'], ['scarf', 'scarf'], ['light', 'bean']] as const) if (r.flags[`has-${k}`]) w.things.add(x); }
/** House rules that change what she wears. */
export function worn(g: Game): void { const h = hiddenBy(g.run!); g.world.lumi.costume = h.includes('eyes') ? 'mask' : h.includes('antennae') ? 'hat' : h.includes('wings') ? 'blanket' : null; }

/** Lights out, dust, what was a lie and what was not. */
async function after(g: Game, d: Duel, end: HandEnd, ready: Ready): Promise<Outcome> {
  const r = g.run!, w = g.world, special = ready.plan.special; const o = settleHand(r, end.s, ready.burning, end.wool); g.tally('hands'); g.tally(o.won ? 'won' : o.nobody ? 'nobody' : 'lost'); if (o.won && r.seen.won === 1) g.unlock('first-win');
  const quiet = special === 'practice' || special === 'candle' || special === 'quiet'; if (!quiet && o.won && r.bulbs.filter((b) => b.on).length + o.burnt.length === 1) g.unlock('one-light'); const news = o.out.length + o.burnt.length > 0 || o.saved;
  // One thing after the other: the paper with what was a lie, then what she has to say and what happens to the lights, then the prize.
  d.hud.show(false); if (!quiet) { await resultSheet(g, end, o, facts(end.belief), d.sym); await g.ui.next(); g.ui.hush(); g.ui.top.replaceChildren(); } if (end.wool && !o.won && !o.nobody && !quiet && end.s.cfg.mouth !== 'none') d.offended(); else d.say(o.won ? 'won' : o.nobody ? 'nobody' : 'lost', 2.2); await g.wait(news || quiet ? 500 : 60);
  if (o.out.length) await kissed(g, o.out, end.s.cfg.mouth !== 'none');
  if (!o.dark && o.burnt.length) { await g.ui.heard(); g.ui.hush(); } for (const i of o.burnt) { g.snd.sfx('bulb_flicker'); w.snuff(i, false); await g.wait(260); }
  if (o.dark) { g.tuneMusic(); await g.ui.rest(900); g.ui.hush(); return o; } // the night ends with its last light, nothing is counted any more
  if (o.burnt.length && g.first('t.burnt')) await g.ui.line('paper', S.burnt); if (o.saved) { g.snd.hum('sulk'); w.setBulbs(r.bulbs, false); await g.ui.line('paper', S.moon); } if (o.dust) g.purse.gain(o.dust);
  g.tuneMusic(); if (news) await g.ui.rest(900); await g.ui.heard(); g.ui.hush(); return o;
}
let kissedOn = -1;
/** She kisses the bulbs out, faster and faster. Without a mouth there is no kiss on the glass. Her antennae lean to the window every time. */
export async function kissed(g: Game, out: number[], kiss = true): Promise<void> {
  const w = g.world, L = w.lumi, beat = [500, 350, 250, 150]; const lips = L.mouthShape; void pose(g, { eyes: 'closed', ...(kiss ? { mouth: 'kiss' as const } : {}), ant: 'right', wings: 'open' }); const hick = kiss && out.length >= 3 ? 1 + Math.floor(Math.random() * (out.length - 1)) : -1;
  const near = kiss && out.length > 0 && !g.ui.fast && (out.length > 1 || kissedOn !== g.run?.night); if (near) { kissedOn = g.run?.night ?? -1; closeUp(g, 'kiss'); await g.wait(360); }
  for (let i = 0; i < out.length; i++) { if (near && i === 1) closeUp(g, null); L.jump(0.6); L.gaze = { x: w.bulbAt(out[i])[0] < 960 ? -0.9 : 0.9, y: -1 }; if (kiss) g.snd.sfx('bulb_kiss'); g.snd.sfx('bulb_off', { delay: kiss ? 90 : 0, rate: 1 + i * 0.05 }); w.snuff(out[i], kiss); w.shake(0.1); vibrate(18); await g.wait(beat[Math.min(3, i)]); if (i === hick) { g.snd.hum('hiccup'); w.bulbs[out[i]].on = true; w.flicker(0.35); await g.wait(330); w.snuff(out[i], true); g.snd.sfx('bulb_off', { rate: 1.2 }); await g.wait(200); } }
  if (near) { if (out.length < 2) await g.wait(260); closeUp(g, null); } L.gaze = null; if (kiss) L.mouth(lips === 'kiss' ? 'smirk' : lips); if (kiss && out.length > 1) g.snd.hum('happy', { vol: 0.7 });
}

// ================================================================ prizes
async function choosePrize(g: Game, more: boolean): Promise<EndingId | null> {
  const r = g.run!, L = g.world.lumi; g.ui.hush(); refill(r); if (L.body !== 'sit') void pose(g, { body: 'sit' }); if (g.first('t.dust')) { g.purse.pin(true); await g.ui.line('paper', TEACH.dust); } g.ui.put('paper', more ? S.again : S.pickReward); g.purse.pin(true); /* every sentence has its own line */ const rows = (...t: T[]): string => t.map((x) => g.tr(x, { n: r.wings }).replace(/([.。！])\s*(?=\S)/g, '$1\n')).join('\n'); const asks = questions(r, g.data.truths).length > 0, fun = sillies(r, g.data.dares).length > 0; /* No answer and no silly thing comes twice in a week. The paper says so before you choose, and the dare still pays. */
  const pays = (): string => { const l = rows(!r.endless && r.night < 3 ? S.dareSub0 : r.tricks.length < MAX_TRICKS ? S.dareSub : S.dareFull); return fun ? l : [g.tr(S.dareOut), ...l.split('\n').slice(1)].join('\n'); };
  const k = await g.ui.choose([{ t: S.truth, sub: asks ? S.truthSub : S.truthOut, big: true, off: !asks }, { t: S.dare, sub: pays, big: true }, { t: S.dustPick, sub: () => (r.wings < 1 ? rows(S.wingsNone) : rows(S.dustSub, r.wings === 1 ? S.wingsLast : S.wingsLeft)), big: true, off: r.wings < 1, dark: r.wings === 1 }], { cols: 3, cls: 'wide' }); g.purse.pin(false); g.ui.hush(); const kind = (['truth', 'dare', 'dust'] as RewardKind[])[k]; g.tally('prize.' + kind);
  if (kind === 'truth') { const e = await truth(g); reward(r, 'truth'); return e; }
  if (kind === 'dare') { const e = await dare(g); g.ui.hush(); const t = reward(r, 'dare', e ? 'any' : await pickTrick(g)); if (e) return e; if (t) await gift(g, t); else g.purse.gain(1); return null; }
  // The one prize that costs her something. No fanfare: the music holds its breath, you see the wing from close by, and then what is missing.
  const w = g.world; g.snd.duck(0.06, 3.2); void pose(g, { eyes: 'closed', ant: 'droop', wings: 'open' }); w.look(330, -170, 1.62); await g.wait(700); g.snd.sfx('dust'); L.flutter(1); w.dust(40); await g.wait(420); reward(r, 'dust'); L.wear = 5 - r.wings; await g.ui.rest(1300);
  L.pose({ wings: 'droop', eyes: 'away' }); w.look(0, 0, 1); g.purse.gain(3); const said = `dusted.${r.wings}`; if (heard(r, said)) await g.ui.rest(900); else { hear(r, said); await play(g, [dusted[Math.min(dusted.length - 1, r.wings)]]); } g.ui.hush(); return null;
}
/** From night 3 on a dare pays a trick, and you choose it from two. */
async function pickTrick(g: Game): Promise<TrickId | 'any'> {
  const two = offerTricks(g.run!); if (two.length < 2) return 'any'; g.ui.put('paper', S.oneTrick); const k = await g.ui.choose(two.map((x) => ({ t: items.tricks[x]?.name ?? x, sub: () => trickText(g, x), big: true, html: icon(x) })), { cols: 2, cls: 'wide' }); g.ui.hush(); g.first(`trick.${two[k]}`); return two[k]; // what it does stood on the button
}
/** She answers in writing, with her sleeve over her mouth. */
async function truth(g: Game): Promise<EndingId | null> {
  const r = g.run!, two = questions(r, g.data.truths); if (!two.length) return null;
  g.ui.put('paper', S.ask); const k = await g.ui.choose(two.map((t) => ({ t: t.q }))); const t = two[k]; r.asked.push(t.id); if (!g.data.truths.includes(t.id)) g.data.truths.push(t.id); g.ui.hush(); return play(g, t.a, options(g));
}
async function dare(g: Game): Promise<EndingId | null> {
  const r = g.run!, two = sillies(r, g.data.dares); if (!two.length) { void pose(g, { eyes: 'away', ant: 'droop', wings: 'calm' }); return null; } g.ui.put('paper', S.oneDare); const k = await g.ui.choose(two.map((d) => ({ t: d.t }))); const d = two[k]; r.dared.push(d.id); if (!g.data.dares.includes(d.id)) g.data.dares.push(d.id); g.ui.hush(); return play(g, d.beats, options(g));
}

// ================================================================ lights out
/** The last light is gone. Not a punishment: she stays, and you may try the night again. */
export async function lightsOut(g: Game, sub: T): Promise<'again' | 'menu'> {
  g.atTable = true; /* no prize falls into this moment */ const post = g.gfx.post; cutin(g, null); g.snd.music(null, undefined, 0.4); g.snd.sfx('power_down'); g.snd.ambience('dark'); void pose(g, { eyes: 'wide', ant: 'droop', wings: 'fold', mouth: 'none' }); await g.dir.tween(700, (k) => { post.saturation = 1 - 0.4 * k; }, outCubic); await g.wait(900); g.unlock('dark'); g.tally('dark'); const s = g.ui.shout(S.dark, 'stay cold'); await g.wait(700); g.snd.hum('sing_dark'); const k = await g.ui.choose([{ t: S.relight, sub, big: true, cls: 'long' }, { t: S.menu }], { high: false, cols: 1 }); s.remove(); post.saturation = 1; g.atTable = false; return k === 0 ? 'again' : 'menu';
}
