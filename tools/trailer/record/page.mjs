/** Runs inside the page: what has to be done to the game before it can be filmed. */

/** The same number, the same film: what she says and how she moves is chosen by chance. */
export const loadDice = (seed) => {
  let state = seed >>> 0;
  Math.random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** A save that somebody has played with. */
export const layDownSave = (text) => {
  if (!localStorage.getItem('mgb.save')) localStorage.setItem('mgb.save', text);
};

export const isReady = () => window.__ready === true;
export const hasGestures = () => !!window.game.world.lumi.gestures?.chin;

/** The game is there, and nobody has touched it yet. Returns how strong the grain of its picture is. */
export const prepare = async ({ hasPointer, hasMusic, keepsGrain }) => {
  const g = window.game;
  await prepareSound(g);
  window.__clock.hold();
  drawEverything(g);
  if (hasPointer) addPointer(g);
  return keepsGrain ? 0 : takeOffGrain(g);

  async function prepareSound({ snd }) {
    snd.unlock();
    // The save may be a silent one.
    const volumes = { master: 0.9, sfx: 0.85, voice: 0.9, ...(hasMusic ? {} : { music: 0, amb: 0 }) };
    for (const [bus, volume] of Object.entries(volumes)) snd.setVol(bus, volume);
    await snd.preload();
    /** Every sound that has begun since somebody looked here last. */
    window.__heard = [];
    for (const kind of ['sfx', 'hum']) {
      const play = snd[kind].bind(snd);
      snd[kind] = (name, how, ...more) => {
        window.__heard.push(name + (how?.delay ? `+${how.delay}` : ''));
        return play(name, how, ...more);
      };
    }
  }

  /** On a slow computer the game draws fewer pixels. Not here. `__isDrawing` = false: time goes on, and nothing is drawn. */
  function drawEverything({ stage, world }) {
    Object.defineProperty(g, 'slow', { get: () => 0, set() {} });
    stage.quality = 1;
    stage.fit();
    window.__isDrawing = true;
    const draw = world.draw.bind(world);
    world.draw = () => {
      if (window.__isDrawing) draw();
    };
  }

  /**
   * The picture of the game has a fine grain that is new in every picture. It would make the files ten times as large,
   * so a film is taken without it, and the cutter puts the same grain back (cutter/pictures.py).
   */
  function takeOffGrain({ gfx }) {
    const { grain } = gfx.post;
    gfx.post.grain = 0;
    return grain;
  }

  /** An arrow drawn with ink: whoever watches wants to see what the player does. */
  function addPointer({ ui }) {
    const style = document.createElement('style');
    style.textContent = `
      #film-pointer { position: absolute; left: 0; top: 0; z-index: 9999; pointer-events: none; transform-origin: 5px 4px; translate: 1240px 1010px; }
      #film-pointer.down { scale: .84; }
      #film-pointer svg { display: block; }`;
    document.head.append(style);
    const pointer = document.createElement('div');
    pointer.id = 'film-pointer';
    pointer.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="72" viewBox="0 0 64 72">
      <path d="M5 4 L9 55 L21 44 L31 67 L42 62 L32 40 L49 38 Z" fill="#fff3dc" stroke="#07050b" stroke-width="7" stroke-linejoin="round"/>
      <path d="M12 45 L21 37 L31 58" fill="none" stroke="#ff3d8b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/></svg>`;
    ui.root.append(pointer);
  }
};
