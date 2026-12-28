// Builds the light version for a phone browser: node tools/phone.mjs [outdir=dist-phone]
// Same game, but music with 8 layers becomes 4 mono files (decoded sound is what fills a phone's memory) and all short effects travel in one file.
import { execFileSync as run } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const out = path.resolve(process.argv[2] ?? 'dist-phone'),
  src = path.resolve(process.env.AUDIO ?? 'public/audio'),
  tmp = path.join(out, 'audio');
const ff = (...a) => run('ffmpeg', ['-v', 'error', '-y', ...a]);
run('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_PHONE: '1' },
});
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
const m = JSON.parse(fs.readFileSync(path.join(src, 'manifest.json'), 'utf8'));
const GROUPS = {
  low: ['bass', 'drums'],
  mid: ['keys', 'pluck', 'bells'],
  high: ['pad', 'hum'],
  box: ['box'],
};
for (const slot of ['music', 'amb'])
  for (const [name, t] of Object.entries(m[slot])) {
    const keys = Object.keys(t.stems),
      file = (k) => `${slot}_${name}_${k}.mp3`;
    if (keys.length > 4) {
      const groups = {},
        stems = {};
      for (const [g, all] of Object.entries(GROUPS)) {
        const l = all.filter((k) => keys.includes(k));
        if (!l.length) continue;
        groups[g] = l;
        stems[g] = file(g);
        ff(
          ...l.flatMap((k) => ['-i', path.join(src, t.stems[k])]),
          '-filter_complex',
          `amix=inputs=${l.length}:normalize=0:duration=longest`,
          '-ac',
          '1',
          '-ar',
          '44100',
          '-q:a',
          '5',
          path.join(tmp, file(g)),
        );
      }
      const lost = keys.filter((k) => !Object.values(groups).flat().includes(k));
      if (lost.length) throw new Error(`layers without a group: ${lost}`);
      t.stems = stems;
      t.groups = groups;
    } else
      for (const k of keys) {
        ff(
          '-i',
          path.join(src, t.stems[k]),
          ...(slot === 'amb'
            ? ['-ac', '1', '-b:a', '56k']
            : ['-ac', keys.length > 1 ? '1' : '2', '-b:a', keys.length > 1 ? '72k' : '112k']),
          '-ar',
          '44100',
          path.join(tmp, file(k)),
        );
        t.stems[k] = file(k);
      }
  }
const parts = [],
  pack = {};
let at = 0;
for (const slot of ['sfx', 'hum'])
  for (const l of Object.values(m[slot]))
    for (const f of l) {
      if (pack[f]) continue;
      const b = fs.readFileSync(path.join(src, f));
      pack[f] = ['fx.mp3', at, b.length];
      parts.push(b);
      at += b.length;
    }
fs.writeFileSync(path.join(tmp, 'fx.mp3'), Buffer.concat(parts));
m.pack = pack;
fs.writeFileSync(path.join(tmp, 'manifest.json'), JSON.stringify(m));
fs.copyFileSync(path.join(src, 'LICENSES.txt'), path.join(tmp, 'LICENSES.txt'));
const html = path.join(out, 'index.html');
let h = fs.readFileSync(html, 'utf8');
h = h.replace(', viewport-fit=cover', ''); // Inside the Claude app its top bar would lie over the picture.
h = h.replace(
  '</title>',
  '</title>\n<meta name="claude:search" content="Early test build of Moth Girl Blackout, a replayable card game about catching lies, in the spirit of Balatro and Old Maid. A moth lady called Lumi climbs in at your window at 3 AM. You take cards from her hand while her eyes, antennae, wings and mouth point and lie, collect lamps that multiply your light, and flip the switch to send it to her head until she falls asleep on the table. Hand-inked, dark purple look. Works on a phone held sideways or upright, in English and Spanish.">',
);
fs.writeFileSync(html, h);
let n = 0,
  size = 0;
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else {
      n++;
      size += fs.statSync(p).size;
    }
  }
};
walk(out);
console.log(`${out}: ${n} files, ${(size / 1048576).toFixed(1)} MB`);
