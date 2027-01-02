/** What comes out of the filmed shots. Every product knows which shots it needs and how it is made of them. */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loops } from '../shots/loops.mjs';
import { SHOTS } from '../shots/index.mjs';
import { stills } from '../shots/stills.mjs';

const TOOLS = join(import.meta.dirname, '..');
/** Needs numpy, opencv-python-headless and pillow. */
const PYTHON = process.env.PYTHON ?? 'python3';

/** The names that Steam understands: what ends like this belongs to that language. */
const STEAM = { en: [''], es: ['_latam', '_spanish'] };

const run = (program, ...words) => execFileSync(program, words, { stdio: 'inherit' });
const ffmpeg = (...words) => run('ffmpeg', '-y', '-v', 'error', ...words);

// ---------------------------------------------------------------- films
/** Every version of a film and the name of its file. */
const film = (name, versions) => ({
  shots: shotsIn(name),
  make({ language, isQuick, shots, out }) {
    const files = Object.entries(versions(language)).map(
      ([version, file]) => `${version}=${join(out, file)}`,
    );
    run(
      PYTHON,
      join(TOOLS, 'cut.py'),
      ...[name, language, '--shots', shots],
      ...(isQuick ? ['--quick'] : []),
      ...files.flatMap((file) => ['--out', file]),
    );
  },
});

/** A film needs every shot whose name stands in its file. */
function shotsIn(name) {
  const text = readFileSync(join(TOOLS, 'films', `${name}.py`), 'utf8');
  return SHOTS.filter((shot) => text.includes(`"${shot.name}"`));
}

const trailer = film('trailer', (language) => ({
  steam: `trailer_steam_${language}.mp4`,
  social: `trailer_wishlist_${language}.mp4`,
  released: `trailer_out_now_${language}.mp4`,
}));

const phones = ['follow_the_liar', 'one_word', 'the_switch', 'her_mouth'].map((name, nth) =>
  film(name, (language) => ({ phone: `phone_${'abcd'[nth]}_${name}_${language}.mp4` })),
);

// ---------------------------------------------------------------- pictures
/** Taken with twice as many pixels and made smaller: that is how the finest lines look best. */
const screenshots = {
  shots: stills,
  make({ language, shots, out }) {
    const folder = join(out, 'screenshots');
    mkdirSync(folder, { recursive: true });
    const [first, ...others] = STEAM[language];
    for (const { name } of stills) {
      const file = (ending) => join(folder, `${name}${ending}.png`);
      ffmpeg('-i', join(shots, `${name}.png`), '-vf', 'scale=1920:1080:flags=lanczos', file(first));
      for (const other of others) copyFileSync(file(first), file(other));
    }
  },
};

/**
 * Three loops between the paragraphs of the shop page. At most 1170 pixels wide, 12 seconds and 5 MB each. There are no
 * words in them, so one of each is enough for all languages. The GIF is for the case that the page takes no film.
 */
const page = {
  shots: loops,
  make({ shots, out }) {
    const folder = join(out, 'extras');
    mkdirSync(folder, { recursive: true });
    loops.forEach(({ name }, nth) => {
      const film = ['-i', join(shots, `${name}.mp4`), '-an'];
      const file = (ending) => join(folder, `0${nth + 1}_${name.replace('loop_', '')}.${ending}`);
      const wide = (pixels, fps) => `fps=${fps},scale=${pixels}:-2:flags=lanczos`;
      const small = ['-vf', `${wide(1170, 30)},format=yuv420p`];
      ffmpeg(
        ...film,
        ...small,
        '-c:v',
        'libx264',
        '-preset',
        'slow',
        '-crf',
        '20',
        '-movflags',
        '+faststart',
        file('mp4'),
      );
      ffmpeg(
        ...film,
        ...small,
        '-c:v',
        'libvpx-vp9',
        '-crf',
        '30',
        '-b:v',
        '0',
        '-row-mt',
        '1',
        file('webm'),
      );
      const colours =
        'split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[c];[b][c]paletteuse=dither=none';
      ffmpeg(...film, '-vf', `${wide(780, 12)},${colours}`, file('gif'));
    });
  },
};

export const PRODUCTS = { trailer: [trailer], phones, screenshots: [screenshots], page: [page] };
