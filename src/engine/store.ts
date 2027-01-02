/** Saved games. On the web they live in localStorage; in the desktop program the bridge writes a file that Steam Cloud can take along. */
interface Bridge {
  load(name: string): string | null;
  save(name: string, data: string): void;
}
declare global {
  interface Window {
    __bridge?: Bridge & Record<string, unknown>;
  }
}

/** Before every name in localStorage, which other pages of the same site may use as well. */
const PREFIX = 'mgb.';

const onTheWeb: Bridge = {
  load: (name) => localStorage.getItem(PREFIX + name),
  save(name, data) {
    if (data) localStorage.setItem(PREFIX + name, data);
    else localStorage.removeItem(PREFIX + name);
  },
};

/** What was saved during this visit. A private window may refuse to keep anything longer. */
const thisVisit = new Map<string, string>();

const place = (): Bridge => window.__bridge ?? onTheWeb;

export function load<T>(name: string): T | null {
  const raw = read(name) ?? thisVisit.get(name);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function read(name: string): string | null {
  try {
    return place().load(name);
  } catch {
    return null;
  }
}

export function save(name: string, value: unknown): void {
  const raw = JSON.stringify(value);
  thisVisit.set(name, raw);
  write(name, raw);
}

export function erase(name: string): void {
  thisVisit.delete(name);
  write(name, '');
}

function write(name: string, data: string): void {
  try {
    place().save(name, data);
  } catch {
    // A private window keeps nothing: then it lasts as long as this visit.
  }
}
