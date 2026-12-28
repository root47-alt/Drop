/** The big fonts that ours are cut out of: which ones, and where they come from. */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

/**
 * All under the SIL Open Font License 1.1 (src/ui/fonts/licences). None of them has a Reserved Font Name, so a cut-down copy may keep its name.
 * Should you add one that has, give the copy another name in the css. `sha` is the beginning of the fingerprint of the TTF file.
 */
export const FONTS = {
  'zcool-kuaile': { name: 'ZCOOL KuaiLe', version: '0.4.2', sha: 'bc218a547914684c' },
  'long-cang': { name: 'Long Cang', version: '0.4.1', sha: 'a1236ac99a5b1b05' },
  'zcool-qingke-huangyou': { name: 'ZCOOL QingKe HuangYou', version: '0.4.1', sha: 'b92b125dcbf8641d' },
  'yusei-magic': { name: 'Yusei Magic', version: '0.4.2', sha: '972e3a23b22a88f6' },
  yomogi: { name: 'Yomogi', version: '0.4.2', sha: 'd15a6af615587dfe' },
  'rocknroll-one': { name: 'RocknRoll One', version: '0.4.2', sha: '11c4b43623726ca0' },
  'reggae-one': { name: 'Reggae One', version: '0.4.2', sha: '257f35deef5ace5d' },
};
const DOWNLOADS = resolve(import.meta.dirname, '../../release/.downloads/fonts');

/** The TTF file of a font: out of `folder` (yours, any shape), or without one from npm. */
export const original = (id, folder) => (folder ? fromFolder(id, folder) : fromNpm(id));

function fromFolder(id, folder) {
  const { name } = FONTS[id];
  const file = find(id, folder);
  if (!file) throw new Error(`${name}: no such TTF in ${folder}`);
  if (!isTheKnownOne(id, file))
    console.log(
      `  ${name}: another version of the font than last time. Look whether it still sits right on the line.`,
    );
  return file;
}

/** Fetched once. */
function fromNpm(id) {
  const { name, version } = FONTS[id];
  const folder = join(DOWNLOADS, `${id}-${version}`);
  if (!existsSync(folder) || !find(id, folder)) {
    mkdirSync(folder, { recursive: true });
    const address = `https://registry.npmjs.org/@expo-google-fonts/${id}/-/${id}-${version}.tgz`;
    execFileSync('curl', ['-fsSL', '--retry', '3', '-o', 'font.tgz', address], { cwd: folder });
    execFileSync('tar', ['-xzf', 'font.tgz'], { cwd: folder });
  }
  const file = find(id, folder);
  if (!file || !isTheKnownOne(id, file))
    throw new Error(`${name}: the download is not the font that this tool knows (${folder})`);
  return file;
}

/** Every TTF file in a folder and in the folders in it. */
export function fontsIn(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules') return [];
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return fontsIn(path);
    return entry.name.endsWith('.ttf') ? [path] : [];
  });
}

/** By its name: ZCOOLKuaiLe_400Regular.ttf and "ZCOOL KuaiLe-Regular.ttf" are both ZCOOL KuaiLe. */
function find(id, folder) {
  const begin = `${onlyLetters(FONTS[id].name)}regular`;
  return fontsIn(folder).find((file) => onlyLetters(basename(file)).startsWith(begin));
}
const onlyLetters = (name) => name.replace(/[^a-z]/gi, '').toLowerCase();

const isTheKnownOne = (id, file) =>
  createHash('sha256').update(readFileSync(file)).digest('hex').startsWith(FONTS[id].sha);
