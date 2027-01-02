/**
 * Where a line of Japanese may end. Hiragana after a word are its endings and stay with it, だっ|た. In a long row of them
 * the dictionary is lost, so some words are looked for by name: after a particle a line may end before them.
 */
import { CLOSES, STOPS } from './signs.ts';
import type { Grammar, Piece } from './word.ts';

const ONLY_HIRAGANA = /^[\p{sc=Hiragana}ー]+$/u;

const FRESH =
  'わたし|あなた|だれ|なに|なん(?:でも?|か)|どこ|どれ|これ|それ|あれ|ここ|そこ|[こあど]の|(?<!よ)その|[こそあど]っち|こちら|[こそあど]んな|いま(?![すしせ])|いつ|もう(?=すぐ|すこし|しゃ|[^ぁ-ん]|い[いちっ]|ひと|だ[れめ]|なに|$)|まだ|また|もっと|ずっと|ずいぶん|ちょっと|すこし|とっ?ても|ちゃんと|ゆっくり|じっと|そっと|はじめて|ほとんど|いちばん|いっぱい|ひと[つり]|ふた[つり]|みんな|ほんと|うそ|おなじ|ぜんぶ|ぜったい|かならず|きっと|やっぱり|たぶん|すぐ|すっかり|そのまま|わざと|まっすぐ|まるごと|どう(?:して|ぞ)|ろうそく|ないしょ|ごめん|いろいろ|あいさつ|(?<!もの)すご[いく]|やさし|やりやす|よかった|もど[っるり]|もら[っうえいわ]|たの(?:まれ|む|み)|よこさ|いわせ|いけな|わか[らりるっ]|きこえ|さわ[っるら]|しな[いかく]|いらな|(?<=[はもが])いな[いかく]|(?<=なにも|[^も]しか)し[てな]|(?<=[うし]に)し[てた]|オオミズアオ|ペーパー|すませ|たりな|(?<=[てで]も?)いい(?=[よので]|って)|はし(?:から|まで)|つかま|かたむ|しゃべ|よろこ|かわいて|おじぎ|においま?|がんば|まばたき|たしかめ|さかさ';
const BEGINS_A_WORD = new RegExp(`^(?:${FRESH})`, 'u');
const BEFORE_A_WORD = new RegExp(
  `(?<=[\\p{sc=Han}\\p{sc=Katakana}ーをはがにへもでとてのねよか]|ず|なく|いい|もう)(?=${FRESH})|(?<=を)(?=[ぁ-ん]{2})`,
  'gu',
);

/** Words that the dictionary takes for something else, しゃ|べって, のは|しから, and ends that belong to the word before them. */
const UNBROKEN = new RegExp(
  [
    'もどっ|もう(?=それ|そっち)|買い取|つかま[えっ]|左手|はしから|はしまで|かたむ[いく]|しゃべ[っりる]|持ち去|素知らぬ|いました|よろこび|ませんでした|かわいてたん|おじぎ|似合う|おもしろ|いきやす|ってる|かかっ|はさまっ|におう|見せびらか|ふるえ|すませ|近所さん|ランプ屋さん|何回目|オレンジ色|なのかも|しれない|しれません|してた(?=だけ)|なくて|入力中|衣類害虫|なんだって|やりやす|にとって|くれ(?=[たなるてば])|アメリカ|がんば[らっ]|やわらか|なおし|気に入|たしかめ|もとづ|まばたき',
    'マス目|きつね色|バラ色|何ワット|下の通り|ないように|っぱなしに|んです|んだけど|ランプ屋(?!さん)|どなり声|数ミリ|にやけ顔|配り方|あそび方|ランプ役|あなた役|寝落ち|寝入り賞|だれ用|たってから|すり切れ|ガラス製|ラベル付き|透け感|反対向き|歯医者さん|クッションつき|おぼえてて|乳製品系|点半|にらんで|ふんでた|数え直し|いのよ|やりすぎ|海行き|うれしそう|なれば|ばっかり|なにも|くれなかっ|オオミズアオ|したらしい|ふりくらい',
  ].join('|'),
  'gu',
);

/** Two pieces that are one word: お|茶碗, ふり|返る, ひと|冬, あの|子, 5階の|人, 1か|所, 最終|回, クロー|ゼット, 追い|出す. */
const ONE_WORD =
  /(?:^|[^ぁ-ん])[おご]\/\p{sc=Han}|(?:ぶら|ふり)\/\p{sc=Han}|(?:ひと|[こそあど]の|何)\/\p{sc=Han}$|の\/人$|\dか\/所|^[「『（]*(?=\p{sc=Han}+\/\p{sc=Han}+$)[^/]{1,3}\/[^/]{1,2}$|(?:^|[^\p{sc=Katakana}ー])[\p{sc=Katakana}ー]{1,6}\/[\p{sc=Katakana}ー]{1,6}$|\/と同|みがき\/粉$|\/側$|優勝\/|礼儀\/正|\d\p{sc=Han}\/[目後前半内]$|\p{sc=Han}[いきしちびみり]\/(?:出|込|切|合|直|返|続|始|終|過|付|抜|越|掛)/u;

const isParticleAlone = (s: string): boolean => /^[をはがにへもでと]$/.test(s);

export const JAPANESE: Grammar = {
  locale: 'ja',
  parts: (text) => text.split(BEFORE_A_WORD).map((part, i) => ({ text: part, isNew: i > 0 })),
  unbroken: UNBROKEN,
  clings(before, next) {
    const isEnding = ONLY_HIRAGANA.test(next);
    const isOpen = !STOPS.test(before) || (/[」』]$/.test(before) && isEnding);
    return isOpen && (isEnding || ONE_WORD.test(`${before}/${next}`));
  },
  hangs: (before, next, isLoud, part) =>
    before.loud && !isLoud
      ? ONLY_HIRAGANA.test(next) && !BEGINS_A_WORD.test(part)
      : !before.loud && isLoud && isParticleAlone(next) && !STOPS.test(before.s),
  finish: (pieces) => pieces.flatMap(cutIfTooLong),
};

// ------------------------------------------------------------------ pieces that are longer than a line of her pen

/** So many signs fit on one line of her pen. */
const LONGEST = 8;

const NOUN = /^(?:こと|もの|とき|ところ|ほう|ため|まま|つもり|はず|ころ|うち|あいだ|なか|うえ|まえ|あと)/;
const WAS_NOT = /^なかっ/;
const PARTICLE = /^(?:を|は|が|に|へ|も|で|から|まで|ても|って)$/;
/** Here it cannot be seen that a new word begins. */
const MIDDLE_OF_A_WORD =
  /^[をはがにへもでとのねよかなだたてるんりっわれくらきい]$|^[をが][^んま]|^の[^どぞみんこびぼろ]|^[てたっんるれ]/;
/** What only follows something else. */
const TAIL =
  /^(?:じゃ|かも|みたい|です|らしい|な?んて|なんか|くらい|まで|から(?!だ|っ)|よう[になでだ]|だけ|しか|など|さえ|って|ちゃ|すぎ|なの|だから|では|かしら|なんだ|なのに|にし|に。)/;
const ENDING =
  /^(?:な[いくるっりら]|なかっ|なる|する|した|して|しか|しま?|い[るた]|ある|あっ|あり|よ[ねう]?|だけ|でも|など|さえ|って|さ(?:$|そう)|そう|すぎ)/;

function cutIfTooLong(piece: Piece): Piece[] {
  if (piece.space) return [piece];
  const halves = halve(piece.bits);
  if (halves.length < 2) return [piece];
  return halves.map((bits, i) => ({
    s: bits.join(''),
    bits,
    loud: piece.loud,
    space: false,
    ...(piece.hangs && !i ? { hangs: true } : {}),
  }));
}

/** Near the middle, and again if a half is still too long. */
function halve(bits: string[]): string[][] {
  const length = lengthOf(bits);
  if (length <= LONGEST) return [bits];
  let best = 0;
  let worth = -99;
  for (let i = 1; i < bits.length; i++) {
    if (CLOSES.test(bits[i])) continue;
    const here = worthOfACut(bits, i);
    if (here <= worth) continue;
    worth = here;
    best = i;
  }
  // A bad place is only good enough for a piece that is much too long.
  const isGood = worth > -3 || length > LONGEST + (worth > -6 ? 1 : 2);
  if (!best || !isGood) return [bits];
  return [...halve(bits.slice(0, best)), ...halve(bits.slice(best))];
}

/** Best after を, は, が or before a noun, and never so that the next line begins with an ending. */
function worthOfACut(bits: string[], at: number): number {
  const before = bits[at - 1];
  const next = bits[at];
  const rest = bits.slice(at).join('');
  const left = lengthOf(bits.slice(0, at));
  const right = lengthOf(bits.slice(at));
  const wasNot = WAS_NOT.test(rest);
  const isNewWord = BEGINS_A_WORD.test(rest) || /^なさそう/.test(rest);
  let worth = -Math.abs(left - right) / 2;
  if (NOUN.test(next) && !wasNot) worth += 4;
  if (PARTICLE.test(before)) worth += 4;
  else if (/て$/.test(before)) worth += 2;
  if (!isNewWord && MIDDLE_OF_A_WORD.test(next)) worth -= 6;
  if (TAIL.test(rest)) worth -= 6;
  else if (ENDING.test(next) || wasNot) worth -= 3;
  if (/[\p{sc=Katakana}ー]$/u.test(before) && /^\p{sc=Katakana}/u.test(next)) worth -= 9;
  if (Math.min(left, right) < 3) worth -= 4;
  return worth;
}

/** In signs. A Latin letter or a digit is half a sign, and what stands at the very end does not count. */
function lengthOf(bits: readonly string[]): number {
  const text = bits.join('').replace(/[^\p{L}\p{N}ー]+$/u, '');
  return text.replace(/[A-Za-z\d:.@]{2}/g, 'x').length;
}
