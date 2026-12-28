/**
 * Runs inside the page, before the game, and replaces every clock of it. So a film can be taken picture by picture,
 * however slow this computer is: under load the time of a page runs slower than real time, and never evenly.
 *
 * Until `window.__clock.hold()` it runs like a normal clock. After that, time only goes on when somebody calls `tick`.
 */
export const clock = () => {
  const real = {
    setInterval: window.setInterval.bind(window),
    clearInterval: window.clearInterval.bind(window),
    now: performance.now.bind(performance),
  };
  const SLOWEST_MS = 60;
  const began = Date.now();
  let now = 0;
  let lastId = 1;

  performance.now = () => now;
  Date.now = () => began + Math.floor(now);

  // ---------------------------------------------------------------- pictures
  const drawings = new Map();
  window.requestAnimationFrame = (draw) => {
    drawings.set(++lastId, draw);
    return lastId;
  };
  window.cancelAnimationFrame = (id) => void drawings.delete(id);

  function draw() {
    const waiting = [...drawings.values()];
    drawings.clear();
    for (const callback of waiting) callback(now);
  }

  // ---------------------------------------------------------------- timers
  const timers = new Map();
  const addTimer = (callback, ms, words, every) => {
    timers.set(++lastId, { at: now + Math.max(0, Number(ms) || 0), callback, words, every });
    return lastId;
  };
  window.setTimeout = (callback, ms, ...words) => addTimer(callback, ms, words, 0);
  window.setInterval = (callback, ms, ...words) =>
    addTimer(callback, ms, words, Math.max(1, Number(ms) || 1));
  window.clearTimeout = window.clearInterval = (id) => void timers.delete(id);

  function ring() {
    for (const [id, timer] of [...timers].sort(([, a], [, b]) => a.at - b.at)) {
      if (timer.at > now || !timers.has(id)) continue;
      if (timer.every) timer.at += timer.every;
      else timers.delete(id);
      try {
        timer.callback(...timer.words);
      } catch (error) {
        console.error(error);
      }
    }
  }

  // ---------------------------------------------------------------- movements in CSS
  const born = new WeakMap();

  function move(ms) {
    for (const animation of document.getAnimations()) {
      // One that is over throws when it is touched.
      try {
        if (!born.has(animation)) {
          born.set(animation, now - ms);
          animation.pause();
        }
        const age = now - born.get(animation);
        if (age >= (animation.effect?.getComputedTiming().endTime ?? 0)) animation.finish();
        else animation.currentTime = age;
      } catch {
        /* it is gone */
      }
    }
  }

  /** Time goes on by so many milliseconds. */
  function tick(ms) {
    now += ms;
    ring();
    draw();
    move(ms);
  }

  /** Lets the promises of the page go on between two pictures. */
  const breathe = () =>
    new Promise((resolve) => {
      const channel = new MessageChannel();
      channel.port1.onmessage = resolve;
      channel.port2.postMessage(0);
    });

  let last = real.now();
  const free = real.setInterval(() => {
    const time = real.now();
    tick(Math.min(SLOWEST_MS, time - last));
    last = time;
  }, 16);

  window.__clock = {
    hold: () => real.clearInterval(free),
    async tick(ms) {
      tick(ms);
      await breathe();
    },
  };
};
