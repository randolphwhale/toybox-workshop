// Space, asteroid: one great broken lump of the sky, hewn in hard planes.
//   Ore     slate-blue stone with veins of gold running through it, and nuggets standing out of the walls
//   Rubble  a heap of round boulders that drifted together and stuck, with gravel lying on top
import { batchMesh, colour, edgeSpots, flatPaint, newBatch, put, standing, TAU, wallSpots } from './desertKit.js';
import { toned, SPOTS as PITS, boulder, FACES, lump, paint, PX, shadeTint, SPOTS, TURNS, walls } from './spaceKit.js';
import { chipped } from './chip.js';

const TOP = '#93a3bf', SIDE = '#7583b2', GOLD = '#ffc93f';
const ORE = (id, size, gold) => paint('Ore' + id, PITS + FACES + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX}
  vec3 q = (p + 0.22 * vec3(tbN(p * 0.9), tbN(p * 0.9 + 7.0), tbN(p * 0.9 + 13.0))) / ${size}; vec4 f = tbFaces(q); float w = px / ${size}, k = 0.80 + 0.34 * f.y + 0.30 * f.z; vec2 pit = tbCrater(tbSpot(p, n, 1.9, 6.0, ${TURNS[2]}, 0.42), px);
  c *= vec3(pow(k, 1.15), k, pow(k, 0.85)); c *= 1.0 + 0.07 * (1.0 - smoothstep(0.02, 0.05 + w, f.x)) + 0.24 * pit.x - 0.08 * pit.y;
  float here = smoothstep(${gold}, ${gold} + 0.10, tbN(p * 0.42 + 31.0)), wide = here * (0.018 + 0.035 * tbN(p * 1.6 + 4.0)); float vein = (1.0 - smoothstep(wide, wide + 0.012 + w, f.x)) * step(0.001, here) * (1.0 - pit.y);
  return mix(c, vec3(1.0, 0.60, 0.08) * (0.85 + 0.5 * f.w), vein); }`);
// Gravel: rounded stones pressed into fine grit, big ones and small ones
const GRAVEL = paint('Gravel', PITS + FACES + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX} vec3 L = normalize(vec3(-0.55, 0.75, 0.45) - n * dot(n, vec3(-0.55, 0.75, 0.45)) + 1e-4); float grit = tbN(p * 5.0) * 0.6 + tbN(p * 1.2 + 3.0) * 0.4, clear = 1.0 - smoothstep(0.10, 0.4, px); c *= mix(1.0, 0.86 + 0.18 * grit, clear);
  vec4 a = tbSpot(p, n, 1.5, 3.0, ${TURNS[0]}, 0.8), b = tbSpot(p, n, 0.62, 8.0, ${TURNS[2]}, 0.7), s = a.x < 1.35 ? a : b; float big = a.x < 1.35 ? 1.0 : clear, e = px / max(s.z, 0.01) + 0.03;
  float in1 = 1.0 - smoothstep(1.0 - e, 1.0 + e, s.x), foot = (1.0 - smoothstep(1.0, 1.35, s.x)) * (1.0 - in1) * smoothstep(0.5, -0.6, s.y); vec3 stone = c * mix(vec3(1.0, 1.02, 1.08), vec3(1.30, 1.18, 1.06), s.w) * (1.0 + 0.26 * s.y * s.x * s.x);
  return mix(c, mix(c * (1.0 - 0.32 * foot), stone, in1), big); }`);
// Rubble: boulders packed into the walls, each with its own tone, and stones on the ground
function gravel({ runs, blocks, shift }) {
  const B = newBatch(), stone = ['#a9b3c6', '#8792ad', '#b9b3b4'].map((h) => colour(h, 1, shift.cover));
  const rock = ['#8b9bc4', '#7585b0', '#9aa3bb', '#a89aa2', '#6b7aa6'].map((h) => colour(h, 1, shift.earth));
  for (const { p, n, R, r } of wallSpots(blocks, { cell: [0.74, 0.68], chance: 1, r: [0.17, 0.68], top: 0.48, foot: 0.03, max: 85 })) { const out = Math.min(0.3, r * 0.5), deep = Math.min(0.5, r); put(B, boulder((R() * 3) | 0, r > 0.34), standing(p.map((x, k) => x - n[k] * (deep - out)), n, [r * 1.14, deep, r * (1 + 0.16 * R())]), toned(rock[(R() * 5) | 0])); }
  for (const { p, out, along, R } of edgeSpots(runs, { every: 2.3, jitter: 0.42, chance: 0.66, ends: 0.7, kinds: ['free', 'wall'], max: 40 })) { const at = 0.4 + 0.7 * R(), m = 1 + ((R() * 3) | 0); for (let i = 0; i < m; i++) { const s = (i ? 0.09 : 0.17) + 0.09 * R(); put(B, boulder((R() * 3) | 0, false), standing(p.map((x, k) => x - out[k] * (at + (i % 2) * 0.12) + along[k] * i * 0.3 + (k === 1 ? s * 0.25 : 0)), [0, 1, 0], [s, s * 0.7, s * 0.85], R() * TAU), stone[(R() * 3) | 0]); } }
  return batchMesh(B);
}
function nuggets({ runs, blocks, shift }) {
  const B = newBatch(), gold = [GOLD, '#ffd96b', '#f0a92a'].map((h) => colour(h)), stone = [SIDE, '#7886ad', '#5c6993'].map((h) => colour(h, 1, shift.earth));
  const cluster = (p, u, n, r, R, m) => { for (let i = 0; i < m; i++) { const a = R() * TAU, s = r * (i ? 0.3 + 0.25 * R() : 0.58), d = i ? r * 0.62 : 0; put(B, lump(i % 3), standing(p.map((x, k) => x + (u[k] * Math.cos(a) + (n[1] > 0.5 ? (k === 2 - (u[0] ? 0 : 2) ? Math.sin(a) : 0) : k === 1 ? Math.sin(a) : 0)) * d + n[k] * s * 0.12), n, s, R() * TAU), gold[(R() * 3) | 0]); } };
  for (const { p, u, n, R, r } of wallSpots(blocks, { cell: [2.9, 2.3], chance: 0.6, r: [0.24, 0.55], top: 0.6, foot: 0.12, max: 18 })) cluster(p, u, n, r, R, 3);
  for (const { p, out, R } of edgeSpots(runs, { every: 3.4, jitter: 0.4, chance: 0.6, ends: 0.7, kinds: ['free', 'wall'], max: 26 })) { const s = 0.12 + 0.14 * R(), g = R() < 0.35; put(B, lump((R() * 3) | 0), standing(p.map((x, i) => x - out[i] * (0.5 + 0.6 * R()) + (i === 1 ? s * 0.4 : 0)), [0, 1, 0], s, R() * TAU), (g ? gold : stone)[(R() * 3) | 0]); }
  return batchMesh(B);
}
const cut = chipped({ joints: 2.1, depth: 0.16, wide: 0.18, wobble: 0.1 }), rock = chipped({ joints: 1.9, depth: 0.22, wide: 0.2, wobble: 0.16, rise: 1.8 });
export default {
  id: 'spaceRock', label: 'Space: asteroid', words: { cover: 'Cut Rock', earth: 'Rock' }, design: { cover: TOP, earth: { v1: SIDE, v2: SIDE } },
  shape: { overhang: 0.1, capT: 0.4, capR: 0.42, capBevel: 0.13, bodyR: 0.3, bodyBevel: 0.11 }, lipShade: 0.76, sideTop: 1.1, sideBottom: 0.86, curved: {},
  cover: { paint: flatPaint(TOP), patch: 7, tint: { warm: [1.03, 1.01, 0.98], cool: [0.96, 0.97, 1.02], soft: [0.2, 0.8] }, material: { finish: shadeTint('Slate', [1.02, 0.97, 1.05]) } },
  sides: { tint: { warm: [1.03, 1, 0.98], cool: [0.95, 0.96, 1.03], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: '#141a34', crisp: {}, material: { finish: shadeTint('Slate', [1.02, 0.97, 1.05]) } },
  vary: { label: 'Rock',
    v2: { label: 'Ore', cover: { material: { paint: ORE('Top', '1.9', '0.70') }, ...cut }, sides: walls('v2', SIDE, ORE('Side', '1.25', '0.60'), rock), dress: nuggets },
    v1: { label: 'Rubble', shape: { overhang: 0.14, capT: 0.4, capR: 0.5, capBevel: 0.18, bodyR: 0.45, bodyBevel: 0.2 }, cover: { material: { paint: GRAVEL } }, sides: walls('v1', '#7f8fba', GRAVEL), dress: gravel } },
};
