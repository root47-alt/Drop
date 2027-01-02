/** The game always thinks in a stage of 1920 x 1080. This file fits that stage to any window and maps pointers back. */
export const W = 1920;
export const H = 1080;

export interface Pt {
  x: number;
  y: number;
}

/** A phone that is held upright: so much higher than wide. */
const UPRIGHT = 1.15;
/** So long a phone needs to tell its new size after it was turned. */
const TURNING_MS = 120;
/** The picture is never finer than twice the stage and never coarser than half of it. */
const FINEST = 2;
const COARSEST = 0.5;

export class Stage {
  readonly root = document.createElement('div');
  readonly canvas = document.createElement('canvas');
  readonly ui = document.createElement('div');
  scale = 1;
  /** Upright phones: the whole stage is turned a quarter so it fills the screen, even with rotation lock on. */
  turned = false;
  /** Multiplier for the sharpness of the canvas, lowered automatically on slow machines. */
  quality = 1;
  /** A new size emptied the canvas: draw once more, even in a pause. */
  empty = false;
  onResize: () => void = () => {};
  private left = 0;
  private top = 0;

  constructor(host: HTMLElement) {
    this.root.className = 'stage';
    this.canvas.className = 'stage-canvas';
    this.ui.className = 'stage-ui';
    this.root.append(this.canvas, this.ui);
    host.append(this.root);
    addEventListener('resize', () => this.fit());
    addEventListener('orientationchange', () => setTimeout(() => this.fit(), TURNING_MS));
    this.fit();
  }

  fit(): void {
    const width = Math.max(1, innerWidth);
    const height = Math.max(1, innerHeight);
    this.turned = matchMedia('(pointer: coarse)').matches && height > width * UPRIGHT;
    this.scale = this.turned ? Math.min(height / W, width / H) : Math.min(width / W, height / H);
    this.place(width, height);
    this.sharpen();
    this.onResize();
  }

  /** In the middle of the window. */
  private place(width: number, height: number): void {
    const wide = W * this.scale;
    const high = H * this.scale;
    this.left = (this.turned ? width + high : width - wide) / 2;
    this.top = (height - (this.turned ? wide : high)) / 2;
    const turn = this.turned ? 'rotate(90deg) ' : '';
    this.root.style.transform = `translate(${this.left}px, ${this.top}px) ${turn}scale(${this.scale})`;
  }

  /** The canvas gets as many pixels as the screen really has in that place. */
  private sharpen(): void {
    const { canvas, scale, quality } = this;
    const fine = scale * Math.min(devicePixelRatio || 1, 3);
    const sharpness = Math.min(FINEST, Math.max(COARSEST, fine)) * quality;
    const width = Math.round(W * sharpness);
    const height = Math.round(H * sharpness);
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    this.empty = true;
  }

  /** From a place in the window to a place on the stage. */
  map(x: number, y: number): Pt {
    const { left, top, scale } = this;
    if (this.turned) return { x: (y - top) / scale, y: (left - x) / scale };
    return { x: (x - left) / scale, y: (y - top) / scale };
  }
}
