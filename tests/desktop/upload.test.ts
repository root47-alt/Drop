/** steam/upload.sh and upload.bat: they send the packed game to Steam, with a program by Valve. Here a stand-in only says what it was asked. */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { newFolder, project, read } from './disk.ts';
import { config } from './parts.ts';
import { written } from './steamfiles.ts';

const windows = process.platform === 'win32';
const SCRIPTS = ['upload.sh', 'upload.bat', 'upload-demo.bat'];

/** A copy of steam/, in a folder with a space in its name. `packed`: the game and its demo lie beside it. */
function steamFolder(appId: string, packed: boolean): string {
  const folder = path.join(newFolder(), 'my games/steam');
  fs.mkdirSync(folder, { recursive: true });
  for (const file of SCRIPTS) fs.copyFileSync(path.join(project, 'steam', file), path.join(folder, file));
  for (const [file, text] of Object.entries(written))
    if (/^\w+\.vdf$/.test(file)) fs.writeFileSync(path.join(folder, file), withNumber(file, text, appId));
  if (packed)
    for (const game of [`steam/${config.exe}-win32-x64`, `steam-demo/${config.exe}Demo-win32-x64`])
      fs.mkdirSync(path.join(folder, '../release', game), { recursive: true });
  putStandIn(path.join(folder, 'steamcmd'));
  return folder;
}

const withNumber = (file: string, text: string, appId: string): string =>
  file.startsWith('app_build') ? text.replace(/"AppID"\t\t"\d+"/, `"AppID"\t\t"${appId}"`) : text;

function putStandIn(folder: string): void {
  fs.mkdirSync(folder);
  if (!windows) {
    fs.writeFileSync(path.join(folder, 'steamcmd.sh'), 'echo "ASKED $2 $3 $4 $5"; cat "$4"\n');
    return;
  }
  // node.exe in disguise: it runs the file that its first word names
  fs.copyFileSync(process.execPath, path.join(folder, 'steamcmd.exe'));
  fs.writeFileSync(path.join(folder, '../+login'), 'console.log("ASKED", process.argv.slice(2).join(" "));');
}

/** Everything that the script says. Its question for a name is answered with "builder". */
function upload(folder: string, demo = false): string {
  const { stdout, stderr } = windows
    ? spawnSync('cmd.exe', ['/d', '/c', demo ? 'upload-demo.bat' : 'upload.bat'], {
        cwd: folder,
        input: 'builder\r\n\r\n',
        encoding: 'utf8',
      })
    : spawnSync('bash', ['upload.sh', ...(demo ? ['demo'] : []), 'builder'], {
        cwd: folder,
        encoding: 'utf8',
      });
  return `${stdout}${stderr}`;
}

describe('the upload script', () => {
  it('stops with the test number, and without a package', () => {
    const testNumber = upload(steamFolder('480', true));
    const nothingPacked = upload(steamFolder('1234560', false));
    expect(testNumber).toMatch(/480/);
    expect(nothingPacked).toMatch(/There is no game to send/);
    expect(testNumber + nothingPacked).not.toMatch(/ASKED/);
  });

  it("hands the build to Valve's program", () => {
    const said = upload(steamFolder('1234560', true));
    expect(said).toMatch(/Sent\./);
    if (windows) {
      expect(said).toMatch(/ASKED builder \+run_app_build \.\.\\app_build\.vdf \+quit/);
      return;
    }
    expect(said).toMatch(/ASKED builder \+run_app_build \/.*my games\/steam\/app_build\.tmp\.vdf \+quit/);
    expect(said).toContain('"../release/steam"');
    expect(said).toContain('"depot_build_windows.tmp.vdf"');
  });

  it('sends the demo when it is asked for the demo', () => {
    const said = upload(steamFolder('1234560', true), true);
    expect(said).toMatch(/Sent\./);
    if (windows) expect(said).toMatch(/run_app_build \.\.\\app_build_demo\.vdf/);
    else {
      expect(said).toMatch(/app_build_demo\.tmp\.vdf/);
      expect(said).toContain('"../release/steam-demo"');
      expect(said).toContain('"depot_build_demo_windows.tmp.vdf"');
    }
    expect(upload(steamFolder('1234560', false), true)).toMatch(/release.steam-demo/);
  });

  it.skipIf(windows)('is a proper script', () => {
    execFileSync('bash', ['-n', path.join(project, 'steam/upload.sh')]);
  });

  it.each(['upload.bat', 'upload-demo.bat'])('%s has line ends that Windows reads', (file) => {
    const text = read(path.join(project, 'steam', file));
    expect(text.split('\n').length).toBeGreaterThan(2);
    expect(/[^\r]\n/.test(text)).toBe(false);
  });
});
