/**
 * Makes the program folder for one system. Works on Windows, Linux and macOS, for all three, without wine.
 *
 *   npm run pack:win               release/MothGirlBlackout-win32-x64         to try out: starts by itself, with or without Steam
 *   npm run pack:win -- --steam    release/steam/MothGirlBlackout-win32-x64   for the upload: only starts through Steam
 *   npm run pack:linux             the same for Linux
 *   npm run pack:demo              release/MothGirlBlackoutDemo-win32-x64     the free demo. For the upload with -- --steam, into release/steam-demo
 *   npm run pack:mac               UNTESTED: not signed and not notarised, macOS will refuse to open it. See steam/README.md
 *
 * Only what is copied in here gets into the package. (A list of things to leave out once let test saves slip through.)
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { extractFile, listPackage } from '@electron/asar';
import { flipFuses, FuseV1Options as F, FuseVersion } from '@electron/fuses';
import { packager } from '@electron/packager';
import { config as names } from './names.mjs';

const require = createRequire(import.meta.url),
  pkg = require('../package.json');
const top = path.join(import.meta.dirname, '..'),
  from = (...p) => path.join(top, ...p);
const [platform = process.platform, arch = 'x64'] = process.argv.slice(2).filter((a) => !a.startsWith('--')),
  steam = process.argv.includes('--steam'),
  demo = process.argv.includes('--demo'),
  game = demo ? 'dist-demo' : 'dist';
const config = names(steam && !process.argv.includes('--anyway'), demo); // a build for Steam needs your own names and numbers. With 480, a test game by Valve, Steam would start that one instead
/** Chromium's own languages: the few words it says itself, and without them it would not tell the game what the computer speaks. All 55 of them would be 51 MB on Windows, these eight are 5. */
const KEEP = ['en-US', 'es', 'es-419', 'pt-BR', 'pt-PT', 'zh-CN', 'zh-TW', 'ja'];

if (!fs.existsSync(from(game, 'index.html'))) {
  console.error(`There is no game yet: npm run build${demo ? ':demo' : ''}`);
  process.exit(1);
}

// ---------------------------------------------------------------- what goes in
const out = steam ? from(demo ? 'release/steam-demo' : 'release/steam') : from('release'),
  stage = from('release', `.stage-${platform}${demo ? '-demo' : ''}`),
  cache = from('release', '.downloads');
fs.rmSync(stage, { recursive: true, force: true });
fs.mkdirSync(stage, { recursive: true });
const copy = (what, to = what, ok = () => true) =>
  fs.cpSync(from(what), path.join(stage, to), {
    recursive: true,
    filter: (f) => ok(f.replaceAll('\\', '/')),
  });
copy(game, 'dist', (f) => !f.endsWith('.map'));
// The program is every .cjs in electron/. The .mjs files there are tools for us.
copy('electron', 'electron', (f) => f.endsWith('.cjs') || fs.statSync(f).isDirectory());
fs.writeFileSync(
  path.join(stage, 'package.json'),
  JSON.stringify(
    {
      name: pkg.name + (demo ? '-demo' : ''),
      productName: config.game,
      version: pkg.version,
      author: config.studio,
      main: pkg.main,
      steamBuild: steam,
      demo,
    },
    null,
    1,
  ),
);
if (platform === 'linux') copy('build-res/icon.png');

const lib = 'node_modules/steamworks.js',
  native = { win32: 'win64', linux: 'linux64', darwin: 'osx' }[platform];
for (const f of ['package.json', 'index.js', 'LICENSE']) copy(`${lib}/${f}`);
copy(`${lib}/dist/${native}`, undefined, (f) => !f.endsWith('.lib'));
if (platform === 'win32') {
  // koffi asks Windows for pads (pads.cjs). npm only installs the half for the computer it runs on
  for (const f of [
    'package.json',
    'index.cjs',
    'LICENSE.txt',
    'src/koffi/index.cjs',
    'src/koffi/src/static.cjs',
  ])
    copy(`node_modules/koffi/${f}`);
  const half = `@koromix/koffi-${platform}-${arch}`,
    to = `node_modules/${half}`;
  if (fs.existsSync(from(to))) copy(to);
  else fetchPackage(half, path.join(stage, to));
  for (const f of ['README.md', `win32_${arch}/koffi.lib`])
    fs.rmSync(path.join(stage, to, f), { force: true });
}
/** Straight from the npm registry, checked against the fingerprint in package-lock.json. */
function fetchPackage(name, to) {
  const { version, resolved, integrity } = require('../package-lock.json').packages[`node_modules/${name}`],
    file = path.join(cache, `${path.basename(name)}-${version}.tgz`);
  fs.mkdirSync(cache, { recursive: true });
  if (!fs.existsSync(file)) execFileSync('curl', ['-fsSL', '--retry', '3', '-o', file, resolved]);
  if (`sha512-${createHash('sha512').update(fs.readFileSync(file)).digest('base64')}` !== integrity) {
    fs.rmSync(file);
    throw new Error(`${name}: the download is not the file that package-lock.json knows`);
  }
  fs.mkdirSync(to, { recursive: true });
  execFileSync('tar', ['-xzf', path.relative(to, file), '--strip-components=1'], { cwd: to });
}

// ---------------------------------------------------------------- the program
const [dir] = await packager({
  dir: stage,
  out,
  overwrite: true,
  quiet: true,
  platform,
  arch,
  prune: false,
  name: config.exe,
  executableName: config.exe,
  icon: from('build-res/icon'),
  electronVersion: pkg.devDependencies.electron,
  asar: { unpack: '**/*.{node,dll,so,dylib}' }, // Windows cannot load a library from inside an archive
  appVersion: pkg.version,
  appBundleId: config.bundleId,
  appCategoryType: 'public.app-category.card-games',
  appCopyright: config.copyright,
  win32metadata: {
    CompanyName: config.studio,
    FileDescription: config.game,
    ProductName: config.game,
    OriginalFilename: `${config.exe}.exe`,
    InternalName: config.exe,
  },
});
const mac = platform === 'darwin',
  app = mac
    ? path.join(dir, `${config.exe}.app`)
    : path.join(dir, config.exe + (platform === 'win32' ? '.exe' : '')),
  res = mac ? path.join(app, 'Contents/Resources') : path.join(dir, 'resources');
if (!mac)
  for (const f of fs.readdirSync(path.join(dir, 'locales')))
    if (!KEEP.includes(f.replace('.pak', ''))) fs.rmSync(path.join(dir, 'locales', f));
if (platform === 'win32')
  fs.renameSync(path.join(dir, 'electron_wer.dll'), path.join(dir, `${config.exe}_wer.dll`)); // the crash helper has to carry the name of the program
await flipFuses(app, {
  // the doors that Electron leaves open for developers
  version: FuseVersion.V1,
  [F.RunAsNode]: false,
  [F.EnableNodeOptionsEnvironmentVariable]: false,
  [F.EnableNodeCliInspectArguments]: false,
  [F.OnlyLoadAppFromAsar]: true,
  [F.GrantFileProtocolExtraPrivileges]: false,
  [F.EnableEmbeddedAsarIntegrityValidation]: !mac, // needs a signature on a Mac
});
if (fs.existsSync(from('steam/controller_config')))
  fs.cpSync(from('steam/controller_config'), path.join(dir, 'controller_config'), {
    recursive: true,
    filter: (f) => !f.endsWith('.md'),
  });

// ---------------------------------------------------------------- licences
const read = (...p) => fs.readFileSync(from(...p), 'utf8').trim(),
  rule = '='.repeat(100);
const used = fs.readdirSync(from(game, 'assets')).join(),
  fonts = fs.readdirSync(from('node_modules/@fontsource')).filter((f) => used.includes(f));
const parts = [
  [
    `${config.game}`,
    `${config.copyright}. All rights reserved.\nThe parts below belong to other people, who let everybody use them under these terms.`,
  ],
  ['Electron', read('node_modules/electron/LICENSE')],
  ['Chromium and everything inside it', 'See the file LICENSES.chromium.html in this folder.'],
  ['steamworks.js', read(lib, 'LICENSE')],
  [
    'Steamworks SDK',
    'The Steam library that comes with this game (steam_api64.dll, libsteam_api.so or libsteam_api.dylib) is property of Valve Corporation, which allows games to ship it.',
  ],
  ...(platform === 'win32' ? [['koffi', read('node_modules/koffi/LICENSE.txt')]] : []),
  ...fonts.map((f) => [`Font: ${f}`, read('node_modules/@fontsource', f, 'LICENSE')]),
  ...fs
    .readdirSync(from('src/ui/fonts/licences'))
    .sort()
    .map((f) => [
      `Font: ${f.replace('.txt', '')} (only the signs that this game needs)`,
      read('src/ui/fonts/licences', f),
    ]),
  ['Sound and music', read('public/audio/LICENSES.txt')],
];
fs.chmodSync(dir, 0o755); // made as a temporary folder, which only its owner may open
fs.writeFileSync(
  path.join(dir, 'LICENSES.txt'),
  `${parts.map(([name, text]) => `${rule}\n${name}\n${rule}\n\n${text}\n`).join('\n')}`,
);
fs.rmSync(path.join(dir, 'LICENSE'), { force: true });
fs.rmSync(path.join(dir, 'version'), { force: true });
fs.rmSync(stage, { recursive: true, force: true });

// ---------------------------------------------------------------- look again before anybody else does
const inside = listPackage(path.join(res, 'app.asar')).map((f) => f.replaceAll('\\', '/')),
  bad = inside.filter(
    (f) =>
      /\.(map|ts|md|lib|log)$|steam_appid|test|check\.mjs|\/src\/|\.env/.test(f) &&
      !f.includes('/koffi/src/'),
  );
const flag = JSON.parse(extractFile(path.join(res, 'app.asar'), 'package.json'));
if (bad.length || flag.steamBuild !== steam || flag.demo !== demo || !inside.includes('/dist/index.html')) {
  console.error('This package is not right:', { bad, flag });
  process.exit(1);
}
const size = (d) =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .reduce(
      (n, e) =>
        n +
        (e.isDirectory()
          ? size(path.join(d, e.name))
          : e.isSymbolicLink()
            ? 0
            : fs.statSync(path.join(d, e.name)).size),
      0,
    );
console.log(
  `${path.relative(top, dir)}   ${(size(dir) / 1048576).toFixed(0)} MB, of these ${(fs.statSync(path.join(res, 'app.asar')).size / 1048576).toFixed(0)} MB are the game   version ${pkg.version}${steam ? `   for Steam, AppID ${config.appId}` : '   to try out'}`,
);
