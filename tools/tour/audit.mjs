/**
 * Looks for letters that nobody can read: too small, cut off, outside the picture, hanging over their button
 * or lying on other letters. Returns a list of sentences.
 *
 * It runs inside the page (page.evaluate), so everything it needs stands inside this one function.
 * Places and sizes are counted on the stage of the game, which is always 1920 x 1080.
 */
export function audit() {
  const STAGE = { width: 1920, height: 1080 };
  /** Handwriting below this size cannot be read on a Steam Deck. */
  const SMALLEST = 27.5;
  /** So far something may stand out before anybody sees it. */
  const SLACK = { edge: 3, line: 6, button: 5 };
  /** Two texts may share so much of the smaller one. */
  const MAY_OVERLAP = 0.14;
  /** Letters fill only the middle of their line: so much is air above them, and below. */
  const AIR = 0.24;
  const LARGEST_AIR = 60 * AIR;

  const picture = window.game.stage.canvas.getBoundingClientRect();
  const scale = picture.width / STAGE.width;
  const found = new Set();

  const styles = new Map();
  function styleOf(element) {
    if (!styles.has(element)) styles.set(element, getComputedStyle(element));
    return styles.get(element);
  }

  // ---------------------------------------------------------------- which texts can be seen
  function opacityOf(element) {
    let opacity = 1;
    for (let one = element; one && one !== document.documentElement; one = one.parentElement) {
      const { display, visibility, clipPath, opacity: own } = styleOf(one);
      if (display === 'none' || visibility === 'hidden' || /inset\((100|50)%/.test(clipPath)) return 0;
      opacity *= Number(own);
    }
    return opacity;
  }

  /** Something that hides what lies behind it. */
  function isSolid(element) {
    const { fill, fillOpacity, opacity, backgroundColor } = styleOf(element);
    if (element instanceof SVGElement && element.tagName !== 'svg')
      return fill !== 'none' && !/, 0(\.\d+)?\)$/.test(fill) && fillOpacity > 0.7 && opacity > 0.7;
    if (element.tagName === 'IMG') return true;
    const [, , , alpha = 1] = /rgba?\(([^)]+)\)/.exec(backgroundColor)?.[1].split(',') ?? [0, 0, 0, 0];
    return Number(alpha) > 0.8;
  }

  function isCovered(element, box) {
    const x = Math.min(innerWidth - 1, Math.max(0, (box.left + box.right) / 2));
    const y = Math.min(innerHeight - 1, Math.max(0, (box.top + box.bottom) / 2));
    for (const other of document.elementsFromPoint(x, y)) {
      if (other === element || element.contains(other) || other.contains(element)) return false;
      if (isSolid(other)) return true;
    }
    return false;
  }

  /** The bill of the credits runs through the picture from below. */
  const runsPast = (element) => !!element.closest('.cr-bill');

  /** So many pixels of it are cut off by what it lies in. Infinity: it is scrolled away and not on the screen at all. */
  function cutOff(element, box) {
    let most = 0;
    for (let holder = element; holder && holder !== document.body; holder = holder.parentElement) {
      const { overflowX, overflowY } = styleOf(holder);
      if (overflowX === 'visible' && overflowY === 'visible') continue;
      const edge = holder.getBoundingClientRect();
      const isAway =
        box.right < edge.left + 4 ||
        box.left > edge.right - 4 ||
        box.bottom < edge.top + 4 ||
        box.top > edge.bottom - 4;
      if (isAway) return Infinity;
      most = Math.max(most, (edge.left - box.left) / scale, (box.right - edge.right) / scale);
      // A list that scrolls may cut a line in two.
      if (holder.closest('[data-scroll]') || runsPast(element)) continue;
      const above = (edge.top - box.top) / scale;
      const below = (box.bottom - edge.bottom) / scale;
      most = Math.max(most, above - SLACK.line, below - SLACK.line);
    }
    return most;
  }

  /** All texts on the screen, with their place on the stage. */
  function* textsOnScreen() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const words = walker.currentNode.data.replace(/\s+/g, ' ').trim();
      const element = walker.currentNode.parentElement;
      if (!/[\p{L}\p{N}]/u.test(words) || element.closest('script, style, noscript, title')) continue;
      if (opacityOf(element) < 0.3) continue;
      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      const box = range.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) continue;
      const cut = cutOff(element, box);
      if (cut === Infinity || isCovered(element, box)) continue;
      yield {
        words,
        element,
        box,
        cut,
        left: (box.left - picture.left) / scale,
        right: (box.right - picture.left) / scale,
        top: (box.top - picture.top) / scale,
        bottom: (box.bottom - picture.top) / scale,
      };
    }
  }

  // ---------------------------------------------------------------- what is wrong with one text
  /** The size of its letters on the stage, with everything that turns or stretches them. */
  function sizeOf(element) {
    const size = parseFloat(styleOf(element).fontSize);
    if (element.offsetWidth) {
      const { width, height } = element.getBoundingClientRect();
      const stretch = Math.max(width / element.offsetWidth, height / element.offsetHeight) / scale;
      return size * Math.min(1.6, stretch); // a turned line has a larger box, but no larger letters
    }
    const matrix = element.getScreenCTM?.();
    return matrix ? (size * Math.hypot(matrix.a, matrix.b)) / scale : size;
  }

  /** Whatever has a place of its own (a price tag, a paper on a thread) hangs on its button on purpose. */
  function hangsOnPurpose(element, button) {
    for (let one = element; one !== button; one = one.parentElement)
      if (styleOf(one).position === 'absolute') return true;
    return false;
  }

  function overItsButton(element, box) {
    const button = element.closest('button, .choice');
    if (!button || hangsOnPurpose(element, button)) return 0;
    const edge = button.getBoundingClientRect();
    const slack = 4 * scale;
    const sideways = Math.max(edge.left - box.left, box.right - edge.right);
    const upOrDown = Math.max(edge.top - box.top, box.bottom - edge.bottom) - slack;
    return Math.max(sideways, upOrDown) / scale;
  }

  function checkOne({ words, element, box, cut, left, right, top, bottom }) {
    const name = element.className?.baseVal ?? element.className ?? element.tagName;
    const say = (fault) => found.add(`${fault}: "${words.slice(0, 60)}" <${name}>`);
    const size = sizeOf(element);
    if (size < SMALLEST) say(`small ${size.toFixed(0)}`);
    if (cut > SLACK.edge) say(`cut ${cut.toFixed(0)}`);
    const isBeside = left < -SLACK.edge || right > STAGE.width + SLACK.edge;
    const isAboveOrBelow = top < -SLACK.edge || bottom > STAGE.height + SLACK.edge;
    if (isBeside || (isAboveOrBelow && !runsPast(element))) say('off screen');
    const over = overItsButton(element, box);
    if (over > SLACK.button) say(`over its button ${over.toFixed(0)}`);
  }

  // ---------------------------------------------------------------- two texts
  /** Pieces of one line, or two single signs, belong together. */
  function belongTogether(a, b) {
    if (a.element.contains(b.element) || b.element.contains(a.element)) return true;
    if (a.element.parentElement !== b.element.parentElement) return false;
    return styleOf(a.element).display === 'inline' || (a.words.length < 3 && b.words.length < 3);
  }

  const airOf = ({ top, bottom }) => Math.min(AIR * (bottom - top), LARGEST_AIR);
  const areaOf = ({ left, right, top, bottom }) => (right - left) * (bottom - top);

  /** One of them may end under the paper that carries the other one. */
  function isOneUnderThePaper(a, b) {
    const shared = {
      left: Math.max(a.box.left, b.box.left),
      right: Math.min(a.box.right, b.box.right),
      top: Math.max(a.box.top, b.box.top),
      bottom: Math.min(a.box.bottom, b.box.bottom),
    };
    return isCovered(a.element, shared) || isCovered(b.element, shared);
  }

  function checkTwo(a, b) {
    if (belongTogether(a, b)) return;
    const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const height =
      Math.min(a.bottom - airOf(a), b.bottom - airOf(b)) - Math.max(a.top + airOf(a), b.top + airOf(b));
    if (width <= 3 || height <= 3) return;
    const share = (width * height) / Math.min(areaOf(a), areaOf(b));
    if (share <= MAY_OVERLAP || isOneUnderThePaper(a, b)) return;
    const [one, other] = [a, b].map(({ words }) => `"${words.slice(0, 34)}"`);
    found.add(`on top of each other ${(share * 100).toFixed(0)}%: ${one} and ${other}`);
  }

  // ---------------------------------------------------------------- everything
  // elementsFromPoint() only finds what the mouse can touch.
  const touchable = document.createElement('style');
  touchable.textContent = '* { pointer-events: auto !important }';
  document.head.append(touchable);
  const texts = [...textsOnScreen()];
  texts.forEach(checkOne);
  texts.forEach((a, nth) => texts.slice(nth + 1).forEach((b) => checkTwo(a, b)));
  touchable.remove();
  return [...found];
}
