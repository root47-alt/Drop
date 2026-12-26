const fs = require('node:fs'); const path = require('node:path');
const NAME = /^[a-z0-9_-]{1,40}$/;                // no paths or dots from the renderer
module.exports = (dir) => {
  fs.mkdirSync(dir, { recursive: true });
  const file = (n) => { if (!NAME.test(n)) throw new Error('bad save name'); return path.join(dir, n + '.json'); };
  const parse = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
  return {
    read: (n) => parse(file(n)) ?? parse(file(n) + '.bak'),
    write: (n, data) => {                         // atomic: temp file, fsync, keep .bak, rename
      const f = file(n), tmp = f + '.tmp', fd = fs.openSync(tmp, 'w');
      try { fs.writeFileSync(fd, JSON.stringify(data)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
      if (parse(f)) fs.copyFileSync(f, f + '.bak');
      fs.renameSync(tmp, f); return true;
    }
  };
};
