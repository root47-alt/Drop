/** Draws the picture: every sprite onto the scene, and then the scene through a darkroom (bloom, paper, grain) onto the screen. */
import type { Mat } from './gfx/matrix.ts';
import { Mesh } from './gfx/mesh.ts';
import { defaultPost, type RGB } from './gfx/post.ts';
import { BLUR, FINISH, PICTURE, PICTURE_CORNERS, SCREEN_CORNERS, SMALLER } from './gfx/shaders.ts';
import { H, W } from './stage.ts';

export * from './gfx/matrix.ts';
export * from './gfx/mesh.ts';
export * from './gfx/post.ts';

export interface Tex {
  t: WebGLTexture;
  w: number;
  h: number;
  src?: TexImageSource;
}
export type Blend = 'normal' | 'add' | 'multiply' | 'screen';

export interface Rim {
  /** Where the light comes from, in pixels of the texture. */
  x: number;
  y: number;
  color: RGB;
  k: number;
  /** Only hard edges shine. Where a picture fades out softly into the one below, there is no edge. */
  hard?: boolean;
}

export interface Draw {
  alpha?: number;
  /** Multiplied with the picture. */
  tint?: RGB;
  /** How strong its green and its pink are: -1 nearly gone, 0 as painted, 1 fresh. Everything else in the picture stays as it is. */
  vivid?: number;
  /** Added inside the picture's shape (flashes, highlights). */
  glow?: RGB;
  blend?: Blend;
  /** Light from behind: brightens the edges that face it. */
  rims?: readonly Rim[];
  /** Flat silhouette of this colour instead of the picture (0..1 mix). */
  flat?: { color: RGB; k: number };
  /** Part of the texture, in 0..1. */
  uv?: readonly [number, number, number, number];
}

interface Program {
  program: WebGLProgram;
  /** Where its uniforms are, by name. */
  at: Record<string, WebGLUniformLocation | null>;
}
/** Something to draw on that is not the screen. */
interface Target {
  buffer: WebGLFramebuffer;
  tex: WebGLTexture;
  w: number;
  h: number;
}

/** As many lights from behind as the program has places for. */
const MOST_RIMS = 3;
/** What is fainter than this is not worth a call. */
const FAINTEST = 0.002;
/** So many copies of the scene, each half as large as the one before, make the bloom. */
const COPIES = 3;
/** Room for a big triangle that covers the whole screen. */
const SCREEN = new Float32Array([-1, -1, 3, -1, -1, 3]);

const WHOLE = [0, 0, 1, 1] as const;
const WHITE: RGB = [1, 1, 1];
const BLACK: RGB = [0, 0, 0];

export class Gfx {
  readonly gl: WebGL2RenderingContext;
  post = defaultPost();
  /** Seconds, for the grain and the sway. */
  time = 0;
  /** Two by two white pixels, for flat colours. */
  white!: Tex;
  /** Set when the browser drops the context; the owner reloads textures. */
  onRestore: () => void = () => {};

  private picture!: Program;
  private smaller!: Program;
  private blur!: Program;
  private finish!: Program;

  private readonly quad = new Mesh(1, 1, 1, 1);
  private corners!: WebGLBuffer;
  private cornersOnTex!: WebGLBuffer;
  private triangles!: WebGLBuffer;
  private ofPictures!: WebGLVertexArrayObject;
  private ofTheScreen!: WebGLVertexArrayObject;

  private scene!: Target;
  /** The copies for the bloom. Each one has a second sheet, because it is blurred in two steps. */
  private copies: [Target, Target][] = [];
  private blend: Blend | '' = '';
  private width = 0;
  private height = 0;

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (!gl) throw new Error('webgl2');
    this.gl = gl;
    this.init();
    canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => {
      this.init();
      this.width = 0;
      this.onRestore();
    });
  }

  // ---------------------------------------------------------------- what the card needs to know

  private init(): void {
    const { gl } = this;
    this.picture = this.program(PICTURE_CORNERS, PICTURE);
    this.smaller = this.program(SCREEN_CORNERS, SMALLER);
    this.blur = this.program(SCREEN_CORNERS, BLUR);
    this.finish = this.program(SCREEN_CORNERS, FINISH);

    this.ofPictures = this.vertexArray();
    this.corners = this.pointsFor(0);
    this.cornersOnTex = this.pointsFor(1);
    this.triangles = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.triangles);

    this.ofTheScreen = this.vertexArray();
    this.pointsFor(0);
    gl.bufferData(gl.ARRAY_BUFFER, SCREEN, gl.STATIC_DRAW);

    gl.enable(gl.BLEND);
    this.blend = '';
    this.white = this.tex(whitePixels());
  }

  private vertexArray(): WebGLVertexArrayObject {
    const { gl } = this;
    const array = gl.createVertexArray()!;
    gl.bindVertexArray(array);
    return array;
  }

  /** A list of points that the program reads as its first or second attribute. */
  private pointsFor(attribute: number): WebGLBuffer {
    const { gl } = this;
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
    return buffer;
  }

  private program(corners: string, colours: string): Program {
    const { gl } = this;
    const program = gl.createProgram()!;
    gl.attachShader(program, this.shader(gl.VERTEX_SHADER, corners));
    gl.attachShader(program, this.shader(gl.FRAGMENT_SHADER, colours));
    gl.bindAttribLocation(program, 0, 'aPos');
    gl.bindAttribLocation(program, 1, 'aUv');
    gl.linkProgram(program);
    const at: Program['at'] = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) ?? 0;
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(program, i)!;
      at[name.replace('[0]', '')] = gl.getUniformLocation(program, name);
    }
    return { program, at };
  }

  private shader(kind: number, source: string): WebGLShader {
    const { gl } = this;
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost())
      throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
    return shader;
  }

  // ---------------------------------------------------------------- pictures

  /** Uploads a picture. Canvases can be refreshed later with `update`. */
  tex(src: TexImageSource & { width: number; height: number }, keep = false): Tex {
    const tex: Tex = {
      t: this.gl.createTexture()!,
      w: src.width,
      h: src.height,
      src: keep ? src : undefined,
    };
    this.update(tex, src);
    return tex;
  }

  update({ t }: Tex, src: TexImageSource): void {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    this.dontRepeat();
  }

  free({ t }: Tex): void {
    this.gl.deleteTexture(t);
  }

  private dontRepeat(): void {
    const { gl } = this;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  // ---------------------------------------------------------------- what is drawn on

  private target(w: number, h: number): Target {
    const { gl } = this;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.dontRepeat();
    const buffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { buffer, tex, w, h };
  }

  /** New sheets, if the canvas has another size than before. */
  private resize(): void {
    const { width, height } = this.canvas;
    if (width === this.width && height === this.height) return;
    if (this.width) for (const old of [this.scene, ...this.copies.flat()]) this.throwAway(old);
    this.width = width;
    this.height = height;
    this.scene = this.target(width, height);
    this.copies = Array.from({ length: COPIES }, (_, i) => {
      const w = Math.max(2, width >> (i + 2));
      const h = Math.max(2, height >> (i + 2));
      return [this.target(w, h), this.target(w, h)];
    });
  }

  private throwAway({ tex, buffer }: Target): void {
    this.gl.deleteTexture(tex);
    this.gl.deleteFramebuffer(buffer);
  }

  // ---------------------------------------------------------------- a new picture of the stage

  begin(clear: RGB = [0.03, 0.015, 0.05]): void {
    this.resize();
    const { gl, picture } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.buffer);
    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(...clear, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(picture.program);
    gl.bindVertexArray(this.ofPictures);
    gl.uniform2f(picture.at.uRes, W, H);
    gl.uniform1f(picture.at.uFlip, -1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(picture.at.uTex, 0);
    this.blend = '';
  }

  /** Draws a picture as large as its texture is, unless the matrix scales it. */
  sprite(tex: Tex, [a, b, c, d, e, f]: Mat, how: Draw = {}): void {
    const { w, h } = tex;
    this.mesh(tex, this.quad, [a * w, b * w, c * h, d * h, e, f], how);
  }

  mesh(tex: Tex, mesh: Mesh, [a, b, c, d, e, f]: Mat, how: Draw = {}): void {
    const { alpha = 1, blend = 'normal', uv = WHOLE, tint = WHITE, glow = BLACK, vivid = 0, flat } = how;
    if (alpha <= FAINTEST) return;
    const { gl } = this;
    const { at } = this.picture;
    this.setBlend(blend);
    gl.bindTexture(gl.TEXTURE_2D, tex.t);
    gl.uniform3f(at.uA, a, c, e);
    gl.uniform3f(at.uB, b, d, f);
    gl.uniform4f(at.uUv, ...uv);
    gl.uniform4f(at.uTint, ...tint, alpha);
    gl.uniform3f(at.uGlow, ...glow);
    gl.uniform2f(at.uTexel, 1 / tex.w, 1 / tex.h);
    gl.uniform4f(at.uFlat, ...(flat?.color ?? BLACK), flat?.k ?? 0);
    gl.uniform1f(at.uVivid, vivid);
    this.lightFromBehind(how.rims ?? []);
    this.drawTriangles(mesh);
  }

  private lightFromBehind(rims: readonly Rim[]): void {
    const from = new Float32Array(MOST_RIMS * 4);
    const colours = new Float32Array(MOST_RIMS * 3);
    rims.slice(0, MOST_RIMS).forEach(({ x, y, k, hard, color }, i) => {
      from.set([x, y, k, hard ? 1 : 0], i * 4);
      colours.set(color, i * 3);
    });
    this.gl.uniform4fv(this.picture.at.uRimD, from);
    this.gl.uniform3fv(this.picture.at.uRimC, colours);
  }

  private drawTriangles({ pos, uv, index }: Mesh): void {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.corners);
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STREAM_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cornersOnTex);
    gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STREAM_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.triangles);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STREAM_DRAW);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
  }

  private setBlend(blend: Blend): void {
    if (blend === this.blend) return;
    this.blend = blend;
    const { gl } = this;
    if (blend === 'add') gl.blendFunc(gl.ONE, gl.ONE);
    else if (blend === 'multiply') gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA);
    else if (blend === 'screen') gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // ---------------------------------------------------------------- the darkroom

  /** Everything is drawn: bloom, paper, grain, and out to the screen. */
  end(): void {
    const { gl } = this;
    gl.bindVertexArray(this.ofTheScreen);
    gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0);
    if (this.post.bloom > 0) this.copyTheLight();
    this.develop();
    gl.enable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(null);
  }

  /** Smaller and smaller copies of the brightest places, each of them blurred. */
  private copyTheLight(): void {
    let from = this.scene;
    for (const [copy, second] of this.copies) {
      const isFirst = from === this.scene;
      this.gl.viewport(0, 0, copy.w, copy.h);
      this.print(this.smaller, from, copy, [1 / from.w, 1 / from.h], isFirst ? this.post.bloomAt : 0);
      this.print(this.blur, copy, second, [1 / copy.w, 0]);
      this.print(this.blur, second, copy, [0, 1 / copy.h]);
      from = copy;
    }
  }

  private print({ program, at }: Program, from: Target, to: Target, step: [number, number], above = 0): void {
    const { gl } = this;
    gl.useProgram(program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.buffer);
    gl.bindTexture(gl.TEXTURE_2D, from.tex);
    gl.uniform1i(at.uTex, 0);
    gl.uniform2f(at.uPx, ...step);
    if (at.uAt) gl.uniform1f(at.uAt, above);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private develop(): void {
    const { gl, post } = this;
    const { program, at } = this.finish;
    gl.useProgram(program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    const sheets = [this.scene, ...this.copies.map(([copy]) => copy)];
    const names = [at.uTex, at.uB0, at.uB1, at.uB2];
    sheets.forEach(({ tex }, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(names[i], i);
    });
    gl.uniform1f(at.uT, this.time % 1000);
    gl.uniform1f(at.uBloom, post.bloom);
    gl.uniform1f(at.uVig, post.vignette);
    gl.uniform3f(at.uVigC, ...post.vignetteColor);
    gl.uniform1f(at.uGrain, post.grain);
    gl.uniform1f(at.uPaper, post.paper);
    gl.uniform1f(at.uAb, post.aberration);
    gl.uniform1f(at.uExp, post.exposure);
    gl.uniform1f(at.uSat, post.saturation);
    gl.uniform3f(at.uTintC, ...post.tint);
    gl.uniform1f(at.uFlashK, post.flashK);
    gl.uniform3f(at.uFlash, ...post.flash);
    gl.uniform1f(at.uFade, post.fade);
    gl.uniform3f(at.uFadeC, ...post.fadeColor);
    gl.uniform1f(at.uLids, post.lids);
    gl.uniform1f(at.uWave, post.wave);
    gl.uniform3f(at.uZoom, post.zoom, post.zx / W, 1 - post.zy / H);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

function whitePixels(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 2;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#fff';
  pen.fillRect(0, 0, 2, 2);
  return canvas;
}
