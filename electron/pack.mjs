/**
 * Makes the program folder for one system. Works on Windows, Linux and macOS, for all three, without wine.
 *
 *   npm run pack:win               release/MothGirlBlackout-win32-x64         to try out: starts by itself, with or without Steam
 *   npm run pack:win -- --steam    release/steam/MothGirlBlackout-win32-x64   for the upload: only starts through Steam
 *   npm run pack:linux             the same for Linux
 *   npm run pack:demo              release/MothGirlBlackoutDemo-win32-x64     the free demo. For the upload with -- --steam, into release/steam-demo
 *   npm run pack:mac               UNTESTED: not signed and not notarised, macOS will refuse to open it. See steam/README.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { extractFile, listPackage } from '@electron/asar';
import { flipFuses, FuseV1Options, FuseVersion } from '@electron/fuses';
import { packager } from '@electron/packager';
import { arch, config, demo, forSteam, from, game, pkg, platform } from './pack/command.mjs';
import { collect } from './pack/contents.mjs';
import { licences } from './pack/licences.mjs';

/**
 * Chromium's own languages: the few words it says itself, and without them it would not tell the game what the computer speaks. All 55 of them
 * would be 51 MB on Windows, these eight are 5.
 */
const LANGUAGES = ['en-US', 'es', 'es-419', 'pt-BR', 'pt-PT', 'zh-CN', 'zh-TW', 'ja'];
/** Must never reach a player: test saves, our own tools, sources, the number of another game. */
const NEVER = /\.(map|ts|md|lib|log)$|steam_appid|test|^\/electron\/.*\.mjs$|\/src\/|\.env/;

const mac = platform === 'darwin';

makeSureThatTheGameIsBuilt();
const parts = collect();
const folder = await makeProgram(parts);
const program = path.join(folder, nameOfTheProgram());
const archive = path.join(mac ? `${program}/Contents/Resources` : `${folder}/resources`, 'app.asar');
if (!mac) leaveOutForeignWords();
if (platform === 'win32') renameTheCrashHelper();
await shutTheDoors();
addThePadLayouts();
writeTheLicences();
fs.rmSync(parts, { recursive: true, force: true });
lookAgain();
sayWhatWasMade();

function makeSureThatTheGameIsBuilt() {
  if (fs.existsSync(from(game, 'index.html'))) return;
  console.error(`There is no game yet: npm run build${demo ? ':demo' : ''}`);
  process.exit(1);
}

async function makeProgram(dir) {
  const [made] = await packager({
    dir,
    out: from('release', ...whereItGoes()),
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
  return made;
}

/** The packages for Steam stand apart: they cannot be tried out. */
function whereItGoes() {
  if (!forSteam) return [];
  return [demo ? 'steam-demo' : 'steam'];
}

function nameOfTheProgram() {
  if (mac) return `${config.exe}.app`;
  return platform === 'win32' ? `${config.exe}.exe` : config.exe;
}

function leaveOutForeignWords() {
  const locales = path.join(folder, 'locales');
  for (const file of fs.readdirSync(locales))
    if (!LANGUAGES.includes(file.replace('.pak', ''))) fs.rmSync(path.join(locales, file));
}

/** It has to carry the name of the program, or Windows does not find it. */
function renameTheCrashHelper() {
  fs.renameSync(path.join(folder, 'electron_wer.dll'), path.join(folder, `${config.exe}_wer.dll`));
}

/** The doors that Electron leaves open for developers. */
async function shutTheDoors() {
  await flipFuses(program, {
    version: FuseVersion.V1,
    [FuseV1Options.RunAsNode]: false,
    [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
    [FuseV1Options.EnableNodeCliInspectArguments]: false,
    [FuseV1Options.OnlyLoadAppFromAsar]: true,
    [FuseV1Options.GrantFileProtocolExtraPrivileges]: false,
    [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: !mac, // needs a signature on a Mac
  });
}

/** What the buttons of a pad do, for Steam (`npm run steam:files`). */
function addThePadLayouts() {
  const layouts = from('steam/controller_config');
  if (!fs.existsSync(layouts)) return;
  fs.cpSync(layouts, path.join(folder, 'controller_config'), {
    recursive: true,
    filter: (file) => !file.endsWith('.md'),
  });
}

/** One file for everything. The two that Electron brings along say the same, or nothing. */
function writeTheLicences() {
  fs.chmodSync(folder, 0o755); // made as a temporary folder, which only its owner may open
  fs.writeFileSync(path.join(folder, 'LICENSES.txt'), licences());
  fs.rmSync(path.join(folder, 'LICENSE'), { force: true });
  fs.rmSync(path.join(folder, 'version'), { force: true });
}

// ------------------------------------------------------------------ a last look, before anybody else has one

function lookAgain() {
  const files = listPackage(archive).map((file) => file.replaceAll('\\', '/'));
  const bad = files.filter((file) => NEVER.test(file) && !file.includes('/koffi/src/'));
  const flag = JSON.parse(extractFile(archive, 'package.json'));
  const right = flag.steamBuild === forSteam && flag.demo === demo && files.includes('/dist/index.html');
  if (right && !bad.length) return;
  console.error('This package is not right:', { bad, flag });
  process.exit(1);
}

function sayWhatWasMade() {
  const megabytes = (bytes) => `${(bytes / 1048576).toFixed(0)} MB`;
  const purpose = forSteam ? `for Steam, AppID ${config.appId}` : 'to try out';
  console.log(
    `${path.relative(from(), folder)}   ${megabytes(sizeOf(folder))}, of these ${megabytes(fs.statSync(archive).size)} are the game   version ${pkg.version}   ${purpose}`,
  );
}

/** Of everything in it, in bytes. A link counts nothing: on a Mac half of the package would be counted twice. */
function sizeOf(folder) {
  let bytes = 0;
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const place = path.join(folder, entry.name);
    if (entry.isDirectory()) bytes += sizeOf(place);
    else if (!entry.isSymbolicLink()) bytes += fs.statSync(place).size;
  }
  return bytes;
}
