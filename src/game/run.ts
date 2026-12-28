import type { Drawn } from '../art/drawnmouth.ts';
import type { BulbId, Cond, Effects, EndingId, GiftId, RuleId, T, TrickId } from '../content/types.ts';
import { liars, stake, type HandCfg, type HandState, defaultHand } from './duel.ts';
import { newReader, type ReaderState } from './reader.ts';
import { Rng, type RngState } from './rng.ts';
import { LIVE, actingFor, rehearse, type Change, type Part } from './talk.ts';

/** Everything a week remembers. Plain data: it is saved as it is, and a copy is kept from the start of every night. */
export type Why = 'sleep' | 'dark' | 'waiting';
export interface Bulb { kind: BulbId; on: boolean }
/** The names are stage directions; `word` is the line whose word in quotation marks still stands in the dust. */
export interface Kept { on: string[]; word?: T; /** How far the candle has burned down. */ burn?: number; /** What stands on the paper she holds up beside her: the house rules, or her report. `you` = in your handwriting. */ lines?: { t: T | null; v?: Record<string, string | number>; you?: true; /** underlined */ twice?: true }[] }
export interface Run {
  v: 1; seed: number; rng: RngState;
  /** Second week and later: she remembers. */
  again: boolean;
  /** Insomnia: an endless run with its own rules. */
  endless: boolean;
  night: number; hand: number;
  bulbs: Bulb[]; dust: number;
  /** 0 to 10 */ att: number; /** 0 to 6 */ trust: number; /** 5 to 0 */ wings: number;
  /** Honest noes, evenings spent writing to her. */
  noes: number; stayed: number;
  flags: Record<string, true>; words: Record<string, string>; why: Why;
  tricks: TrickId[]; rules: RuleId[];
  reader: ReaderState; acting: Part[];
  /** The part she trained today, for @nolights. */
  practised: Part; /** The night she has trained for. */ trained?: number;
  asked: string[]; dared: string[];
  /** What she has said and shown tonight, scenes and table lines by their keys: nothing comes twice in one night, also not after LIGHTS OUT. */ told?: string[]; /** The house rule of the try before: it may stay. */ kept?: RuleId;
  /** The mouths you drew on nights 3 and 7. */
  mouth3: Drawn | null; mouth7: Drawn | null;
  retry: number;
  /** The hands of tonight that deal you the Blackout. */ mine?: number[];
  /** The opening scene of tonight has been played: a retry, or a game that was closed after it, starts at the cards. */ met?: boolean;
  /** The night on which you last took the card her painted grin wanted: it pays once a night. */ lips?: number; /** The last bulb you put in yourself, until she has seen it. */ fresh?: { kind: BulbId; i: number };
  /** What the story has left lying about tonight, for a night that goes on after a break (World.kept). */ stage?: Kept;
  /** For the paper on night 4 and the statistics page. */
  seen: { left: number; middle: number; right: number; lifted: number; held: number; hands: number; won: number; called: number; fed: number; lost: number };
}

export const SOCKETS = 8;
export const BULB_COST: Record<BulbId, number> = { warm: 2, rose: 2, mint: 2, violet: 2, night: 3, gold: 3, moon: 4 };
export const TINT_OF: Partial<Record<BulbId, Part>> = { rose: 'eyes', mint: 'antennae', violet: 'wings' };
export const MIN_LIGHTS = [1, 3, 4, 5, 6, 5, 6, 6];
export const MAX_TRICKS = 3;

export type Special = 'practice' | 'candle' | 'smile' | 'quiet' | 'final';
export interface HandPlan { pairs: number; base: number; /** You are dealt the Blackout. */ you?: boolean; /** Exactly so many parts act, whatever the light. */ act?: number; /** And these are the ones. The notebook says so. */ who?: Part[]; special?: Special }
const H = (pairs: number, base: number, x: Partial<HandPlan> = {}): HandPlan => ({ pairs, base, ...x });
export const WEEK: HandPlan[][] = [
  [H(2, 0, { act: 0, special: 'practice' })],
  [H(3, 1, { act: 0 }), H(3, 1, { act: 0 }), H(4, 1, { act: 1, who: ['antennae'] })],
  [H(3, 1), H(5, 1), H(5, 2)],
  [H(5, 1), H(5, 2), H(5, 2), H(7, 3)],
  [H(4, 2), H(5, 2), H(6, 3), H(7, 4)],
  [H(3, 0, { act: 0, special: 'candle' }), H(6, 3), H(7, 4)],
  [H(5, 3, { act: 3 }), H(5, 4, { special: 'smile' }), H(3, 0, { act: 0, special: 'quiet' })],
  [H(7, 1, { act: 0, special: 'final' })],
];

/** Who is dealt the Blackout. These hands are always yours, and one of the others, drawn anew every night and after every LIGHTS OUT: nobody should know it before the bet. */
const YOURS: Record<number, { always?: number[]; one: number[] }> = { 3: { one: [1, 2] }, 4: { always: [0], one: [1, 2, 3] }, 5: { one: [1, 2] } };
/** With the Blackout in your hand the number of pairs has to be even, so that you begin and the hand still comes down to two last cards. */
const even = (p: HandPlan): HandPlan => ({ ...p, you: true, pairs: p.pairs % 2 ? (p.pairs < 7 ? p.pairs + 1 : p.pairs - 1) : p.pairs });

export function newRun(seed: number, again = false, endless = false): Run {
  const rng = new Rng(seed);
  return {
    v: 1, seed, again, endless, night: 0, hand: 0, bulbs: [{ kind: 'warm', on: true }], dust: 0, att: 3, trust: 0, wings: 5, noes: 0, stayed: 0, flags: {}, words: {}, why: 'sleep', tricks: [], rules: [],
    reader: newReader(), acting: [], practised: rng.pick(LIVE), asked: [], dared: [], mouth3: null, mouth7: null, retry: 0, seen: { left: 0, middle: 0, right: 0, lifted: 0, held: 0, hands: 0, won: 0, called: 0, fed: 0, lost: 0 }, rng: rng.s,
  };
}
/** Insomnia starts with a string of lights and nothing else. */
export function sleepless(seed: number): Run { const r = newRun(seed, false, true); r.night = 1; r.bulbs = Array.from({ length: 5 }, () => ({ kind: 'warm', on: true })); r.dust = 2; return r; }
/** Use the run's own dice, so that a saved night always plays out the same way. */
export function roll<T>(r: Run, f: (rng: Rng) => T): T { const g = new Rng(r.rng); const v = f(g); r.rng = g.s; return v; }

// ------------------------------------------------------------------ lights
/** Lights she can put out. */
export const lights = (r: Run): number => r.bulbs.filter((b) => b.on && b.kind !== 'moon').length;
/** Lights that make her act. */
export const glare = (r: Run): number => r.bulbs.filter((b) => b.on && b.kind !== 'moon' && b.kind !== 'night').length;
export const hasMoon = (r: Run): boolean => r.bulbs.some((b) => b.on && b.kind === 'moon');
/** Screws a bulb into the first dead or free socket. False when the string is full. */
export function addBulb(r: Run, kind: BulbId = 'warm'): boolean { return plugIn(r, kind) >= 0; }
/** The socket the bulb went into, or -1 when they are all taken. */
function plugIn(r: Run, kind: BulbId): number {
  const dead = r.bulbs.findIndex((b) => !b.on); if (dead >= 0) { r.bulbs[dead] = { kind, on: true }; return dead; }
  return r.bulbs.length >= SOCKETS ? -1 : r.bulbs.push({ kind, on: true }) - 1;
}
/** A bulb of your own choice. She will have something to say about it. */
function yours(r: Run, kind: BulbId): boolean { const i = plugIn(r, kind); if (i >= 0) r.fresh = { kind, i }; return i >= 0; }
/** She takes the plain bright ones first and leaves what you care about for last. */
const TASTE: BulbId[] = ['warm', 'rose', 'mint', 'violet', 'gold', 'night'];
export function nextOut(r: Run, n: number): number[] { const on = r.bulbs.map((b, i) => ({ b, i })).filter((x) => x.b.on && x.b.kind !== 'moon'); on.sort((a, b) => TASTE.indexOf(a.b.kind) - TASTE.indexOf(b.b.kind) || b.i - a.i); return on.slice(0, n).map((x) => x.i); }
export const putOut = (r: Run, i: number): void => { if (r.bulbs[i]) r.bulbs[i].on = false; };
/** Returns the sockets that went dark. `saved` when the moon lamp stepped in. */
export function loseLights(r: Run, n: number): { out: number[]; saved: boolean; dark: boolean } {
  const out = nextOut(r, n); out.forEach((i) => putOut(r, i)); r.seen.lost += out.length; let saved = false;
  if (lights(r) === 0 && hasMoon(r)) { const m = r.bulbs.find((b) => b.on && b.kind === 'moon')!; m.kind = 'warm'; saved = true; }
  return { out, saved, dark: lights(r) === 0 };
}

// ------------------------------------------------------------------ nights and hands
export const planOf = (r: Run, hand = r.hand): HandPlan => { if (r.endless) return endlessPlan(r, hand); const p = WEEK[r.night][hand]; return !p.special && r.mine?.includes(hand) ? even(p) : r.again && r.night === 1 ? { ...p, act: undefined, who: undefined } : p; /* in the second week her body lies from the first night on */ };
export const handsIn = (r: Run): number => (r.endless ? 2 : WEEK[r.night].length);
export const doubleOffered = (r: Run): boolean => { const p = planOf(r); return (r.endless || r.night >= 3) && p.base > 0 && !p.special; };
/** Endless nights: five pairs, and the price climbs. */
function endlessPlan(r: Run, hand: number): HandPlan { const n = r.night; const long = r.rules.includes('long'), p = H(long ? 7 : hand === 0 ? 4 : 5, CLIMB.base + Math.floor((n - 1) / CLIMB.every) + hand); return !long && r.mine?.includes(hand) ? even(p) : p; }
/** How Insomnia gets harder: what a hand costs, and what Watt charges at that hour. */
export const CLIMB = { base: 2, every: 2, price: 2 };
export const costOf = (r: Run, w: Ware): number => w.cost + (w.kind === 'bulb' ? Math.max(0, lights(r) - 4) : 0) + (r.endless && w.kind !== 'ask' ? Math.floor((r.night - 1) / CLIMB.price) : 0);

/** Screws in warm bulbs until night `n` can begin. The evening does it for the coming night before you choose anything: every bulb you add there is then a real gain. */
export function topUp(r: Run, n = r.night): number { let added = 0; if (!r.endless) while (lights(r) < Math.min(SOCKETS, MIN_LIGHTS[n] + (n === r.night ? r.retry : 0))) { if (!addBulb(r)) break; added++; } return added; }
/** Call once when a night begins. Tops the lights up to what the night needs. */
export function startNight(r: Run): { added: number } {
  r.hand = 0; const added = topUp(r), y = r.endless ? null : YOURS[r.night]; r.mine = r.endless ? roll(r, (g) => (g.chance(0.45) ? [g.int(2)] : [])) : y ? [...(y.always ?? []), roll(r, (g) => g.pick(y.one))] : [];
  r.acting = rehearsedToday(r, r.night === 1 && !r.endless && !r.again ? 0 : actingFor(glare(r), hiddenBy(r))); return { added };
}
/** Every new try of a night begins with one light more than the one before. A light that fits into no socket is paid out in dust. */
export const EXTRA_DUST = 2;
export const roomForMore = (from: Run, lost: Run): boolean => SOCKETS - from.bulbs.filter((b) => b.on).length > lost.retry;
/**
 * The same night once more after the lights went out, with other cards. `from` is the run as it was at the start of the night or after its opening scene: lights, dust, tricks and wings come from there.
 * What was said stays said: the scenes and lines you have heard, your answers, and what they changed between the two of you.
 */
export function tryAgain(from: Run, lost: Run): Run {
  const r = JSON.parse(JSON.stringify(from)) as Run, both = (a: string[] = [], b: string[] = []) => [...new Set([...a, ...b])]; r.retry = lost.retry + 1; r.rng = [...lost.rng]; r.asked = both(r.asked, lost.asked); r.dared = both(r.dared, lost.dared); r.told = both(r.told, lost.told); r.seen = { ...lost.seen }; r.reader = { ...lost.reader };
  r.flags = { ...r.flags, ...lost.flags }; r.words = { ...r.words, ...lost.words }; r.att = lost.att; r.trust = lost.trust; r.noes = lost.noes; r.mouth3 = lost.mouth3; r.mouth7 = lost.mouth7; if (!r.endless && (lost.rules[0] ?? lost.kept)) r.kept = lost.rules[0] ?? lost.kept; if (lost.stage?.lines) r.stage = { on: [], ...r.stage, lines: lost.stage.lines }; /* what she has written on a paper still stands there */
  for (let i = 0; i < r.retry; i++) if (!addBulb(r)) r.dust += EXTRA_DUST; if (r.met) startNight(r); return r;
}
export const heard = (r: Run, key: string): boolean => !!r.told?.includes(key);
export const hear = (r: Run, key: string): void => { (r.told ??= []).push(key); };
/** Who acts in the first bright hand: the part she trained today, then others by chance. @nolights is always right about this. */
function rehearsedToday(r: Run, want: number): Part[] { const a = want ? [r.practised, ...roll(r, (g) => g.sample(LIVE.filter((p) => p !== r.practised), want - 1))] : []; return LIVE.filter((p) => a.includes(p) && !hiddenBy(r).includes(p)); }
/** A house rule or a coloured bulb gets in the way of the first hand: what she trained stays if it can be seen, the others are cut or filled up. */
function recast(r: Run, open: readonly Part[], want: number): Part[] { const a = [...new Set([r.practised, ...r.acting, ...roll(r, (g) => g.shuffle([...LIVE]))])].filter((p) => open.includes(p)).slice(0, want); return LIVE.filter((p) => a.includes(p)); }
export const hiddenBy = (r: Run): Part[] => [...(r.rules.includes('mask') ? ['eyes'] : []), ...(r.rules.includes('hat') ? ['antennae'] : []), ...(r.rules.includes('blanket') ? ['wings'] : [])] as Part[];
/** Coloured bulbs that burn now: these parts cannot act during the next hand. */
export const calmedBy = (r: Run): Part[] => r.bulbs.filter((b) => b.on && TINT_OF[b.kind]).map((b) => TINT_OF[b.kind]!);

/** Lights that a lost hand costs before anything else happens. */
export const baseOf = (r: Run): number => { const b = planOf(r).base; return b && b + (r.again ? 1 : 0) + (r.rules.includes('hot') ? 1 : 0); };
export interface Ready { cfg: HandCfg; plan: HandPlan; /** What she changed since the last hand. */ change: Change | null; /** Coloured bulbs that work in this hand and burn out after it. */ burning: number[] }
/** Decides who is acting in the coming hand and returns the full configuration for `deal`. */
export function prepareHand(r: Run, double: boolean): Ready {
  const plan = planOf(r), hidden = hiddenBy(r), calm = plan.special ? [] : calmedBy(r); let change: Change | null = null;
  const open = LIVE.filter((p) => !hidden.includes(p) && !calm.includes(p)); // An open book speaks with three voices, so one more of them has to lie.
  const want = Math.min(open.length, plan.act ?? Math.min(2, actingFor(glare(r), hidden) + (r.rules.includes('open') ? 1 : 0)));
  if (plan.who) r.acting = plan.who.filter((p) => open.includes(p)); // The scene before the hand has said who it is.
  else if (plan.act !== undefined) { const was = r.acting.length; r.acting = plan.act >= 3 ? open : []; if (r.hand > 0 && r.acting.length !== was) change = r.acting.length > was ? 'more' : 'less'; }
  else if (r.hand > 0 && !r.endless && WEEK[r.night][r.hand - 1].special === 'candle') { r.acting = rehearsedToday(r, want).filter((p) => open.includes(p)); if (r.acting.length < want) r.acting = LIVE.filter((p) => r.acting.includes(p) || (open.includes(p) && !r.acting.length)).slice(0, want); change = want ? 'more' : 'same'; }
  else if (r.hand === 0 && (r.acting.length !== want || r.acting.some((p) => !open.includes(p)))) r.acting = recast(r, open, want);
  else if (r.hand > 0) { const x = roll(r, (g) => rehearse(r.acting.filter((p) => open.includes(p)), want, g, [...hidden, ...calm])); r.acting = x.acting; change = x.change; }
  const late = r.endless || r.night >= 4 || r.again; const practice = plan.special === 'practice', none = practice || plan.special === 'candle' || plan.special === 'quiet';
  const cfg: HandCfg = {
    ...defaultHand, pairs: plan.pairs, odd: r.rules.includes('two') ? { you: 1, lumi: 1 } : plan.you ? { you: 1, lumi: 0 } : { you: 0, lumi: 1 },
    // Who begins depends on the number of pairs, so that every hand comes down to two last cards.
    first: practice || (plan.pairs % 2 === 1) === !plan.you ? 'you' : 'lumi',
    mouth: none ? 'none' : late ? 'paint' : 'act', acting: [...r.acting], voices: practice || plan.special === 'quiet' ? 3 : r.rules.includes('open') ? 3 : 2, hidden, always: [], honest: calm, quiet: r.rules.includes('shy') ? 0.35 : 0,
    bow: r.rules.includes('bow'), lucky: r.rules.includes('lucky'), blind: r.rules.includes('mask'), baseStake: baseOf(r), double, soft: false,
  };
  return { cfg, plan, change, burning: plan.special ? [] : r.bulbs.map((b, i) => (b.on && TINT_OF[b.kind] ? i : -1)).filter((i) => i >= 0) };
}
/** What losing the running hand would cost. Nothing on the hands that are played for free. */
export const price = (s: HandState): number => (s.cfg.baseStake === 0 ? 0 : stake(s));

export interface Outcome { won: boolean; nobody: boolean; dust: number; /** One of it is for playing in so much light, and the paper says so. */ bright: boolean; out: number[]; burnt: number[]; saved: boolean; dark: boolean; rewards: number }
/** Books the result of a finished hand: lights out, dust in, coloured bulbs burnt. */
export function settleHand(r: Run, s: HandState, burning: number[], wool = false): Outcome {
  const w = s.over!.winner, won = w === 'you', nobody = w === 'nobody'; r.acting = liars(s); /* she goes on from where the hand ended, caught parts and sugar included */ r.seen.hands++; if (won) r.seen.won++;
  const o: Outcome = { won, nobody, dust: 0, bright: won && s.cfg.baseStake > 0 && glare(r) >= 6, out: [], burnt: burning.filter((i) => r.bulbs[i]?.on), saved: false, dark: false, rewards: 0 };
  if (won && s.cfg.baseStake > 0) { o.dust = (o.bright ? 1 : 0) + r.bulbs.filter((b) => b.on && b.kind === 'gold').length + (r.rules.includes('hot') ? 2 : 0); r.dust += o.dust; o.rewards = prizes(r, s.cfg.double); }
  o.burnt.forEach((i) => putOut(r, i));
  if (!won && !nobody) { const l = loseLights(r, wool ? 0 : price(s)); o.out = l.out; o.saved = l.saved; }
  if (lights(r) === 0 && !o.saved) { if (hasMoon(r)) { loseLights(r, 0); o.saved = true; } else o.dark = true; }
  return o;
}
/** Prizes for a won hand. The dearest hands of a night pay one more. */
export const prizes = (r: Run, double: boolean): number => (double ? 2 : 1) + (planOf(r).base >= 4 && !r.endless ? 1 : 0);
export type RewardKind = 'truth' | 'dare' | 'dust';
export const ALL_TRICKS: TrickId[] = ['flashlight', 'photo', 'sugar', 'takeback', 'sweater', 'letter'];
export function giveTrick(r: Run, id: TrickId | 'any'): TrickId | null {
  if (r.tricks.length >= MAX_TRICKS) { r.dust++; return null; }
  const t = id === 'any' ? roll(r, (g) => g.pick(ALL_TRICKS.filter((x) => !r.tricks.includes(x)))) : id; r.tricks.push(t); return t;
}
/** After a dare from night 3 on: two tricks to choose from, both new to your pockets. None when there is no pocket left. */
export const offerTricks = (r: Run): TrickId[] => (r.tricks.length >= MAX_TRICKS || !(r.endless || r.night >= 3) ? [] : roll(r, (g) => g.sample(ALL_TRICKS.filter((x) => !r.tricks.includes(x)), 2)));
/** `trick`: the one you chose, without it the dice choose. */
export function reward(r: Run, k: RewardKind, trick: TrickId | 'any' = 'any'): TrickId | null {
  if (k === 'truth') { trusts(r, 1); return null; } if (k === 'dust') { r.dust += 3; meter(r, 'wings', -1); return null; }
  warm(r, 1); if (r.endless || r.night >= 3) return giveTrick(r, trick); r.dust++; return null;
}

// ------------------------------------------------------------------ meters, choices, conditions
const LIMIT = { att: [0, 10], trust: [0, 6], wings: [0, 5] } as const;
export function meter(r: Run, k: keyof typeof LIMIT, d: number): void { r[k] = Math.max(LIMIT[k][0], Math.min(LIMIT[k][1], r[k] + d)); }
/** Getting close is slow, pushing away is quicker. Texts give whole numbers, this sets how much they weigh. */
export const warm = (r: Run, d: number): void => meter(r, 'att', d > 0 ? d * 0.4 : d * 0.7);
/** Trust is earned in halves and lost whole. */
export const trusts = (r: Run, d: number): void => meter(r, 'trust', d > 0 ? d * 0.5 : d);
export interface Applied { trick?: TrickId | null; bulbs: number; dust: number; ending?: EndingId }
export function apply(r: Run, e: Effects): Applied {
  const a: Applied = { bulbs: 0, dust: 0 }; if (e.att) warm(r, e.att); if (e.trust) trusts(r, e.trust); if (e.wings) meter(r, 'wings', e.wings);
  if (e.dust) { r.dust = Math.max(0, r.dust + e.dust); a.dust = e.dust; } if (e.light) for (let i = 0; i < e.light; i++) if (yours(r, 'warm')) a.bulbs++; else { r.dust++; a.dust++; }
  if (e.no) r.noes += e.no; if (e.flag) r.flags[e.flag] = true; if (e.why) r.why = e.why; if (e.trick) a.trick = giveTrick(r, e.trick); if (e.ending) a.ending = e.ending; return a;
}
export const holds = (r: Run, c: Cond): boolean => (c.flag === undefined || !!r.flags[c.flag]) && (c.not === undefined || !r.flags[c.not]) && (c.again === undefined || c.again === r.again) && (c.why === undefined || c.why === r.why) && (c.trust === undefined || r.trust >= c.trust) && (c.att === undefined || r.att >= c.att) && (c.wingsAtMost === undefined || r.wings <= c.wingsAtMost);
/** The odd endings that end a week early. Checked when the evening is over. */
export function early(r: Run): EndingId | null { return r.wings <= 0 ? 'threadbare' : r.att >= 10 ? 'wrapped' : r.att <= 0 ? 'window' : r.stayed >= 4 ? 'sleep' : null; }

// ------------------------------------------------------------------ evening
export type EveningPlan = 'write' | 'visit' | 'fix';
/** What an evening is worth. In the game the written scenes carry the effects themselves and only `stayed` is counted here; the simulation uses all of it. */
export function spendEvening(r: Run, w: EveningPlan): Applied {
  if (w === 'write') { r.stayed++; return apply(r, { att: 2, trick: 'any' }); }
  if (w === 'visit') return apply(r, { att: -1, trust: 1, ...(r.night % 2 ? { dust: 1 } : { trick: 'any' as const }) });
  return apply(r, { light: 1 });
}
export type Ware = { kind: 'bulb'; id: BulbId; cost: number } | { kind: 'trick'; id: TrickId; cost: number } | { kind: 'gift'; id: GiftId; cost: number } | /** A question about the bulb that is not for sale. */ { kind: 'ask'; id: number; cost: number };
/** A present for Lumi stands on the counter from the third evening on, another one every evening. `gift-x` means bought, `has-x` means given: then it is in the room. */
const COUNTER: Partial<Record<number, GiftId>> = { 3: 'mug', 4: 'scarf', 5: 'light' };
export function presentFor(r: Run): GiftId | null { if (r.endless || r.night < 3) return null; const left = (['light', 'scarf', 'mug'] as GiftId[]).filter((x) => !r.flags[`gift-${x}`] && !r.flags[`has-${x}`]), today = COUNTER[r.night]; return r.night > 5 ? left[0] ?? null : today && left.includes(today) ? today : null; }
/** The presents she has not been given yet. */
export const wrapped = (r: Run): GiftId[] => (['mug', 'scarf', 'light'] as GiftId[]).filter((x) => r.flags[`gift-${x}`] && !r.flags[`has-${x}`]);
export const TRICK_COST: Record<TrickId, number> = { flashlight: 1, photo: 2, sugar: 2, takeback: 3, sweater: 2, letter: 2 };
/** Three bulbs and one trick, new every evening. The warm bulb is always there. */
export function shop(r: Run): Ware[] {
  return roll(r, (g) => { const fancy = g.sample(['rose', 'mint', 'violet', 'night', 'gold', 'moon'] as BulbId[], 2); const trick = g.pick(ALL_TRICKS); return [{ kind: 'bulb', id: 'warm', cost: BULB_COST.warm }, ...fancy.map((id): Ware => ({ kind: 'bulb', id, cost: BULB_COST[id] })), { kind: 'trick', id: trick, cost: TRICK_COST[trick] }]; });
}
export function canBuy(r: Run, w: Ware): 'ok' | 'dust' | 'full' {
  if (r.dust < costOf(r, w)) return 'dust'; if (w.kind === 'gift' || w.kind === 'ask') return 'ok'; if (w.kind === 'trick') return r.tricks.length >= MAX_TRICKS ? 'full' : 'ok';
  return r.bulbs.length < SOCKETS || r.bulbs.some((b) => !b.on) ? 'ok' : 'full';
}
export function buy(r: Run, w: Ware): boolean { if (canBuy(r, w) !== 'ok') return false; r.dust -= costOf(r, w); if (w.kind === 'bulb') yours(r, w.id); else if (w.kind === 'trick') r.tricks.push(w.id); else if (w.kind === 'gift') r.flags[`gift-${w.id}`] = true; return true; }

export const WEEK_RULES: RuleId[] = ['open', 'bow', 'mask', 'hat', 'blanket', 'hot'];
export const NIGHT_RULES: RuleId[] = [...WEEK_RULES, 'lucky', 'two', 'long', 'shy'];
/** Two house rules to choose from. Rules that would hide everything she says never meet. After LIGHTS OUT the one you had is still among them. */
export function offerRules(r: Run): RuleId[] { const two = drawRules(r), old = r.kept; return old && !r.endless ? [old, two.find((x) => x !== old)!] : two; }
function drawRules(r: Run): RuleId[] { const have = r.rules, pool = (r.endless ? NIGHT_RULES : WEEK_RULES).filter((x) => !have.includes(x) && !(hiding(x) && have.some(hiding)) && !(x === 'lucky' && have.includes('two')) && !(x === 'two' && have.includes('lucky'))); return roll(r, (g) => g.sample(pool, 2)); }
/** The house rules of the story last one night. In Insomnia they pile up: four at most, then the oldest one falls off the wall. */
export const MAX_RULES = 4;
export const ruleDue = (r: Run): boolean => r.endless || r.night === 3 || r.night === 4;
export function addRule(r: Run, id: RuleId): RuleId | null { r.rules.push(id); return r.endless && r.rules.length > MAX_RULES ? r.rules.shift()! : null; }
const hiding = (x: RuleId): boolean => x === 'mask' || x === 'hat' || x === 'blanket';

/** She picks what to train for the coming night. The evening asks first, because @nolights writes about it; asking again changes nothing. */
export function train(r: Run): Part { if (r.trained !== r.night + 1) { r.practised = roll(r, (g) => g.pick(LIVE)); r.trained = r.night + 1; } return r.practised; }
/** After the last hand: the day turns. */
export function nextNight(r: Run): void { train(r); r.night++; r.hand = 0; r.retry = 0; r.met = false; r.told = []; delete r.kept; if (!r.endless) r.rules = []; else if (r.night % 2) meter(r, 'wings', 1); }
