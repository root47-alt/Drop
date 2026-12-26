import { QUIET, STAR, type Lang } from './i18n.ts';
/** A piece of a line that is never torn apart. */
export interface Word { s: string; loud: boolean; space: boolean }
/** Chinese and Japanese are written without spaces and say more with every sign, so they are typed more slowly. */
export const spaceless = (l: Lang): boolean => l === 'zh' || l === 'ja';

const CLOSE = /^[、。，．・·：；！？!?,.:;…‥—–ー〜～」』）】〉》〕｝)\]”’%％々ゝゞぁぃぅぇぉっゃゅょァィゥェォッャュョ]/, OPEN = /[「『（【〈《〔｛(\[“‘@#$]$/, KANA = /^[\p{sc=Hiragana}ー]+$/u, STOP = /[、。，．・：；！？!?,.:;…‥—–」』）】〉》〕｝)\]”’]$/;
const loudly = (w: string): boolean => { const b = w.replace(/[^\p{L}\p{N}]/gu, ''); return b.length > 1 && b === b.toUpperCase() && b !== b.toLowerCase() && /\p{L}{2}/u.test(b); };

const cutters: Partial<Record<Lang, Intl.Segmenter>> = {};
/** Cuts a line into words. Words in CAPITALS are loud. Languages without capitals mark them *like this*. */
export function words(text: string, lang: Lang): Word[] {
  const out: Word[] = [];
  if (!spaceless(lang)) { for (const s of text.replaceAll(STAR, '*').split(/(\s+)/)) if (s) out.push(/^\s+$/.test(s) ? { s: ' ', loud: false, space: true } : { s: s.replaceAll(QUIET, ''), loud: loudly(s) && !s.includes(QUIET), space: false }); return out; }
  const seg = (cutters[lang] ??= new Intl.Segmenter(lang === 'zh' ? 'zh-Hans' : 'ja', { granularity: 'word' }));
  text.replaceAll(QUIET, '').split('*').forEach((run, i) => {
    const loud = i % 2 === 1; for (const { segment: s } of seg.segment(run)) {
      const p = out[out.length - 1]; if (/^\s+$/.test(s)) { if (p && !p.space) out.push({ s: ' ', loud: false, space: true }); continue; }
      const stay = p && !p.space && (CLOSE.test(s) || OPEN.test(p.s) || (/[\d:.〜～]$/.test(p.s) && /^[\d:.]/.test(s)) || (p.loud === loud && ((/\d$/.test(p.s) && /^\p{L}/u.test(s)) || (/第$/.test(p.s) && /^\d/.test(s)) /* 第3夜, 1回: a number keeps what it counts */ || (lang === 'ja' && KANA.test(s) && !STOP.test(p.s) && p.s.length + s.length < 10)))); if (stay) { if (/^[「『（【〈《〔｛(\[“‘@#$]+$/.test(p.s)) p.loud = loud; p.s += s; } else out.push({ s, loud, space: false });
    }
  }); for (const w of out) w.s = w.s.replaceAll(STAR, '*'); return out;
}
/** A name in her own handwriting, which knows no capitals. In Japanese the small letters are hiragana: ルミ says it, るみ writes it. */
export const small = (name: string, lang: Lang): string => { const s = name.toLowerCase(); return lang === 'ja' ? s.replace(/[ァ-ヴ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)) : s; };
/** Sentences on one line, one after the other. Only alphabets need a space between them; Japanese takes one after ！ and ？. */
export const glue = (lang: Lang, ...parts: string[]): string => parts.filter(Boolean).reduce((a, b) => a + (!spaceless(lang) || (lang === 'ja' && /[！？]$/.test(a)) ? ' ' : '') + b, '').trimStart();
/** How long a text takes to read, counted in Latin letters. A Chinese or Japanese sign says about as much as two of them. Stars say nothing. */
export const weigh = (text: string): number => { let n = 0; for (const c of text) n += c === '*' || c === QUIET ? 0 : /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}ー]/u.test(c) ? 2.1 : 1; return n; };
