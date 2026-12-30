// Lab, hard light: ground made of light itself, held in shape by small white projectors along its edges.
//   field   six-sided cells of blue light on the ground, and a curtain of the same cells for walls
//   beams   a dark plate with a bright grid, standing on shafts of violet light
import { V, paint, paintTop, wall, LIT, even, mould, bar, all, solids, lights, newBatch, colour, posts, block } from './labKit.js';
import { ALONG } from './iceKit.js';

const HEX = '#3fb4f0', CURTAIN = '#3a9fe8', GRID = '#4b3a9c', BEAM = '#a35cf0', OVER = 0.16;
const CELLS = (e, id) => /* glsl */`
  float e = ${e}, h = tbH(vec3(${id})), on = smoothstep(0.72, 0.98, 0.5 + 0.5 * sin(tbTime * 0.5 + h * 40.0)) * step(0.55, h), k = smoothstep(0.55, 0.0, e); vec3 o = mix(${V('#2f9fe6')}, ${V('#62d2fb')}, k); o = mix(o, ${V('#8be9ff')}, 0.55 * on + (h > 0.9 ? 0.3 : 0.0)); o *= 0.94 + 0.12 * tbH(vec3(${id}) + 9.0);
  o = mix(o, ${V('#2580c8')}, tbLine(e - 0.1, 0.035, w)); float l = tbLine(e, 0.05, w); o = mix(o, ${V('#d9fbff')}, l); tbGlow = 0.35 + 0.55 * l + 0.1 * on; return o; `;
const cells = paintTop('lightHex', HEX, '#a9f0ff', `
  vec3 t = tbHex(tbFace(p, n), 1.6); ${CELLS('t.x', 't.yz, 1.0')}`, { light: 0.6 });
const bentCells = paint('lightHexBent', HEX, `vec4 t = tbCell(p, n, 1.9); ${CELLS('t.x', 't.yzw')}`);
// The curtain: the same cells, smaller, some missing their middle; bands of light sink slowly through it
const field = (round) => paint('lightField' + round, CURTAIN, `if (abs(n.y) > 0.8) { tbGlow = 0.4; return ${V('#2f86d0')}; } ${round ? 'vec4 t = tbCell(p, n, 1.05); vec3 id = t.yzw;' : 'vec3 t = tbHex(vec2(tbAlong(p, n), p.y), 0.9); vec3 id = vec3(t.yz, 2.0);'}` + /* glsl */`
  float e = t.x, h = tbH(id), b = fract((p.y + tbTime * 0.35) / 4.2), pulse = smoothstep(0.0, 0.5, b) * smoothstep(1.0, 0.9, b); vec3 o = mix(${V('#2b7fd6')}, ${V('#3f9fec')}, h); o = mix(o, ${V('#66c6fb')}, 0.55 * smoothstep(0.3, 0.05, e) + 0.3 * pulse * h); if (h > 0.84) o = mix(o, ${V('#8a7cf5')}, 0.8);
  float l = tbLine(e, 0.028, w); o = mix(o, ${V('#c8f6ff')}, l * (0.55 + 0.45 * pulse)); tbGlow = 0.5 + 0.4 * l; return o; `, round ? '' : ALONG);
const GRIDS = (d) => /* glsl */`float d = ${d}; vec3 o = mix(${V('#43348f')}, ${V('#5a48b4')}, smoothstep(0.5, 0.0, d)); float l = tbLine(d, 0.04, w), s = tbLine(d - 0.17, 0.018, w); o = mix(o, ${V('#8c6df0')}, 0.7 * s); o = mix(o, ${V('#f3b8ff')}, l); tbGlow = max(l, 0.5 * s); `;
const grid = paintTop('lightGrid', GRID, '#e9a4ff', `
  vec2 q = tbFace(p, n) / 2.0, i = floor(q), f = abs(q - i - 0.5) * 2.0; ${GRIDS('1.0 - max(f.x, f.y)')}
  float c = max(f.x + f.y - 1.72, 0.0); o = mix(o, ${V('#ffd9ff')}, tbIn(1.8 - f.x - f.y, w)); tbGlow = max(tbGlow, tbIn(1.8 - f.x - f.y, w)); return o; `, { light: 0.75 });
const bentGrid = paint('lightGridBent', GRID, `vec4 t = tbCell(p, n, 2.2); ${GRIDS('t.x')} return o; `);
const shafts = paint('lightBeams', BEAM, /* glsl */`
  if (abs(n.y) > 0.8) { tbGlow = 0.3; return ${V('#6a3fc0')}; } float x = tbAlong(p, n), i = floor(x), f = x - i - 0.5, h = tbH1(i), g = tbH1(i + 0.31), r = 0.2 + 0.2 * g, c = f - (g - 0.5) * 0.12; float shaft = 1.0 - smoothstep(r - 0.1, r + 0.03, abs(c)), core = 1.0 - smoothstep(0.02, r * 0.55, abs(c)), y = (p.y + tbTime * (0.4 + 0.5 * h)) / 3.0 + h * 5.0, m = fract(y);
  vec3 o = mix(${V('#5b35ae')}, ${V('#a45cf2')}, shaft); o = mix(o, ${V('#eaa6ff')}, core * (0.5 + 0.35 * smoothstep(0.0, 0.7, m) * smoothstep(1.0, 0.8, m))); tbGlow = 0.35 + 0.45 * shaft; return o; `, ALONG);
// round and slanting land: the same light in level rings, which close all the way round
const rings = paint('lightRings', BEAM, /* glsl */`float y = p.y / 0.9, i = floor(y), f = abs(y - i - 0.5), r = 0.22 + 0.16 * tbR(vec2(i, 3.0)), a = max(0.03, w), shaft = 1.0 - smoothstep(r - 0.08 - a, r + a, f), core = 1.0 - smoothstep(0.02, r * 0.55 + a, f); vec3 o = mix(mix(${V('#5b35ae')}, ${V('#a45cf2')}, shaft), ${V('#eaa6ff')}, core * 0.7); float up = smoothstep(0.55, 0.8, abs(n.y)); tbGlow = mix(0.35 + 0.45 * shaft, 0.3, up); return mix(o, ${V('#6a3fc0')}, up); `);
const WHITE = '#eef4fb';
function projectors(light, every) { return (q) => { const S = newBatch(), L = newBatch(); mould(S, q.runs, colour(WHITE), bar(-0.05, 0.08, -0.26, 0, 0.03), { over: OVER, least: 0.35 }); mould(S, q.runs, colour('#b9cadb'), bar(-0.05, 0.1, 0, 0.2, 0.04), { over: OVER, from: 'foot', least: 1.1 });
  for (const s of posts(q.runs, { every, over: OVER, ends: 0.55, least: 0.7 })) { block(S, s, 0, -0.27, 0.62, 0.44, 0.2, colour(WHITE)); block(L, s, 0, -0.3, 0.38, 0.14, 0.225, colour(light)); if (s.high > 1.6) { block(S, s, 0, 0.17 - s.high, 0.62, 0.34, 0.2, colour(WHITE)); block(L, s, 0, 0.19 - s.high, 0.38, 0.12, 0.225, colour(light)); } }
  return all(solids(S), lights(L)); }; }
export default {
  id: 'labLight', label: 'Lab: hard light', words: { cover: 'Light', earth: 'Field' }, design: { cover: HEX, earth: { v1: BEAM, v2: CURTAIN } },
  shape: { overhang: OVER, capT: 0.26, capR: 0.26, capBevel: 0.1, bodyR: 0.26, bodyBevel: 0.09 }, lipShade: 0.9, sideTop: 1.05, sideBottom: 0.8,
  cover: { paint: even(HEX), patch: 8, tint: { warm: [1.05, 1.03, 1], cool: [0.9, 0.96, 1], soft: [0.2, 0.8] }, material: { finish: LIT(0.3), shade: [1, 0.9, 0.7] } },
  sides: { tint: { warm: [1.04, 1.02, 1], cool: [0.9, 0.95, 1], freq: [1 / 7, 1 / 4, 1 / 7] } },
  vary: { label: 'Light',
    v2: { label: 'Field', cover: { material: { paint: cells } }, curved: { paint: bentCells }, sides: wall(CURTAIN, field(''), field('R')), dress: projectors('#7ff2ff', 3) },
    v1: { label: 'Beams', design: { cover: GRID, earth: { v1: BEAM, v2: BEAM } }, cover: { paint: even(GRID), material: { paint: grid } }, curved: { paint: bentGrid }, sides: wall(BEAM, shafts, rings), dress: projectors('#ffb0ff', 3) } },
};
