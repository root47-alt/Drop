/**
 * The save files of one player: saves/<player>/<name>.json, with the version before it next to it as <name>.json.bak.
 *
 * The game hands over a finished text and never waits. A newer text replaces one that is still waiting: the last one wins.
 * A file is never overwritten in place: the text goes into a new file, down to the disk, the old file is kept as .bak, then the new one
 * takes its name. So a power cut or a full disk can cost the newest version, but never everything.
 * "There is no save" and "the save cannot be opened" are two answers. The second one is an error, always: a game that took it for the first
 * would start with an empty save and write it over the real one.
 *
 * If a later version of the game keeps its saves in another form: give them another name ("save2") and read "save" only when there is no "save2" yet.
 * Then an older version, on a computer without updates, cannot write over the new ones.
 *
 * No Electron in here, so that tests/desktop/saves.test.ts can run it.
 */
const fs = require('node:fs');
const path = require('node:path');

/** A name from the page can never become a path. */
const NAME = /^[a-z0-9_-]{1,40}$/;
/**
 * What the file of a deleted save says. It stays, because Steam brings a newer file to the player's other computers, but does not promise to
 * take away one that is missing here: the deleted save would come back.
 */
const GONE = 'null';
/** The player without Steam. */
const LOCAL = 'local';

// ------------------------------------------------------------------ whose saves

/**
 * The folder of the player. With Steam it is the one of the account; without Steam the one of the last account that played here, so that a day
 * without Steam does not look like lost progress. If nobody remembers who that was (settings.json is gone), the folder that was played in last.
 * Who has never had Steam running plays in "local", and takes those saves along when Steam appears.
 * `demo` is where the free demo keeps its saves.
 */
exports.folder = (root, account, last, demo = null) => {
  const who = account || last || playedLast(root) || LOCAL;
  const dir = path.join(root, who);
  fs.mkdirSync(dir, { recursive: true });
  if (account && !savesIn(dir).length) moveIn(path.join(root, LOCAL), dir);
  if (demo && !savesIn(dir).length) goOnWithDemo(demo, who, dir);
  return dir;
};

function playedLast(root) {
  const players = fs.existsSync(root) ? fs.readdirSync(root) : [];
  const when = (who) => newestSave(path.join(root, who));
  const [last] = players.filter((d) => /^(\d+|local)$/.test(d) && when(d)).sort((a, b) => when(b) - when(a));
  return last;
}

/** The first day with Steam. A copy may stay behind, a save may not. */
function moveIn(from, to) {
  for (const file of savesIn(from))
    try {
      patiently(() => fs.renameSync(path.join(from, file), path.join(to, file)));
    } catch (e) {
      if (file.endsWith('.json')) throw e;
    }
}

/** Who starts the full game for the first time goes on with what was played in the demo. It is a copy, the demo keeps its own. */
function goOnWithDemo(demo, who, dir) {
  for (const player of new Set([who, LOCAL]))
    try {
      const raw = read(path.join(demo, player, 'save.json'));
      if (!raw || raw === GONE || !isWhole(raw)) continue;
      exports.put(path.join(dir, 'save.json'), raw);
      return;
    } catch {
      /* then it is a new game. The demo still has the old one */
    }
}

// ------------------------------------------------------------------ the saves themselves

/** So many times it tries, when there is no later (`last` in flush). */
const LAST_TRIES = 8;

/**
 * The saves in this folder. `trouble` is called when saving has failed for some seconds, and then about once a minute as long as it goes on.
 * Returns load and save for the game, and flush for the end.
 */
exports.open = (dir, log = () => {}, trouble = () => {}) => {
  const waiting = new Map(); // name -> text that is not on the disk yet. '' deletes the save
  const written = new Set(); // names whose file comes from here: it is whole, nobody has to look
  let timer = null;
  let fails = 0;

  const fileOf = (name) => {
    if (!NAME.test(name)) throw new Error(`bad save name: ${name}`);
    return path.join(dir, `${name}.json`);
  };

  /**
   * null: there is no save. Throws if there is one that cannot be opened. The copy does not stand in for it then: Steam only carries the save
   * from computer to computer, so the copy here can be weeks older, and the next save would put what is old over what is new.
   */
  const load = (name) => {
    const file = fileOf(name);
    if (waiting.has(name)) return waiting.get(name) || null;
    for (const f of [file, `${file}.bak`]) {
      const raw = readOrSay(f);
      if (raw === null) continue;
      if (raw === GONE) return null;
      if (isWhole(raw)) {
        if (f !== file) log('save: main file gone or broken, the copy before it is used', name);
        return raw;
      }
      written.delete(name);
      putAside(f, raw);
    }
    return null;
  };
  const readOrSay = (file) => {
    try {
      return read(file);
    } catch (e) {
      log('save: cannot be opened', path.basename(file), String(e));
      throw e;
    }
  };
  const putAside = (file, raw) => {
    try {
      fs.renameSync(file, `${file}.broken`);
    } catch {
      /* it stays, and the next save replaces it */
    }
    log('save: broken file', path.basename(file), `${raw.length} characters`);
  };

  /** '' deletes the save and its copy. */
  const save = (name, raw) => {
    fileOf(name); // throws now, not in half a second, when nobody listens any more
    if (typeof raw !== 'string' || (raw && !isWhole(raw))) {
      log('save: refused, not a save', name);
      return;
    }
    waiting.delete(name); // to the end of the queue: two saves reach the disk in the order in which the game made them
    waiting.set(name, raw);
    timer ??= setTimeout(flush, 30);
  };

  /**
   * Writes everything that waits, and tries again later if the disk refuses; `last` means there is no later.
   * True: everything is on the disk.
   */
  const flush = (last = false) => {
    clearTimeout(timer);
    timer = null;
    for (let i = 0; i < (last ? LAST_TRIES : 1) && waiting.size; i++) {
      if (i) pause(60);
      writeWaiting(last);
    }
    if (waiting.size && !last) timer = setTimeout(flush, Math.min(5000, 200 * 2 ** Math.min(fails, 5)));
    return !waiting.size;
  };
  const writeWaiting = (last) => {
    for (const [name, raw] of [...waiting])
      try {
        write(name, raw);
        waiting.delete(name);
        fails = 0;
      } catch (e) {
        fails++;
        if (fails <= 5 || last) log('save failed', name, String(e));
        if (!last && fails % 12 === 4) trouble();
      }
  };
  const write = (name, raw) => {
    const file = fileOf(name);
    if (!raw) {
      exports.put(file, GONE);
      written.delete(name);
      fs.rmSync(`${file}.bak`, { force: true });
      return;
    }
    fill(`${file}.tmp`, raw);
    if (isWorthKeeping(name, file)) keepCopy(file);
    fs.renameSync(`${file}.tmp`, file);
    written.add(name);
  };
  /** Only a whole save may become the copy: a broken one must not take the place of a good one. */
  const isWorthKeeping = (name, file) => {
    if (written.has(name)) return true;
    try {
      const raw = read(file, 0) ?? '';
      return raw !== GONE && isWhole(raw);
    } catch {
      return false;
    }
  };
  const keepCopy = (file) => {
    try {
      fs.copyFileSync(file, `${file}.bak`);
    } catch (e) {
      log('save: no .bak', String(e));
    }
  };

  return { flush, load, save };
};

// ------------------------------------------------------------------ the disk

/** Writes a file so that at every moment either the old one or the new one is there, whole. */
exports.put = (file, raw) => {
  fill(`${file}.tmp`, raw);
  fs.renameSync(`${file}.tmp`, file);
};

/** A new file, really on the disk: without fsync a power cut can leave an empty one. */
function fill(file, raw) {
  const fd = fs.openSync(file, 'w');
  try {
    fs.writeFileSync(fd, raw);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

/** null: there is no such file. */
function read(file, times) {
  try {
    return patiently(() => fs.readFileSync(file, 'utf8'), times);
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}

/** A virus scanner or a sync program can hold a file for a moment, on Windows above all. So: ask again for a second and a half, then give up with the error. */
function patiently(action, times = 20) {
  for (let i = 0; ; i++)
    try {
      return action();
    } catch (e) {
      if (e.code === 'ENOENT' || i >= times) throw e;
      pause(75);
    }
}

/** Really stands still: whoever waits here cannot go on without the answer. */
const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function isWhole(raw) {
  try {
    JSON.parse(raw);
    return true;
  } catch {
    return false;
  }
}

/** The saves in a folder and their copies. */
function savesIn(dir) {
  try {
    return fs
      .readdirSync(dir)
      .filter((f) => /\.json(\.bak)?$/.test(f))
      .sort();
  } catch {
    return [];
  }
}

/** When this folder was written into last, in milliseconds. 0: never. */
function newestSave(dir) {
  const when = (file) => {
    try {
      return fs.statSync(path.join(dir, file)).mtimeMs;
    } catch {
      return 0;
    }
  };
  return Math.max(0, ...savesIn(dir).map(when));
}
