/**
 * Runs inside the page, before the game. The game thinks it plays into the loudspeakers. In truth everything it orders
 * is written into an OfflineAudioContext, on the clock of the film, and `window.__sound()` plays it all at once at the
 * end. So every sound of the real game lies exactly where it belongs, however slowly this computer draws the pictures.
 */
export const RATE = 44100;

export const offlineSound = ([RATE, seconds]) => {
  const born = performance.now();
  const now = () => (performance.now() - born) / 1000;
  let context = null;

  // ---------------------------------------------------------------- how loud something is at the moment
  // A context that has not been played yet cannot say it. So every order is remembered, and we work it out.
  const orders = new WeakMap();
  const ordersOf = (param) => {
    if (!orders.has(param)) orders.set(param, []);
    return orders.get(param);
  };
  const remember = (param, order) => {
    const list = ordersOf(param);
    let place = list.length;
    while (place > 0 && list[place - 1].at > order.at) place--;
    list.splice(place, 0, order);
  };
  const valueNow = (param) => {
    const time = now();
    let value = param.defaultValue;
    let since = 0;
    let goal = null;
    const reached = (at) =>
      goal
        ? goal.value + (value - goal.value) * Math.exp(-(at - since) / Math.max(1e-4, goal.slowness))
        : value;
    for (const order of ordersOf(param)) {
      if (order.at > time) {
        if (order.kind !== 'ramp') return reached(time);
        const from = reached(since);
        return from + ((order.value - from) * (time - since)) / (order.at - since);
      }
      value = order.kind === 'approach' ? reached(order.at) : order.value;
      goal = order.kind === 'approach' ? order : null;
      since = order.at;
    }
    return reached(time);
  };

  const Param = AudioParam.prototype;
  const { setValueAtTime, linearRampToValueAtTime, exponentialRampToValueAtTime } = Param;
  const { setTargetAtTime, cancelScheduledValues } = Param;
  Param.setValueAtTime = function (value, at) {
    remember(this, { kind: 'set', value, at });
    return setValueAtTime.call(this, value, at);
  };
  Param.linearRampToValueAtTime = function (value, at) {
    remember(this, { kind: 'ramp', value, at });
    return linearRampToValueAtTime.call(this, value, at);
  };
  Param.exponentialRampToValueAtTime = function (value, at) {
    remember(this, { kind: 'ramp', value, at });
    return exponentialRampToValueAtTime.call(this, value, at);
  };
  Param.setTargetAtTime = function (value, at, slowness) {
    remember(this, { kind: 'approach', value, at, slowness });
    return setTargetAtTime.call(this, value, at, slowness);
  };
  Param.cancelScheduledValues = function (at) {
    orders.set(
      this,
      ordersOf(this).filter((order) => order.at < at),
    );
    return cancelScheduledValues.call(this, at);
  };
  Object.defineProperty(Param, 'value', {
    get() {
      return valueNow(this);
    },
    set(value) {
      this.setValueAtTime(value, now());
    },
  });

  // ---------------------------------------------------------------- when something begins and ends
  // "Now" has to be a time, or it would be the very beginning.
  for (const Source of [AudioBufferSourceNode, OscillatorNode, ConstantSourceNode]) {
    const { start, stop } = Source.prototype;
    Source.prototype.start = function (at = 0, ...more) {
      return start.call(this, Math.max(at, now()), ...more);
    };
    Source.prototype.stop = function (at = 0) {
      return stop.call(this, Math.max(at, now()));
    };
  }
  // Taking a cable out would silence the past as well. What has been stopped is silent anyway.
  const { disconnect } = AudioNode.prototype;
  AudioNode.prototype.disconnect = function (...target) {
    if (target.length) disconnect.apply(this, target);
  };

  window.AudioContext = class extends OfflineAudioContext {
    constructor() {
      super({ numberOfChannels: 2, length: RATE * seconds, sampleRate: RATE });
      context = this;
    }
    get currentTime() {
      return now();
    }
    get state() {
      return 'running';
    }
    get baseLatency() {
      return 0;
    }
    resume = () => Promise.resolve();
    suspend = () => Promise.resolve();
    close = () => Promise.resolve();
  };

  // ---------------------------------------------------------------- what the camera asks for
  /** Where the film is, in seconds of sound. */
  window.__soundTime = now;

  /** Plays everything and gives back the samples as text: 16 bit, left and right in turns. */
  window.__sound = async () => {
    if (!context) return '';
    const played = await OfflineAudioContext.prototype.startRendering.call(context);
    const sides = [played.getChannelData(0), played.getChannelData(1)];
    const samples = new Int16Array(2 * Math.min(played.length, Math.ceil(now() * RATE)));
    for (let nth = 0; nth < samples.length; nth++) {
      samples[nth] = Math.max(-32768, Math.min(32767, Math.round(sides[nth % 2][nth >> 1] * 32767)));
    }
    return inPieces(new Uint8Array(samples.buffer));
  };

  /** As text, because that is what the browser can hand over. In pieces, because a function cannot take a million values. */
  function inPieces(bytes) {
    const PIECE = 24576;
    const pieces = [];
    for (let from = 0; from < bytes.length; from += PIECE)
      pieces.push(btoa(String.fromCharCode(...bytes.subarray(from, from + PIECE))));
    return pieces.join('\n');
  }
};
