/** The game always thinks in a 1920x1080 stage. This file fits that stage to any window and maps pointers back. */
export const W = 1920;
export const H = 1080;

export interface Pt { x: number; y: number }

export class Stage {
  readonly root = document.createElement('div');
  readonly canvas = document.createElement('canvas');
  readonly ui = document.createElement('div');
  scale = 1;
  /** Portrait phones: the whole stage is turned a quarter so it fills the screen, even with rotation lock on. */
  turned = false;
  /** Multiplier for the canvas resolution, lowered automatically on slow machines. */
  quality = 1;
  /** A new size emptied the canvas: draw once more, even in a pause. */
  empty = false;
  private left = 0;
  private top = 0;
  onResize: () => void = () => {};

  constructor(host: HTMLElement) {
    this.root.className = 'stage';
    this.canvas.className = 'stage-canvas';
    this.ui.className = 'stage-ui';
    this.root.append(this.canvas, this.ui);
    host.append(this.root);
    addEventListener('resize', () => this.fit());
    addEventListener('orientationchange', () => setTimeout(() => this.fit(), 120));
    this.fit();
  }

  fit(): void {
    const vw = Math.max(1, innerWidth), vh = Math.max(1, innerHeight);
    const coarse = matchMedia('(pointer: coarse)').matches;
    this.turned = coarse && vh > vw * 1.15;
    const w = this.turned ? vh : vw, h = this.turned ? vw : vh;
    this.scale = Math.min(w / W, h / H);
    const sw = W * this.scale, sh = H * this.scale;
    if (this.turned) {
      this.left = (vw + sh) / 2; this.top = (vh - sw) / 2;
      this.root.style.transform = `translate(${this.left}px, ${this.top}px) rotate(90deg) scale(${this.scale})`;
    } else {
      this.left = (vw - sw) / 2; this.top = (vh - sh) / 2;
      this.root.style.transform = `translate(${this.left}px, ${this.top}px) scale(${this.scale})`;
    }
    const k = Math.min(2, Math.max(0.5, this.scale * Math.min(devicePixelRatio || 1, 3))) * this.quality;
    const cw = Math.round(W * k), ch = Math.round(H * k);
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; this.empty = true; }
    this.onResize();
  }

  /** Client coordinates to stage coordinates. */
  map(cx: number, cy: number): Pt {
    if (this.turned) return { x: (cy - this.top) / this.scale, y: (this.left - cx) / this.scale };
    return { x: (cx - this.left) / this.scale, y: (cy - this.top) / this.scale };
  }
}
