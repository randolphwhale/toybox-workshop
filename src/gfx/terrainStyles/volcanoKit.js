// Shared by the volcano designs: paintings whose bumps are also in the model, glowing cracks, flat facets, and small helpers.
// A field is one square of rock, `size` metres wide, that repeats: at(u, v) -> { c: [r, g, b], a: 0..1, d: metres it lies back }. Its colours become a painting and its
// depths a relief (relief.js), both laid by the wall's own metres, so a painted joint always lies in a real one.
import * as THREE from 'three';
import { relief } from './relief.js';
import { rng } from '../terrainPaint.js';
import { blend, rgb, smooth, soft, mix, clamp } from './desertKit.js';
export { blend, rgb, smooth, soft, mix, clamp };

// Uneven cells that repeat, every other row pushed along so that no grid shows: at(u, v) -> { id, edge, x, y, cx, cy } in cells. round > 0 gives soft corners. Looks one cell each way, so keep jitter under 0.75
export function stonesAt(nx, ny, seed, jitter = 0.7, round = 0) {
  const R = rng(seed), P = Float32Array.from({ length: nx * ny * 2 }, (_, k) => 0.5 + (R() - 0.5) * jitter * 0.86 + (k & 1 ? 0 : (Math.floor(k / 2 / nx) & 1 ? 0.2 : -0.2))), N = new Float32Array(18);
  return (u, v) => {
    const x = (((u % 1) + 1) % 1) * nx, y = (((v % 1) + 1) % 1) * ny, i = Math.floor(x), j = Math.floor(y); let best = 1e9, bx = 0, by = 0, id = 0, q = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const k = ((i + a + nx) % nx) + nx * ((j + b + ny) % ny), dx = i + a + P[k * 2] - x, dy = j + b + P[k * 2 + 1] - y, d = dx * dx + dy * dy; N[q++] = dx; N[q++] = dy; if (d < best) { best = d; bx = dx; by = dy; id = k; } }
    let edge = 9, sum = 0; for (q = 0; q < 18; q += 2) { const ex = N[q] - bx, ey = N[q + 1] - by, l = ex * ex + ey * ey; if (l < 1e-6) continue; const d = ((N[q] + bx) * ex + (N[q + 1] + by) * ey) / 2 / Math.sqrt(l); if (d < edge) edge = d; if (round && d < 1) sum += Math.exp(-d / round); }
    return { id, edge: round && sum > 0 ? -round * Math.log(sum) : edge, x: -bx, y: -by };
  };
}
export const tones = (n, seed) => { const R = rng(seed); return Array.from({ length: n }, () => R()); };

// the field as a texture, made when it is first drawn
const made = new Map();
function texture(key, at, px) {
  return { get value() { let t = made.get(key); if (t) return t; const D = new Uint8Array(px * px * 4);
    for (let y = 0, k = 0; y < px; y++) for (let x = 0; x < px; x++, k += 4) { const { c, a = 0 } = at((x + 0.5) / px, (y + 0.5) / px); for (let i = 0; i < 3; i++) D[k + i] = Math.min(255, Math.max(0, c[i])); D[k + 3] = Math.min(255, Math.max(0, a * 255)); }
    t = new THREE.DataTexture(D, px, px); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; made.set(key, t); return t; } };
}
// The painting laid over a plain ground of colour `base` (paint: of terrainMaterial). on: 'cover' runs over the lip with the ground's own coordinates, 'wall' goes by the metres
// along each wall, as the relief does. then: more glsl; there `t` is the painting's texel, `c` the colour so far and `vkHot` (0..1) how much a place shines by itself. runs: true for a painting that runs one way: level faces, which cut across it, then show soft plain patches.
export function laid({ key, at, size, px = 1024, base, on = 'cover', then = '', runs = false }) {
  const S = size.toFixed(2);
  return { key: 'vk' + key + on + (runs ? 'r' : ''), uniforms: { vkMap: texture(key, at, px), vkBase: { value: new THREE.Color(base) } }, glsl: /* glsl */`
uniform sampler2D vkMap; uniform vec3 vkBase; float vkHot = 0.0; vec3 vkFire = vec3(0.0);
vec4 vkSides(vec3 p, vec3 n){ vec3 q = p / ${S}, w = abs(n); vec2 X = dFdx(q.zy), Y = dFdy(q.zy); // each way a face can point, with a narrow mix between two
  w = smoothstep(-0.09, 0.09, vec3(w.x - max(w.y, w.z), w.y - max(w.x, w.z), w.z - max(w.x, w.y))) + 1e-4; w /= w.x + w.y + w.z;
  vec4 t = ${runs ? 'vec4(vkBase * (0.94 + 0.12 * smoothstep(0.2, 0.8, tbN(p * 0.9 + 5.0))), 0.0)' : 'textureGrad(vkMap, q.xz, dFdx(q.xz), dFdy(q.xz))'} * w.y; t += textureGrad(vkMap, q.zy + vec2(0.37, 0.0), X, Y) * w.x; t += textureGrad(vkMap, q.xy, dFdx(q.xy), dFdy(q.xy)) * w.z; return t; }
vec3 vkLay(vec3 p, vec3 n, vec3 c, vec2 uv){
#if ${on === 'cover' ? 1 : 0} && !defined(TB_TRI)
  vec4 t = texture2D(vkMap, uv * 4.0 / ${S});
#else
  vec4 t = vkSides(p, n);
#endif
  c *= t.rgb / vkBase; ${then}
  return c; }
#define tbPaint(P, N, C) vkLay(P, N, C, vMapUv)` };
}
// ... and its bumps. deep: how much of the field's depth the wall takes
export const bumps = ({ at, size, step = 0.3, rise = step, mean = 0.12, reach = 0.6, deep = 1 }) => relief({ along: step, up: rise, reach, mean, depth: (t, h, side) => deep * at(t / size + (side ? 0.0 : 0.37) * 1, h / size).d });

// Cracks that glow in some stretches and are cold in others. a = how near the middle of a crack (0..1)
export const HOT = ({ lo = 0.42, hi = 0.62, freq = 0.17, ramp = ['0.55, 0.035, 0.010', '1.0, 0.17, 0.015', '1.0, 0.38, 0.045'] } = {}) => /* glsl */`
  { float g = smoothstep(${lo.toFixed(2)}, ${hi.toFixed(2)}, 0.62 * tbN(vTbW * ${freq.toFixed(3)} + 11.0) + 0.38 * tbN(vTbW * ${(freq * 3.7).toFixed(3)} + 3.0)), h = t.a * g;
    vec3 fire = mix(mix(vec3(${ramp[0]}), vec3(${ramp[1]}), smoothstep(0.15, 0.5, h)), vec3(${ramp[2]}), smoothstep(0.5, 0.95, h));
    c += vec3(0.20, 0.035, 0.004) * smoothstep(0.0, 0.3, h); vkHot = smoothstep(0.16, 0.42, h); vkFire = fire; c = mix(c, fire, vkHot); }`;
// The light on it: what glows keeps its own colour in any light, and whatever colour a maker gives the rock. shine: a soft light at glancing angles
export const EMBER = (key, { shine = 0, sky = '0.5, 0.6, 0.8', lift = 0 } = {}) => ({ key: 'vkEmber' + key, glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float f = 1.0 - facing; lit = max(lit, c * ${lift.toFixed(2)}); lit += vec3(${sky}) * f * f * ${shine.toFixed(2)} * min(1.0, dot(lit, vec3(1.0)) * 2.0); return mix(lit, vkFire * 1.25, vkHot); }` });

// What a maker's colour for the rock leaves alone (moss in the joints): then: KEEP notes its colour where the painting's a says so, finish: KEPT puts it back
export const KEEP = 'vkFire = c; vkHot = t.a;', KEPT = { key: 'vkKept', glsl: 'vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ return mix(lit, vkFire * dot(lit, vec3(0.33)) / max(0.02, dot(c, vec3(0.33))), vkHot); }' };
// Flat facets, two to each square between four knots (as on Copper Canyon's crags, with sizes to choose). knot(i, j, side) -> metres back
export function facets({ wide = 1.5, high = 1.4, knot, spot, mean = 0.25, reach = 0.85, shade = 0 }) {
  const lines = (s) => (lo, hi) => { const o = []; for (let i = Math.ceil(lo / s); i * s <= hi; i++) o.push(i * s - 0.02, i * s + 0.02); return o; };
  const rise = (i, j, s) => spot(i * 5 + s, j + 77) < 0.5, cell = (t, h) => { const x = t / wide, y = h / high, i = Math.floor(x + 1e-6), j = Math.floor(y + 1e-6); return [i, j, x - i, y - j]; };
  return relief({ trim: true, along: lines(wide), up: lines(high), reach, mean,
    slide(t, h, side) { const [i, j, , g] = cell(t, h); return [(i + (rise(i, j, side * 57) ? g : 1 - g)) * wide, i * wide, (i + 1) * wide]; },
    depth(t, h, side) { const [i, j, f, g] = cell(t, h), s = side * 57, a = knot(i, j, s), b = knot(i + 1, j, s), c = knot(i, j + 1, s), d = knot(i + 1, j + 1, s), up = rise(i, j, s), low = up ? f > g : f + g < 1;
      return [up ? (low ? a + (b - a) * f + (d - b) * g : a + (c - a) * g + (d - c) * f) : (low ? a + (b - a) * f + (c - a) * g : d + (c - d) * (1 - f) + (b - d) * (1 - g)), 1 + shade * (spot(i * 2 + (low ? 1 : 0) + s, j + 31) - 0.5)]; } });
}
