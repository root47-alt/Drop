/**
 * The save files of one player: saves/<player>/<name>.json, with the version before it next to it as <name>.json.bak.
 * The game hands over a finished text and never waits. A newer text replaces one that is still waiting: the last one wins.
 * A file is never overwritten in place: the text goes into a new file, down to the disk, the old file is kept as .bak, then the new one
 * takes its name. So a power cut or a full disk can cost the newest version, but never everything.
 * "There is no save" and "the save cannot be opened" are two answers. The second one is an error, always: a game that took it for the first
 * would start with an empty save and write it over the real one.
 * If a later version of the game keeps its saves in another form: give them another name ("save2") and read "save" only when there is no "save2" yet.
 * Then an older version, on a computer without updates, cannot write over the new ones.
 * No Electron in here, so that tests/desktop.test.ts can run it.
 */
const fs = require('node:fs');
const path = require('node:path');
const NAME = /^[a-z0-9_-]{1,40}$/; // a name from the page can never become a path
/** What the file of a deleted save says. It stays, because Steam brings a newer file to the player's other computers, but does not promise to take away one that is missing here: the deleted save would come back. */
const GONE = 'null';

const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
/** A virus scanner or a sync program can hold a file for a moment, on Windows above all. So: ask again for a second and a half, then give up with the error. */
const patient = (f, times = 20) => {
  for (let i = 0; ; i++)
    try {
      return f();
    } catch (e) {
      if (e.code === 'ENOENT' || i >= times) throw e;
      pause(75);
    }
};
/** null: there is no such file. */
const text = (f, times) => {
  try {
    return patient(() => fs.readFileSync(f, 'utf8'), times);
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
};
const whole = (raw) => {
  try {
    JSON.parse(raw);
    return true;
  } catch {
    return false;
  }
};
const saved = (dir) => {
  try {
    return fs
      .readdirSync(dir)
      .filter((f) => /\.json(\.bak)?$/.test(f))
      .sort();
  } catch {
    return [];
  }
};
const age = (dir) =>
  Math.max(
    0,
    ...saved(dir).map((f) => {
      try {
        return fs.statSync(path.join(dir, f)).mtimeMs;
      } catch {
        return 0;
      }
    }),
  );
const fill = (f, raw) => {
  const fd = fs.openSync(f, 'w');
  try {
    fs.writeFileSync(fd, raw);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
};

/** Writes a file so that at every moment either the old one or the new one is there, whole. */
exports.put = (f, raw) => {
  fill(`${f}.tmp`, raw);
  fs.renameSync(`${f}.tmp`, f);
};

/**
 * Whose folder? The one of the Steam account; without Steam the one of the last account that played here, so that a day without Steam
 * does not look like lost progress. If nobody remembers who that was (settings.json is gone), the folder that was played in last.
 * Who has never had Steam running plays in "local", and takes those saves along when Steam appears.
 * `demo`: where the free demo keeps its saves. Who starts the full game for the first time goes on with what was played there. It is a copy, the demo keeps its own.
 */
exports.folder = (root, account, last, demo = null) => {
  const of = (who) => path.join(root, who);
  let who = account || last;
  if (!who) {
    const [best] = (fs.existsSync(root) ? fs.readdirSync(root) : [])
      .filter((d) => /^(\d+|local)$/.test(d) && age(of(d)))
      .sort((a, b) => age(of(b)) - age(of(a)));
    who = best ?? 'local';
  }
  const dir = of(who);
  fs.mkdirSync(dir, { recursive: true });
  if (account && !saved(dir).length)
    for (const f of saved(of('local')))
      try {
        patient(() => fs.renameSync(path.join(of('local'), f), path.join(dir, f)));
      } catch (e) {
        if (f.endsWith('.json')) throw e; /* a copy may stay behind, a save may not */
      }
  if (demo && !saved(dir).length)
    for (const from of new Set([who, 'local']))
      try {
        const raw = text(path.join(demo, from, 'save.json'));
        if (raw && raw !== GONE && whole(raw)) {
          exports.put(path.join(dir, 'save.json'), raw);
          break;
        }
      } catch {
        /* then it is a new game. The demo still has the old one */
      }
  return dir;
};

/** `trouble` is called when saving has failed for some seconds, and then about once a minute as long as it goes on. */
exports.open = (dir, log = () => {}, trouble = () => {}) => {
  const waiting = new Map(),
    good = new Set();
  let timer = null,
    fails = 0;
  const file = (n) => {
    if (!NAME.test(n)) throw new Error(`bad save name: ${n}`);
    return path.join(dir, `${n}.json`);
  };
  const sound = (n) => {
    try {
      if (good.has(n)) return true;
      const raw = text(file(n), 0) ?? '';
      return raw !== GONE && whole(raw);
    } catch {
      return false;
    }
  };
  const write = (n, raw) => {
    const f = file(n),
      tmp = `${f}.tmp`;
    if (!raw) {
      exports.put(f, GONE);
      good.delete(n);
      fs.rmSync(`${f}.bak`, { force: true });
      return;
    }
    fill(tmp, raw);
    if (sound(n))
      try {
        fs.copyFileSync(f, `${f}.bak`);
      } catch (e) {
        log('save: no .bak', String(e));
      }
    fs.renameSync(tmp, f);
    good.add(n);
  };
  /** Writes everything that waits, and tries again later if the disk refuses; `last` means there is no later. */
  const flush = (last = false) => {
    clearTimeout(timer);
    timer = null;
    for (let i = 0; i < (last ? 8 : 1) && waiting.size; i++) {
      if (i) pause(60);
      for (const [n, raw] of [...waiting])
        try {
          write(n, raw);
          waiting.delete(n);
          fails = 0;
        } catch (e) {
          if (fails++ < 5 || last) log('save failed', n, String(e));
          if (!last && fails % 12 === 4) trouble();
        }
    }
    if (waiting.size && !last) timer = setTimeout(flush, Math.min(5000, 200 * 2 ** Math.min(fails, 5)));
    return !waiting.size;
  };
  return {
    flush,
    /**
     * null: there is no save. Throws if there is one that cannot be opened. The copy does not stand in for it then: Steam only carries the save from
     * computer to computer, so the copy here can be weeks older, and the next save would put what is old over what is new.
     */
    load(n) {
      const f = file(n);
      if (waiting.has(n)) return waiting.get(n) || null;
      for (const p of [f, `${f}.bak`]) {
        let raw;
        try {
          raw = text(p);
        } catch (e) {
          log('save: cannot be opened', path.basename(p), String(e));
          throw e;
        }
        if (raw === null) continue;
        if (raw === GONE) return null;
        if (whole(raw)) {
          if (p !== f) log('save: main file gone or broken, the copy before it is used', n);
          return raw;
        }
        good.delete(n);
        try {
          fs.renameSync(p, `${p}.broken`);
        } catch {
          /* it stays, and the next save replaces it */
        }
        log('save: broken file', path.basename(p), `${raw.length} characters`);
      }
      return null;
    },
    /** '' deletes the save and its copy. */
    save(n, raw) {
      file(n);
      if (typeof raw !== 'string' || (raw && !whole(raw))) {
        log('save: refused, not a save', n);
        return;
      }
      waiting.delete(n);
      waiting.set(n, raw);
      timer ??= setTimeout(flush, 30); // two saves reach the disk in the order in which the game made them
    },
  };
};
