/**
 * Where a line of Chinese may end. A dictionary cuts nearly every sign from the next one, a reader does not:
 * small words hang on the one before them (说|了, 灯|的), a sign that stands alone belongs to the next one (不|知道, 夜班公|交),
 * and a number belongs to what it counts (四|个).
 */
import { STOPS } from './signs.ts';
import type { Grammar, Piece } from './word.ts';

/** Words of this game that the dictionary cuts in two. The longer one comes first. */
const KNOWN = new RegExp(
  `(${[
    // things and people
    '自行车|公交站牌|公交车|冰箱门|车棚|车灯|彩灯|灭蚊灯|洗发水|吐司边|整条街|楼梯口|自动门|柜门|展柜|铁盒|纸筒|卫生纸|书页|相册|别人家|说明书|身份证|蝴蝶结|飞蛾|证物|家规|电费|供电局|艺术家|管理员|工人',
    // small words
    '感叹号|小动作|生成式|百分之一|胳膊肘|下巴上|脸上|身后|墙头|(?<!明)明天|本月|上星期|一阵子|头一回|一整局|第一片|六楼|六层|静音|真巧|好看|金黄|满满|湿透|及格|没事|不用|怎么样|怎么回事|太好了|有没有人?|要是(?!的)',
    // what somebody does
    '配不成对|画过的|点点头|指指|问问|讲讲|试了试|说句话|不好意思|好意思|过意不去|绝不会|睡不着|睁不开|逃不过|塞进来|掉下来|停下来|停不下来|递过来|扣过去|转过身|回过头|进来|下来|发来|发牌|抽牌|关上|坐车|握紧|选错|屏住|捂住|弄掉|翘起|倒吸|顺口|预热|签收|背对着|得(?=很)|归[我你她它]了?|为了[我你她它]|才来的?|谁先眨眼|英明决定|找找|试试|想想|听听|聊聊|坐坐|翻翻|数数|练练',
  ].join('|')})`,
);

const SMALL_WORD = /^(?:[的了吗呢吧啊呀嘛着过们地得儿上里]|的是|过的|了一|着眼|[得不][到了见出起])$/;
const ONE_SIGN = /^\p{sc=Han}$/u;
const COUNTS = /[一二两三四五六七八九十百千万零几半多这那哪每]$/;
/** 听到, 看了, 一张床: a verb with what comes of it, a number with its measure and the thing. */
const ONE_THING =
  /(?:了个|[闻听看碰等想猜做找收抓说走指抽摸拿轮扶送放飞落坐站睡撑拖画写赶照追躲熬数]到了?|[一两二三四五六七八九十几这那哪每有][张盏只个条间根块件位口杯座]\p{sc=Han})$/u;
/** 把, 在, 对 ...: what follows belongs to it. */
const LEADS_ON = /^[^把被在跟给对从向往让比替]{0,2}[把被跟给对从向往让比替]$|^[^在]?在$|最$/;
const WHOSE = /[我你她他它]$/;
const PART_OF_THE_BODY = /^[身手头脸嘴眼心家背脚腿][上里下边前后]?$/;
const LIST_NUMBER = /^[一二三四五六七八九十]、$/;
/** 上星期, 上次: this 上 begins a word. */
const LAST_TIME = /^上[星周次个回]/;
/** So long a piece may become. */
const LONGEST = 7;
/** One sign and the end of the sentence. */
const LONELY_END = /^\p{sc=Han}[。，！？…—”’）]*$/u;

function isOneThing(before: string, next: string, rest: string): boolean {
  return (
    (SMALL_WORD.test(next) && !LAST_TIME.test(rest)) ||
    ONE_SIGN.test(before) ||
    (COUNTS.test(before) && next.length < 3) ||
    ONE_THING.test(before + next) ||
    (LEADS_ON.test(before) && next.length < 4) ||
    (WHOSE.test(before) && PART_OF_THE_BODY.test(next))
  );
}

export const CHINESE: Grammar = {
  locale: 'zh-Hans',
  // split() puts what it found between the rest: every second part is a known word.
  parts: (text) => text.split(KNOWN).map((part, i) => ({ text: part, isOneWord: i % 2 === 1 })),
  clings(before, next, rest) {
    const isShort = before.length + next.length < LONGEST;
    return (
      (isShort && !STOPS.test(before) && isOneThing(before, next, rest)) ||
      LIST_NUMBER.test(before) ||
      (/[”》]$/.test(before) && /^[的了吗呢吧]$/.test(next))
    );
  },
  hangs: (before, next, isLoud) => before.loud && !isLoud && SMALL_WORD.test(next),
  finish: joinLonelyEnds,
};

/** The last sign of a sentence does not stand alone on a line either. */
function joinLonelyEnds(pieces: Piece[]): Piece[] {
  const joined = [...pieces];
  for (let i = joined.length - 1; i > 0; i--) {
    const end = joined[i];
    const before = joined[i - 1];
    if (!LONELY_END.test(end.s) || end.hangs || before.space || before.loud !== end.loud) continue;
    if (STOPS.test(before.s) || before.s.length + end.s.length > LONGEST) continue;
    before.s += end.s;
    joined.splice(i, 1);
  }
  return joined;
}
