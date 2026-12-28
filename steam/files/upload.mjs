/** The lists for the upload: which folder goes into which depot. Paths have a \ like in Valve's examples; upload.sh turns them round for Linux and macOS. */
import { createRequire } from 'node:module';

const { version } = createRequire(import.meta.url)('../../package.json');

/** By the names of Node: how our lists, our folders (../../electron/pack.mjs) and people call the three systems. */
const SYSTEMS = {
  win32: { list: 'windows', folder: 'win32-x64', name: 'Windows' },
  linux: { list: 'linux', folder: 'linux-x64', name: 'Linux' },
  darwin: { list: 'macos', folder: 'darwin-arm64', name: 'macOS' },
};

const HEAD =
  '// Written by `npm run steam:files`. Changes in here are lost at the next run: change electron/config.cjs.\n';

/** `app` is the game or its demo (../../electron/edition.cjs). A depot nobody uploads has a list as well: `upload` in config.cjs is quickly changed. */
export function uploadLists(app) {
  const lists = { [`app_build${app.isDemo ? '_demo' : ''}.vdf`]: appBuild(app) };
  for (const system of Object.keys(SYSTEMS)) lists[depotList(app, system)] = depotBuild(app, system);
  return lists;
}

const depotList = (app, system) => `depot_build_${app.isDemo ? 'demo_' : ''}${SYSTEMS[system].list}.vdf`;

const appBuild = (app) => `${HEAD}"AppBuild"
{
	"AppID"		"${app.appId}"
	"Desc"		"v${version}"	// a note for you, players never see it
	"Preview"		"0"	// 1 = a rehearsal: everything is checked, nothing is uploaded
	"SetLive"		""	// the name of a beta branch, if every upload should go there at once. The branch "default" can only be changed on the website
	"ContentRoot"		"..\\release\\steam${app.isDemo ? '-demo' : ''}"
	"BuildOutput"		"..\\release\\steam-output"	// logs, and a memory that makes the next upload faster
	"Depots"
	{
${app.upload.map((system) => depotLine(app, system)).join('')}	}
}
`;
const depotLine = (app, system) =>
  `\t\t"${app.depots[system]}"\t\t"${depotList(app, system)}"\t// ${SYSTEMS[system].name}\n`;

const depotBuild = (app, system) => `${HEAD}"DepotBuild"
{
	"DepotID"		"${app.depots[system]}"
	"FileMapping"
	{
		"LocalPath"		"${app.exe}-${SYSTEMS[system].folder}\\*"
		"DepotPath"		"."
		"Recursive"		"1"
	}
	"FileExclusion"		"*.pdb"
	"FileExclusion"		"*.map"
	"FileExclusion"		"*.log"
	"FileExclusion"		"steam_appid.txt"
}
`;
