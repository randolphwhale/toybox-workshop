// Lab, relic: a research station so old that nobody remembers who built it. Huge slabs of blue-grey metal with cut corners, fitted together without a gap,
// and thin lines of light still running through them.
//   buttressed  the wall steps back in courses, each on a line of light, and great leaning ribs hold it up
//   inscribed   one sheer wall, with channels cut into it that turn at sharp angles, some of them lit
import { V, paint, paintTop, wall, LIT, even, mould, bar, all, solids, lights, newBatch, colour, posts } from './labKit.js';
import { put, slab, frame } from './labKit.js';
import { ALONG } from './iceKit.js';

const SLAB = '#a3b7d2', WALL = '#7f95bb', LIGHT = '#66e4ff', OVER = 0.2;
// Plates of 4 m, each cut across by one slanting joint; some have a ring of light let into them
const PLATE = /* glsl */`
  vec3 a = ${V('#a3b7d2')}, b = ${V('#92a7c6')}, c = ${V('#b4c6dc')}; float h = tbR(i), g = tbR(i + 31.0), d = tbOct(f, vec2(1.955), 0.62 - 3.91); vec2 s = vec2(h < 0.5 ? f.x : -f.x, f.y);
  float cut = (s.x + s.y) * 0.7071 - (g - 0.5) * 1.6, step1 = max(-cut, abs(s.x - 0.9) - 0.0); vec3 o = mix(a, g > 0.6 ? c : b, tbIn(cut, w)); vec3 dark = ${V('#566a8c')};
  o = mix(o, dark, tbLine(cut, 0.035, w)); o = mix(o, ${V('#c8d7e9')}, 0.7 * tbLine(cut + 0.06, 0.02, w)); o = mix(o, ${V('#ccdaeb')}, 0.8 * tbLine(d + 0.07, 0.03, w));
  if (h > 0.7) { float r = tbOct(f, vec2(1.25), 0.8 - 2.5); o = mix(o, ${V('#7a90b0')}, tbIn(r, w)); o = mix(o, dark, tbLine(r, 0.1, w)); float l = tbLine(r, 0.042, w); o = mix(o, ${V(LIGHT)}, l); tbGlow = l; }
  return mix(dark, o, tbIn(d, w)); `;
const floor = paintTop('relicFloor', SLAB, '#9cb0cd', `
  vec2 q = tbFace(p, n) / 4.0 + 0.5; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 i = floor(q), f = (q - i - 0.5) * 4.0; ${PLATE}`);
const bent = paint('relicBent', SLAB, /* glsl */`vec4 t = tbCell(p, n, 4.6); float h = tbH(t.yzw + 3.0); vec3 dark = ${V('#566a8c')}, o = mix(${V('#92a7c6')}, ${V('#b4c6dc')}, h); if (h > 0.5) { float l = tbLine(t.x - 0.42, 0.045, w); o = mix(o, dark, tbLine(t.x - 0.42, 0.11, w)); o = mix(o, ${V(LIGHT)}, l); tbGlow = l; } return mix(dark, o, 1.0 - tbIn(t.x - 0.05, w)); `);
// Tall slabs, 3 m wide, their joints slanting a little
const courses = paint('relicWall', WALL, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#6c81a6')}; float x = tbAlong(p, n) / 3.0, i = floor(x), f = (x - i - 0.5) * 3.0, h = tbH1(i * 3.0), d = abs(f) - 1.46; vec3 o = ${V(WALL)} * (0.92 + 0.16 * h); float y = p.y + h * 3.0, k = abs(mod(y, 3.4) - 1.7), t = max(k - 0.55, abs(f) - 0.62 - 0.5 * (0.55 - k)); if (h > 0.45) { o = mix(o, o * 0.8, tbIn(t, w)); o = mix(o, ${V('#526993')}, tbLine(t, 0.03, w)); }
  o = mix(o, ${V('#a9bcda')}, 0.7 * tbLine(d + 0.05, 0.025, w)); return mix(${V('#4c618a')}, o, tbIn(d, w)); `, ALONG);
const channels = paint('relicCut', WALL, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#6c81a6')}; float x = tbAlong(p, n), i0 = floor(x / 1.5); vec3 o = ${V(WALL)}; float lit = 0.0, dark = 0.0, edge = 0.0;
  for (int k = -1; k <= 1; k++) { float i = i0 + float(k), h = tbH1(i * 1.5 + 0.5); if (h < 0.22) continue; float y = p.y / 1.6 + h * 5.0, j = floor(y), v = (y - j) * 1.6, A = (floor(tbH1(i * 1.5 + j * 13.0) * 3.0) - 1.0) * 0.45, B = (floor(tbH1(i * 1.5 + (j + 1.0) * 13.0) * 3.0) - 1.0) * 0.45;
    float m = abs(B - A), at = A + sign(B - A) * clamp(v - (1.6 - m) * 0.5, 0.0, m), slant = m > 0.01 && abs(at - A) > 0.001 && abs(at - B) > 0.001 ? 0.7071 : 1.0, dx = (x - (i + 0.5) * 1.5 - at) * slant;
    dark = max(dark, tbLine(dx, 0.11, w)); edge = max(edge, tbLine(dx - 0.13, 0.025, w)); if (h > 0.52) lit = max(lit, tbLine(dx, 0.045, w)); }
  o *= 0.95 + 0.1 * tbH1(i0 * 1.5); o = mix(o, ${V('#abbedc')}, 0.8 * edge); o = mix(o, ${V('#485c86')}, dark); o = mix(o, ${V(LIGHT)}, lit); tbGlow = lit; return o; `, ALONG);
// round and slanting land: great fitted blocks, some with a ring of light let in
const blocks = (lit) => paint('relicWallR' + lit, WALL, /* glsl */`vec4 t = tbCell(p, n, 3.6); float h = tbH(t.yzw + 3.0); vec3 dark = ${V('#4c618a')}, o = ${V(WALL)} * (0.92 + 0.16 * h); if (h > 0.45) { o = mix(o, dark, tbLine(t.x - 0.42, 0.1, w)); float l = tbLine(t.x - 0.42, 0.045, w) * ${lit.toFixed(1)}; o = mix(o, ${V(LIGHT)}, l); tbGlow = l; } o = mix(o, ${V('#a9bcda')}, 0.7 * tbLine(t.x - 0.1, 0.025, w)); return mix(dark, o, 1.0 - tbIn(t.x - 0.04, w)); `);
const cut = { join: (f, h, b) => (f <= 0 || h <= 0 ? Math.max(f, h) - b : Math.max(f, h, (f + h) * 0.7071 * 1.06) - b), corner: (x, z) => Math.max(x, z, (x + z) * Math.SQRT1_2), sharp: true, trim: true };
const edge = (S, L, runs) => { mould(S, runs, colour('#657aa0'), bar(-0.08, 0.08, -0.3, -0.02), { over: OVER, cut: true }); mould(L, runs, colour(LIGHT), bar(-0.02, 0.105, -0.2, -0.12, 0.015), { over: OVER, cut: true }); };
// A rib: wide and deep at the foot, leaning back into the wall
const RIB = () => slab('labRib', [[-0.5, 0], [0.5, 0], [0.36, 1], [-0.36, 1]], 1, 0.06);
function ribs(q) {
  const S = newBatch(), L = newBatch(); edge(S, L, q.runs); const deepest = Math.min(60, Math.max(0, ...q.runs.filter((r) => r.face === 'top' && r.kind === 'free').map((r) => r.drop)));
  for (let y = 1.7; y < deepest - 1.3; y += 2.6) { mould(S, q.runs, colour('#9aafce'), [[-0.08, -0.34], [0.05, -0.34], [0.2, -0.16], [0.2, 0], [0.1, 0.12], [-0.08, 0.12]], { over: OVER, cut: true, down: y, least: y + 1.3 }); mould(L, q.runs, colour(LIGHT), bar(-0.04, 0.09, -0.46, -0.34, 0.02), { over: OVER, cut: true, down: y, least: y + 1.3 }); }
  for (const s of posts(q.runs, { every: 4, over: OVER, ends: 0.8, least: 1.5 })) { const h = Math.min(s.high - 0.36, 5), y0 = -s.high, D = Math.min(0.62, h * 0.22), W = 0.95; wedge(S, s, y0, h, W, D, colour('#93a8c8'), colour('#aabdd8')); wedge(L, s, y0 + h * 0.14, h * 0.56, 0.1, D, colour(LIGHT), colour(LIGHT), h); }
  return all(solids(S), lights(L));
}
// A leaning body against the wall: `D` deep at the foot of a rib `full` high, a thin edge deep at its top. A strip on its face follows the same lean
function wedge(B, s, y, h, w, D, side, front, full = 0) {
  const at = (x, v, z) => s.p.map((c, i) => c + s.u[i] * x + (i === 1 ? v : 0) + s.out[i] * z), deep = (v) => (full ? 0.02 : 0) + D + (0.1 - D) * Math.max(0, (v + s.high) / (full || h)), a = y, b = y + h, w1 = full ? w : w * 0.72, c = full ? 0 : 0.12;
  const P = [[-w / 2, a, -0.1], [-w / 2, a, deep(a) - c], [-w / 2 + c, a, deep(a)], [w / 2 - c, a, deep(a)], [w / 2, a, deep(a) - c], [w / 2, a, -0.1]], Q = P.map(([x, , z], i) => [x * w1 / w, b, z < 0 ? z : i === 1 || i === 4 ? deep(b) - c * 0.6 : deep(b)]);
  const face = (pts, t) => { const e = pts.map((p) => at(...p)), f = B.pos.length / 3, A = e[1].map((v, i) => v - e[0][i]), C = e[2].map((v, i) => v - e[0][i]), m = [A[1] * C[2] - A[2] * C[1], A[2] * C[0] - A[0] * C[2], A[0] * C[1] - A[1] * C[0]], l = Math.hypot(...m) || 1; for (const p of e) { B.pos.push(...p); B.nor.push(...m.map((v) => v / l)); B.col.push(...t); } for (let i = 1; i < pts.length - 1; i++) B.idx.push(f, f + i, f + i + 1); };
  if (full) { const o = [P[2], P[3], Q[3], Q[2]], k = o.map(([x, v, z]) => [x, v, z - 0.06]); face(o, front); face([k[1], k[0], k[3], k[2]], front); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; face([k[i], k[j], o[j], o[i]], front); } return; }
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; face([P[i], P[j], Q[j], Q[i]], i === 2 ? front : side); } face([...P].reverse(), side); face(Q, front);
}
const lines = (q) => { const S = newBatch(), L = newBatch(); edge(S, L, q.runs); mould(S, q.runs, colour('#6f85ab'), [[-0.08, 0], [0.16, 0], [0.16, 0.22], [0.02, 0.42], [-0.08, 0.42]], { over: OVER, cut: true, from: 'foot', least: 1.2 }); return all(solids(S), lights(L)); };
export default {
  id: 'labRelic', label: 'Lab: relic', words: { cover: 'Slabs', earth: 'Walls' }, design: { cover: SLAB, earth: { v1: WALL, v2: WALL } },
  shape: { overhang: OVER, capT: 0.5, capR: 0.42, capBevel: 0.16, bodyR: 0.42, bodyBevel: 0.09 }, lipShade: 0.74, sideTop: 1.06, sideBottom: 0.78,
  cover: { paint: even(SLAB), patch: 9, tint: { warm: [1.04, 1.02, 1], cool: [0.88, 0.93, 1], soft: [0.2, 0.8] }, material: { finish: LIT(0.16), shade: [1.05, 0.95, 0.85], paint: floor }, ...cut },
  sides: { tint: { warm: [1.05, 1.02, 1], cool: [0.88, 0.93, 1.02], freq: [1 / 8, 1 / 5, 1 / 8] }, ...cut }, curved: { paint: bent },
  vary: { label: 'Walls',
    v2: { label: 'Buttressed', sides: wall(WALL, courses, blocks(0.0)), dress: ribs },
    v1: { label: 'Inscribed', sides: wall(WALL, channels, blocks(1.0)), dress: lines } },
};
