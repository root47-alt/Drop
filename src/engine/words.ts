import { QUIET, STAR, type Lang } from './i18n.ts';
/** A piece of a line that is never torn apart. */
export interface Word { s: string; loud: boolean; space: boolean; /** Stands before a ~: she sings it. */ sung?: boolean; /** Hangs on the word before it, though only one of them is loud: no line ends between them. */ hangs?: boolean }
/** Chinese and Japanese are written without spaces and say more with every sign, so they are typed more slowly. */
export const spaceless = (l: Lang): boolean => l === 'zh' || l === 'ja';

const CLOSE = /^[、。，．・·：；！？!?,.:;…‥—–ー〜～」』）】〉》〕｝)\]”’%％々ゝゞぁぃぅぇぉっゃゅょァィゥェォッャュョ]/, OPEN = /(?:[「『（【〈《〔｛(\[“‘@#$]|^[…‥—–]+)$/, KANA = /^[\p{sc=Hiragana}ー]+$/u, STOP = /[、。，．・：；！？!?,.:;…‥—–」』）】〉》〕｝)\]”’]$/;
/** Chinese: small words that hang on the one before them (说|了, 灯|的), a sign that stands alone and belongs to the next one (不|知道, 夜班公|交), and numbers with what they count (四|个). A dictionary cuts there, a line should not. */
const HANGS = /^(?:[的了吗呢吧啊呀嘛着过们地得儿上里]|的是|过的|了一|着眼|[得不][到了见出起])$/, ALONE = /^\p{sc=Han}$/u, COUNTS = /[一二两三四五六七八九十百千万零几半多这那哪每]$/,
  /** Words of this game that the dictionary cuts in two. The longer one comes first. */
  KNOWN = new RegExp(`(${[
    '自行车|公交站牌|公交车|冰箱门|车棚|车灯|彩灯|灭蚊灯|洗发水|吐司边|整条街|楼梯口|自动门|柜门|展柜|铁盒|纸筒|卫生纸|书页|相册|别人家|说明书|身份证|蝴蝶结|飞蛾|证物|家规|电费|供电局|艺术家|管理员|工人',
    '感叹号|小动作|生成式|百分之一|胳膊肘|下巴上|脸上|身后|墙头|(?<!明)明天|本月|上星期|一阵子|头一回|一整局|第一片|六楼|六层|静音|真巧|好看|金黄|满满|湿透|及格|没事|不用|怎么样|怎么回事|太好了|有没有人?|要是(?!的)',
    '配不成对|画过的|点点头|指指|问问|讲讲|试了试|说句话|不好意思|好意思|过意不去|绝不会|睡不着|睁不开|逃不过|塞进来|掉下来|停下来|停不下来|递过来|扣过去|转过身|回过头|进来|下来|发来|发牌|抽牌|关上|坐车|握紧|选错|屏住|捂住|弄掉|翘起|倒吸|顺口|预热|签收|背对着|得(?=很)|归[我你她它]了?|为了[我你她它]|才来的?|谁先眨眼|英明决定|找找|试试|想想|听听|聊聊|坐坐|翻翻|数数|练练',
  ].join('|')})`);
/**
 * Japanese: hiragana after a word are its endings and stay with it, だっ|た. In a long row of them the dictionary is lost, so these words are looked for by name: after a particle a line may end before them.
 * What is still longer than a line of her pen is cut near the middle, best after を, は, が or before a noun.
 */
const FRESH = 'わたし|あなた|だれ|なに|なん(?:でも?|か)|どこ|どれ|これ|それ|あれ|ここ|そこ|[こあど]の|(?<!よ)その|[こそあど]っち|こちら|[こそあど]んな|いま(?![すしせ])|いつ|もう(?=すぐ|すこし|しゃ|[^ぁ-ん]|い[いちっ]|ひと|だ[れめ]|なに|$)|まだ|また|もっと|ずっと|ずいぶん|ちょっと|すこし|とっ?ても|ちゃんと|ゆっくり|じっと|そっと|はじめて|ほとんど|いちばん|いっぱい|ひと[つり]|ふた[つり]|みんな|ほんと|うそ|おなじ|ぜんぶ|ぜったい|かならず|きっと|やっぱり|たぶん|すぐ|すっかり|そのまま|わざと|まっすぐ|まるごと|どう(?:して|ぞ)|ろうそく|ないしょ|ごめん|いろいろ|あいさつ|(?<!もの)すご[いく]|やさし|やりやす|よかった|もど[っるり]|もら[っうえいわ]|たの(?:まれ|む|み)|よこさ|いわせ|いけな|わか[らりるっ]|きこえ|さわ[っるら]|しな[いかく]|いらな|(?<=[はもが])いな[いかく]|(?<=なにも|[^も]しか)し[てな]|(?<=[うし]に)し[てた]|オオミズアオ|ペーパー|すませ|たりな|(?<=[てで]も?)いい(?=[よので]|って)|はし(?:から|まで)|つかま|かたむ|しゃべ|よろこ|かわいて|おじぎ|においま?|がんば|まばたき|たしかめ|さかさ';
const NEW = new RegExp(`^(?:${FRESH})`, 'u'), CUT = new RegExp(`(?<=[\\p{sc=Han}\\p{sc=Katakana}ーをはがにへもでとてのねよか]|ず|なく|いい|もう)(?=${FRESH})|(?<=を)(?=[ぁ-ん]{2})`, 'gu'), LONG = 8;
/** Words that the dictionary takes for something else, しゃ|べって, のは|しから, and ends that belong to the word before them. No line ends inside of these. */
const HOLD = new RegExp([
  'もどっ|もう(?=それ|そっち)|買い取|つかま[えっ]|左手|はしから|はしまで|かたむ[いく]|しゃべ[っりる]|持ち去|素知らぬ|いました|よろこび|ませんでした|かわいてたん|おじぎ|似合う|おもしろ|いきやす|ってる|かかっ|はさまっ|におう|見せびらか|ふるえ|すませ|近所さん|ランプ屋さん|何回目|オレンジ色|なのかも|しれない|しれません|してた(?=だけ)|なくて|入力中|衣類害虫|なんだって|やりやす|にとって|くれ(?=[たなるてば])|アメリカ|がんば[らっ]|やわらか|なおし|気に入|たしかめ|もとづ|まばたき',
  'マス目|きつね色|バラ色|何ワット|下の通り|ないように|っぱなしに|んです|んだけど|ランプ屋(?!さん)|どなり声|数ミリ|にやけ顔|配り方|あそび方|ランプ役|あなた役|寝落ち|寝入り賞|だれ用|たってから|すり切れ|ガラス製|ラベル付き|透け感|反対向き|歯医者さん|クッションつき|おぼえてて|乳製品系|点半|にらんで|ふんでた|数え直し|いのよ|やりすぎ|海行き|うれしそう|なれば|ばっかり|なにも|くれなかっ|オオミズアオ|したらしい|ふりくらい',
].join('|'), 'gu');
/** Two pieces that are one word: お|茶碗, ふり|返る, ひと|冬, あの|子, 5階の|人, 1か|所, 最終|回, クロー|ゼット, 追い|出す. */
const PAIR = /(?:^|[^ぁ-ん])[おご]\/\p{sc=Han}|(?:ぶら|ふり)\/\p{sc=Han}|(?:ひと|[こそあど]の|何)\/\p{sc=Han}$|の\/人$|\dか\/所|^[「『（]*(?=\p{sc=Han}+\/\p{sc=Han}+$)[^/]{1,3}\/[^/]{1,2}$|(?:^|[^\p{sc=Katakana}ー])[\p{sc=Katakana}ー]{1,6}\/[\p{sc=Katakana}ー]{1,6}$|\/と同|みがき\/粉$|\/側$|優勝\/|礼儀\/正|\d\p{sc=Han}\/[目後前半内]$|\p{sc=Han}[いきしちびみり]\/(?:出|込|切|合|直|返|続|始|終|過|付|抜|越|掛)/u;
const NOUN = /^(?:こと|もの|とき|ところ|ほう|ため|まま|つもり|はず|ころ|うち|あいだ|なか|うえ|まえ|あと)/, AFTER = /^(?:を|は|が|に|へ|も|で|から|まで|ても|って)$/, ENDS = /^(?:な[いくるっりら]|なかっ|なる|する|した|して|しか|しま?|い[るた]|ある|あっ|あり|よ[ねう]?|だけ|でも|など|さえ|って|さ(?:$|そう)|そう|すぎ)/;
/** How wide a piece is, in signs. A Latin letter or a digit is half a sign. */
const signs = (l: readonly string[]): number => l.join('').replace(/[^\p{L}\p{N}ー]+$/u, '').replace(/[A-Za-z\d:.@]{2}/g, 'x').length;
function halve(bits: string[]): string[][] {
  if (signs(bits) <= LONG) return [bits]; let at = 0, top = -99; for (let i = 1; i < bits.length; i++) { const l = bits[i - 1]!, r = bits[i]!, rest = bits.slice(i).join(''), a = signs(bits.slice(0, i)), b = signs(bits.slice(i)); if (CLOSE.test(r)) continue; const none = /^なかっ/.test(rest), v = (NOUN.test(r) && !none ? 4 : 0) + (AFTER.test(l) ? 4 : /て$/.test(l) ? 2 : 0) - (!NEW.test(rest) && !/^なさそう/.test(rest) && /^[をはがにへもでとのねよかなだたてるんりっわれくらきい]$|^[をが][^んま]|^の[^どぞみんこびぼろ]|^[てたっんるれ]/.test(r) ? 6 : 0) - (/^(?:じゃ|かも|みたい|です|らしい|な?んて|なんか|くらい|まで|から(?!だ|っ)|よう[になでだ]|だけ|しか|など|さえ|って|ちゃ|すぎ|なの|だから|では|かしら|なんだ|なのに|にし|に。)/.test(rest) ? 6 : ENDS.test(r) || none ? 3 : 0) - (/[\p{sc=Katakana}ー]$/u.test(l) && /^\p{sc=Katakana}/u.test(r) ? 9 : 0) - (Math.min(a, b) < 3 ? 4 : 0) - Math.abs(a - b) / 2; if (v > top) { top = v; at = i; } }
  return at && (top > -3 || signs(bits) > LONG + (top > -6 ? 1 : 2)) ? [...halve(bits.slice(0, at)), ...halve(bits.slice(at))] : [bits];
}
const loudly = (w: string): boolean => { const b = w.replace(/[^\p{L}\p{N}]/gu, ''); return b.length > 1 && b === b.toUpperCase() && b !== b.toLowerCase() && /\p{L}{2}/u.test(b); };

/** The sign she sings with, unless it stands between two numbers. */
export const TILDE = /[~～〜](?!\d)/;
/** From the last stop to the ~ everything is sung. */
function sing(out: Word[]): Word[] { let from = 0; out.forEach((w, i) => { if (TILDE.test(w.s)) { for (let k = from; k <= i; k++) out[k].sung = true; from = i + 1; } else if (/[.!?…,:;。！？，、：；]["'”’」』)）]*$/.test(w.s)) from = i + 1; }); return out; }

const cutters: Partial<Record<Lang, Intl.Segmenter>> = {};
/** Cuts a line into words. Words in CAPITALS are loud. Languages without capitals mark them *like this*. */
export function words(text: string, lang: Lang): Word[] {
  const out: Word[] = [];
  if (!spaceless(lang)) { for (const s of text.replaceAll(STAR, '*').split(/(\s+)/)) if (s) out.push(/^\s+$/.test(s) ? { s: ' ', loud: false, space: true } : { s: s.replaceAll(QUIET, ''), loud: loudly(s) && !s.includes(QUIET), space: false }); return sing(out); }
  const seg = (cutters[lang] ??= new Intl.Segmenter(lang === 'zh' ? 'zh-Hans' : 'ja', { granularity: 'word' })), bits = new Map<Word, string[]>(), cut = (s: string): string[] => s.split(lang === 'ja' ? CUT : KNOWN), plain = text.replaceAll(QUIET, '');
  const within = new Set<number>(), held = new Set<number>(); let at = 0; cut(plain.replaceAll('*', '')).forEach((part, k) => { for (const { segment: s } of lang === 'zh' && k % 2 ? [{ segment: part }] : seg.segment(part)) { for (let i = 1; i < s.length; i++) within.add(at + i); at += s.length; } }); // an accent on half a word, 真*巧*, does not let a line end there
  if (lang === 'ja') for (const m of plain.replaceAll('*', '').matchAll(HOLD)) for (let i = 1; i < m[0].length; i++) held.add(m.index + i);
  at = 0; plain.split('*').forEach((run, i) => {
    const loud = i % 2 === 1; let half = within.has(at) || held.has(at), here = at; at += run.length; cut(run).forEach((part, k) => { let first = lang === 'ja' && k > 0; for (const { segment: s, index } of lang === 'zh' && k % 2 ? [{ segment: part, index: 0 }] : seg.segment(part)) {
      const p = out[out.length - 1], fresh = first, hold = held.has(here); here += s.length; first = false; if (/^\s+$/.test(s)) { if (p && !p.space) out.push({ s: ' ', loud: false, space: true }); continue; }
      const stay = p && !p.space && ((CLOSE.test(s) && !(/^[…‥—–]/.test(s) && /[。！？]$/.test(p.s))) || OPEN.test(p.s) || (/[\d:.〜～]$/.test(p.s) && /^[\d:.]/.test(s)) || (p.loud === loud && (hold || (!fresh && ((/\d$/.test(p.s) && /^\p{L}/u.test(s)) || (/第$|\d[时時点]$|^その$/.test(p.s) && /^\d/.test(s)) /* 第3夜, 1回, 3時4分: a number keeps what it counts */
        || (lang === 'zh' && !STOP.test(p.s) && p.s.length + s.length < 7 && ((HANGS.test(s) && !/^上[星周次个回]/.test(part.slice(index))) || ALONE.test(p.s) || (COUNTS.test(p.s) && s.length < 3) || /(?:了个|[闻听看碰等想猜做找收抓说走指抽摸拿轮扶送放飞落坐站睡撑拖画写赶照追躲熬数]到了?|[一两二三四五六七八九十几这那哪每有][张盏只个条间根块件位口杯座]\p{sc=Han})$/u.test(p.s + s) || (/^[^把被在跟给对从向往让比替]{0,2}[把被跟给对从向往让比替]$|^[^在]?在$|最$/.test(p.s) && s.length < 4) || (/[我你她他它]$/.test(p.s) && /^[身手头脸嘴眼心家背脚腿][上里下边前后]?$/.test(s))))
        || (lang === 'zh' && (/^[一二三四五六七八九十]、$/.test(p.s) || (/[”》]$/.test(p.s) && /^[的了吗呢吧]$/.test(s))))
        || (lang === 'ja' && (!STOP.test(p.s) || (/[」』]$/.test(p.s) && KANA.test(s))) && (KANA.test(s) || PAIR.test(`${p.s}/${s}`))))))));
      if (stay) { if (/^[「『（【〈《〔｛(\[“‘@#$…‥—–]+$/.test(p.s)) p.loud = loud; p.s += s; const b = bits.get(p)!; if (hold) b[b.length - 1] += s; else b.push(s); } else { const w: Word = { s, loud, space: false, ...((p?.loud && !loud && (lang === 'zh' ? HANGS.test(s) : KANA.test(s) && !NEW.test(part))) || (half && p && !p.space && p.s.length + s.length < 8) || (lang === 'ja' && p && !p.space && !p.loud && loud && /^[をはがにへもでと]$/.test(s) && !STOP.test(p.s)) ? { hangs: true } : {}) }; out.push(w); bits.set(w, [s]); } half = false;
    } });
  });
  if (lang === 'ja') for (let i = out.length - 1; i >= 0; i--) { const w = out[i]!, l = w.space ? [] : halve(bits.get(w)!); if (l.length > 1) out.splice(i, 1, ...l.map((x, k) => ({ s: x.join(''), loud: w.loud, space: false, ...(w.hangs && !k ? { hangs: true } : {}) }))); }
  if (lang === 'zh') for (let i = out.length - 1; i > 0; i--) { const w = out[i]!, p = out[i - 1]!; if (/^\p{sc=Han}[。，！？…—”’）]*$/u.test(w.s) && !w.hangs && p.loud === w.loud && !p.space && !STOP.test(p.s) && p.s.length + w.s.length < 8) { p.s += w.s; out.splice(i, 1); } } // the last sign of a sentence does not stand alone on a line either
  for (const w of out) w.s = w.s.replaceAll(STAR, '*'); return sing(out);
}
/**
 * Where the lines of a Chinese or Japanese text should end. A browser only knows how much fits. A reader stops after a sentence, after a comma, in Japanese after a particle.
 * Takes the pieces with their place on one endless line and gives those after which a new line begins. Never more lines than necessary, so nothing around the text has to move.
 */
export function fold(l: readonly { s: string; x: number; w: number }[], wide: number): number[] {
  const n = l.length, long = (a: number, b: number): number => l[b]!.x + l[b]!.w - l[a]!.x, fits = (a: number, b: number): boolean => a === b || long(a, b) <= wide; let count = 1; for (let i = 1, from = 0; i < n; i++) if (!fits(from, i)) { count++; from = i; } if (count < 2) return [];
  const stop = (i: number): number => { const s = l[i]!.s; return /[。！？!?…—～〜♪][」』”’）]?$/.test(s) ? 0 : /[、，：；,:;」』”]$/.test(s) ? 0.6 : /[ぁ-ん]$/.test(s) ? (/[をはがにへもでとてば]$/.test(s) ? 1.4 : 2) : /[才就都也还又再很太更没不别从把被给跟和对向往为比在]$/.test(s) ? 3 : 2; };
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
