// Lab, clean room: big pale floor tiles with soft corners, a few of them lit from below, over smooth white wall panels with a line of light under the edge.
//   panels      tall wall panels, and here and there a long window into a room with specimens in jars
//   soundproof  the walls of a silent room: blue foam wedges, each square turned against the next
import { V, paint, paintTop, wall, LIT, even, mould, bar, all, solids, lights, glass, newBatch, put, slab, frame, colour } from './labKit.js';
import { wallSpots, template, turned, standing } from './desertKit.js';
import { ALONG } from './iceKit.js';

const FLOOR = '#eaf1f6', PANEL = '#dbe7f0', FOAM = '#5a6fd6', OVER = 0.16;
const TILE = (d, id, tint) => /* glsl */`
  float d = ${d}, h = tbR(${id}), up = smoothstep(0.5, 0.8, abs(n.y)); vec3 o = ${V(FLOOR)} * (0.95 + 0.07 * tbR(${id} + 9.0));
  if (h > 0.86) o = ${V(tint)}; if (h < 0.12) { float g = tbIn(d + 0.34, w); o = mix(o, ${V('#7df3f0', 1.05)}, g); o = mix(o, ${V('#9fb7c9')}, tbLine(d + 0.34, 0.03, w)); tbGlow = g * 0.9; }
  o *= 1.0 + 0.06 * smoothstep(-0.12, -0.03, d); return mix(${V('#93abc0')}, o, tbIn(d, w)); `;
const floor = (key, tint) => paintTop('cleanFloor' + key, FLOOR, '#f6fafd', `
  vec2 q = tbFace(p, n) / 4.0 + 0.5, m = floor(q), g = (q - m) * 4.0; float kind = tbR(m + 3.0); vec2 sz = kind < 0.34 ? vec2(4.0) : kind < 0.5 ? vec2(4.0, 2.0) : kind < 0.66 ? vec2(2.0, 4.0) : vec2(2.0), at = floor(g / sz), i = m * 4.0 + at + sz * 0.13, f = g - (at + 0.5) * sz; ${TILE('tbRect(f, sz * 0.5 - 0.024, 0.16)', 'i', tint)}`);
const bent = (key, tint) => paint('cleanBent' + key, FLOOR, `vec4 t = tbCell(p, n, 2.6); vec2 i = t.yz + t.w * 3.7; ${TILE('0.03 - t.x', 'i', tint)}`);
// Columns of panels 2 m wide: a tall one and a low one in turn, every other column the other way up
const panels = paint('cleanWall', PANEL, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#c3d3e0')}; float x = tbAlong(p, n) / 2.0, i = floor(x), y = p.y / 2.6 + 0.37 * mod(i, 2.0), j = floor(y), v = (y - j) * 2.6; bool low = v > 1.8;
  vec2 f = vec2((x - i - 0.5) * 2.0, low ? v - 2.2 : v - 0.9); float d = tbRect(f, vec2(0.975, low ? 0.375 : 0.875), 0.1), h = tbH1(i * 2.0 + j * 7.0);
  vec3 o = low ? (h > 0.55 ? ${V('#7ed0d4')} : ${V('#c4d8e6')}) : ${V(PANEL)} * (0.97 + 0.06 * h); o *= 1.0 + 0.07 * smoothstep(-0.1, -0.02, d) * (f.y > 0.0 ? 1.0 : -1.6);
  if (!low && h > 0.8) { float s = tbRect(f - vec2(0.0, 0.62), vec2(0.34, 0.035), 0.035); o = mix(o, ${V('#5fe6e4')}, tbIn(s, w)); tbGlow = tbIn(s, w); }
  return mix(${V('#8aa3b9')}, o, tbIn(d, w)); `, ALONG);
// Foam: squares of 1 m with four wedges each, lying down or standing up in turn
const wedges = paint('cleanFoam', FOAM, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#4a5cc0')}; vec2 q = vec2(tbAlong(p, n), p.y), i = floor(q), f = q - i; bool lie = mod(i.x + i.y, 2.0) > 0.5; float t = (lie ? f.y : f.x) * 4.0, u = fract(t), r = 1.0 - abs(u - 0.5) * 2.0, m = 4.0 * w;
  float side = smoothstep(0.5 - m, 0.5 + m, u); vec3 hi = ${V('#8c9ff2')}, mid = ${V('#6a7ee2')}, lo = ${V('#3f4fb4')}; vec3 o = lie ? mix(lo, hi, 1.0 - side) : mix(mid, ${V('#5163cb')}, side); if (lie) o = mix(hi, lo, 1.0 - side);
  o *= 0.62 + 0.45 * smoothstep(0.0, 0.6, r); float d = tbRect(f - 0.5, vec2(0.5), 0.0); return mix(o, ${V('#2f3c93')}, tbLine(d, 0.018, w)); `, ALONG);

// Round and slanting land: panels as the cells of one great honeycomb, and wedges that all lie down, so nothing is ever cut off at a corner
const roundPanels = paint('cleanWallR', PANEL, /* glsl */`vec4 t = tbCell(p, n, 2.3); float h = tbH(t.yzw + 5.0), d = 0.03 - t.x; vec3 o = h > 0.8 ? ${V('#7ed0d4')} : h > 0.6 ? ${V('#c4d8e6')} : ${V(PANEL)}; o *= 1.0 - 0.07 * smoothstep(-0.12, -0.03, d); return mix(${V('#8aa3b9')}, o, tbIn(d, w)); `);
const ridges = paint('cleanFoamR', FOAM, /* glsl */`float u = fract(p.y * 4.0), m = 4.0 * w, side = smoothstep(0.5 - m, 0.5 + m, u); vec3 o = mix(${V('#8c9ff2')}, ${V('#3f4fb4')}, side) * (0.62 + 0.45 * smoothstep(0.0, 0.6, 1.0 - abs(u - 0.5) * 2.0)); o = mix(o, ${V(FOAM)}, smoothstep(0.1, 0.25, w)); o = mix(o, ${V('#2f3c93')}, tbLine(fract(p.y) - 0.5, 0.018, w)); return mix(o, ${V('#4a5cc0')}, smoothstep(0.55, 0.8, abs(n.y))); `);

const jar = () => template('labJar', () => turned([[0, -0.5], [0.86, -0.5, 1], [1, -0.4], [1, 0.34], [0.8, 0.5], [0, 0.5]], 10)), blob = () => template('labBlob', () => turned([[0, -0.5], [0.8, -0.4], [1, 0], [0.7, 0.4], [0, 0.5]], 8));
const box = (key, w, h, d, b = 0.02, r = 0.12) => slab(key, corners(w, h, r), d, b);
const corners = (w, h, r) => [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].flatMap(([x, y, a]) => [0, 1, 2, 3].map((i) => { const t = (a + i * 30) * Math.PI / 180; return [x * (w - r) + r * Math.cos(t), y * (h - r) + r * Math.sin(t)]; }));
const LIQUID = ['#ff7bb8', '#8af06a', '#ffd35a', '#6fe3ff', '#b48cff'];
function strip({ runs }, S, L) { mould(S, runs, colour('#a9bfd0'), bar(-0.06, 0.07, -0.34, -0.02), { over: OVER }); mould(L, runs, colour('#74f0ee'), bar(-0.02, 0.1, -0.24, -0.13, 0.02), { over: OVER }); }
function windows(q) {
  const S = newBatch(), L = newBatch(), G = newBatch(); strip(q, S, L); mould(S, q.runs, colour('#9db4c7'), bar(-0.06, 0.06, 0, 0.28), { over: OVER, from: 'foot', least: 1.1 });
  for (const { p, u, n, r, R } of wallSpots(q.blocks, { cell: [6, 4], chance: 0.6, r: [0.75, 1.05], top: 0.85, foot: 0.3, max: 10 })) { const K = r / 1.1, at = (x, y, z, k = [1, 1, 1]) => frame(p.map((c, i) => c + (u[i] * x + (i === 1 ? y : 0) + n[i] * z) * K), u, [0, 1, 0], k.map((v) => v * K));
    put(S, box('labFrame', 1.14, 0.62, 0.09, 0.03, 0.24), at(0, 0, 0), colour('#ffffff')); put(G, box('labPane', 1, 0.48, 0.012, 0.004, 0.16), at(0, 0, 0.09), (x, y) => (y < 0 ? colour('#2d7f9e') : colour('#4fb4c8')));
    put(S, box('labShelf', 0.94, 0.03, 0.05, 0.01, 0.02), at(0, -0.4, 0.09), colour('#e8f2f8'));
    let x = -0.72; while (x < 0.78) { const w = 0.09 + 0.05 * R(), h = 0.34 + 0.24 * R(), c = LIQUID[(R() * LIQUID.length) | 0], y = -0.37 + h / 2; if (R() < 0.86) { put(G, jar(), at(x, y, 0.1, [w, h, 0.045]), (a, b) => (b > 0.2 ? colour('#cdf3f6') : colour(c))); put(S, box('labLid', 0.1, 0.035, 0.05, 0.01, 0.02), at(x, y + h / 2 + 0.01, 0.1, [w / 0.1, 1, 1]), colour('#6f8ba3')); if (R() < 0.6) put(G, blob(), at(x, y - h * 0.12, 0.13, [w * 0.42, h * 0.3, 0.03]), colour(c, 0.62)); } x += w * 2 + 0.13 + 0.06 * R(); } }
  return all(solids(S), lights(L), glass(G));
}
function foamEdge(q) { const S = newBatch(), L = newBatch(); strip(q, S, L); mould(S, q.runs, colour('#dfe9f1'), bar(-0.06, 0.09, 0, 0.32), { over: OVER, from: 'foot', least: 1.1 }); return all(solids(S), lights(L)); }
export default {
  id: 'labClean', label: 'Lab: clean room', words: { cover: 'Floor', earth: 'Walls' }, design: { cover: FLOOR, earth: { v1: FOAM, v2: PANEL } },
  shape: { overhang: OVER, capT: 0.36, capR: 0.3, capBevel: 0.15, bodyR: 0.3, bodyBevel: 0.1 }, lipShade: 0.82, sideTop: 1.02, sideBottom: 0.86,
  cover: { paint: even(FLOOR), patch: 7, tint: { warm: [1.02, 1.01, 0.99], cool: [0.95, 0.98, 1.01], soft: [0.2, 0.8] }, material: { finish: LIT(), shade: [1.1, 0.95, 0.8] } },
  sides: { tint: { warm: [1.02, 1, 0.98], cool: [0.95, 0.98, 1.02], freq: [1 / 7, 1 / 4, 1 / 7] } },
  vary: { label: 'Walls',
    v2: { label: 'Panels', cover: { material: { paint: floor('A', '#a5e0dc') } }, curved: { paint: bent('A', '#a5e0dc') }, sides: wall(PANEL, panels, roundPanels), dress: windows },
    v1: { label: 'Soundproof', cover: { material: { paint: floor('B', '#b9c6f5') } }, curved: { paint: bent('B', '#b9c6f5') }, sides: wall(FOAM, wedges, ridges), dress: foamEdge } },
};
