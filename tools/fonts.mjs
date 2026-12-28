/**
 * The letters of the languages for which the Latin fonts are not enough. A Chinese font is up to 8 MB; what the game needs of it is a tenth of that.
 *
 *   node tools/fonts.mjs <zh|ja|names|pt|all> [--src <folder with the TTF files>]
 *
 * Reads every text of the language (src/content/lang/<lang>.ts, and the translators' lists in tools/lang/<lang>, in case the book is older than they are)
 * and writes src/ui/fonts/<lang>-<role>.woff2 with these signs and a few more. Says which signs a font does not have and who helps out.
 * Run it again whenever a text has changed: tests/langs.test.ts notices a sign without a letter. pt writes nothing, it only looks whether the Latin fonts have every accent.
 *
 * The big fonts are not in the repository. Without --src they come from npm (the packages in FONTS), once, into release/.downloads/fonts.
 * How the fonts are used, how big they are drawn and where they sit on the line stands in src/ui/fonts/<lang>.css.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { brotliDecompressSync } from 'node:zlib';

const top = resolve(import.meta.dirname, '..'),
  out = join(top, 'src/ui/fonts'),
  latin = join(top, 'node_modules/@fontsource');
/** All under the SIL Open Font License 1.1 (src/ui/fonts/licences). None of them has a Reserved Font Name, so a cut-down copy may keep its name. Should you add one that has, give the copy another name in the css. */
const FONTS = {
  'zcool-kuaile': { name: 'ZCOOL KuaiLe', version: '0.4.2', sha: 'bc218a547914684c' },
  'long-cang': { name: 'Long Cang', version: '0.4.1', sha: 'a1236ac99a5b1b05' },
  'zcool-qingke-huangyou': { name: 'ZCOOL QingKe HuangYou', version: '0.4.1', sha: 'b92b125dcbf8641d' },
  'yusei-magic': { name: 'Yusei Magic', version: '0.4.2', sha: '972e3a23b22a88f6' },
  yomogi: { name: 'Yomogi', version: '0.4.2', sha: 'd15a6af615587dfe' },
  'rocknroll-one': { name: 'RocknRoll One', version: '0.4.2', sha: '11c4b43623726ca0' },
  'reggae-one': { name: 'Reggae One', version: '0.4.2', sha: '257f35deef5ace5d' },
};
/** The files of a language by role. When a sign is missing in one of them, the css asks the others in this order. `rest` has nothing but the signs that Chinese fonts leave out: notes, stars, hearts. `pen` has the signs of CLEAR. */
export const SETS = {
  zh: {
    body: 'zcool-kuaile',
    hand: 'long-cang',
    num: 'zcool-qingke-huangyou',
    rest: 'rocknroll-one',
    pen: 'yomogi',
  },
  ja: { body: 'yusei-magic', hand: 'yomogi', num: 'rocknroll-one', title: 'reggae-one' },
  names: { zh: 'zcool-kuaile', ja: 'yusei-magic' },
};
/** What src/ui/ui.ts loads for everybody. Latin letters come from here in every language. */
export const LATIN = [
  'itim/files/itim-latin-400',
  'itim/files/itim-latin-ext-400',
  'caveat-brush/files/caveat-brush-latin-400',
  'caveat-brush/files/caveat-brush-latin-ext-400',
  'londrina-solid/files/londrina-solid-latin-400',
  'grenze-gotisch/files/grenze-gotisch-latin-700',
  'grenze-gotisch/files/grenze-gotisch-latin-ext-700',
];

/** Signs that the font of her handwriting writes so fast that nobody can read them on a screen. Long Cang makes two little hooks of the 以 in "can i?", the most important word she has. */
const CLEAR = '以';

// ---------------------------------------------------------------- which signs
const run = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i)).join('');
const ALWAYS =
    run(0x20, 0x7e) +
    run(0xa0, 0xff) +
    '‘’“”‚„‹›–—―‥…•‧′″€™−←↑→↓' +
    run(0x3000, 0x3003) +
    '々〆〇〈〉《》「」『』【】〒〔〕〖〗〜' +
    run(0xff01, 0xff5e) +
    '￥',
  SYMBOLS = '★☆♡♥♪♫※○●◎△▲▽▼←↑→↓々〆〇〃〜';
const KANA = run(0x3041, 0x3094) + run(0x309b, 0x309e) + run(0x30a1, 0x30f6) + run(0x30fb, 0x30fe);
/** The 1,000 signs that people in Chinese films say most often (SUBTLEX-CH, 47 million signs of subtitles): 94 of 100 signs of everyday language. Somebody will still change a word after the last run. */
const EVERYDAY =
  '我的你是了不们这一他么在有个好来人那要会就什没到说吗为想能上去道她很看可知得过吧还对里以都事子生时样也和下真现做大啊怎出点起天把开让给但谢着只些如家后儿多意别所话小自回然果发见心走定听觉太该当经妈用打地再因呢女告最手前找行快而死先像等被从明中哦情作跟面诉爱已之问错孩斯成它感干法电间哪西己候次信欢正实关进车年喜认克爸谁方老应比帮无晚动头机分特相全杀需放常直才美于带今力工许东名同长亲种者嘿白学安尔叫理本国第友高两保请非重公记身受住活加何伙题完接拿望解其离谈又新更钱马思部场嗯计任确吃始结利朋警士外件难位表刚希查拉边或将男准变证物员总噢系几管玩处办主气每少切失算性此必备合德队试抱医通体乐并三早门害歉选嗨房命且向兴球服入照提掉夫路演够日案舞决求约字呃肯目笑伤神父指报留水教枪清色号世远片官口师原酒周星识赛救底棒须收交坐停卡尼婚格眼金蛋息室内运根单宝哥张搞战火罗至万声布音期条消买病整奇弟犯装贝您送怕护度花节近怪持光与穿愿象影击使二喝月器察制嘛哈助达海待托除写绝界帝姐反担司强由论飞亚续视母空军跑阿尽注弄密线代忙坏久议衣血钟继礼数份疯平止十拜鬼睡啦调巴兄紧站品英罪文亮抓跳联混便狗脑业歌精包转却参院务基台另恩书统风况四黑否险言米杰校幸传复量首改忘术局客假永维岁据派票兰恶烦取游糟令随五圣式探嘴毒越律费科麻简易流治唱答倒划控味区漂支乎录考超拍轻连往组满造弹静故吸喂集极讲块趣类呀戏曾容步投化未束醒威班终差梦赢药迪店丽卖显监图半语付热排楚偷敢油餐破莱杯市城哇权某激立程伊讨责昨闭庭落饭林换及船争猜洛级姆雷刻建团王惊迎段标检各义百民功唯夜示靠释脸引择疑赶俩独冷妹楼皮存练娘顿断设松博置逃观痛狂足码恐吉历慢妻山普价元角怀床奥模验索街艾呼祝料休灵狱剧乱展板承则顾深产洗政迷领午纳谎具退福习秘奶遇职架即挺史负千脱瑞背仅追伦炸资画踪射弃傻藏屁瞧修尸闻共懂蒂危专呆介萨魔急碰甚糕苦念适华冲骗厌型麦似红值脚六谋套凯众预际咱波卫聊养导虑私戴毁鱼滚志杂居词食诺读误撒突牛馆规陪州肉形耶凶森商纪浪石顺举按旅努坚测免喔丝辆乔防句印恋玛弗季严推伯莉武胜毛压败究评屋双牙斗鸡审南速蠢丈守获八致细勒称塔丢冰态吓古亡状鲁疗操遗判响网箱货围签牌户寻质供奖袋胡脏堂曼效露替娜座园拥睛冒甜股香笔沙扰挑姑爆镇暴困项概摩虽纽享配迹登诞竟叔捕赌阻彩搬属招婆巧骨塞剩酷啡课烟摄封咖低技迟纸烧委暗左输曲仍训借扔善社轮顶聪秀刀莫腿族鞋兵锁妮异誓树木抢档雇广';
/** The names of the languages stand in the options, whichever language is on. */
const NAMES = { zh: '简体中文', ja: '日本語' };
/** Every sign of a language that its texts use, and where they were found. */
export async function used(lang) {
  const s = new Set(),
    from = [],
    add = (x) => {
      for (const c of x) if (c.charCodeAt(0) >= 32) s.add(c);
    };
  const book = join(top, `src/content/lang/${lang}.ts`),
    lists = join(top, 'tools/lang', lang);
  if (existsSync(book)) {
    const all = Object.values((await import(pathToFileURL(book).href)).default);
    all.forEach(add);
    from.push(`${all.length} texts of the book`);
  }
  const l = existsSync(lists) ? readdirSync(lists).filter((f) => f.endsWith('.json')) : [];
  for (const f of l)
    try {
      Object.values(JSON.parse(readFileSync(join(lists, f), 'utf8'))).forEach((x) => add(String(x)));
    } catch {
      from.push(`${f} cannot be read yet`);
    }
  if (l.length) from.push(`${l.length} lists`);
  return { signs: s, from };
}
const wish = (lang, texts) =>
  new Set([
    ...texts,
    ...ALWAYS,
    ...(lang === 'ja' ? KANA : ''),
    ...(lang === 'zh' ? EVERYDAY : ''),
    ...(NAMES[lang] ?? ''),
  ]);

// ---------------------------------------------------------------- which signs a font has. Both kinds of file keep the list (the table 'cmap') as it is; woff2 packs all tables into one brotli stream
const KNOWN = [
  'cmap',
  'head',
  'hhea',
  'hmtx',
  'maxp',
  'name',
  'OS/2',
  'post',
  'cvt ',
  'fpgm',
  'glyf',
  'loca',
];
function cmap(b) {
  if (b.toString('latin1', 0, 4) !== 'wOF2') {
    for (let q = 12, i = b.readUInt16BE(4); i--; q += 16)
      if (b.toString('latin1', q, q + 4) === 'cmap') return b.subarray(b.readUInt32BE(q + 8));
    throw new Error('no cmap');
  }
  let p = 48;
  const num = () => {
    for (let v = 0; ;) {
      const c = b[p++];
      v = v * 128 + (c & 127);
      if (c < 128) return v;
    }
  };
  let at = 0,
    found = -1;
  for (let i = b.readUInt16BE(12); i--;) {
    const f = b[p++],
      k = f & 63;
    let tag = KNOWN[k];
    if (k === 63) {
      tag = b.toString('latin1', p, p + 4);
      p += 4;
    }
    const size = num(),
      packed = tag === 'glyf' || tag === 'loca' ? f >> 6 === 0 : f >> 6 !== 0;
    if (tag === 'cmap') found = at;
    at += packed ? num() : size;
  }
  return brotliDecompressSync(b.subarray(p, p + b.readUInt32BE(20))).subarray(found);
}
/** The code of every sign that a TTF or woff2 file can draw. */
export const signsIn = (file) => new Set(signsOf(readFileSync(file)).keys());
/** The same with the number of the drawing. */
function signsOf(b) {
  const m = cmap(b),
    has = new Map();
  for (let i = m.readUInt16BE(2); i--;) {
    const o = m.readUInt32BE(8 + i * 8),
      kind = m.readUInt16BE(o);
    if (kind === 12)
      for (let j = m.readUInt32BE(o + 12); j--;) {
        const q = o + 16 + j * 12,
          a = m.readUInt32BE(q),
          g = m.readUInt32BE(q + 8);
        for (let c = a; c <= m.readUInt32BE(q + 4); c++) if (g + c - a) has.set(c, g + c - a);
      }
    if (kind === 4) {
      const n = m.readUInt16BE(o + 6);
      for (let j = 0; j < n; j += 2) {
        const end = m.readUInt16BE(o + 14 + j),
          a = m.readUInt16BE(o + 16 + n + j),
          d = m.readUInt16BE(o + 16 + n * 2 + j),
          r = o + 16 + n * 3 + j,
          w = m.readUInt16BE(r);
        for (let c = a; c <= end && c < 0xffff; c++) {
          const g = w ? m.readUInt16BE(r + w + (c - a) * 2) : c;
          if (g && (g + d) & 0xffff) has.set(c, (g + d) & 0xffff);
        }
      }
    }
  }
  return has;
}

// ---------------------------------------------------------------- the originals
const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.name === 'node_modules'
      ? []
      : e.isDirectory()
        ? walk(join(d, e.name))
        : e.name.endsWith('.ttf')
          ? [join(d, e.name)]
          : [],
  );
/** Finds the TTF of a font: in your folder by its name, or fetched from npm. */
function original(id, src) {
  const { name, version, sha } = FONTS[id],
    is = (f) =>
      basename(f)
        .replace(/[^a-z]/gi, '')
        .toLowerCase()
        .startsWith(name.replace(/ /g, '').toLowerCase() + 'regular'),
    print = (f) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, sha.length);
  if (src) {
    const f = walk(src).find((x) => is(x.replace(/_\d+/, '')));
    if (!f) throw new Error(`${name}: no such TTF in ${src}`);
    if (print(f) !== sha)
      console.log(
        `  ${name}: another version of the font than last time. Look whether it still sits right on the line.`,
      );
    return f;
  }
  const dir = join(top, 'release/.downloads/fonts', `${id}-${version}`),
    get = () => (existsSync(dir) ? walk(dir).find((x) => is(x.replace(/_\d+/, ''))) : undefined);
  if (!get()) {
    mkdirSync(dir, { recursive: true });
    execFileSync(
      'curl',
      [
        '-fsSL',
        '--retry',
        '3',
        '-o',
        'font.tgz',
        `https://registry.npmjs.org/@expo-google-fonts/${id}/-/${id}-${version}.tgz`,
      ],
      { cwd: dir },
    );
    execFileSync('tar', ['-xzf', 'font.tgz'], { cwd: dir });
  }
  const f = get();
  if (!f || print(f) !== sha)
    throw new Error(`${name}: the download is not the font that this tool knows (${dir})`);
  return f;
}

// ---------------------------------------------------------------- where a sign sits in its square
/** Two of the Chinese fonts have , ; : ! ? in the middle of the square, as people in Taiwan write them. In mainland China they stand close behind the word, or every line gets holes. How far to the left, in parts of the type size. */
const SIT = {
  'long-cang': { '，；': -0.28, '：': -0.3, '！': -0.28, '？': -0.19 },
  'zcool-qingke-huangyou': { '，；': -0.24, '：！': -0.23 },
};
/** Moves these signs. All of them are put together from another sign (a "composite"), so there is only the place of that part to change. */
function sit(id, ttf) {
  if (!SIT[id]) return ttf;
  const b = Buffer.from(ttf),
    T = {},
    codes = signsOf(b);
  for (let q = 12, i = b.readUInt16BE(4); i--; q += 16)
    T[b.toString('latin1', q, q + 4)] = b.readUInt32BE(q + 8);
  const add = (o, d) => b.writeInt16BE(b.readInt16BE(o) + d, o),
    wide = b.readUInt16BE(T.hhea + 34),
    em = b.readUInt16BE(T.head + 18);
  for (const [signs, by] of Object.entries(SIT[id]))
    for (const c of signs) {
      const g = codes.get(c.codePointAt(0)),
        o =
          T.glyf +
          (b.readInt16BE(T.head + 50) ? b.readUInt32BE(T.loca + g * 4) : b.readUInt16BE(T.loca + g * 2) * 2),
        d = Math.round(by * em);
      if (!g || g >= wide || b.readInt16BE(o) >= 0)
        throw new Error(`${FONTS[id].name}: ${c} is drawn in another way than this tool knows`);
      add(o + 2, d);
      add(o + 6, d);
      add(T.hmtx + g * 4 + 2, d);
      for (let q = o + 10, f = 32; f & 32;) {
        f = b.readUInt16BE(q);
        if ((f & 3) !== 3) throw new Error(`${FONTS[id].name}: ${c} cannot be moved`);
        add(q + 4, d);
        q += 8 + (f & 8 ? 2 : f & 64 ? 4 : f & 128 ? 8 : 0);
      }
    }
  return b;
}

// ---------------------------------------------------------------- at work
const kb = (n) => `${(n / 1024).toFixed(0)} KB`.padStart(7),
  show = (l) => (l.length > 60 ? `${l.slice(0, 60).join('')} and ${l.length - 60} more` : l.join(''));
/** Hints for screens with big pixels, vertical forms and old variants stay behind. What moves letters closer together comes along. */
const KEEP = {
  targetFormat: 'woff2',
  noHinting: true,
  noLayoutClosure: true,
  keepFeatures: ['kern', 'palt', 'halt', 'liga', 'ccmp', 'locl', 'mark', 'mkmk'],
  preserveNameIds: [13, 14],
};
async function make(lang, src) {
  const { default: subset } = await import('subset-font'),
    names = lang === 'names',
    { signs: texts, from } = names ? { signs: new Set(), from: [] } : await used(lang),
    all = wish(lang, texts),
    set = SETS[lang],
    got = {};
  let bytes = 0;
  mkdirSync(join(out, 'licences'), { recursive: true });
  console.log(
    names
      ? 'names: the names of the languages, for the options'
      : `${lang}: ${texts.size} different signs in ${from.join(', ') || 'no text at all so far'}`,
  );
  for (const [role, id] of Object.entries(set)) {
    const ttf = original(id, src),
      has = signsIn(ttf),
      missing =
        role === 'rest'
          ? [...texts].filter((c) => !Object.values(got).some((g) => g.has(c.codePointAt(0))))
          : [],
      take = names
        ? [...NAMES[role]]
        : role === 'rest'
          ? [...SYMBOLS, ...missing]
          : role === 'pen'
            ? [...CLEAR]
            : [...all];
    const file = join(out, `${lang}-${role}.woff2`);
    const data = await subset(
      sit(id, readFileSync(ttf)),
      take.filter((c) => has.has(c.codePointAt(0))).join(''),
      KEEP,
    );
    writeFileSync(file, data);
    bytes += data.length;
    got[role] = signsIn(file);
    const licence = join(resolve(ttf, '../..'), 'LICENSE_FONT');
    if (existsSync(licence))
      writeFileSync(
        join(out, 'licences', `${FONTS[id].name}.txt`),
        `${readFileSync(licence, 'utf8').replaceAll('\r\n', '\n').trim()}\n`,
      );
    console.log(
      `  ${basename(file).padEnd(14)} ${kb(data.length)}  ${String(got[role].size).padStart(5)} signs  ${FONTS[id].name}`,
    );
  }
  console.log(`  together       ${kb(bytes)}`);
  if (names) return true;
  const abc = LATIN.map((f) => signsIn(join(latin, `${f}-normal.woff2`)));
  let ok = true;
  for (const [role, id] of Object.entries(set)) {
    if (role === 'rest' || role === 'pen') continue;
    const lack = [...texts].filter(
      (c) => !got[role].has(c.codePointAt(0)) && !abc.some((a) => a.has(c.codePointAt(0))),
    );
    if (!lack.length) continue;
    const help = new Map();
    for (const c of lack) {
      const who = Object.keys(set).find((r) => got[r].has(c.codePointAt(0))) ?? '';
      help.set(who, [...(help.get(who) ?? []), c]);
    }
    for (const [who, l] of help)
      console.log(
        who
          ? `  ${FONTS[id].name} does not have ${show(l)}: drawn by ${FONTS[set[who]].name}`
          : `  ${FONTS[id].name} does not have ${show(l)}`,
      );
  }
  const nowhere = [...texts].filter(
    (c) => ![...Object.values(got), ...abc].some((g) => g.has(c.codePointAt(0))),
  );
  if (nowhere.length) {
    ok = false;
    console.log(
      `  IN NONE OF THE FILES: ${nowhere.map((c) => `${c} (U+${c.codePointAt(0).toString(16).toUpperCase()})`).join(', ')}. Choose another word, or a font for \`rest\` in SETS that has it.`,
    );
    if (src)
      for (const f of walk(src)) {
        const has = signsIn(f),
          l = nowhere.filter((c) => has.has(c.codePointAt(0)));
        if (l.length) console.log(`    ${basename(f)} has ${l.join('')}`);
      }
  }
  return ok;
}
/** A language with Latin letters needs no files of its own, if the ones that everybody gets have all of its signs. */
async function look(lang) {
  const { signs, from } = await used(lang),
    need = new Set([...signs, ...'áâãàçéêíóôõúüÁÂÃÀÇÉÊÍÓÔÕÚÜñÑ¿¡ªº“”‘’…–€']);
  console.log(`${lang}: ${signs.size} different signs in ${from.join(', ') || 'no text at all so far'}`);
  let ok = true;
  for (const f of new Set(LATIN.map((x) => x.split('/')[0]))) {
    const has = new Set(
        LATIN.filter((x) => x.startsWith(f)).flatMap((x) => [...signsIn(join(latin, `${x}-normal.woff2`))]),
      ),
      lack = [...need].filter((c) => !has.has(c.codePointAt(0)));
    ok &&= !lack.length;
    console.log(`  ${f.padEnd(16)} ${lack.length ? `does not have ${show(lack)}` : 'has all of them'}`);
  }
  return ok;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [what, ...rest] = process.argv.slice(2),
    at = rest.indexOf('--src'),
    src = at < 0 ? undefined : resolve(rest[at + 1] ?? '.'),
    list = what === 'all' ? ['pt', ...Object.keys(SETS)] : [what];
  if (!what || list.some((l) => !SETS[l] && !['pt', 'es', 'en'].includes(l))) {
    console.log('node tools/fonts.mjs <zh|ja|names|pt|all> [--src <folder with the TTF files>]');
    process.exit(2);
  }
  if (src) console.log(`originals from ${relative(process.cwd(), src) || '.'}`);
  let ok = true;
  for (const l of list) ok = (await (SETS[l] ? make(l, src) : look(l))) && ok;
  if (!ok) process.exitCode = 1;
}
