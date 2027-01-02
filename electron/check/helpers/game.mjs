/** What the checks do in the game itself, and what they read there. `p` is a started program (program.mjs). */
import { until } from './wait.mjs';

/**
 * Plays at the card table with the buttons of a pad (the keys of our Steam Input layout) until `done` says so.
 * A computer without a graphics card draws only a few pictures a second, and then the clock of the game is slow too: give it time.
 */
export async function play(p, done, ms = 600_000) {
  const step = async () => {
    const state = await p.run(`(${done}) ? 'done' : window.__error`);
    if (state === 'done') return true;
    if (state) throw new Error(state);
    await p.press(Math.random() < 0.5 ? 'Home' : 'End');
    await p.press('F1');
    return false;
  };
  await until(done, step, ms);
}

/** How many pictures a second this computer draws. Below 20 the clock of the game goes slower than the one on the wall. */
export const speed = (p) =>
  p.run(`new Promise((done) => {
    const start = performance.now();
    let pictures = 0;
    const next = () => (performance.now() - start < 3000 ? (pictures++, requestAnimationFrame(next)) : done(Math.round(pictures / 3)));
    requestAnimationFrame(next);
  })`);

/** Where a game stands that a check has waited for in vain. */
export const whereItStands = (p) =>
  p.run(`JSON.stringify({
    spot: game.spot, night: game.data.table?.night, round: game.data.table?.round, phase: game.data.table?.phase,
    waiting: !!game.ui.waiting, choosing: !!game.ui.choosing, quality: game.stage.quality,
    buttons: [...document.querySelectorAll('button, .hit')].filter((b) => b.offsetParent).map((b) => b.textContent.trim().slice(0, 24)).slice(0, 12),
  })`);

/** A number in the save that can be told apart from the one before: how many runs this player has begun. */
export const save = (p, runs) => p.run(`(() => { game.data.profile.runs = ${runs}; game.store(); })()`);
export const savedIn = (p) => p.run('game.data.profile.runs');

/** The run on the table, as it stands in the save. */
export const runOf = (p) => p.run('JSON.stringify(game.data.table)');

/** A picture that a run has ended in brings an achievement (src/content/achievements.ts). */
export const reach = (p, ending) =>
  p.run(`(() => { game.data.profile.endings.push('${ending}'); game.store(); })()`);
