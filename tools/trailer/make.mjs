/**
 * Films the real game and makes everything that the shop page shows. README.md says more.
 *
 *     node tools/trailer/make.mjs <en|es> [quick] [only=trailer,phones,screenshots,page] [again=night,draw]
 */
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { filmWhatIsMissing } from './make/footage.mjs';
import { readOptions } from './make/options.mjs';
import { PRODUCTS } from './make/products.mjs';

const PROJECT = join(import.meta.dirname, '../..');

const options = readOptions(process.argv.slice(2));
const { language, isQuick, size, again } = options;
const out = join(PROJECT, 'out', isQuick ? 'rehearsal' : 'store', language);
const shots = join(out, 'shots');
const products = options.products.flatMap((name) => PRODUCTS[name]);

mkdirSync(out, { recursive: true });
await filmWhatIsMissing([...new Set(products.flatMap((product) => product.shots))], {
  ...{ language, size, again },
  folder: shots,
});
for (const product of products) product.make({ language, isQuick, shots, out });
tellWhatLiesWhere();

function tellWhatLiesWhere() {
  console.log(`\nIn ${relative(PROJECT, out)}:`);
  for (const entry of readdirSync(out, { recursive: true, withFileTypes: true })) {
    const path = join(entry.parentPath, entry.name);
    if (entry.isFile() && !path.startsWith(shots))
      console.log(`   ${relative(out, path)}  ${megabytes(path)} MB`);
  }
  console.log('The folder shots/ is only needed for cutting again.');
}

function megabytes(path) {
  return (statSync(path).size / 1e6).toFixed(1);
}
