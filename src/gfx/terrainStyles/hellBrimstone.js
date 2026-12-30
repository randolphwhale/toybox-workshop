// Hell, brimstone: crimson rock under a thick crust of sulphur, baked in rings from pale lemon to burnt orange.
//   crystals  clusters of blunt sulphur crystals burst out of the wall and stand along the edge.
//   bluefire  sulphur burns blue: the seams of the rock glow, and low blue flames lick out of them.
import { rng } from '../terrainPaint.js';
import { batchMesh, blend, cells, clamp, colour, edgeSpots, flatPaint, infernal, lampMesh, marks, newBatch, onLand, oneWall, overlay, picture, put, rgb, smooth, soft, standing, step, TAU, template, turned, UP, wallFor, wallSpots, THREE } from './hellKit.js';
import { chipped } from './chip.js';

const CRUST = '#ffd22e', ROCK = '#9a3145';
// Cut facets: every cell is one flat face, tilted its own way, with a lit ridge where two meet. pick(cell's middle, u, v) -> its colours [base, light, dark, ridge]
const facets = (n, seed, pick, soften = 1) => { const at = cells(n, n, seed, 0.95), R = rng(seed + 9), lean = Array.from({ length: n * n }, () => [R() * TAU, R()]), grain = soft(250, 250, seed + 5);
  return (u, v) => { const c = at(u, v), [a, t] = lean[c.id], [base, light, dark, ridge] = pick(u - c.x / n, v - c.y / n), k = (t - 0.5) * 1.1 + (c.x * Math.cos(a) + c.y * Math.sin(a)) * 0.75; let col = blend(base, k > 0 ? light : dark, clamp(Math.abs(k) * soften)); col = blend(col, ridge, 0.65 * soften * smooth(0.055, 0.015, c.edge)); const g = 1 + (grain(u, v) - 0.5) * 0.04; return col.map((x) => Math.min(255, x * g)); }; };
// Sulphur grown in plates, each one flat face with its own tilt and yellow. Where it broke off, whole plates together, the crimson rock lies
// bare. Worked out in the shader, so that no hill ever shows the same patch twice.
const CRYSTAL = marks('hellPlates', /* glsl */`
vec3 hellMark(vec3 p, vec3 n, vec3 c, vec3 own){
  vec3 w = abs(n); vec2 s = (w.y >= max(w.x, w.z) - 0.02 ? p.xz : w.x > w.z ? p.zy + 31.0 : p.xy + 67.0); s += 0.3 * (vec2(tbN(vec3(s * 0.7, 3.0)), tbN(vec3(s * 0.7, 23.0))) - 0.5); s *= 1.25;
  vec2 i = floor(s), f = s - i, a = vec2(0.0), b = vec2(0.0), ia = i; float d1 = 99.0, d2 = 99.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), q = i + g; float h = tbH(vec3(q, 5.0)); vec2 r = g + 0.04 + 0.92 * vec2(h, fract(h * 57.31)) - f; float d = dot(r, r); if (d < d1) { d2 = d1; b = a; d1 = d; a = r; ia = q; } else if (d < d2) { d2 = d; b = r; } }
  float edge = dot(0.5 * (a + b), normalize(b - a)), px = length(fwidth(s)) * 0.7, h = tbH(vec3(ia, 11.0)), t = 6.2832 * fract(h * 37.7), k = (h - 0.5) * 0.9 - dot(a, vec2(cos(t), sin(t))) * 0.95;
  vec2 m = (s + a) * 0.8; float bare = 0.6 * tbN(vec3(m * 0.30, 9.0)) + 0.4 * tbN(vec3(m * 0.8, 40.0)), hue = tbN(vec3(m * 0.22, 77.0));
  vec3 mid = mix(vec3(1.0, 0.62, 0.028), vec3(1.0, 0.46, 0.02), smoothstep(0.45, 0.65, hue)), hi = vec3(1.0, 0.86, 0.22), lo = vec3(0.86, 0.33, 0.012), line = vec3(1.0, 0.92, 0.45);
  if (bare < 0.36) { mid = vec3(0.46, 0.055, 0.075); hi = vec3(0.68, 0.13, 0.11); lo = vec3(0.24, 0.022, 0.055); line = vec3(0.78, 0.22, 0.14); }
  vec3 o = k > 0.0 ? mix(mid, hi, min(1.0, k)) : mix(mid, lo, min(1.0, -k)); o = mix(o, line, 0.6 * (1.0 - smoothstep(0.012, 0.04 + px, edge)) * min(1.0, 0.12 / max(px, 0.001)));
  o *= c / vec3(1.0, 0.645, 0.027);
#ifndef TB_TRI
  o = mix(c, o, smoothstep(0.45, 0.85, abs(own.y))); // the lip shows the crust's own thickness
#endif
  return o; }`);
const stone = () => { const P = [ROCK, '#bb4a5c', '#6f2039', '#c8606a'].map(rgb); return picture(1024, 1024, facets(9, 331, () => P, 0.62)); }; // 8 m
// Seams between the big stones inside the rock. They run on round every corner, swell and thin out.
const SEAMS = marks('hellBlue', /* glsl */`
vec3 hellMark(vec3 p, vec3 n, vec3 c, vec3 own){
  vec3 s = p * vec3(0.42, 0.34, 0.42) + 0.22 * (vec3(tbN(p * 0.9), tbN(p * 0.9 + 19.0), tbN(p * 0.9 + 47.0)) - 0.5), i = floor(s), f = s - i, a = vec3(0.0), b = vec3(0.0); float d1 = 99.0, d2 = 99.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 g = vec3(float(x), float(y), float(z)), q = i + g, r = g + 0.1 + 0.8 * fract(tbH(q + 3.0) * vec3(1.0, 57.31, 113.7)) - f; float d = dot(r, r); if (d < d1) { d2 = d1; b = a; d1 = d; a = r; } else if (d < d2) { d2 = d; b = r; } }
  vec3 m = normalize(b - a); float across = length(m - n * dot(m, n)), d = dot(0.5 * (a + b), m) / 0.38 / max(0.35, across), px = length(fwidth(p)) * 0.6, rich = smoothstep(0.2, 0.42, tbN(p * 0.27 + 11.0)) * smoothstep(0.35, 0.6, across);
  float w = 0.13 * (0.35 + 1.1 * tbN(p * 1.3 + 8.0)) * rich, seen = smoothstep(0.004, 0.02, w), core = (1.0 - smoothstep(w * 0.1, w + px + 0.01, d)) * seen, halo = (1.0 - smoothstep(w, w + 0.34, d)) * seen;
  c = mix(c, vec3(0.10, 0.16, 0.75), 0.55 * halo * halo); tbHot = max(core, 0.55 * halo * halo); return mix(c, mix(vec3(0.04, 0.20, 0.95), vec3(0.22, 0.72, 1.0), core * core * core), core); }`);

// A blunt crystal: six sides, a short roof cut off flat, 1 m tall
const gem = () => template('sulphur', () => { const g = turned([[0, -0.3], [0.24, -0.3], [0.33, 0.55], [0.13, 0.95], [0, 0.98]], 6).toNonIndexed(); g.computeVertexNormals(); return g; });
const Y1 = colour('#ffdc22'), Y2 = colour('#ffb714'), Y3 = colour('#fff07a'), Y4 = colour('#f0861a');
function cluster(B, p, n, r, R, flat = false) { const many = flat ? 4 : 6 + Math.floor(R() * 2), turn = R() * TAU;
  for (let i = 0; i < many; i++) { const a = turn + i * 2.4, o = i ? 0.16 + 0.2 * (i / many) : 0, tilt = i ? 0.35 + 0.5 * (i / many) : 0.1, k = r * (i ? 1.25 - 0.6 * (i / many) : 1.6) * (0.85 + 0.3 * R());
    const m = standing(p, n, 1, a).multiply(new THREE.Matrix4().makeTranslation(o * r, 0, 0)).multiply(new THREE.Matrix4().makeRotationZ(-tilt)).multiply(new THREE.Matrix4().makeScale(k * 0.72, k * (i ? 1.05 : 1.2), k * 0.72)); const warm = R() < 0.35; put(B, gem(), m, (x, y) => (y > 0.93 ? Y3 : y > 0.5 ? (warm ? Y2 : Y1) : warm ? Y4 : Y2)); } }
function crystals({ runs, blocks }) {
  const B = newBatch();
  for (const { p, n, r, R } of wallSpots(blocks, { cell: [2.7, 2.1], chance: 0.8, r: [0.4, 0.95], top: 0.75, foot: 0.1, max: 26 })) cluster(B, step(p, [n, -0.16]), n, r * 0.95, R);
  for (const { p, out, R } of edgeSpots(runs, { every: 3.4, jitter: 0.35, chance: 0.6, ends: 0.6, max: 26 })) cluster(B, step(p, [out, -0.42]), UP, 0.3 + 0.14 * R(), R, true);
  return batchMesh(B);
}
// Flames: a fat drop drawn out to a leaning tip, pale at the heart
const flame = (k) => template('blueflame' + k, () => turned([[0, -0.12], [0.2, -0.02], [0.27, 0.16], [0.2, 0.4], [0.1, 0.66], [0.035, 0.86], [0, 1]], 8, { bend: (x, y, z) => { const t = Math.max(0, y); return [x + 0.16 * Math.sin(t * 4.2 + k * 2) * t, y, z * 0.8 + 0.08 * Math.sin(t * 5 + k) * t]; } }));
const F0 = colour('#d8fbff'), F1 = colour('#4fc4ff'), F2 = colour('#2f62f2'), F3 = colour('#5a3fd6');
const fire = (B, p, r, R) => { const n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) { const k = r * (i ? 0.6 : 1) * (0.85 + 0.3 * R()), a = R() * TAU; put(B, flame(Math.floor(R() * 3)), standing(step(p, [[Math.cos(a), 0, Math.sin(a)], i ? r * 0.26 : 0]), UP, k, R() * TAU), (x, y) => (y < 0.12 ? F0 : y < 0.35 ? F1 : y < 0.75 ? F2 : F3)); } };
function bluefire({ runs, blocks }) {
  const B = newBatch(), S = newBatch(), dark = colour('#6d2136'), rim = colour('#f0c62f');
  const mouth = () => template('firemouth', () => turned([[0, -0.2], [1, -0.2], [0.92, 0.1], [0.66, 0.2], [0.5, 0.02], [0, 0]], 9, { shape: (a) => 1 + 0.1 * Math.cos(a * 3 + 1) }));
  for (const { p, n, r, R } of wallSpots(blocks, { cell: [2.6, 2], chance: 0.6, r: [0.26, 0.42], top: 0.8, foot: 0.15, max: 22 })) { put(S, mouth(), standing(step(p, [n, -0.04]), n, [r * 0.8, 0.7, r * 0.8]), (x, y) => (Math.hypot(x) > 2 ? dark : y > 0.12 ? rim : dark)); fire(B, step(p, [n, 0.1], [UP, -r * 0.35]), r * 1.45, R); }
  for (const { p, out, R } of edgeSpots(runs, { every: 2.9, jitter: 0.35, chance: 0.62, ends: 0.5, max: 26 })) { const q = step(p, [out, -0.45]), r = 0.24 + 0.08 * R(); put(S, mouth(), standing(q, UP, [r, 0.55, r]), (x, y) => (y > 0.05 ? rim : dark)); fire(B, step(q, [UP, 0.02]), r * 1.6, R); }
  return [batchMesh(S), lampMesh(B, batchMesh)].filter(Boolean);
}
const cut = (o) => chipped({ joints: 1.25, depth: 0.3, wide: 0.42, wobble: 0.24, rise: 1.15, often: 0.6, ...o });
export default {
  id: 'hellBrimstone', label: 'Hell: brimstone', words: { cover: 'Sulphur', earth: 'Rock' }, design: { cover: CRUST, earth: { v1: ROCK, v2: ROCK } },
  shape: { overhang: 0.17, capT: 0.42, capR: 0.36, capBevel: 0.17, bodyR: 0.24, bodyBevel: 0.09 }, lipShade: 0.72, sideTop: 1.08, sideBottom: 0.8, blades: false, curved: { flat: false },
  cover: { paint: flatPaint(CRUST), patch: 6, tint: { warm: [1.04, 0.98, 0.9], cool: [0.97, 1, 1], soft: [0.2, 0.8] }, material: { paint: CRYSTAL, finish: infernal({ warm: 0.5, hot: false }) } },
  sides: { ...oneWall(ROCK, null), crisp: {}, tint: { warm: [1.08, 1, 0.96], cool: [0.86, 0.9, 1.06], freq: [1 / 6, 1 / 3, 1 / 6] }, glow: '#33101c', material: { flat: true, finish: infernal({ warm: 0.7, hot: false }) } },
  vary: { label: 'Rock',
    v2: { label: 'Crystals', sides: { ...cut({}), ...wallFor('v2', ROCK, overlay('hellstone', stone, 8, ROCK, 'wall')) }, ...onLand(crystals) },
    v1: { label: 'Blue fire', sides: { ...cut({ joints: 1.6, rise: 1.5 }), v1: { material: { paint: SEAMS, finish: infernal({ warm: 0.6, glow: 1.25 }) } } }, ...onLand(bluefire) } },
};
