import { QUIET, STAR, type Lang } from './i18n.ts';
/** A piece of a line that is never torn apart. */
export interface Word { s: string; loud: boolean; space: boolean; /** Hangs on the word before it, which is loud: no line ends between them. */ hangs?: boolean }
/** Chinese and Japanese are written without spaces and say more with every sign, so they are typed more slowly. */
export const spaceless = (l: Lang): boolean => l === 'zh' || l === 'ja';

const CLOSE = /^[、。，．・·：；！？!?,.:;…‥—–ー〜～」』）】〉》〕｝)\]”’%％々ゝゞぁぃぅぇぉっゃゅょァィゥェォッャュョ]/, OPEN = /[「『（【〈《〔｛(\[“‘@#$]$/, KANA = /^[\p{sc=Hiragana}ー]+$/u, STOP = /[、。，．・：；！？!?,.:;…‥—–」』）】〉》〕｝)\]”’]$/;
/** Chinese: small words that hang on the one before them (说|了, 灯|的), a sign that stands alone and belongs to the next one (不|知道, 夜班公|交), and numbers with what they count (四|个). A dictionary cuts there, a line should not. */
const HANGS = /^(?:[的了吗呢吧啊呀嘛着过们地得儿上里]|的是|了一|着眼|[得不][到了见出起])$/, ALONE = /^\p{sc=Han}$/u, COUNTS = /[一二两三四五六七八九十百几半多这那哪每]$/,
  KNOWN = /(自行车|公交站牌|车棚|彩灯|洗发水|吐司边|整条街|下巴上|配不成对)/; // words of this game that the dictionary cuts in two
/**
 * Japanese: hiragana after a word are its endings and stay with it, だっ|た. In a long row of them the dictionary is lost, so these words are looked for by name: after a particle a line may end before them.
 * What is still longer than a line of her pen is cut near the middle, best after を, は, が or before a noun.
 */
const FRESH = 'わたし|あなた|だれ|なに|なん(?:でも?|か)|どこ|どれ|これ|それ|あれ|ここ|そこ|[こあど]の|(?<!よ)その|[こそあど]っち|こちら|[こそあど]んな|いま(?![すしせ])|いつ|もう(?=すぐ|すこし|[^ぁ-ん]|い[いちっ]|ひと|だ[れめ]|なに|$)|まだ|また|もっと|ずっと|ずいぶん|ちょっと|すこし|とっ?ても|ちゃんと|ゆっくり|じっと|そっと|はじめて|ほとんど|いちばん|いっぱい|ひと[つり]|ふた[つり]|みんな|ほんと|うそ|おなじ|ぜんぶ|ぜったい|かならず|きっと|やっぱり|たぶん|すぐ|すっかり|そのまま|わざと|まっすぐ|まるごと|どう(?:して|ぞ)|ろうそく|ないしょ|ごめん|いろいろ|あいさつ|(?<!もの)すご[いく]|やさし|やりやす|よかった|もど[っるり]|もら[っうえいわ]|たの(?:まれ|む|み)|よこさ|いわせ|いけな|わか[らりるっ]|きこえ|さわ[っるら]|しな[いかく]';
const NEW = new RegExp(`^(?:${FRESH})`, 'u'), CUT = new RegExp(`(?<=[\\p{sc=Han}\\p{sc=Katakana}ーをはがにへもでとてのねよか])(?=${FRESH})|(?<=を)(?=[ぁ-ん]{2})`, 'gu'), LONG = 8;
/** Two pieces that are one word: お|茶碗, ふり|返る, ひと|冬, あの|子, 5階の|人, 1か|所, 最終|回, クロー|ゼット, 追い|出す. */
const PAIR = /(?:^|[^ぁ-ん])[おご]\/\p{sc=Han}|(?:ぶら|ふり)\/\p{sc=Han}|(?:ひと|[こそあど]の|何)\/\p{sc=Han}$|の\/人$|\dか\/所|^[「『（]*(?=\p{sc=Han}+\/\p{sc=Han}+$)[^/]{1,3}\/[^/]{1,2}$|(?:^|[^\p{sc=Katakana}ー])[\p{sc=Katakana}ー]{1,6}\/[\p{sc=Katakana}ー]{1,6}$|\/と同|みがき\/粉$|\/側$|優勝\/|礼儀\/正|\d\p{sc=Han}\/目$|\p{sc=Han}[いきしちびみり]\/(?:出|込|切|合|直|返|続|始|終|過|付|抜|越|掛)/u;
const NOUN = /^(?:こと|もの|とき|ところ|ほう|ため|まま|つもり|はず|ころ|うち|あいだ|なか|うえ|まえ|あと)/, AFTER = /^(?:を|は|が|に|へ|も|で|から|まで|ても|って)$/, ENDS = /^(?:な[いくるっりら]|なかっ|なる|する|した|して|しか|しま?|い[るた]|ある|あっ|あり|よ[ねう]?|だけ|でも|など|さえ|って|さ(?:$|そう)|そう|すぎ)/;
const signs = (l: readonly string[]): number => l.join('').replace(/[^\p{L}\p{N}ー]+$/u, '').length;
function halve(bits: string[]): string[][] {
  if (signs(bits) <= LONG) return [bits]; let at = 0, top = -99; for (let i = 1; i < bits.length; i++) { const l = bits[i - 1]!, r = bits[i]!, rest = bits.slice(i).join(''), a = signs(bits.slice(0, i)), b = signs(bits.slice(i)); if (CLOSE.test(r)) continue; const none = /^なかっ/.test(rest), v = (NOUN.test(r) && !none ? 4 : 0) + (AFTER.test(l) ? 4 : /て$/.test(l) ? 2 : 0) - (!NEW.test(rest) && !/^なさそう/.test(rest) && /^[をはがにへもでとのねよかなだたてるんりっわれくらきい]$|^[をが][^んま]|^の[^どぞみんこびぼろ]|^[てたっんるれ]/.test(r) ? 6 : 0) - (ENDS.test(r) || none ? 3 : 0) - (/[\p{sc=Katakana}ー]$/u.test(l) && /^\p{sc=Katakana}/u.test(r) ? 9 : 0) - (Math.min(a, b) < 3 ? 4 : 0) - Math.abs(a - b) / 2; if (v > top) { top = v; at = i; } }
  return at && (top > -3 || signs(bits) > LONG + 1) ? [...halve(bits.slice(0, at)), ...halve(bits.slice(at))] : [bits];
}
const loudly = (w: string): boolean => { const b = w.replace(/[^\p{L}\p{N}]/gu, ''); return b.length > 1 && b === b.toUpperCase() && b !== b.toLowerCase() && /\p{L}{2}/u.test(b); };

const cutters: Partial<Record<Lang, Intl.Segmenter>> = {};
/** Cuts a line into words. Words in CAPITALS are loud. Languages without capitals mark them *like this*. */
export function words(text: string, lang: Lang): Word[] {
  const out: Word[] = [];
  if (!spaceless(lang)) { for (const s of text.replaceAll(STAR, '*').split(/(\s+)/)) if (s) out.push(/^\s+$/.test(s) ? { s: ' ', loud: false, space: true } : { s: s.replaceAll(QUIET, ''), loud: loudly(s) && !s.includes(QUIET), space: false }); return out; }
  const seg = (cutters[lang] ??= new Intl.Segmenter(lang === 'zh' ? 'zh-Hans' : 'ja', { granularity: 'word' })), bits = new Map<Word, string[]>();
  text.replaceAll(QUIET, '').split('*').forEach((run, i) => {
    const loud = i % 2 === 1; run.split(lang === 'ja' ? CUT : KNOWN).forEach((part, k) => { let first = lang === 'ja' && k > 0; for (const { segment: s, index } of lang === 'zh' && k % 2 ? [{ segment: part, index: 0 }] : seg.segment(part)) {
      const p = out[out.length - 1], fresh = first; first = false; if (/^\s+$/.test(s)) { if (p && !p.space) out.push({ s: ' ', loud: false, space: true }); continue; }
      const stay = p && !p.space && (CLOSE.test(s) || OPEN.test(p.s) || (/[\d:.〜～]$/.test(p.s) && /^[\d:.]/.test(s)) || (p.loud === loud && !fresh && ((/\d$/.test(p.s) && /^\p{L}/u.test(s)) || (/第$|\d[时時点]$|^その$/.test(p.s) && /^\d/.test(s)) /* 第3夜, 1回, 3時4分: a number keeps what it counts */
        || (lang === 'zh' && !STOP.test(p.s) && p.s.length + s.length < 7 && ((HANGS.test(s) && !/^上[星周次个回]/.test(part.slice(index))) || ALONE.test(p.s) || (COUNTS.test(p.s) && s.length < 3) || /(?:了个|[闻听看碰等想猜做找收抓说走指抽摸拿轮扶送放飞落坐站睡撑拖画写赶照追躲熬数]到了?|[一两二三四五六七八九十几这那哪每][张盏只个条间根块件位口杯座]\p{sc=Han})$/u.test(p.s + s) || (/^[^把被在跟给对从向往让比替]{0,2}[把被跟给对从向往让比替]$|^[^在]?在$|最$/.test(p.s) && s.length < 4)))
        || (lang === 'zh' && (/^[一二三四五六七八九十]、$/.test(p.s) || (/[”》]$/.test(p.s) && /^[的了吗呢吧]$/.test(s))))
        || (lang === 'ja' && !STOP.test(p.s) && (KANA.test(s) || PAIR.test(`${p.s}/${s}`))))));
      if (stay) { if (/^[「『（【〈《〔｛(\[“‘@#$]+$/.test(p.s)) p.loud = loud; p.s += s; bits.get(p)!.push(s); } else { const w: Word = { s, loud, space: false, ...(p?.loud && !loud && (lang === 'zh' ? HANGS.test(s) : KANA.test(s) && !NEW.test(part)) ? { hangs: true } : {}) }; out.push(w); bits.set(w, [s]); }
    } });
  });
  if (lang === 'ja') for (let i = out.length - 1; i >= 0; i--) { const w = out[i]!, l = w.space ? [] : halve(bits.get(w)!); if (l.length > 1) out.splice(i, 1, ...l.map((x) => ({ s: x.join(''), loud: w.loud, space: false }))); }
  if (lang === 'zh') for (let i = out.length - 1; i > 0; i--) { const w = out[i]!, p = out[i - 1]!; if (/^\p{sc=Han}[。，！？…—”’）]*$/u.test(w.s) && !w.hangs && p.loud === w.loud && !p.space && !STOP.test(p.s) && p.s.length + w.s.length < 8) { p.s += w.s; out.splice(i, 1); } } // the last sign of a sentence does not stand alone on a line either
  for (const w of out) w.s = w.s.replaceAll(STAR, '*'); return out;
}
/**
 * Where the lines of a Chinese or Japanese text should end. A browser only knows how much fits. A reader stops after a sentence, after a comma, in Japanese after a particle.
 * Takes the pieces with their place on one endless line and gives those after which a new line begins. Never more lines than necessary, so nothing around the text has to move.
 */
export function fold(l: readonly { s: string; x: number; w: number }[], wide: number): number[] {
  const n = l.length, long = (a: number, b: number): number => l[b]!.x + l[b]!.w - l[a]!.x, fits = (a: number, b: number): boolean => a === b || long(a, b) <= wide; let count = 1; for (let i = 1, from = 0; i < n; i++) if (!fits(from, i)) { count++; from = i; } if (count < 2) return [];
  const stop = (i: number): number => { const s = l[i]!.s; return /[。！？!?…—～〜♪][」』”’）]?$/.test(s) ? 0 : /[、，：；,:;」』”]$/.test(s) ? 0.6 : /[ぁ-ん]$/.test(s) ? (/[をはがにへもでとてば]$/.test(s) ? 1.4 : 2) : 2; };
  const gap = (a: number, b: number): number => { const r = Math.max(0, 1 - long(a, b) / wide), last = b === n - 1; return r * r * (last ? 0.8 : 2.5) + (last && r > 0.7 && stop(a - 1) > 0 ? 1.5 : 0); };
  let best: { cost: number; ends: number[] }[] = l.map((_, i) => (fits(0, i) ? { cost: gap(0, i), ends: [] } : { cost: Infinity, ends: [] })); // the first lines up to and including piece i
  for (let k = 1; k < count; k++) best = l.map((_, i) => { let top = { cost: Infinity, ends: [] as number[] }; for (let j = i; j > 0 && fits(j, i); j--) { const b = best[j - 1]!, cost = b.cost + stop(j - 1) + gap(j, i); if (cost < top.cost) top = { cost, ends: [...b.ends, j - 1] }; } return top; });
  return best[n - 1]!.ends;
}
/** A name in her own handwriting, which knows no capitals. In Japanese the small letters are hiragana: ルミ says it, るみ writes it. */
export const small = (name: string, lang: Lang): string => { const s = name.toLowerCase(); return lang === 'ja' ? s.replace(/[ァ-ヴ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)) : s; };
/** Sentences on one line, one after the other. Only alphabets need a space between them; Japanese takes one after ！ and ？. */
export const glue = (lang: Lang, ...parts: string[]): string => parts.filter(Boolean).reduce((a, b) => a + (!spaceless(lang) || (lang === 'ja' && /[！？]$/.test(a)) ? ' ' : '') + b, '').trimStart();
/** How long a text takes to read, counted in Latin letters. A Chinese or Japanese sign says about as much as two of them. Stars say nothing. */
export const weigh = (text: string): number => { let n = 0; for (const c of text) n += c === '*' || c === QUIET ? 0 : /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}ー]/u.test(c) ? 2.1 : 1; return n; };
