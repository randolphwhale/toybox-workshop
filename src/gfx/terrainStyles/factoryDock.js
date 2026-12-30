// Factory: loading bay. Where the goods wait for the lorries. The edge of the floor is striped yellow and black all the way round.
//   crates      stacks of big wooden crates, some painted, with marks on them. The floor is pale concrete with painted bays.
//   containers  steel shipping containers in bright colours, ribbed, with doors at their ends. The floor is planks.
import { land } from './factoryLand.js';
import * as F from './factoryKit.js';
const { tone, shade } = F;
const FLOOR = '#eadcbd', PLANK = '#dfa765', GAP = '#8a5a3c', STEEL = '#5d5a78', IN = 0.3;
// ---- paintings ----
const concrete = (g, put, R, w, h) => { const n = 4, W = w / n; g.fillStyle = shade(FLOOR, 0.66); g.fillRect(0, 0, w, h); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) F.panel(g, i * W + 0.018, j * W + 0.018, W - 0.036, W - 0.036, 0.06, FLOOR, 0.97 + R() * 0.05, 0.03);
  for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h, r = 0.02 + R() * 0.03, c = shade(FLOOR, R() < 0.5 ? 0.84 : 1.35); put(x, y, 0.1, (X, Y) => { g.fillStyle = c; g.beginPath(); g.ellipse(X, Y, r * 1.5, r, 0.4, 0, F.TAU); g.fill(); }); } F.worn(g, put, R, w, h, 40, 0.055); };
const planks = (hex) => (g, put, R, w, h) => { const W = 0.5, L = 2; g.fillStyle = shade(hex, 0.52); g.fillRect(0, 0, w, h); // boards laid in squares, two metres each, turned by turns: no way to run looks more likely than another
  for (let j = 0; j < h / L; j++) for (let i = 0; i < w / L; i++) for (let k = 0; k < 4; k++) { const q = 0.92 + R() * 0.15, across = (i + j) % 2, x = i * L + (across ? 0 : k * W), y = j * L + (across ? k * W : 0), bw = across ? L : W, bh = across ? W : L; F.panel(g, x + 0.014, y + 0.014, bw - 0.028, bh - 0.028, 0.05, hex, q, 0.028);
    g.lineCap = 'round'; for (let m = 0; m < 5; m++) { g.strokeStyle = R() < 0.6 ? shade(hex, 0.86 * q) : shade(hex, 1.18 * q); g.lineWidth = 0.012 + R() * 0.012; const u = 0.08 + R() * 0.34, a = 0.1 + R() * 0.7, l = 0.4 + R() * 0.8; g.beginPath(); if (across) { g.moveTo(x + a, y + u); g.lineTo(x + Math.min(a + l, 1.9), y + u + 0.01); } else { g.moveTo(x + u, y + a); g.lineTo(x + u + 0.01, y + Math.min(a + l, 1.9)); } g.stroke(); }
    for (const e of [0.12, L - 0.12]) for (const u of [0.13, W - 0.13]) F.stud(g, across ? x + e : x + u, across ? y + u : y + e, 0.022, '#8d6b52'); } F.worn(g, put, R, w, h, 26, 0.05); };
// The floor's rim: stripes that lean, on every face of the floor that does not point up. They run on round the corners.
const striped = (p) => ({ ...p, key: p.key + 'stripes', glsl: p.glsl.replace(/#define tbPaint[^\n]*\n?/, '') + /* glsl */`
vec3 tbRim(vec3 p, vec3 n, vec3 c, vec2 uv){ vec3 o = tbLay(p, n, c, uv);
#ifndef TB_TRI
  float side = 1.0 - smoothstep(0.50, 0.62, n.y); if (side > 0.0) { float t = (p.x * (abs(n.x) > abs(n.z) ? 0.0 : sign(n.z)) - p.z * (abs(n.x) > abs(n.z) ? sign(n.x) : 0.0) + p.y) / 0.62, w = fwidth(t), f = abs(fract(t) - 0.5) * 2.0; float k = smoothstep(0.5 - w * 1.5, 0.5 + w * 1.5, f); o = mix(o, mix(vec3(0.085, 0.07, 0.10), vec3(1.0, 0.60, 0.045), k), side); }
#endif
  return o; }
#define tbPaint(P, N, C) tbRim(P, N, C, vMapUv)
` });
const gapFlat = (hex) => (g, put, R, w, h) => { g.fillStyle = shade(hex, 0.8); g.fillRect(0, 0, w, h); };
const cratesFlat = (g, put, R, w, h) => { const W = 1.5; g.fillStyle = shade(GAP, 0.7); g.fillRect(0, 0, w, h); for (let j = 0; j < h / W; j++) for (let i = 0; i < w / W; i++) { const x = i * W + 0.03, y = j * W + 0.03, s = W - 0.06, c = (i * 3 + j * 5) % 7 === 3 ? '#58a89a' : (i * 3 + j * 5) % 7 === 5 ? '#dd6a4a' : '#e0a864', k = 0.95 + R() * 0.1, m = 0.17; g.fillStyle = shade(c, 0.66 * k); F.rr(g, x, y, s, s, 0.05); for (let b = 0; b < 4; b++) { g.fillStyle = shade(c, 0.86 * k); g.fillRect(x + m, y + m + b * (s - 2 * m) / 4 + 0.01, s - 2 * m, (s - 2 * m) / 4 - 0.02); } g.save(); g.translate(x + s / 2, y + s / 2); g.rotate((i + j) % 2 ? 0.785 : -0.785); F.panel(g, -s * 0.6, -m / 2, s * 1.2, m, 0.02, c, k); g.restore(); F.panel(g, x, y, m, s, 0.03, c, k); F.panel(g, x + s - m, y, m, s, 0.03, c, k); F.panel(g, x, y, s, m, 0.03, c, k); F.panel(g, x, y + s - m, s, m, 0.03, c, k); } };
const COLS = ['#e2593f', '#3f9fa0', '#f3b53c', '#5b86c9', '#ef8a4a', '#6fae62'];
const steelFlat = (g, put, R, w, h) => { const H = 2, L = 4; for (let j = 0; j < h / H; j++) for (let i = 0; i < w / L; i++) { const c = COLS[(i * 2 + j * 3) % 6], x = i * L; g.fillStyle = shade(c, 0.78); g.fillRect(x, j * H, L, H); for (let k = 0; k < 13; k++) { const u = x + 0.22 + k * 0.28; g.fillStyle = shade(c, 0.6); g.fillRect(u + 0.02, j * H + 0.2, 0.17, H - 0.4); g.fillStyle = shade(c, 1.05); g.fillRect(u, j * H + 0.2, 0.14, H - 0.4); } F.panel(g, x + 0.01, j * H + 0.01, L - 0.02, 0.17, 0.02, c); F.panel(g, x + 0.01, j * H + H - 0.18, L - 0.02, 0.17, 0.02, c); F.panel(g, x + 0.01, j * H + 0.01, 0.17, H - 0.02, 0.02, c); F.panel(g, x + L - 0.18, j * H + 0.01, 0.17, H - 0.02, 0.02, c); } };

// ---- models ----
const MARK = { // stencils, in a square from -1 to 1: lists of flat shapes
  up: [[[-0.62, -0.1], [-0.22, -0.1], [-0.22, -0.8], [0.22, -0.8], [0.22, -0.1], [0.62, -0.1], [0, 0.75]]],
  glass: [[[-0.5, 0.75], [-0.36, 0.05], [0, -0.2], [0.36, 0.05], [0.5, 0.75]], [[-0.08, -0.62], [0.08, -0.62], [0.08, -0.1], [-0.08, -0.1]], [[-0.42, -0.78], [0.42, -0.78], [0.42, -0.6], [-0.42, -0.6]]],
  cog: [Array.from({ length: 32 }, (_, i) => { const a = (i - 0.5) / 32 * F.TAU, r = i % 4 < 2 ? 0.78 : 0.55; return [Math.cos(a) * r, Math.sin(a) * r]; })],
};
function mark(K, P, s, y, r, d, name, c, back) { for (const f of MARK[name]) K.plate(P, f.map(([u, v]) => [s + u * r, y + v * r]), d - 0.02, d + 0.008, c, { bevel: 0.002, edge: 1, heart: name === 'up' ? [s, y] : null }); if (name === 'cog') K.disc(P, s, y, r * 0.26, d - 0.01, d + 0.012, back, { seg: 10, bevel: 0.002, edge: 1 }); }
const SEAT = [1.38, 1.38, 1.05, 1.5, 1.2];
function crates(q) {
  const K = new F.Shop(), z = F.fit(q), e = q.shift.earth, WOOD = ['#e8b06a', '#dca05a', '#efbd7c', '#e3a964'].map((c) => tone(c)), PAINT = ['#58ab9c', '#de6847', '#f0b541'].map((c) => tone(c)), ink = tone('#6b3d2c'), pale = tone('#fff0d0'); F.fillOut(K, q, IN, tone(GAP, e));
  for (const w of F.kerbed(K, F.wallsOf(q, 0.01), IN, WOOD[1])) { const { F: P, a, b } = w; for (const [y0, y1, row] of F.rows(q, w, SEAT.map((v) => v * Math.max(0.6, z)), 0.42)) { const last = w.top && w.y1 - y1 < 0.01 ? 0.02 : 0, lo = y0 + 0.012, hi = y1 - 0.012 - last, h = hi - lo, m = Math.min(0.15, h * 0.17), pw = m * 0.62, OUT = 0.07, rowC = F.chance(row, 5)() < 0.2 ? PAINT[row % 3] : WOOD[row % 4]; if (h < 0.1) continue;
    for (const [on, s] of [[w.ca, a], [w.cb, b]]) if (on) { const [x, zz] = F.cornerAt(w, s, pw - OUT); K.post(x, zz, pw, lo, hi, rowC, { bevel: 0.022 }); }
    const A = w.ca ? a + 2 * pw - OUT : a, C = w.cb ? b - 2 * pw + OUT : b; if (C - A < 0.12) continue; const cut = F.piecesOf(A, C, 1.6 * Math.max(0.6, z), row * 13 + w.k + (w.sg > 0 ? 4 : 0));
    cut.forEach(([f, t], i) => { const Q = F.chance(f, w.plane, row, w.k), left = i === 0, right = i === cut.length - 1, edge = (left && w.ca) || (right && w.cb), c = edge ? rowC : Q() < 0.24 ? PAINT[Q() * 3 | 0] : WOOD[Q() * 4 | 0], d = edge ? 0 : -0.1 * Q() * z, s0 = f + (left ? 0 : 0.012), s1 = t - (right ? 0 : 0.012), wd = s1 - s0, back = c.map((v) => v * 0.78); if (wd < 0.1) return;
      const n = Math.max(1, Math.round(h / 0.3)); for (let j = 0; j < n; j++) K.box(P, s0 + 0.01, s1 - 0.01, lo + j * h / n + 0.007, lo + (j + 1) * h / n - 0.007, -IN - 0.05, 0.0 + d, back.map((v) => v * (0.94 + 0.12 * Q())), { bevel: 0.014 }); K.box(P, s0 + 0.02, s1 - 0.02, lo + 0.02, hi - 0.02, -IN - 0.05, -0.03 + d, back.map((v) => v * 0.5), { bevel: 0.005 });
      const o = { bevel: 0.02 }, ml = left && w.ca ? 0 : m, mr = right && w.cb ? 0 : m; K.box(P, s0, s1, hi - m, hi, -0.06 + d, 0.06 + d, c, o); K.box(P, s0, s1, lo, lo + m, -0.06 + d, 0.06 + d, c, o); if (ml) K.box(P, s0, s0 + m, lo + m * 0.9, hi - m * 0.9, -0.06 + d, 0.052 + d, c, o); if (mr) K.box(P, s1 - m, s1, lo + m * 0.9, hi - m * 0.9, -0.06 + d, 0.052 + d, c, o);
      const il = s0 + (ml || 0.02), ir = s1 - (mr || 0.02), kind = Q(); if (ir - il < 0.4 || h < 0.7) return; if (kind < 0.45) K.bar(P, Q() < 0.5 ? [il + 0.05, lo + m + 0.03] : [il + 0.05, hi - m - 0.03], Q() < 2 && kind < 0.22 ? [ir - 0.05, hi - m - 0.03] : [ir - 0.05, lo + m + 0.03], m * 0.95, -0.04 + d, 0.036 + d, c, { bevel: 0.016 });
      else if (kind < 0.85) mark(K, P, (il + ir) / 2, (lo + hi) / 2, Math.min(0.3, (ir - il) * 0.36, (h - 2 * m) * 0.42), d, ['up', 'glass', 'cog'][Q() * 3 | 0], PAINT.includes(c) ? pale : ink, back); else for (const u of [1 / 3, 2 / 3]) K.box(P, il + (ir - il) * u - m * 0.45, il + (ir - il) * u + m * 0.45, lo + m * 0.9, hi - m * 0.9, -0.04 + d, 0.04 + d, c, o); }); } }
  bayMarks(K, q); return F.parts(K);
}
const TALL = [2.3, 2.3, 2.3];
function containers(q) {
  const K = new F.Shop(), z = F.fit(q), C = COLS.map((c) => tone(c)), iron = tone('#4b4760'), pale = tone('#f6ead0'); F.fillOut(K, q, IN, tone(STEEL, q.shift.earth));
  for (const w of F.kerbed(K, F.wallsOf(q, 0.01), IN, iron)) { const { F: P, a, b } = w; for (const [y0, y1, row] of F.rows(q, w, TALL, 1.3)) { const last = w.top && w.y1 - y1 < 0.01 ? 0.02 : 0, lo = y0 + 0.015, hi = y1 - 0.015 - last, h = hi - lo, m = Math.min(0.17, h * 0.17), pw = m * 0.62, OUT = 0.07, rowC = C[(row * 2 + (row / 3 | 0)) % 6]; if (h < 0.1) continue;
    for (const [on, s] of [[w.ca, a], [w.cb, b]]) if (on) { const [x, zz] = F.cornerAt(w, s, pw - OUT); K.post(x, zz, pw, lo, hi, rowC); if (h > 0.9) for (const [u, v] of [[lo - 0.004, lo + 0.17], [hi - 0.17, hi + 0.004]]) K.post(x, zz, pw + 0.018, u, v, iron); }
    const A = w.ca ? a + 2 * pw - OUT : a, D = w.cb ? b - 2 * pw + OUT : b; if (D - A < 0.12) continue; const cut = F.bays(A, D, 5.2, row, w.plane);
    cut.forEach(([f, t], i) => { const Q = F.chance(f, w.plane, row, w.k), left = i === 0, right = i === cut.length - 1, edge = (left && w.ca) || (right && w.cb), c = edge ? rowC : C[Q() * 6 | 0], s0 = f + (left ? 0 : 0.02), s1 = t - (right ? 0 : 0.02), wd = s1 - s0, deep = c.map((v) => v * 0.74); if (wd < 0.1) return;
      K.box(P, s0, s1, lo, hi, -IN - 0.05, -0.05, deep, { bevel: 0.01 }); const ml = left && w.ca ? 0 : m, mr = right && w.cb ? 0 : m; K.box(P, s0, s1, hi - m, hi, -0.1, 0.06, c); K.box(P, s0, s1, lo, lo + m, -0.1, 0.06, c); if (ml) K.box(P, s0, s0 + m, lo, hi, -0.1, 0.064, c); if (mr) K.box(P, s1 - m, s1, lo, hi, -0.1, 0.064, c);
      const il = s0 + (ml || 0.05), ir = s1 - (mr || 0.05), u0 = lo + m, u1 = hi - m; if (u1 - u0 < 0.12) return;
      if (wd < 3.6 && wd > 1.3 && h > 1.3) { const mid = (il + ir) / 2; for (const [x0, x1, sg] of [[il + 0.02, mid - 0.015, -1], [mid + 0.015, ir - 0.02, 1]]) { K.box(P, x0, x1, u0 + 0.015, u1 - 0.015, -0.08, 0.0, c.map((v) => v * 0.92)); const g = (u1 - u0 - 0.2) / 3; for (let j = 0; j < 3; j++) K.box(P, x0 + 0.09, x1 - 0.09, u0 + 0.13 + j * g, u0 + 0.06 + (j + 1) * g, -0.02, 0.014, deep, { bevel: 0.01, edge: 0.85 }); for (const k of [0.3, 0.72]) { const x = x0 + (x1 - x0) * k; K.lathe(P(x, u0 - 0.03, 0.045), [0, 1, 0], [[0, 0.028, 1], [u1 - u0 + 0.06, 0.028, 1]], pale, { seg: 6, shine: 0.5 }); for (const y of [0.12, 0.88]) K.box(P, x - 0.06, x + 0.06, u0 + (u1 - u0) * y - 0.04, u0 + (u1 - u0) * y + 0.04, -0.01, 0.085, iron); K.box(P, x - (sg > 0 ? 0.02 : 0.24), x + (sg > 0 ? 0.24 : 0.02), u0 + (u1 - u0) * 0.4, u0 + (u1 - u0) * 0.4 + 0.06, 0.02, 0.095, pale); } } }
      else { const n = Math.max(1, Math.round((ir - il) / 0.31)), g = (ir - il) / n, sign = wd > 3.4 && h > 1.5 ? 1 : 0, mid = (il + ir) / 2; for (let j = 0; j < n; j++) { const x = il + (j + 0.5) * g; K.box(P, x - g * 0.3, x + g * 0.3, u0 + 0.02, u1 - 0.02, -0.08, 0.012, c, { bevel: 0.035, edge: 0.9 }); } if (sign) { const r = Math.min(0.42, (u1 - u0) * 0.36), name = ['cog', 'up', 'glass'][Q() * 3 | 0]; K.disc(P, mid, (u0 + u1) / 2, r * 1.25, -0.02, 0.028, pale, { seg: 18, bevel: 0.01 }); mark(K, P, mid, (u0 + u1) / 2, r * 0.95, 0.03, name, deep, pale); } } }); } }
  return F.parts(K);
}
// painted bays on the concrete: the corners of a square and a mark in the middle
function bayMarks(K, q) { const c = tone('#ffb42a'); for (const { F: P, R } of F.floorSpots(q, { g: 4, m: 1.6, share: 0.4 })) { const r = 1.3, l = 0.62, o = { bevel: 0.002, edge: 1 }, b = 0.13; for (const u of [-1, 1]) for (const v of [-1, 1]) { const s = [u * r, u * (r - l)].sort((x, y) => x - y), t = [v * r, v * (r - l)].sort((x, y) => x - y), e = [v * r, v * (r - b)].sort((x, y) => x - y), g = [u * r, u * (r - b)].sort((x, y) => x - y); K.box(P, s[0], s[1], e[0], e[1], -0.02, 0.008, c, o); K.box(P, g[0], g[1], t[0], t[1], -0.02, 0.0085, c, o); } mark(K, P, 0, 0, 0.5, 0, ['cog', 'up', 'glass'][R() * 3 | 0], c, tone(FLOOR, q.shift.cover)); } }
export default {
  id: 'factory_dock', label: 'Factory: loading bay', words: { cover: 'Floor', earth: 'Gaps' }, design: { cover: FLOOR, earth: { v1: STEEL, v2: GAP } }, row: true,
  shape: { overhang: 0.16, capT: 0.34, capR: 0.1, capBevel: 0.08, bodyR: 0.1, bodyBevel: 0.05 }, lipShade: 0.86, sideTop: 1.0, sideBottom: 0.88, curved: {}, cover: F.COVER(FLOOR), sides: F.SIDES, blades: F.loose(0.03),
  vary: { label: 'Goods',
    v2: { label: 'Crates', cover: F.COVER(FLOOR, striped(F.floorPaint('dock-floor', FLOOR, concrete))), sides: F.both('v2', GAP, F.wallPaint('dock-gap', GAP, gapFlat(GAP), 2, 2), F.wallPaint('dock-crates', GAP, cratesFlat, 6, 3), IN), dress: crates, landDress: land('crates') },
    v1: { label: 'Containers', design: { cover: PLANK, earth: { v1: STEEL, v2: STEEL } }, cover: F.COVER(PLANK, striped(F.floorPaint('dock-planks', PLANK, planks(PLANK)))), sides: F.both('v1', STEEL, F.wallPaint('dock-steel', STEEL, gapFlat(STEEL), 2, 2), F.wallPaint('dock-boxes', STEEL, steelFlat, 8, 4), IN), dress: containers, landDress: land('containers') } },
};
