/**
 * All the lines of the game as a page to read and mark: node tools/review/make.ts <folder>
 * Writes index.html (page.html from this folder) and lines.json, one line of the script per row, in the order in which the game plays it.
 * The ids are those of tools/strings.ts, made from the words. So marks stay with a line for as long as nobody changes it.
 */
import { createHash } from 'node:crypto'; import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
import { nights, all } from './content.ts';
import * as M from '../../src/ui/strings_menu.ts';

interface T { en: string; es: string }
type Row = { s: string } & ({ h: string } | { k: string; i: string; e: string; x: string; c?: string; d?: number });
const out = process.argv[2]; if (!out) { console.error('node tools/review/make.ts <folder>'); process.exit(1); }
const rows: Row[] = [], id = (t: T): string => createHash('sha1').update(`${t.en}|${t.es}`).digest('hex').slice(0, 7); let sec = '';
const head = (h: string): void => { rows.push({ s: sec, h }); };
const line = (k: string, t: T | undefined, d = 0, c = ''): void => { if (!t?.en) return; rows.push({ s: sec, k, i: id(t), e: t.en, x: t.es, ...(c ? { c } : {}), ...(d ? { d } : {}) }); };

/** What a condition means to a reader who does not know the program. */
const FLAG: Record<string, string> = { 'thanked': 'if you said "Thank you, Mommy."', 'ruleTomorrow': 'if rule four was "Come back tomorrow"', 'ruleDoor': 'if rule four was about the door', 'ruleClothes': 'if rule four was about the clothes', 'noticed': 'if you took the Blackout on purpose', 'liedByCandle': 'if you lied in the dark', 'toldByCandle': 'if you told the truth in the dark', 'toast-gold': 'if the toast was golden', 'toast-burnt': 'if the toast was burnt', 'switch': 'if you go to the switch', 'tookIt': 'if you took the last card', 'seen': 'if you wrote that you see her', 'named': 'if she knows your name already' };
const cond = (c: any): string => [c.again === true ? 'second week' : '', c.flag ? (FLAG[c.flag] ?? c.flag) : '', c.not ? (FLAG[c.not] ?? c.not).replace(/^if /, 'if not: ') : '', c.why ? `if you keep the light on because of ${({ sleep: 'sleep', dark: 'the dark', waiting: 'waiting for somebody' } as any)[c.why]}` : '', c.trust ? `if she trusts you (${c.trust} or more)` : '', c.att ? `if she likes you a lot (${c.att} or more)` : '', c.wingsAtMost ? 'if her wings are worn' : ''].filter(Boolean).join(', ');
/** The second branch of a condition, in words. */
const other = (c: any): string => (c.again === true ? 'first week' : 'otherwise');

const VOICE = ['say', 'write', 'tell', 'paper'];
function beats(list: any[] | null | undefined, d = 0, c = ''): void {
  for (const b of list ?? []) {
    if (!b) continue; const k = VOICE.find((v) => b[v]); if (k) { if (!/^\{\w+\}$/.test(b[k].en)) line(k, b[k], d, c); c = ''; }
    if (b.ask) for (const o of b.ask) { line('you', o.t, d); beats(o.then, d + 1); }
    if (b.if) { beats(b.then, d + 1, cond(b.if)); beats(b.else, d + 1, other(b.if)); }
  }
}
const KIND: Record<string, string> = { deal: 'When she has dealt', last: 'Before one of the last two cards', youTook: 'You took the Blackout', youDodged: 'You took a harmless card, close call', called: 'You saw through her', sheTook: 'She took the Blackout', sheDodged: 'She took a harmless card', won: 'You won the hand', lost: 'You lost the hand', fed: 'You gave her a light', thrice: 'You pointed at the same card three times', asks: 'Her finger is on one of your cards' };
const barks = (b: any, title = ''): void => { for (const [k, name] of Object.entries(KIND)) if (b?.[k]?.length) { head(title + name); for (const x of b[k]) { line('say', x.say); line('write', x.write); } } };

// ---------------------------------------------------------------- the seven nights and the phone between them
const EV = all.evenings as any[], AG = all.eveningsAgain as Record<number, any>;
nights.forEach((n: any, i: number) => {
  sec = `night-${i}`; head('She comes in'); beats(n.enter); if (n.enterAgain) { head('She comes in, second week'); beats(n.enterAgain); }
  const most = Math.max(n.before?.length ?? 0, n.won?.length ?? 0, n.lost?.length ?? 0);
  for (let h = 0; h < most; h++) { if (n.before?.[h]?.length) { head(`Before hand ${h + 1}`); beats(n.before[h]); } if (n.won?.[h]?.length) { head(`You win hand ${h + 1}`); beats(n.won[h]); } if (n.lost?.[h]?.length) { head(`You lose hand ${h + 1}`); beats(n.lost[h]); } }
  if (i === 5) { head('In the dark, by candle'); barks(all.candle as any, 'By candle: '); head('She shows you where it is'); for (const x of all.tells as any[]) { line('say', x.say); line('write', x.write); } head('You lied to her in the dark'); beats(all.lied as any); head('You told her the truth in the dark'); beats(all.toldTruth as any); }
  if (i === 6) { head('The smile comes off'); beats(all.smile as any); head('You saw the Blackout and took it all the same'); beats(all.noticed as any); barks(all.quiet as any, 'Without a mouth: '); }
  if (i === 7) { const L = all.lastChoice as any; for (const [k, name] of [['offer', 'The last two cards'], ['nudge', 'You wait'], ['shake', 'Your last bulb'], ['dark', 'Everything is dark'], ['tookIt', 'You take the Blackout'], ['asks', 'Her finger is on the Blackout'], ['heldOn', 'You hold on'], ['letGo', 'You let go'], ['wonDark', 'The lights are out and you have won'], ['lostLit', 'The lights are on and you have lost']]) if (L[k]?.length) { head(name); beats(L[k]); } head('One line for every bulb you put out'); for (const t of L.bulbs) line('tell', t); }
  if (n.leave?.length) { head('She leaves'); beats(n.leave); } if (n.leaveAgain?.length) { head('She leaves, second week'); beats(n.leaveAgain); }
  if (Object.keys(n.barks ?? {}).length) barks(n.barks, 'During a hand: ');
  const e = EV[i - 1]; if (!e) return; sec = `phone-${i}`; const back = (l: T[], d: number): void => { for (const t of l) { const m = /^@nolights: /; if (m.test(t.en)) line('quiet', { en: t.en.replace(m, ''), es: t.es.replace(m, '') }, d); else line('chat', t, d); } };
  const chat = (l: T[]): void => { for (const t of l) line('chat', t); }, noa = (l: any[]): void => { for (const x of l) if (x.you) for (const y of x.you) { line('you', y.t); for (const z of y.back) line('noa', z, 1); } else line('noa', x); }, posts = (k: string, l: any[]): void => { for (const p of l ?? []) line(k, p.t, 0); };
  head('Her messages'); chat(e.chat); for (const r of e.replies) { line('you', r.t); back(r.back, 1); } head('You leave her on read'); back(e.onRead.back, 0);
  if (i === 6) { const s = all.secondThought as any; if (s) { head('You have said no, and one more answer is offered'); line('you', s.t); back(s.back, 1); } head('Afterwards'); beats(all.quietNight as any); }
  head('@lumi.glows'); posts('glow', e.glows); head('@nolights'); posts('quiet', e.nolights); for (const s of e.secret ?? []) line('quiet', s.post.t, 0, `if she trusts you (${s.trust} or more)`); for (const [p, x] of Object.entries(e.practised ?? {})) line('quiet', (x as any).t, 0, `if she trained her ${p}`);
  head('Noa'); noa(e.noa); head('You stay up and write'); beats(e.write); head('You visit Noa'); beats(e.visit); head('You mend your light'); beats(e.fix); if (e.watt) { head('Watt'); line('watt', e.watt); } if (e.unknown) { head('An unknown number'); for (const t of e.unknown.t) line('noa', t); line('you', e.unknown.offer); }
  const a = AG[i]; if (a) { head('Second week: her messages'); chat(a.chat); if (a.glows) { head('Second week: @lumi.glows'); posts('glow', a.glows); } if (a.nolights) { head('Second week: @nolights'); posts('quiet', a.nolights); } for (const s of a.secret ?? []) line('quiet', s.post.t, 0, `if she trusts you (${s.trust} or more)`); head('Second week: Noa'); noa(a.noa); if (a.watt) { head('Second week: Watt'); line('watt', a.watt); } }
});

// ---------------------------------------------------------------- everything that can happen on more than one night
sec = 'truths'; for (const x of all.truths as any[]) { head(`From night ${x.from}`); line('you', x.q); beats(x.a); }
sec = 'dares'; for (const x of all.dares as any[]) { head(`From night ${x.from}`); line('you', x.t); beats(x.beats); }
sec = 'gifts'; for (const x of all.presents as any[]) { head('A present'); line('you', x.name); beats(x.given); } head('Night 7'); line('tell', all.lastClick as T); head('Second week'); line('tell', all.ownMug as T); head('House rules'); for (const x of Object.values(all.rules as Record<string, any>)) { line('paper', x.name); line('say', x.lumi, 1); }
const R = all.reads as any; for (const [k, name] of [['holdTake', 'You say HOLD ON and she takes it'], ['holdLeave', 'You say HOLD ON and she leaves it'], ['letTake', 'You say LET GO and she takes it'], ['letLeave', 'You say LET GO and she leaves it']]) { head(name); for (const x of R[k]) { line('say', x.say); line('write', x.write); } }
head('No part of her body is left to lie'); for (const x of all.faces as any[]) { line('say', x.say); line('write', x.write); } head('What she wrote down about you'); for (const t of Object.values(all.habits as Record<string, T>)) line('write', t); head('You turn the lights back on'); for (const l of all.relight as any[]) beats(l);
sec = 'title'; for (const [name, l, k] of [['A new player', M.NEW, 'say'], ['After an ending', M.HELLO, 'say'], ['Your cards are waiting', M.WAITING, 'say'], ['At three in the morning', [M.THREE], 'say'], ['You pull the cord: dark', M.DARK, 'write'], ['You pull the cord: light', M.BACK, 'say'], ['You do nothing', M.IDLE, 'say'], ['You want to quit', M.PLEA, 'say']] as [string, T[], string][]) { head(name); for (const t of l) line(k, t); }
sec = 'insomnia'; const I = all.insomnia as any; head('The first sleepless night'); beats(I.intro); head('One line for every night'); for (const t of I.nights) line('tell', t); head('The last light'); beats(I.over); barks(I.barks, 'During a hand: ');
for (const e of all.endings as any[]) { sec = `ending-${e.n}`; head(e.name.en); line('paper', e.name); line('paper', e.hint, 0, 'hint on the wall'); beats(e.beats); line('tell', e.closer, 0, 'last line on the picture'); }

sec = 'demo'; const D = all.demo as Record<string, T>; head('She has flown home, and it rains'); line('tell', D.smile); line('write', D.four, 0, 'if rule four was "Come back tomorrow"'); line('say', D.list); head('You wait on the last picture'); line('write', D.late); line('tell', D.lean); head('The card with the button'); line('paper', D.more);

const SECTIONS = [...nights.flatMap((n: any, i: number) => [[`night-${i}`, `Night ${i}`, n.title.en, n.title.es], ...(EV[i - 1] ? [[`phone-${i}`, `Phone ${i}`, `The evening after night ${i}`, '']] : [])]), ['truths', 'Truths', 'What she answers when you win a question', ''], ['dares', 'Dares', 'What she does when you win a dare', ''], ['gifts', 'Extras', 'Presents, house rules and small things', ''], ['title', 'Title', 'What she says on the title screen', ''], ['insomnia', 'Insomnia', 'Endless nights', ''], ['demo', 'Demo', 'The last minute of the free demo, after night 3', ''], ...(all.endings as any[]).map((e) => [`ending-${e.n}`, e.name.en, `Ending ${e.n} of 14`, e.name.es])];
const mine = rows.filter((r) => 'k' in r && ['say', 'write', 'chat', 'glow', 'quiet'].includes(r.k)), words = mine.reduce((n, r) => n + ('e' in r ? r.e.split(/\s+/).length : 0), 0);
mkdirSync(out, { recursive: true }); writeFileSync(join(out, 'lines.json'), `[\n${[...SECTIONS.map(([k, name, sub, es]) => ({ sec: k, name, sub, es })), ...rows].map((r) => JSON.stringify(r)).join(',\n')}\n]\n`); copyFileSync(resolve(import.meta.dirname, 'page.html'), join(out, 'index.html'));
console.log(`${SECTIONS.length} sections, ${rows.length} rows, ${mine.length} lines of hers, ${words} words`);
