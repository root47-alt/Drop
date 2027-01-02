export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** Asks again and again until the answer is something. `what` is for the message if it never comes. */
export async function until(what, ask, ms = 40_000) {
  const end = Date.now() + ms;
  for (;;) {
    const answer = await ask();
    if (answer) return answer;
    if (Date.now() > end) throw new Error(`waited ${ms / 1000} s in vain for ${what}`);
    await sleep(50);
  }
}
