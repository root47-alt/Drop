/**
 * The save files of one player: saves/<player>/<name>.json, with the version before it next to it as <name>.json.bak.
 * The game hands over a finished text and never waits. A newer text replaces one that is still waiting: the last one wins.
 * A file is never overwritten in place: the text goes into a new file, down to the disk, the old file is kept as .bak, then the new one
 * takes its name. So a power cut or a full disk can cost the newest version, but never the week.
 * No Electron in here, so that tests/desktop.test.ts can run it.
 */
const fs = require('node:fs'); const path = require('node:path');
const NAME = /^[a-z0-9_-]{1,40}$/;                         // a name from the page can never become a path

const text = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };
const whole = (raw) => { try { JSON.parse(raw); return true; } catch { return false; } };
const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const saved = (dir) => { try { return fs.readdirSync(dir).filter((f) => /\.json(\.bak)?$/.test(f)); } catch { return []; } };

/**
 * Whose folder? The one of the Steam account; without Steam the one of the last account that played here, so that a day without Steam
 * does not look like lost progress. Who has never had Steam running plays in "local", and takes those saves along when Steam appears.
 */
exports.folder = (root, account, last) => {
  const dir = path.join(root, account || last || 'local'), local = path.join(root, 'local'); fs.mkdirSync(dir, { recursive: true });
  if (account && !saved(dir).length) for (const f of saved(local)) fs.renameSync(path.join(local, f), path.join(dir, f));
  return dir;
};

exports.open = (dir, log = () => {}) => {
  const waiting = new Map(), good = new Set(); let timer = null, fails = 0;
  const file = (n) => { if (!NAME.test(n)) throw new Error(`bad save name: ${n}`); return path.join(dir, `${n}.json`); };
  const write = (n, raw) => {
    const f = file(n), tmp = `${f}.tmp`;
    if (!raw) { for (const p of [f, `${f}.bak`]) fs.rmSync(p, { force: true }); good.delete(n); return; }
    const fd = fs.openSync(tmp, 'w'); try { fs.writeFileSync(fd, raw); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    if (good.has(n) || whole(text(f) ?? '')) try { fs.copyFileSync(f, `${f}.bak`); } catch (e) { log('save: no .bak', String(e)); }
    fs.renameSync(tmp, f); good.add(n);
  };
  /** Writes everything that waits. On Windows a virus scanner or the cloud can hold a file for a moment, so it tries again; `last` means there is no later. */
  const flush = (last = false) => {
    clearTimeout(timer); timer = null;
    for (let i = 0; i < (last ? 8 : 1) && waiting.size; i++) {
      if (i) pause(60);
      for (const [n, raw] of [...waiting]) try { write(n, raw); waiting.delete(n); fails = 0; } catch (e) { if (fails++ < 5 || last) log('save failed', n, String(e)); }
    }
    if (waiting.size && !last) timer = setTimeout(flush, Math.min(5000, 200 * 2 ** Math.min(fails, 5)));
    return !waiting.size;
  };
  return {
    flush,
    load(n) {
      const f = file(n); if (waiting.has(n)) return waiting.get(n) || null;
      for (const p of [f, `${f}.bak`]) {
        const raw = text(p); if (raw === null) continue;
        if (whole(raw)) { if (p !== f) log('save: main file gone or broken, the copy before it is used', n); return raw; }
        good.delete(n); try { fs.renameSync(p, `${p}.broken`); } catch { /* it stays, and the next save replaces it */ } log('save: broken file', path.basename(p), `${raw.length} characters`);
      }
      return null;
    },
    /** '' deletes the save and its copy. */
    save(n, raw) {
      file(n); if (typeof raw !== 'string' || (raw && !whole(raw))) { log('save: refused, not a save', n); return; }
      waiting.set(n, raw); timer ??= setTimeout(flush, 30);
    },
  };
};
