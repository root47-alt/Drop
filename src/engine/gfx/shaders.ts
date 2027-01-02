/** The programs of the graphics card. The names that begin with u are set in gfx.ts. */

// ------------------------------------------------------------------ one picture

/** uA and uB are the two rows of its matrix, uUv the part of the texture that is shown. */
export const PICTURE_CORNERS = `#version 300 es
in vec2 aPos;
in vec2 aUv;
uniform vec3 uA, uB;
uniform vec2 uRes;
uniform vec4 uUv;
uniform float uFlip;
out vec2 vUv;

void main() {
  vec2 onStage = vec2(dot(uA, vec3(aPos, 1.)), dot(uB, vec3(aPos, 1.)));
  vec2 onScreen = onStage / uRes * 2. - 1.;
  vUv = mix(uUv.xy, uUv.zw, aUv);
  gl_Position = vec4(onScreen.x, onScreen.y * uFlip, 0., 1.);
}`;

export const PICTURE = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
uniform sampler2D uTex;
uniform vec4 uTint;    // rgb: multiplied with the picture, a: how much of it can be seen
uniform vec3 uGlow;    // added inside of its shape
uniform vec4 uFlat;    // rgb: one colour instead of the picture, a: how much of it
uniform float uVivid;
uniform vec2 uTexel;   // one pixel of the picture
uniform vec4 uRimD[3]; // light from behind: where it comes from (xy, in pixels), how strong, and 1 if only hard edges shine
uniform vec3 uRimC[3];

// The pale green of hair and wings has a little less blue than the rest, and gold a lot less: gold is left alone.
vec3 livelier(vec4 t) {
  float green = max(0., min(t.r, t.g) - t.b);
  green = min(green, .16) * (1. - smoothstep(.18, .3, green));
  float pink = max(0., t.r - t.g);
  vec3 change = uVivid > 0.
    ? green * vec3(-1.3, .04, -.26) + pink * vec3(.04, -.16, -.03)
    : green * vec3(-.1, -.28, .78) + pink * vec3(-.08, .42, .32);
  return clamp(t.rgb + abs(uVivid) * change, vec3(0.), vec3(t.a));
}

// An edge shines where the picture is empty a few steps toward the light.
float edge(vec2 way, float here, bool onlyHard) {
  float there = texture(uTex, vUv + way).a + texture(uTex, vUv + way * .66).a + texture(uTex, vUv + way * .33).a;
  return onlyHard ? smoothstep(.24, .6, here - there / 3.) : 1. - there / 3.;
}

void main() {
  vec4 t = texture(uTex, vUv);
  if (t.a < .003) discard;
  if (uVivid != 0.) t.rgb = livelier(t);
  vec3 c = t.rgb * uTint.rgb + uGlow * t.a;
  c = mix(c, uFlat.rgb * t.a, uFlat.a);
  // Light from behind comes last, so the edge of a shape can still be seen in the dark.
  for (int i = 0; i < 3; i++) {
    vec4 rim = uRimD[i];
    if (rim.z > 0.) c += uRimC[i] * rim.z * t.a * edge(rim.xy * uTexel, t.a, rim.w > 0.);
  }
  o = vec4(c, t.a) * uTint.a;
}`;

// ------------------------------------------------------------------ the whole screen

export const SCREEN_CORNERS = `#version 300 es
in vec2 aPos;
out vec2 vUv;

void main() {
  vUv = aPos * .5 + .5;
  gl_Position = vec4(aPos, 0., 1.);
}`;

/** A smaller copy. The first one keeps only what is brighter than uAt. */
export const SMALLER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
uniform sampler2D uTex;
uniform vec2 uPx;
uniform float uAt;

void main() {
  vec3 sum = vec3(0.);
  for (int i = 0; i < 4; i++) {
    vec2 corner = vec2(float(i & 1), float(i >> 1)) * 2. - 1.;
    vec3 c = texture(uTex, vUv + corner * uPx).rgb;
    if (uAt > 0.) c *= smoothstep(uAt, uAt + .06, max(c.r, max(c.g, c.b)));
    sum += c;
  }
  o = vec4(sum * .25, 1.);
}`;

/** In one direction at a time: uPx is one pixel to the right, and then one pixel down. */
export const BLUR = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
uniform sampler2D uTex;
uniform vec2 uPx;

vec3 both(float far) {
  return texture(uTex, vUv + uPx * far).rgb + texture(uTex, vUv - uPx * far).rgb;
}

void main() {
  o = vec4(texture(uTex, vUv).rgb * .227 + both(1.385) * .316 + both(3.231) * .0703, 1.);
}`;

/** Everything in post.ts, in this order. */
export const FINISH = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
uniform sampler2D uTex, uB0, uB1, uB2; // the scene, and three blurred copies of its brightest places
uniform float uT;                      // seconds
uniform float uBloom, uVig, uGrain, uPaper, uAb, uExp, uSat, uFlashK, uFade, uLids, uWave;
uniform vec3 uVigC, uTintC, uFlash, uFadeC;
uniform vec3 uZoom;                    // how large, and the point that stays where it is

float chance(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float cloud(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  float top = mix(chance(i), chance(i + vec2(1, 0)), f.x);
  float low = mix(chance(i + vec2(0, 1)), chance(i + vec2(1, 1)), f.x);
  return mix(top, low, f.y);
}

vec3 scene(vec2 uv) {
  if (uAb <= 0.) return texture(uTex, uv).rgb;
  vec2 q = uv - .5;
  vec2 drift = q * dot(q, q) * uAb * .12;
  return vec3(texture(uTex, uv + drift).r, texture(uTex, uv).g, texture(uTex, uv - drift).b);
}

vec3 withBloom(vec3 c, vec2 uv) {
  vec3 b = texture(uB0, uv).rgb * .5 + texture(uB1, uv).rgb * .7 + texture(uB2, uv).rgb * .8;
  b *= uBloom;
  return c + b - c * min(b, vec3(1.));
}

vec3 onPaper(vec3 c, vec2 at) {
  float p = cloud(at * .55) * .5 + cloud(at * vec2(.09, .31)) * .3 + cloud(at * .021) * .2;
  return c * (1. - uPaper * .16 * (p - .35)) + uPaper * .012 * (p - .5);
}

float eyelids() {
  float x = vUv.x - .5;
  float y = abs(vUv.y - .5) * 2. + x * x * .5;
  float edge = 1.15 - uLids * 1.15;
  return 1. - smoothstep(edge - .22 * uLids, edge, y);
}

void main() {
  vec2 uv = (vUv - uZoom.yz) / uZoom.x + uZoom.yz;
  if (uWave > 0.) uv += uWave * vec2(sin(uv.y * 7. + uT * 1.3) * .006, cos(uv.x * 6. + uT) * .008);
  vec3 c = withBloom(scene(uv), uv) * uExp;
  float grey = dot(c, vec3(.299, .587, .114));
  c = mix(vec3(grey), c, uSat) * uTintC;
  vec2 at = vec2(vUv.x, 1. - vUv.y) * vec2(1920., 1080.);
  c = onPaper(c, at);
  float corner = smoothstep(.32, .86, length((vUv - .5) * vec2(1.12, 1.)));
  c = mix(c, uVigC, corner * uVig);
  c += (chance(at + fract(uT * 7.13) * 91.) - .5) * uGrain;
  if (uLids > 0.) c *= eyelids();
  c = mix(c, uFlash, uFlashK);
  o = vec4(mix(c, uFadeC, uFade), 1.);
}`;
