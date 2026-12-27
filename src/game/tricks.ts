import type { TrickId } from '../content/types.ts';
import { isRisky, startTurn, type HandState } from './duel.ts';
import { Rng } from './rng.ts';
import { PARTS, rollVoices, speakers, type Part } from './talk.ts';

/** What your tricks do to a hand. The rules never move the Blackout; only Take-backsies does, and you hand it over yourself. */
const talk = (s: HandState) => s.lumi.map((c) => ({ id: c.id, blackout: c.sym === 'blackout' }));
/** The last two cards belong to the two of you. Only the camera is allowed. */
export const ritual = (s: HandState): boolean => (s.turn === 'you' ? s.lumi : s.you).length <= 2;

export type Why = 'ok' | 'free' | 'last' | 'none' | 'turn' | 'used';
export interface TrickCtx { /** State before you took the Blackout just now. */ before: HandState | null; wool: boolean; letter: boolean; lifted: number | null; /** The flashlight is on and has not shown a card yet. */ torch?: boolean }
/** Can this trick be played right now? The reason is shown on paper when it cannot. */
export function usable(s: HandState, id: TrickId, x: TrickCtx): Why {
  if (s.over) return 'turn'; const mine = s.turn === 'you' && isRisky(s) && !!s.voices, hers = s.turn === 'lumi' && isRisky(s);
  switch (id) {
    case 'sweater': return x.wool ? 'used' : 'ok';
    case 'photo': return !mine ? (s.turn === 'you' ? 'free' : 'turn') : s.fed || quietParts(s).length === 0 ? 'none' : 'ok';
    case 'flashlight': return !mine ? (s.turn === 'you' ? 'free' : 'turn') : ritual(s) ? 'last' : x.torch ? 'used' : 'ok';
    case 'sugar': return !mine ? (s.turn === 'you' ? 'free' : 'turn') : ritual(s) ? 'last' : s.cfg.acting.length < 2 || s.fed ? 'none' : 'ok';
    case 'takeback': return !x.before ? 'turn' : x.before.lumi.length <= 2 ? 'last' : 'ok';
    case 'letter': return !hers ? 'turn' : ritual(s) ? 'last' : x.letter ? 'used' : 'ok';
  }
}
export const quietParts = (s: HandState): Part[] => PARTS.filter((p) => !s.cfg.hidden.includes(p) && !(p === 'mouth' && (s.cfg.mouth === 'none' || s.lumi.length <= 2)) && !s.voices?.some((v) => v.part === p));
/** "Say cheese!" The parts that stayed quiet speak as well. */
export function photo(s: HandState): HandState { const rng = new Rng(s.rng); const more = rollVoices(talk(s), s.cfg, quietParts(s), false, rng); return { ...s, rng: rng.s, voices: PARTS.flatMap((p) => [...s.voices!, ...more].filter((v) => v.part === p)) }; }
/** One acting part stops acting for this hand. Its icon moves to the truth if it had already spoken. */
export function sugar(s: HandState): { state: HandState; part: Part } {
  const rng = new Rng(s.rng); const part = rng.pick(s.cfg.acting); const odd = s.lumi.find((c) => c.sym === 'blackout')!.id;
  return { part, state: { ...s, rng: rng.s, cfg: { ...s.cfg, acting: s.cfg.acting.filter((p) => p !== part) }, voices: s.voices!.map((v) => (v.part === part ? { ...v, real: true, late: false, card: odd } : v)) } };
}
/** Back it goes. She shuffles, of course, and has to pull a new face. */
export function takeback(before: HandState): HandState { const rng = new Rng([...before.rng].reverse() as HandState['rng']); return startTurn({ ...before, lumi: rng.shuffle([...before.lumi]), rng: rng.s }); }
/** The smile comes off in the middle of the hand (night 6): from now on everything she shows is true. */
export function wipeMouth(s: HandState): HandState {
  const cfg = { ...s.cfg, mouth: 'none' as const, acting: [], voices: 3 }; if (!s.voices) return { ...s, cfg };
  const rng = new Rng(s.rng); const who = speakers(cfg, [], s.lumi.length, rng); return { ...s, cfg, voices: rollVoices(talk(s), cfg, who, false, rng), spoke: who, rng: rng.s };
}

