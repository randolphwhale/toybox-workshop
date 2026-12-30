// Space, red planet: deep red dust blown over plum-coloured rock, under a small far sun.
//   Ripples  the wind has combed the dust into ripples and cut the rock into worn shelves
//   Pebbles  smooth blue iron balls, washed out of the rock: half in the walls, and lying where they rolled
import { batchMesh, colour, edgeSpots, flatPaint, newBatch, put, standing, TAU, wallSpots } from './desertKit.js';
import { relief, drift } from './relief.js';
import { toned, ball, paint, PX, shadeTint, SPOTS, TURNS, walls } from './spaceKit.js';

const DUST = '#ea7a58', ROCK = '#ad6c86', IRON = '#6f8fc0';
const RIPPLES = paint('MarsRipples', /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX}
  float v = dot(p, vec3(0.42, 0.55, 1.0)) * 1.35 + 2.9 * tbN(p * 0.21 + 5.0) + 0.7 * tbN(p * 0.8 + 2.0), f = fract(v), w = max(px * 1.6, 0.015), fade = 1.0 - smoothstep(0.12, 0.45, px * 1.4);
  float calm = smoothstep(0.16, 0.40, tbN(p * 0.16 + 14.0)); // some stretches are swept smooth
  float back = f / 0.74, k = f < 0.74 ? mix(-0.05, 0.20, back * back) : mix(-0.27, -0.05, smoothstep(0.74, 1.0, f)); k = mix(k, 0.24, smoothstep(w, 0.0, abs(f - 0.735)));
  return c * (1.0 + k * calm * fade * vec3(0.7, 1.2, 1.2)); }`);
const DUSTY = paint('MarsDust', SPOTS + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX} vec2 a = tbCrater(tbSpot(p, n, 3.4, 4.0, ${TURNS[2]}, 0.5), px); float t = tbN(p * 0.6 + 3.0) * 0.7 + tbN(p * 1.7 + 8.0) * 0.3;
  c *= mix(vec3(0.93, 0.86, 0.86), vec3(1.03, 1.10, 1.10), smoothstep(0.36, 0.64, t)); return c * (1.0 + a.x * 0.13 - 0.05 * a.y); }`);
// level beds of rock, a hard pale one now and then
const BEDS = paint('MarsBeds', /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX} float v = p.y + 0.5 * tbN(p * vec3(0.25, 0.1, 0.25) + 6.0) + 0.10 * tbN(p * vec3(1.1, 0.6, 1.1)), fade = 1.0 - smoothstep(0.15, 0.5, px * 2.9), t = tbN(vec3(v * 2.9, 4.0, 2.0)), s = 0.03 + px * 2.9;
  vec3 k = mix(vec3(0.80, 0.74, 0.86), vec3(1.0), smoothstep(0.40 - s, 0.40 + s, t)); k = mix(k, vec3(1.34, 1.24, 1.06), smoothstep(0.62 - s, 0.62 + s, t)); c *= mix(vec3(1.0), k, fade);
  return c; }`);
const SOFT = paint('MarsRock', /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float t = 0.6 * tbN(p * vec3(0.7, 1.3, 0.7) + 3.0) + 0.4 * tbN(p * vec3(1.9, 2.8, 1.9)); return c * mix(vec3(0.91, 0.89, 0.95), vec3(1.10, 1.06, 1.0), smoothstep(0.32, 0.68, t)); }`);
function pebbles({ runs, blocks, shift }) {
  const B = newBatch(), tones = [IRON, '#86a6cf', '#5d79ad'].map((h) => colour(h)), sit = (p, n, r, R, out) => put(B, ball(), standing(p.map((x, i) => x + n[i] * r * out), n, [r, r * 0.94, r], n[1] > 0.5 ? R() * TAU : 0), n[1] > 0.5 ? tones[(R() * 3) | 0] : toned(tones[(R() * 3) | 0]));
  for (const { p, u, n, R, r } of wallSpots(blocks, { cell: [1.7, 1.5], chance: 0.72, r: [0.2, 0.62], top: 0.6, foot: 0.1, max: 34 })) { const big = r * 0.62; sit(p, n, big, R, 0.05); for (let i = 0; i < 2; i++) { const a = R() * TAU, s = big * (0.3 + 0.25 * R()), d = big + s * 0.9; if (d + s < r) sit(p.map((x, k) => x + (u[k] * Math.cos(a) + (k === 1 ? Math.sin(a) : 0)) * d), n, s, R, 0.05); } }
  for (const { p, out, along, R } of edgeSpots(runs, { every: 1.9, jitter: 0.45, chance: 0.62, ends: 0.5, kinds: ['free', 'wall'], max: 50 })) { const m = 1 + ((R() * 3) | 0), at = 0.4 + 0.9 * R(); for (let i = 0; i < m; i++) { const r = 0.07 + 0.09 * R(); sit(p.map((x, k) => x - out[k] * (at + (R() - 0.5) * 0.4) + along[k] * i * 0.27), [0, 1, 0], r, R, 0.72); } }
  return batchMesh(B);
}
// the wind bites deepest just under a hard shelf and runs out in a long slope below it
const CUTS = relief({ joined: true, along: 0.55, up: 0.15, reach: 0.75, mean: 0.24, depth: (t, h) => { const x = h / 1.15 + 0.8 * drift(t * 0.17, h * 0.08, 3), i = Math.floor(x), f = x - i, big = 0.55 + 0.45 * drift(t * 0.3, i * 5.3, 12), s = f > 0.86 ? 1 - (f - 0.86) / 0.14 : (f / 0.86) ** 1.7; return [0.02 + 0.40 * big * s, 1.1 - 0.34 * s * big]; } });
export default {
  id: 'spaceMars', label: 'Space: red planet', words: { cover: 'Red Dust', earth: 'Rock' }, design: { cover: DUST, earth: { v1: ROCK, v2: ROCK } },
  shape: { overhang: 0.17, capT: 0.44, capR: 0.44, capBevel: 0.2, bodyR: 0.34, bodyBevel: 0.17 }, lipShade: 0.74, sideTop: 1.08, sideBottom: 0.84, curved: {},
  cover: { paint: flatPaint(DUST), patch: 8, tint: { warm: [1.03, 1.05, 0.98], cool: [0.97, 0.92, 0.98], soft: [0.2, 0.8] }, glow: 0x1c0604, material: { finish: shadeTint('Red', [1.16, 0.92, 0.9]) } },
  sides: { tint: { warm: [1.04, 1, 0.97], cool: [0.95, 0.95, 1.02], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: '#2a1220', crisp: {}, material: { finish: shadeTint('Plum', [1.12, 0.94, 1.0]) } },
  vary: { label: 'Ground',
    v2: { label: 'Ripples', cover: { material: { paint: RIPPLES } }, sides: walls('v2', ROCK, BEDS, CUTS), dress: () => null },
    v1: { label: 'Pebbles', cover: { material: { paint: DUSTY } }, sides: walls('v1', ROCK, SOFT), dress: pebbles } },
};
