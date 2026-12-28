/** What goes into the package: only what is copied here. (A list of things to leave out once let test saves slip through.) */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { arch, config, demo, forSteam, from, game, pkg, platform } from './command.mjs';

const stage = from('release', `.stage-${platform}${demo ? '-demo' : ''}`);

/** Puts everything into one folder, in the order that it will have in the package, and returns this folder. */
export function collect() {
  fs.rmSync(stage, { recursive: true, force: true });
  fs.mkdirSync(stage, { recursive: true });
  copy(game, 'dist', (file) => !file.endsWith('.map'));
  copyTheProgram();
  writePackageJson();
  if (platform === 'linux') copy('build-res/icon.png');
  copySteam();
  if (platform === 'win32') copyPads();
  return stage;
}

/** `what` is a file or a folder of the project. `ok` can leave out some of it. */
function copy(what, to = what, ok = () => true) {
  fs.cpSync(from(what), path.join(stage, to), {
    recursive: true,
    filter: (file) => ok(file.replaceAll('\\', '/')),
  });
}

/** Every .cjs in electron/. The .mjs files there are tools for us. */
function copyTheProgram() {
  for (const file of fs.readdirSync(from('electron'), { recursive: true }))
    if (file.endsWith('.cjs')) copy(path.join('electron', file));
}

/** The program looks here for its version, and whether it is the demo or a package for Steam. */
function writePackageJson() {
  const about = {
    name: pkg.name + (demo ? '-demo' : ''),
    productName: config.game,
    version: pkg.version,
    author: config.studio,
    main: pkg.main,
    steamBuild: forSteam,
    demo,
  };
  fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify(about, null, 1));
}

function copySteam() {
  const steamworks = 'node_modules/steamworks.js';
  const library = { win32: 'win64', linux: 'linux64', darwin: 'osx' }[platform];
  for (const file of ['package.json', 'index.js', 'LICENSE']) copy(`${steamworks}/${file}`);
  copy(`${steamworks}/dist/${library}`, undefined, (file) => !file.endsWith('.lib'));
}

// ------------------------------------------------------------------ koffi, which asks Windows for pads (../pads.cjs)

/** It has two halves: one for every computer, and one for this kind alone. */
function copyPads() {
  for (const file of [
    'package.json',
    'index.cjs',
    'LICENSE.txt',
    'src/koffi/index.cjs',
    'src/koffi/src/static.cjs',
  ])
    copy(`node_modules/koffi/${file}`);

  const half = `@koromix/koffi-${platform}-${arch}`;
  const folder = `node_modules/${half}`;
  // npm only installs the one for the computer that it runs on
  if (fs.existsSync(from(folder))) copy(folder);
  else fetchPackage(half, path.join(stage, folder));
  for (const file of ['README.md', `win32_${arch}/koffi.lib`])
    fs.rmSync(path.join(stage, folder, file), { force: true });
}

/** Straight from the npm registry, checked against the fingerprint in package-lock.json. */
function fetchPackage(name, to) {
  const lock = createRequire(import.meta.url)('../../package-lock.json');
  const { version, resolved, integrity } = lock.packages[`node_modules/${name}`];
  const downloads = from('release', '.downloads');
  const file = path.join(downloads, `${path.basename(name)}-${version}.tgz`);
  fs.mkdirSync(downloads, { recursive: true });
  if (!fs.existsSync(file)) execFileSync('curl', ['-fsSL', '--retry', '3', '-o', file, resolved]);
  if (fingerprint(file) !== integrity) {
    fs.rmSync(file);
    throw new Error(`${name}: the download is not the file that package-lock.json knows`);
  }
  fs.mkdirSync(to, { recursive: true });
  execFileSync('tar', ['-xzf', path.relative(to, file), '--strip-components=1'], { cwd: to });
}

const fingerprint = (file) => `sha512-${createHash('sha512').update(fs.readFileSync(file)).digest('base64')}`;
