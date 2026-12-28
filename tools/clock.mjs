/** Replaces every clock of the page. Until `hold()` it runs like a normal clock. */
export const clock = () => {
  const real = {
    set: window.setInterval.bind(window),
    clear: window.clearInterval.bind(window),
    perf: performance.now.bind(performance),
  };
  let now = 0,
    id = 1,
    base = Date.now();
  const raf = new Map(),
    timers = new Map();
  performance.now = () => now;
  Date.now = () => base + Math.floor(now);
  window.requestAnimationFrame = (f) => {
    raf.set(++id, f);
    return id;
  };
  window.cancelAnimationFrame = (i) => {
    raf.delete(i);
  };
  const add = (f, ms, a, every) => {
    timers.set(++id, { at: now + Math.max(0, +ms || 0), f, a, every });
    return id;
  };
  window.setTimeout = (f, ms, ...a) => add(f, ms, a, 0);
  window.setInterval = (f, ms, ...a) => add(f, ms, a, Math.max(1, +ms || 1));
  window.clearTimeout = window.clearInterval = (i) => {
    timers.delete(i);
  };
  const tick = (dt) => {
    now += dt;
    for (const [i, t] of [...timers].sort((a, b) => a[1].at - b[1].at))
      if (t.at <= now && timers.has(i)) {
        if (t.every) t.at += t.every;
        else timers.delete(i);
        try {
          t.f(...t.a);
        } catch (e) {
          console.error(e);
        }
      }
    const l = [...raf.values()];
    raf.clear();
    for (const f of l) f(now);
    for (const a of document.getAnimations()) {
      if (a.__t0 === undefined) {
        a.__t0 = now - dt;
        try {
          a.pause();
        } catch {
          /* gone */
        }
      }
      const e = a.effect?.getComputedTiming().endTime ?? 0,
        c = now - a.__t0;
      try {
        if (c >= e) a.finish();
        else a.currentTime = c;
      } catch {
        /* gone */
      }
    }
  };
  let free = real.set(() => {
    const t = real.perf();
    tick(Math.min(60, t - (tick.last ?? t - 16)));
    tick.last = t;
  }, 16);
  window.__clock = {
    hold() {
      real.clear(free);
      free = 0;
    },
    tick,
    get now() {
      return now;
    },
  };
};
