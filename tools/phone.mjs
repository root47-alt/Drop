/**
 * The light version for the browser of a phone: node tools/phone.mjs [folder=dist-phone]
 * The same game. But music with eight layers becomes four files with one channel (decoded sound is what fills the memory of a phone), and all short
 * effects travel in one file. It needs ffmpeg.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(process.argv[2] ?? 'dist-phone');
const SOUNDS = path.resolve(process.env.AUDIO ?? 'public/audio');
const LIGHT_SOUNDS = path.join(OUT, 'audio');

/** Layers that always sound together, by the name of the file that they share. */
const GROUPS = {
  low: ['bass', 'drums'],
  mid: ['keys', 'pluck', 'bells'],
  high: ['pad', 'hum'],
  box: ['box'],
};
const MOST_LAYERS = 4;

/** For the search of the site where the page is shown to testers. */
const ABOUT =
  'Early test build of Moth Girl Blackout, a replayable card game about catching lies, in the spirit of Balatro and Old Maid. A moth lady called Lumi climbs in at your window at 3 AM. You take cards from her hand while her eyes, antennae, wings and mouth point and lie, collect lamps that multiply your light, and flip the switch to send it to her head until she falls asleep on the table. Hand-inked, dark purple look. Works on a phone held sideways or upright, in English and Spanish.';

buildTheGame();
makeSoundsLight();
changeThePage();
sayHowLargeItIs();

function buildTheGame() {
  execFileSync('npx', ['vite', 'build', '--outDir', OUT, '--emptyOutDir'], { stdio: 'inherit' });
}

// ------------------------------------------------------------------ sounds

/** public/audio/manifest.json says which files there are. The light version has one of its own. */
function makeSoundsLight() {
  fs.rmSync(LIGHT_SOUNDS, { recursive: true, force: true });
  fs.mkdirSync(LIGHT_SOUNDS, { recursive: true });
  const manifest = JSON.parse(fs.readFileSync(path.join(SOUNDS, 'manifest.json'), 'utf8'));
  for (const kind of ['music', 'amb'])
    for (const [name, track] of Object.entries(manifest[kind])) {
      const fileOf = (layer) => `${kind}_${name}_${layer}.mp3`;
      if (Object.keys(track.stems).length > MOST_LAYERS) mixLayers(track, fileOf);
      else convertLayers(track, fileOf, kind);
    }
  manifest.pack = packEffects([...Object.values(manifest.sfx), ...Object.values(manifest.hum)].flat());
  fs.writeFileSync(path.join(LIGHT_SOUNDS, 'manifest.json'), JSON.stringify(manifest));
  fs.copyFileSync(path.join(SOUNDS, 'LICENSES.txt'), path.join(LIGHT_SOUNDS, 'LICENSES.txt'));
}

/** `track` is the entry in the manifest: its layers are replaced by the groups, and it keeps a note of which layers went into which. */
function mixLayers(track, fileOf) {
  const layers = Object.keys(track.stems);
  const lost = layers.filter((layer) => !Object.values(GROUPS).flat().includes(layer));
  if (lost.length) throw new Error(`layers without a group: ${lost}`);

  const stems = {};
  const groups = {};
  for (const [group, members] of Object.entries(GROUPS)) {
    const there = members.filter((layer) => layers.includes(layer));
    if (!there.length) continue;
    stems[group] = fileOf(group);
    groups[group] = there;
    const mix = ['-filter_complex', `amix=inputs=${there.length}:normalize=0:duration=longest`];
    const quality = ['-ac', '1', '-ar', '44100', '-q:a', '5'];
    ffmpeg(
      there.map((layer) => track.stems[layer]),
      [...mix, ...quality],
      stems[group],
    );
  }
  track.stems = stems;
  track.groups = groups;
}

function convertLayers(track, fileOf, kind) {
  const layers = Object.keys(track.stems);
  const quality = qualityOf(kind, layers.length);
  for (const layer of layers) {
    ffmpeg([track.stems[layer]], [...quality, '-ar', '44100'], fileOf(layer));
    track.stems[layer] = fileOf(layer);
  }
}

/** Only music in one piece keeps two channels. */
function qualityOf(kind, layers) {
  if (kind === 'amb') return ['-ac', '1', '-b:a', '56k'];
  if (layers === 1) return ['-ac', '2', '-b:a', '112k'];
  return ['-ac', '1', '-b:a', '72k'];
}

function ffmpeg(files, words, result) {
  const inputs = files.flatMap((file) => ['-i', path.join(SOUNDS, file)]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, ...words, path.join(LIGHT_SOUNDS, result)]);
}

/** Puts them one behind the other into fx.mp3. Returns where each of them lies: the file, the first byte, how many. */
function packEffects(files) {
  const places = {};
  const parts = [];
  let next = 0;
  for (const file of new Set(files)) {
    const sound = fs.readFileSync(path.join(SOUNDS, file));
    places[file] = ['fx.mp3', next, sound.length];
    parts.push(sound);
    next += sound.length;
  }
  fs.writeFileSync(path.join(LIGHT_SOUNDS, 'fx.mp3'), Buffer.concat(parts));
  return places;
}

// ------------------------------------------------------------------ the page

function changeThePage() {
  const file = path.join(OUT, 'index.html');
  const page = fs
    .readFileSync(file, 'utf8')
    .replace(', viewport-fit=cover', '') // inside an app the bar at its top would lie over the picture
    .replace('</title>', `</title>\n<meta name="claude:search" content="${ABOUT}">`);
  fs.writeFileSync(file, page);
}

function sayHowLargeItIs() {
  const files = fs
    .readdirSync(OUT, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory());
  const bytes = files.reduce(
    (sum, { parentPath, name }) => sum + fs.statSync(path.join(parentPath, name)).size,
    0,
  );
  console.log(`${OUT}: ${files.length} files, ${(bytes / 1048576).toFixed(1)} MB`);
}
