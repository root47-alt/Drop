/** Saves. On the web they live in localStorage; in the desktop build the bridge writes a file that Steam Cloud can sync. */
interface Bridge { load(name: string): string | null; save(name: string, data: string): void }
declare global { interface Window { __bridge?: Bridge & Record<string, unknown> } }

const mem = new Map<string, string>();
const PRE = 'mgb.';

export function load<T>(name: string): T | null {
  let raw: string | null = null;
  try { raw = window.__bridge ? window.__bridge.load(name) : localStorage.getItem(PRE + name); } catch { raw = null; }
  raw ??= mem.get(name) ?? null;
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}
export function save(name: string, value: unknown): void {
  const raw = JSON.stringify(value); mem.set(name, raw);
  try { if (window.__bridge) window.__bridge.save(name, raw); else localStorage.setItem(PRE + name, raw); } catch { /* private mode: this visit only */ }
}
export function erase(name: string): void { mem.delete(name); try { if (window.__bridge) window.__bridge.save(name, ''); else localStorage.removeItem(PRE + name); } catch { /* same */ } }
