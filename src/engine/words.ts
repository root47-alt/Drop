import type { Lang } from './i18n.ts';
/** A piece of a line that is never torn apart. */
export interface Word { s: string; loud: boolean; space: boolean; /** Stands before a ~: she sings it. */ sung?: boolean }
/** Chinese and Japanese are written without spaces and say more with every sign, so they are typed more slowly. */
export const spaceless = (l: Lang): boolean => l === 'zh' || l === 'ja';

const CLOSE = /^[、。，．・：；！？!?,.:;…‥ー〜～」』）】〉》〕｝)\]”’%％々ゝゞぁぃぅぇぉっゃゅょァィゥェォッャュョ]/, OPEN = /[「『（【〈《〔｛(\[“‘@#$]$/, KANA = /^[\p{sc=Hiragana}ー]+$/u;
const loudly = (w: string): boolean => { const b = w.replace(/[^\p{L}\p{N}]/gu, ''); return b.length > 1 && b === b.toUpperCase() && b !== b.toLowerCase() && /\p{L}{2}/u.test(b); };

/** The sign she sings with, unless it stands between two numbers. */
export const TILDE = /[~～〜](?!\d)/;
/** From the last stop to the ~ everything is sung. */
function sing(out: Word[]): Word[] { let from = 0; out.forEach((w, i) => { if (TILDE.test(w.s)) { for (let k = from; k <= i; k++) out[k].sung = true; from = i + 1; } else if (/[.!?…,:;。！？，、：；]["'”’」』)）]*$/.test(w.s)) from = i + 1; }); return out; }

/** Cuts a line into words. Words in CAPITALS are loud. Languages without capitals mark them *like this*. */
export function words(text: string, lang: Lang): Word[] {
  const out: Word[] = [];
  if (!spaceless(lang)) { for (const s of text.split(/(\s+)/)) if (s) out.push(/^\s+$/.test(s) ? { s: ' ', loud: false, space: true } : { s, loud: loudly(s), space: false }); return sing(out); }
  const seg = new Intl.Segmenter(lang === 'zh' ? 'zh-Hans' : 'ja', { granularity: 'word' });
  text.split('*').forEach((run, i) => {
    const loud = i % 2 === 1; for (const { segment: s } of seg.segment(run)) {
      const p = out[out.length - 1]; if (/^\s+$/.test(s)) { if (p && !p.space) out.push({ s: ' ', loud: false, space: true }); continue; }
      const stay = p && !p.space && (CLOSE.test(s) || OPEN.test(p.s) || (/[\d:.]$/.test(p.s) && /^[\d:.]/.test(s)) || (lang === 'ja' && p.loud === loud && KANA.test(s) && !CLOSE.test(p.s.slice(-1)) && p.s.length + s.length < 10)); if (stay) p.s += s; else out.push({ s, loud, space: false });
    }
  }); return sing(out);
}
