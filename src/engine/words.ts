import type { Lang } from './i18n.ts';
/** A piece of a line that is never torn apart. */
export interface Word { s: string; loud: boolean; space: boolean }
/** Chinese and Japanese are written without spaces and say more with every sign, so they are typed more slowly. */
export const spaceless = (l: Lang): boolean => l === 'zh' || l === 'ja';

const CLOSE = /^[、。，．・：；！？!?,.:;…‥ー〜～」』）】〉》〕｝)\]”’%％々ゝゞぁぃぅぇぉっゃゅょァィゥェォッャュョ]/, OPEN = /[「『（【〈《〔｛(\[“‘@#$]$/, KANA = /^[\p{sc=Hiragana}ー]+$/u;
const loudly = (w: string): boolean => { const b = w.replace(/[^\p{L}\p{N}]/gu, ''); return b.length > 1 && b === b.toUpperCase() && b !== b.toLowerCase() && /\p{L}{2}/u.test(b); };

/** Cuts a line into words. Words in CAPITALS are loud. Languages without capitals mark them *like this*. */
export function words(text: string, lang: Lang): Word[] {
  const out: Word[] = [];
  if (!spaceless(lang)) { for (const s of text.split(/(\s+)/)) if (s) out.push(/^\s+$/.test(s) ? { s: ' ', loud: false, space: true } : { s, loud: loudly(s), space: false }); return out; }
  const seg = new Intl.Segmenter(lang === 'zh' ? 'zh-Hans' : 'ja', { granularity: 'word' });
  text.split('*').forEach((run, i) => {
    const loud = i % 2 === 1; for (const { segment: s } of seg.segment(run)) {
      const p = out[out.length - 1]; if (/^\s+$/.test(s)) { if (p && !p.space) out.push({ s: ' ', loud: false, space: true }); continue; }
      const stay = p && !p.space && (CLOSE.test(s) || OPEN.test(p.s) || (/[\d:.]$/.test(p.s) && /^[\d:.]/.test(s)) || (lang === 'ja' && p.loud === loud && KANA.test(s) && !CLOSE.test(p.s.slice(-1)) && p.s.length + s.length < 10)); if (stay) p.s += s; else out.push({ s, loud, space: false });
    }
  }); return out;
}
