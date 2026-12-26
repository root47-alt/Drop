import { packager } from '@electron/packager'; import { flipFuses, FuseVersion, FuseV1Options as F } from '@electron/fuses';
import fs from 'node:fs/promises'; import path from 'node:path';
const [platform, arch] = process.argv.slice(2); const EXE = 'GameTitle'; const KEEP = new Set(['en-US', 'es', 'es-419']);
const NATIVE = { win32: 'win64', linux: 'linux64', darwin: 'osx' }[platform];
const [out] = await packager({
  dir: '.', out: 'release', overwrite: true, platform, arch, prune: true, name: EXE, executableName: EXE, icon: 'build-res/icon',
  asar: { unpack: '**/*.{node,dll,so,dylib}' },          // native files must be real files on disk
  ignore: (p) => {                                       // allow-list: a deny-list once shipped our test saves
    if (['', '/package.json', '/dist', '/node_modules', '/node_modules/steamworks.js'].includes(p)) return false;
    if (p.startsWith('/dist/')) return p.endsWith('.map') || (process.env.STEAM_BUILD === '1' && p.endsWith('selftest.cjs'));
    if (!p.startsWith('/node_modules/steamworks.js/')) return true;
    return /\.(d\.ts|md|lib)$/.test(p) || ['win64', 'linux64', 'osx'].some((d) => d !== NATIVE && p.includes(`/dist/${d}`));
  },
  appBundleId: 'com.studioname.gametitle', appCategoryType: 'public.app-category.games', appCopyright: 'Copyright 2026 Studio Name',
  win32metadata: { CompanyName: 'Studio Name', FileDescription: 'Game Title', ProductName: 'Game Title', OriginalFilename: `${EXE}.exe`, InternalName: EXE },
  afterCopy: [async ({ buildPath }) => {                  // buildPath = the app folder before it becomes app.asar
    const f = path.join(buildPath, 'package.json'); const j = JSON.parse(await fs.readFile(f, 'utf8'));
    j.steamBuild = process.env.STEAM_BUILD === '1'; delete j.devDependencies; delete j.scripts; await fs.writeFile(f, JSON.stringify(j));
  }],
  afterComplete: [async ({ buildPath }) => {
    if (platform === 'darwin') return;
    for (const f of await fs.readdir(path.join(buildPath, 'locales'))) if (!KEEP.has(f.replace('.pak', ''))) await fs.rm(path.join(buildPath, 'locales', f));
    if (platform === 'win32') await fs.rename(path.join(buildPath, 'electron_wer.dll'), path.join(buildPath, `${EXE}_wer.dll`)); // crash helper must match the exe name
  }]
});
const bin = platform === 'darwin' ? path.join(out, `${EXE}.app`) : path.join(out, EXE + (platform === 'win32' ? '.exe' : ''));
await flipFuses(bin, { version: FuseVersion.V1, resetAdHocDarwinSignature: false, [F.RunAsNode]: false, [F.EnableNodeOptionsEnvironmentVariable]: false, [F.EnableNodeCliInspectArguments]: false,
  [F.OnlyLoadAppFromAsar]: true, [F.EnableEmbeddedAsarIntegrityValidation]: platform !== 'darwin', [F.GrantFileProtocolExtraPrivileges]: false });
console.log('packed', out);
