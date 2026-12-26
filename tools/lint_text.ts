/** Checks every text in src/content against docs/WRITING.md. node tools/lint_text.ts [--list] */
import { readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
type T = { en: string; es: string };
const dir = resolve(import.meta.dirname, '../src/content'); const bad: string[] = []; let words = { en: 0, es: 0 }, count = 0; const seen = new Map<string, string>();
const isT = (o: unknown): o is T => !!o && typeof o === 'object' && typeof (o as T).en === 'string' && typeof (o as T).es === 'string';
const LIMIT: Record<string, [number, number]> = { say: [90, 105], write: [110, 125], paper: [150, 170], tell: [150, 170], ask: [32, 38], post: [140, 160] };
const BAN_EN = /\b(lonely|loneliness|dying|dies|die|dead|killed?|kills|sexy|drunk|drinks?|drank|uwu|senpai|baby|darling|naughty|somehow|testament)\b/i;
const BAN_ES = /\b(vosotros|vuestr[oa]s?|os vais|muert[oa]s?|morir|matar|borrach[oa]s?|sexy|te amo|bebé|traviesa|traviesita|coger)\b/i;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const visited = new Set<object>();
function walk(o: unknown, path: string, kind: string): void {
  if (o && typeof o === 'object') { if (visited.has(o)) return; visited.add(o); }
  if (isT(o)) {
    count++; words.en += o.en.split(/\s+/).length; words.es += o.es.split(/\s+/).length; const say = (m: string) => bad.push(`${path}: ${m}\n      "${o.en}" / "${o.es}"`);
    if (!o.en.trim() || !o.es.trim()) say('empty text'); const lim = LIMIT[kind]; if (lim) { if (o.en.length > lim[0]) say(`English too long for ${kind}: ${o.en.length} > ${lim[0]}`); if (o.es.length > lim[1]) say(`Spanish too long for ${kind}: ${o.es.length} > ${lim[1]}`); }
    if (kind === 'write' && (/\p{Lu}/u.test(o.en) || /\p{Lu}/u.test(o.es))) say('capital letter in her own handwriting'); if (kind === 'write' && /lampy|lamparita/i.test(o.en + o.es)) say('"lampy" is a mouth word');
    if (/lampy/i.test(o.en) !== /lamparita/i.test(o.es) && kind === 'say') say('lampy / lamparita should appear in both or neither');
    if (/\blove you\b/i.test(o.en) && ['write', 'tell', 'paper'].includes(kind) && !/thirty-one/.test(o.en)) say('"love you" belongs to the mouth'); if (kind === 'write' && /mommy|mami\b|~/i.test(o.en + o.es)) say('Mommy and the tilde are the mouth');
    if (/\bmommy/i.test(o.en) !== /\bmami\b/i.test(o.es) && kind === 'say') say('Mommy / Mami should appear in both or neither'); if (['say', 'post'].includes(kind)) { const n = (x: string) => (x.match(/~/g) ?? []).length; if (n(o.en) !== n(o.es) || n(o.en) > 2) say('tildes: the same number in both languages, two at most'); } else if (/~/.test(o.en + o.es) && ['paper', 'tell'].includes(kind)) say('tilde outside her mouth');
    if (BAN_EN.test(o.en)) say(`forbidden word: ${o.en.match(BAN_EN)![0]}`); if (BAN_ES.test(o.es)) say(`forbidden word: ${o.es.match(BAN_ES)![0]}`); if (EMOJI.test(o.en + o.es)) say('emoji'); if (/[—–]/.test(o.en + o.es)) say('dash: use a full stop or a comma');
    if (/¿/.test(o.es) !== /\?/.test(o.es)) say('Spanish question marks'); if (kind === 'say') { const caps = (o.en.match(/\b[A-Z]{2,}\b/g) ?? []).filter((w) => !['OK', 'ID', 'LED', 'AM', 'TV', 'LEDS'].includes(w)); if (caps.length > 6) say('too much shouting'); }
    if (o.en.length > 24) { const k = o.en.toLowerCase(); const p = seen.get(k); if (p) say(`same line as ${p}`); else seen.set(k, path); }
    return;
  }
  if (Array.isArray(o)) { o.forEach((x, i) => walk(x, `${path}[${i}]`, kind)); return; }
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { const nk = ['say', 'write', 'paper', 'tell'].includes(k) && isT(v) ? k : k === 'ask' ? 'ask' : ['nolights', 'secret', 'practised'].includes(k) ? 'write' : k === 'glows' ? 'post' : ['then', 'else', 'back', 'enter', 'leave', 'before', 'won', 'lost', 'beats'].includes(k) ? '' : kind; walk(v, `${path}.${k}`, nk); }
}
for (const f of readdirSync(dir).filter((f) => f.endsWith('.ts') && !['types.ts', 't.ts', 'index.ts'].includes(f)).sort()) { const m = await import(pathToFileURL(resolve(dir, f)).href); for (const [k, v] of Object.entries(m)) if (typeof v !== 'function') walk(v, `${f}:${k}`, ''); }
console.log(`${count} texts, ${words.en} words in English, ${words.es} in Spanish, ${bad.length} problems`); for (const b of bad.slice(0, process.argv.includes('--list') ? 1e9 : 60)) console.log('  ' + b); if (bad.length) process.exitCode = 1;
