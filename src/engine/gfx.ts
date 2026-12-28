import { H, W } from './stage.ts';

export type RGB = [number, number, number];
/** 2D affine matrix, same layout as canvas setTransform: [a b c d e f]. */
export type Mat = [number, number, number, number, number, number];
export const ident = (): Mat => [1, 0, 0, 1, 0, 0];
export const mul = (m: Mat, n: Mat): Mat => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
export const translate = (x: number, y: number): Mat => [1, 0, 0, 1, x, y];
export const scale = (x: number, y = x): Mat => [x, 0, 0, y, 0, 0];
export const rotate = (r: number): Mat => { const c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; };
/** Place something whose own pivot is (px, py): moves the pivot to (x, y), rotated and scaled around it. */
export const place = (x: number, y: number, r = 0, sx = 1, sy = sx, px = 0, py = 0): Mat => {
  const c = Math.cos(r), s = Math.sin(r), a = c * sx, b = s * sx, d = -s * sy, e = c * sy;
  return [a, b, d, e, x - (a * px + d * py), y - (b * px + e * py)];
};
export const apply = (m: Mat, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
export const invert = (m: Mat): Mat => {
  const d = m[0] * m[3] - m[1] * m[2] || 1e-9;
  return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d];
};

export interface Tex { t: WebGLTexture; w: number; h: number; src?: TexImageSource }
export type Blend = 'normal' | 'add' | 'multiply' | 'screen';
export interface Rim { x: number; y: number; color: RGB; k: number; /** Only hard edges shine. Where a picture fades out softly into the one below, there is no edge. */ hard?: boolean }
export interface Draw {
  alpha?: number;
  /** Multiplied with the picture. */
  tint?: RGB;
  /** How strong its green and its pink are: -1 nearly gone, 0 as painted, 1 fresh. Everything else in the picture stays as it is. */
  vivid?: number;
  /** Added inside the picture's shape (flashes, highlights). */
  glow?: RGB;
  blend?: Blend;
  /** Light from behind: brightens edges that face (x, y), in pixels of the texture. */
  rims?: Rim[];
  /** Darken downward: from stage y0 to y1, reaching factor k. */
  fall?: { y0: number; y1: number; k: number };
  /** Flat silhouette of this colour instead of the picture (0..1 mix). */
  flat?: { color: RGB; k: number };
  /** Part of the texture, in 0..1. */
  uv?: [number, number, number, number];
  /** Reveal wipe from the top (0 nothing, 1 everything), soft edge. */
  wipe?: number;
}

export interface Post {
  bloom: number; bloomAt: number; vignette: number; vignetteColor: RGB; grain: number; paper: number; aberration: number;
  exposure: number; saturation: number; tint: RGB; flash: RGB; flashK: number; fade: number; fadeColor: RGB; lids: number; wave: number; zoom: number; zx: number; zy: number;
}
export const defaultPost = (): Post => ({
  bloom: 0.5, bloomAt: 0.93, vignette: 0.5, vignetteColor: [0.03, 0.01, 0.05], grain: 0.05, paper: 0.35, aberration: 0, exposure: 1, saturation: 1,
  tint: [1, 1, 1], flash: [1, 1, 1], flashK: 0, fade: 0, fadeColor: [0.02, 0.01, 0.03], lids: 0, wave: 0, zoom: 1, zx: W / 2, zy: H / 2,
});

/** A grid that can be bent. `deform` moves every point of the picture (in picture pixels). */
export class Mesh {
  readonly base: Float32Array; readonly pos: Float32Array; readonly uv: Float32Array; readonly index: Uint16Array;
  constructor(readonly w: number, readonly h: number, readonly cols = 16, readonly rows = 16) {
    const n = (cols + 1) * (rows + 1); this.base = new Float32Array(n * 2); this.pos = new Float32Array(n * 2); this.uv = new Float32Array(n * 2);
    for (let j = 0, k = 0; j <= rows; j++) for (let i = 0; i <= cols; i++, k += 2) { this.uv[k] = i / cols; this.uv[k + 1] = j / rows; this.base[k] = (i / cols) * w; this.base[k + 1] = (j / rows) * h; }
    this.pos.set(this.base); this.index = new Uint16Array(cols * rows * 6);
    for (let j = 0, k = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1; this.index.set([a, b, c, b, d, c], k); k += 6; }
  }
  deform(fn: (x: number, y: number, out: { x: number; y: number }) => void): void {
    const o = { x: 0, y: 0 };
    for (let k = 0; k < this.base.length; k += 2) { o.x = this.base[k]; o.y = this.base[k + 1]; fn(o.x, o.y, o); this.pos[k] = o.x; this.pos[k + 1] = o.y; }
  }
}

const VS = `#version 300 es
in vec2 aPos; in vec2 aUv; uniform vec3 uA, uB; uniform vec2 uRes; uniform vec4 uUv; uniform float uFlip; out vec2 vUv; out vec2 vSt; out vec2 vQ;
void main(){ vec2 p = vec2(dot(uA, vec3(aPos, 1.)), dot(uB, vec3(aPos, 1.))); vSt = p; vQ = aUv; vUv = mix(uUv.xy, uUv.zw, aUv); vec2 c = p / uRes * 2. - 1.; gl_Position = vec4(c.x, c.y * uFlip, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 vUv; in vec2 vSt; in vec2 vQ; out vec4 o;
uniform sampler2D uTex; uniform vec4 uTint; uniform vec3 uGlow; uniform vec2 uTexel; uniform vec4 uRimD[3]; uniform vec3 uRimC[3]; uniform vec3 uFall; uniform vec4 uFlat; uniform float uWipe, uVivid;
void main(){
  vec4 t = texture(uTex, vUv); if (t.a < .003) discard;
  // The pale green of hair and wings has a little less blue than the rest, and gold a lot less: gold is left alone.
  if (uVivid != 0.) { float y = max(0., min(t.r, t.g) - t.b), k = max(0., t.r - t.g), v = abs(uVivid); y = min(y, .16) * (1. - smoothstep(.18, .3, y)); t.rgb = clamp(t.rgb + v * (uVivid > 0. ? y * vec3(-1.3, .04, -.26) + k * vec3(.04, -.16, -.03) : y * vec3(-.1, -.28, .78) + k * vec3(-.08, .42, .32)), vec3(0.), vec3(t.a)); }
  vec3 c = t.rgb * uTint.rgb;
  float f = smoothstep(uFall.x, uFall.y, vSt.y); c *= mix(1., uFall.z, f); c += uGlow * t.a; c = mix(c, uFlat.rgb * t.a, uFlat.a);
  // Light from behind comes last, so the edge of a shape can still be seen in the dark.
  for (int i = 0; i < 3; i++) if (uRimD[i].z > 0.) {
    vec2 d = uRimD[i].xy * uTexel; float a = 0.; a += texture(uTex, vUv + d).a; a += texture(uTex, vUv + d * .66).a; a += texture(uTex, vUv + d * .33).a;
    c += uRimC[i] * uRimD[i].z * t.a * (uRimD[i].w > 0. ? smoothstep(.24, .6, t.a - a / 3.) : 1. - a / 3.) * mix(1., uFall.z, f);
  }
  float w = uWipe >= 1. ? 1. : smoothstep(uWipe * 1.12, uWipe * 1.12 - .12, vQ.y);
  o = vec4(c, t.a) * uTint.a * w;
}`;
const PVS = `#version 300 es
in vec2 aPos; out vec2 vUv; void main(){ vUv = aPos * .5 + .5; gl_Position = vec4(aPos, 0., 1.); }`;
const DOWN = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx; uniform float uAt;
void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 d = vec2(float(i & 1), float(i >> 1)) * 2. - 1.; vec3 s = texture(uTex, vUv + d * uPx).rgb; if (uAt > 0.) { float l = max(s.r, max(s.g, s.b)); s *= smoothstep(uAt, uAt + .06, l); } c += s; } o = vec4(c * .25, 1.); }`;
const BLUR = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx;
void main(){ vec3 c = texture(uTex, vUv).rgb * .227; c += (texture(uTex, vUv + uPx * 1.385).rgb + texture(uTex, vUv - uPx * 1.385).rgb) * .316; c += (texture(uTex, vUv + uPx * 3.231).rgb + texture(uTex, vUv - uPx * 3.231).rgb) * .0703; o = vec4(c, 1.); }`;
const POST = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uTex, uB0, uB1, uB2; uniform float uT;
uniform float uBloom, uVig, uGrain, uPaper, uAb, uExp, uSat, uFlashK, uFade, uLids, uWave; uniform vec3 uVigC, uTintC, uFlash, uFadeC; uniform vec3 uZoom;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 uv = (vUv - uZoom.yz) / uZoom.x + uZoom.yz;
  if (uWave > 0.) uv += uWave * vec2(sin(uv.y * 7. + uT * 1.3) * .006, cos(uv.x * 6. + uT) * .008);
  vec2 q = uv - .5; vec3 c;
  if (uAb > 0.) { vec2 d = q * dot(q, q) * uAb * .12; c = vec3(texture(uTex, uv + d).r, texture(uTex, uv).g, texture(uTex, uv - d).b); } else c = texture(uTex, uv).rgb;
  vec3 b = texture(uB0, uv).rgb * .5 + texture(uB1, uv).rgb * .7 + texture(uB2, uv).rgb * .8; b *= uBloom; c = c + b - c * min(b, vec3(1.));
  c *= uExp; float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, uSat) * uTintC;
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1920., 1080.);
  float p = n(s * .55) * .5 + n(s * vec2(.09, .31)) * .3 + n(s * .021) * .2; c *= 1. - uPaper * .16 * (p - .35); c += uPaper * .012 * (p - .5);
  float v = smoothstep(.32, .86, length((vUv - .5) * vec2(1.12, 1.))); c = mix(c, uVigC, v * uVig);
  c += (h(s + fract(uT * 7.13) * 91.) - .5) * uGrain;
  if (uLids > 0.) { float y = abs(vUv.y - .5) * 2. + (vUv.x - .5) * (vUv.x - .5) * .5; float e = 1.15 - uLids * 1.15; c *= 1. - smoothstep(e - .22 * uLids, e, y); }
  c = mix(c, uFlash, uFlashK); c = mix(c, uFadeC, uFade); o = vec4(c, 1.);
}`;

interface Prog { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }
interface Target { fb: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number }

export class Gfx {
  readonly gl: WebGL2RenderingContext;
  post = defaultPost();
  time = 0;
  private main!: Prog; private down!: Prog; private blur!: Prog; private fin!: Prog;
  private quadMesh = new Mesh(1, 1, 1, 1);
  private vb!: WebGLBuffer; private ub!: WebGLBuffer; private ib!: WebGLBuffer; private vao!: WebGLVertexArrayObject; private tri!: WebGLVertexArrayObject;
  private scene!: Target; private mips: [Target, Target][] = [];
  /** Two by two white pixels, for flat colours. */ white!: Tex;
  private blend: Blend | '' = '';
  private rw = 0; private rh = 0;
  /** Set when the browser drops the context; the owner reloads textures. */
  onRestore: () => void = () => {};

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) throw new Error('webgl2');
    this.gl = gl; this.init();
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { this.init(); this.rw = 0; this.onRestore(); });
  }

  private init(): void {
    const gl = this.gl;
    this.main = this.program(VS, FS); this.down = this.program(PVS, DOWN); this.blur = this.program(PVS, BLUR); this.fin = this.program(PVS, POST);
    this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao);
    this.vb = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.ub = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.ub); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    this.ib = gl.createBuffer()!; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib);
    this.tri = gl.createVertexArray()!; gl.bindVertexArray(this.tri); const t = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, t);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.enable(gl.BLEND); this.blend = '';
    const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); this.white = this.tex(c);
  }
  private program(vs: string, fs: string): Prog {
    const gl = this.gl, p = gl.createProgram()!;
    for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) { const sh = gl.createShader(k)!; gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader'); gl.attachShader(p, sh); }
    gl.bindAttribLocation(p, 0, 'aPos'); gl.bindAttribLocation(p, 1, 'aUv'); gl.linkProgram(p);
    const u: Prog['u'] = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) ?? 0;
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i)!.name; u[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
    return { p, u };
  }

  /** Upload a picture. Canvases can be refreshed later with `update`. */
  tex(src: TexImageSource & { width: number; height: number }, keep = false): Tex {
    const t = this.gl.createTexture()!; const r: Tex = { t, w: src.width, h: src.height, src: keep ? src : undefined }; this.update(r, src); return r;
  }
  update(t: Tex, src: TexImageSource): void {
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  free(t: Tex): void { this.gl.deleteTexture(t.t); }

  private target(w: number, h: number): Target {
    const gl = this.gl, tex = gl.createTexture()!, fb = gl.createFramebuffer()!; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return { fb, tex, w, h };
  }
  private resize(): void {
    const w = this.canvas.width, h = this.canvas.height; if (w === this.rw && h === this.rh) return;
    const gl = this.gl; if (this.rw) for (const t of [this.scene, ...this.mips.flat()]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
    this.rw = w; this.rh = h; this.scene = this.target(w, h); this.mips = [];
    let a = Math.max(2, w >> 2), b = Math.max(2, h >> 2); for (let i = 0; i < 3; i++) { this.mips.push([this.target(a, b), this.target(a, b)]); a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); }
  }

  begin(clear: RGB = [0.03, 0.015, 0.05]): void {
    this.resize(); const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.fb); gl.viewport(0, 0, this.rw, this.rh); gl.clearColor(...clear, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.main.p); gl.bindVertexArray(this.vao); gl.uniform2f(this.main.u.uRes, W, H); gl.uniform1f(this.main.u.uFlip, -1); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(this.main.u.uTex, 0); this.blend = '';
  }
  private setBlend(b: Blend): void {
    if (b === this.blend) return; this.blend = b; const gl = this.gl;
    if (b === 'add') gl.blendFunc(gl.ONE, gl.ONE); else if (b === 'multiply') gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA); else if (b === 'screen') gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  /** Draw a picture (w x h of its texture unless m scales it). */
  sprite(t: Tex, m: Mat, o: Draw = {}): void { this.mesh(t, this.quadMesh, [m[0] * t.w, m[1] * t.w, m[2] * t.h, m[3] * t.h, m[4], m[5]], o); }
  mesh(t: Tex, g: Mesh, m: Mat, o: Draw = {}): void {
    const alpha = o.alpha ?? 1; if (alpha <= 0.002) return;
    const gl = this.gl, u = this.main.u; this.setBlend(o.blend ?? 'normal'); gl.bindTexture(gl.TEXTURE_2D, t.t);
    gl.uniform3f(u.uA, m[0], m[2], m[4]); gl.uniform3f(u.uB, m[1], m[3], m[5]); const v = o.uv ?? [0, 0, 1, 1]; gl.uniform4f(u.uUv, v[0], v[1], v[2], v[3]);
    const c = o.tint ?? [1, 1, 1]; gl.uniform4f(u.uTint, c[0], c[1], c[2], alpha); const l = o.glow ?? [0, 0, 0]; gl.uniform3f(u.uGlow, l[0], l[1], l[2]); gl.uniform2f(u.uTexel, 1 / t.w, 1 / t.h);
    const rd = new Float32Array(12), rc = new Float32Array(9); (o.rims ?? []).slice(0, 3).forEach((r, i) => { rd.set([r.x, r.y, r.k, r.hard ? 1 : 0], i * 4); rc.set(r.color, i * 3); }); gl.uniform4fv(u.uRimD, rd); gl.uniform3fv(u.uRimC, rc);
    const f = o.fall; gl.uniform3f(u.uFall, f ? f.y0 : 1e6, f ? f.y1 : 2e6, f ? f.k : 1); const s = o.flat; gl.uniform4f(u.uFlat, s?.color[0] ?? 0, s?.color[1] ?? 0, s?.color[2] ?? 0, s?.k ?? 0); gl.uniform1f(u.uWipe, o.wipe ?? 1); gl.uniform1f(u.uVivid, o.vivid ?? 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, g.pos, gl.STREAM_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, this.ub); gl.bufferData(gl.ARRAY_BUFFER, g.uv, gl.STREAM_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.index, gl.STREAM_DRAW); gl.drawElements(gl.TRIANGLES, g.index.length, gl.UNSIGNED_SHORT, 0);
  }
  rect(x: number, y: number, w: number, h: number, color: RGB, alpha = 1, blend: Blend = 'normal'): void { this.sprite(this.white, [w / 2, 0, 0, h / 2, x, y], { tint: color, alpha, blend }); }

  /** Bloom, paper, vignette, grain and out to the screen. */
  end(): void {
    const gl = this.gl, p = this.post; gl.bindVertexArray(this.tri); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0);
    let src = this.scene.tex, sw = this.rw, sh = this.rh;
    if (p.bloom > 0) this.mips.forEach(([a, b], i) => {
      gl.useProgram(this.down.p); gl.viewport(0, 0, a.w, a.h); gl.bindFramebuffer(gl.FRAMEBUFFER, a.fb); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1i(this.down.u.uTex, 0); gl.uniform2f(this.down.u.uPx, 1 / sw, 1 / sh); gl.uniform1f(this.down.u.uAt, i ? 0 : p.bloomAt); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(this.blur.p); gl.uniform1i(this.blur.u.uTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb); gl.bindTexture(gl.TEXTURE_2D, a.tex); gl.uniform2f(this.blur.u.uPx, 1 / a.w, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, a.fb); gl.bindTexture(gl.TEXTURE_2D, b.tex); gl.uniform2f(this.blur.u.uPx, 0, 1 / a.h); gl.drawArrays(gl.TRIANGLES, 0, 3);
      src = a.tex; sw = a.w; sh = a.h;
    });
    const f = this.fin.u; gl.useProgram(this.fin.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.rw, this.rh);
    [this.scene.tex, ...this.mips.map((m) => m[0].tex)].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i([f.uTex, f.uB0, f.uB1, f.uB2][i], i); });
    gl.uniform1f(f.uT, this.time % 1000); gl.uniform1f(f.uBloom, p.bloom); gl.uniform1f(f.uVig, p.vignette); gl.uniform1f(f.uGrain, p.grain); gl.uniform1f(f.uPaper, p.paper); gl.uniform1f(f.uAb, p.aberration); gl.uniform1f(f.uExp, p.exposure); gl.uniform1f(f.uSat, p.saturation);
    gl.uniform1f(f.uFlashK, p.flashK); gl.uniform1f(f.uFade, p.fade); gl.uniform1f(f.uLids, p.lids); gl.uniform1f(f.uWave, p.wave); gl.uniform3f(f.uVigC, ...p.vignetteColor); gl.uniform3f(f.uTintC, ...p.tint); gl.uniform3f(f.uFlash, ...p.flash); gl.uniform3f(f.uFadeC, ...p.fadeColor);
    gl.uniform3f(f.uZoom, p.zoom, p.zx / W, 1 - p.zy / H); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(null);
  }
}
