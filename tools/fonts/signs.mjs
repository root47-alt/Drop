/** Which signs a language needs: those in its texts, and some more, because somebody will still change a word after the last run. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const PROJECT = resolve(import.meta.dirname, '../..');

/** Every sign that the texts of a language use, and where they were found: in the book of the game, and in the lists of the translators. */
export async function used(lang) {
  const signs = new Set();
  const from = [];
  const add = (text) => {
    for (const sign of text) if (sign.charCodeAt(0) >= 32) signs.add(sign);
  };

  const book = join(PROJECT, `src/content/lang/${lang}.ts`);
  if (existsSync(book)) {
    const { default: texts } = await import(pathToFileURL(book).href);
    Object.values(texts).forEach(add);
    from.push(`${Object.keys(texts).length} texts of the book`);
  }

  const folder = join(PROJECT, 'tools/lang', lang);
  const lists = existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith('.json')) : [];
  for (const list of lists) {
    try {
      const texts = JSON.parse(readFileSync(join(folder, list), 'utf8'));
      for (const text of Object.values(texts)) add(String(text));
    } catch {
      from.push(`${list} cannot be read yet`);
    }
  }
  if (lists.length) from.push(`${lists.length} lists`);
  return { signs, from };
}

/** What goes into the fonts of a language. `inTexts` are the signs that it uses. */
export const wanted = (lang, inTexts) =>
  new Set([
    ...inTexts,
    ...ALWAYS,
    ...(lang === 'ja' ? KANA : ''),
    ...(lang === 'zh' ? EVERYDAY : ''),
    ...(NAMES[lang] ?? ''),
  ]);

/** The names of the languages stand in the options, whichever language is on. */
export const NAMES = { zh: '简体中文', ja: '日本語' };

/** Signs that the font of her handwriting writes so fast that nobody can read them on a screen. Long Cang makes two little hooks of the 以 in "can i?", the most important word she has. */
export const CLEAR = '以';

/** Chinese fonts leave these out. */
export const SYMBOLS = '★☆♡♥♪♫※○●◎△▲▽▼←↑→↓々〆〇〃〜';

/** Spanish and Portuguese need all of these, whether a text uses them today or not. */
export const ACCENTS = 'áâãàçéêíóôõúüÁÂÃÀÇÉÊÍÓÔÕÚÜñÑ¿¡ªº“”‘’…–€';

const fromTo = (first, last) =>
  Array.from({ length: last - first + 1 }, (_, nth) => String.fromCodePoint(first + nth)).join('');

/** Letters, numbers and punctuation, narrow ones and the wide ones of Asia. */
const ALWAYS =
  fromTo(0x20, 0x7e) +
  fromTo(0xa0, 0xff) +
  '‘’“”‚„‹›–—―‥…•‧′″€™−←↑→↓' +
  fromTo(0x3000, 0x3003) +
  '々〆〇〈〉《》「」『』【】〒〔〕〖〗〜' +
  fromTo(0xff01, 0xff5e) +
  '￥';

const KANA =
  fromTo(0x3041, 0x3094) + fromTo(0x309b, 0x309e) + fromTo(0x30a1, 0x30f6) + fromTo(0x30fb, 0x30fe);

/** The 1,000 signs that people in Chinese films say most often (SUBTLEX-CH, 47 million signs of subtitles): 94 of 100 signs of everyday language. */
const EVERYDAY =
  '我的你是了不们这一他么在有个好来人那要会就什没到说吗为想能上去道她很看可知得过吧还对里以都事子生时样也和下真现做大啊怎出点起天把开让给但谢着只些如家后儿多意别所话小自回然果发见心走定听觉太该当经妈用打地再因呢女告最手前找行快而死先像等被从明中哦情作跟面诉爱已之问错孩斯成它感干法电间哪西己候次信欢正实关进车年喜认克爸谁方老应比帮无晚动头机分特相全杀需放常直才美于带今力工许东名同长亲种者嘿白学安尔叫理本国第友高两保请非重公记身受住活加何伙题完接拿望解其离谈又新更钱马思部场嗯计任确吃始结利朋警士外件难位表刚希查拉边或将男准变证物员总噢系几管玩处办主气每少切失算性此必备合德队试抱医通体乐并三早门害歉选嗨房命且向兴球服入照提掉夫路演够日案舞决求约字呃肯目笑伤神父指报留水教枪清色号世远片官口师原酒周星识赛救底棒须收交坐停卡尼婚格眼金蛋息室内运根单宝哥张搞战火罗至万声布音期条消买病整奇弟犯装贝您送怕护度花节近怪持光与穿愿象影击使二喝月器察制嘛哈助达海待托除写绝界帝姐反担司强由论飞亚续视母空军跑阿尽注弄密线代忙坏久议衣血钟继礼数份疯平止十拜鬼睡啦调巴兄紧站品英罪文亮抓跳联混便狗脑业歌精包转却参院务基台另恩书统风况四黑否险言米杰校幸传复量首改忘术局客假永维岁据派票兰恶烦取游糟令随五圣式探嘴毒越律费科麻简易流治唱答倒划控味区漂支乎录考超拍轻连往组满造弹静故吸喂集极讲块趣类呀戏曾容步投化未束醒威班终差梦赢药迪店丽卖显监图半语付热排楚偷敢油餐破莱杯市城哇权某激立程伊讨责昨闭庭落饭林换及船争猜洛级姆雷刻建团王惊迎段标检各义百民功唯夜示靠释脸引择疑赶俩独冷妹楼皮存练娘顿断设松博置逃观痛狂足码恐吉历慢妻山普价元角怀床奥模验索街艾呼祝料休灵狱剧乱展板承则顾深产洗政迷领午纳谎具退福习秘奶遇职架即挺史负千脱瑞背仅追伦炸资画踪射弃傻藏屁瞧修尸闻共懂蒂危专呆介萨魔急碰甚糕苦念适华冲骗厌型麦似红值脚六谋套凯众预际咱波卫聊养导虑私戴毁鱼滚志杂居词食诺读误撒突牛馆规陪州肉形耶凶森商纪浪石顺举按旅努坚测免喔丝辆乔防句印恋玛弗季严推伯莉武胜毛压败究评屋双牙斗鸡审南速蠢丈守获八致细勒称塔丢冰态吓古亡状鲁疗操遗判响网箱货围签牌户寻质供奖袋胡脏堂曼效露替娜座园拥睛冒甜股香笔沙扰挑姑爆镇暴困项概摩虽纽享配迹登诞竟叔捕赌阻彩搬属招婆巧骨塞剩酷啡课烟摄封咖低技迟纸烧委暗左输曲仍训借扔善社轮顶聪秀刀莫腿族鞋兵锁妮异誓树木抢档雇广';
