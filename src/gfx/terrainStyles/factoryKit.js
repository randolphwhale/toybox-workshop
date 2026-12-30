// Shared by the factory designs: bevelled plates, turned parts and cog wheels as closed little models, walls divided into even bays, and
// paintings drawn in metres. Factory is warm, worn and mechanical: painted iron, brick, timber, brass, furnace light. (Lab keeps the
// cool, clean, glowing side: pale panels, glass, hexagons. Agreed between the two, 2026-12-30.)
import * as B from './beachKit.js';
import { flatPaint, overlay, warm } from './desertKit.js';
import { shiftColour } from '../paletteShades.js';
import { terrainMaterial } from '../terrainMaterial.js';
import { rng } from '../terrainPaint.js';

export const TAU = Math.PI * 2, { mix, lin, chance, fit } = B, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export { flatPaint, overlay, warm };
const mul = (c, k) => c.map((v) => v * k), kept = new Map();
// a colour for a model. shift: the maker's own colour for the walls or the floor, for parts made of the same stuff
export const tone = (hex, shift = null) => { const id = shift ? shift.key + hex : hex; let c = kept.get(id); if (!c) kept.set(id, c = lin(shift ? shiftColour(hex, shift) : hex)); return c; };

// ---- models ----
export class Shop extends B.Kit {
  tri(P, N, C) { const [a, b, c] = P, u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]), x = B.cross(u, w), m = N[0].map((v, k) => v + N[1][k] + N[2][k]), at = this.pos.length / 3; if (Math.hypot(...x) < 1e-9) return; const flip = B.dot(x, m) < 0;
    for (const i of [0, 1, 2]) { this.pos.push(...P[i]); this.nor.push(...B.unit(N[i])); this.col.push(...C[i]); } this.idx.push(at, at + (flip ? 2 : 1), at + (flip ? 1 : 2)); }
  quad(P, N, C) { this.tri([P[0], P[1], P[2]], [N[0], N[1], N[2]], [C[0], C[1], C[2]]); this.tri([P[0], P[2], P[3]], [N[0], N[2], N[3]], [C[0], C[2], C[3]]); }
  // A flat outline [[s, y], ...] standing out from the wall from d0 to d1, its front rim bevelled. F(s, y, d) -> a place (see wallsOf).
  // c: the front, edge: the bevel (lighter: worn paint catches the light), side; foot: how dark the sides get at the back. smooth: a round outline
  plate(F, pts, d0, d1, c, { bevel = 0.03, edge = 1.16, side = 0.86, foot = 0.62, smooth = false, back = true, heart = null } = {}) {
    const n = pts.length, O = F(0, 0, 0), V = (s, y, d) => F(s, y, d).map((v, k) => v - O[k]); let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }); if (area < 0) pts = [...pts].reverse();
    const en = pts.map((p, i) => { const q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; }), miter = pts.map((_, i) => { const a = en[(i + n - 1) % n], b = en[i], k = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / Math.max(0.35, k), (a[1] + b[1]) / Math.max(0.35, k)]; });
    bevel = Math.min(bevel, (d1 - d0) * 0.8); const cut = bevel > 0.0125; if (!cut) bevel = 0; // too fine to see: a plain edge
    const inn = pts.map((p, i) => [p[0] - miter[i][0] * bevel, p[1] - miter[i][1] * bevel]), mid = heart || pts.reduce((m, p) => [m[0] + p[0] / n, m[1] + p[1] / n], [0, 0]), d2 = d1 - bevel, f = V(0, 0, 1), Fc = mul(c, foot * side), Sc = mul(c, side), Ec = mul(c, edge), b0 = V(0, 0, -1);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, p = pts[i], q = pts[j], na = smooth ? miter[i] : en[i], nb = smooth ? miter[j] : en[i], A = V(na[0], na[1], 0), Bn = V(nb[0], nb[1], 0), Ab = A.map((v, k) => v + f[k]), Bb = Bn.map((v, k) => v + f[k]);
      this.quad([F(...p, d0), F(...q, d0), F(...q, d2), F(...p, d2)], [A, Bn, Bn, A], [Fc, Fc, Sc, Sc]);
      if (cut) this.quad([F(...p, d2), F(...q, d2), F(...inn[j], d1), F(...inn[i], d1)], [Ab, Bb, Bb, Ab], [Ec, Ec, Ec, Ec]);
      if (n !== 4 || i === 0) { if (n === 4) this.quad(inn.map((r) => F(...r, d1)), [f, f, f, f], [c, c, c, c]); else this.tri([F(...mid, d1), F(...inn[i], d1), F(...inn[j], d1)], [f, f, f], [c, c, c]);
        if (back) { if (n === 4) this.quad(pts.map((r) => F(...r, d0)), [b0, b0, b0, b0], [Fc, Fc, Fc, Fc]); else this.tri([F(...mid, d0), F(...p, d0), F(...q, d0)], [b0, b0, b0], [Fc, Fc, Fc]); } } }
  }
  box(F, s0, s1, y0, y1, d0, d1, c, o) { if (s1 - s0 > 0.02 && y1 - y0 > 0.02) this.plate(F, [[s0, y0], [s1, y0], [s1, y1], [s0, y1]], d0, d1, c, { ...o, bevel: Math.min(o?.bevel ?? 0.03, (s1 - s0) / 3, (y1 - y0) / 3) }); }
  disc(F, s, y, r, d0, d1, c, { seg = 12, ...o } = {}) { this.plate(F, circle(s, y, r, seg), d0, d1, c, { smooth: true, bevel: Math.min(0.03, r * 0.3), ...o }); }
  // a bar from one place on the wall to another, w wide
  bar(F, a, b, w, d0, d1, c, o) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * w / 2, y = (b[0] - a[0]) / l * w / 2; this.plate(F, [[a[0] - x, a[1] - y], [b[0] - x, b[1] - y], [b[0] + x, b[1] + y], [a[0] + x, a[1] + y]], d0, d1, c, { ...o, bevel: Math.min(o?.bevel ?? 0.025, w / 3, l / 3) }); }
  // a cog wheel: N teeth of module M (pitch radius N * M / 2), one tooth at angle `turn`
  cog(F, s, y, N, M, turn, d0, d1, c, { hub = c, hole = null, spokes = 0, deep = null } = {}) {
    const r = N * M / 2, out = r + M * 0.8, low = r - M * 0.95, pts = []; for (let i = 0; i < N; i++) for (const [a, q] of [[-0.30, low], [-0.17, out], [0.17, out], [0.30, low]]) { const t = turn + (i + a) / N * TAU; pts.push([s + Math.cos(t) * q, y + Math.sin(t) * q]); }
    this.plate(F, pts, d0, d1, c, { bevel: Math.min(0.022, M * 0.2) }); const dark = deep || mul(c, 0.42), rim = low * 0.8;
    if (spokes && low > 0.24) { this.disc(F, s, y, rim, d1 - 0.05, d1 + 0.006, dark, { bevel: 0.004, edge: 0.8, seg: 18 }); for (let i = 0; i < spokes; i++) { const t = turn + i / spokes * TAU; this.bar(F, [s, y], [s + Math.cos(t) * rim * 1.02, y + Math.sin(t) * rim * 1.02], M * 1.15, d1 - 0.04, d1 + 0.035, c); } }
    const h = Math.max(M * 0.9, r * 0.28); this.disc(F, s, y, h, d1 - 0.04, d1 + 0.075, hub, { seg: 12 }); this.disc(F, s, y, h * 0.42, d1, d1 + 0.095, hole || mul(hub, 0.45), { seg: 8, bevel: 0.01 });
  }
  // turned parts along a line from a: rows [metres along dir, radius, hard?, colour?]; shine: a painted light along the side that looks up
  lathe(a, dir, rows, c, { seg = 10, up = [0, 1, 0], out = null, shine = 1 } = {}) {
    dir = B.unit(dir); let U = out || (Math.abs(B.dot(dir, up)) > 0.9 ? [1, 0, 0] : up); U = B.unit(U.map((v, k) => v - dir[k] * B.dot(U, dir))); const W = B.cross(dir, U), n = rows.length, ring = (i, k) => { const t = (k % seg) / seg * TAU, o = U.map((v, j) => v * Math.cos(t) + W[j] * Math.sin(t)); return [a.map((v, j) => v + dir[j] * rows[i][0] + o[j] * rows[i][1]), o]; };
    const lit = (k) => { const q = Math.cos((k / seg) * TAU - 0.35); return mix(1, 0.72 + 0.36 * Math.max(0, q) + (q > 0.86 ? 0.22 : 0), shine); }, slope = rows.slice(1).map((r, i) => { const dt = r[0] - rows[i][0], dr = r[1] - rows[i][1], l = Math.hypot(dt, dr) || 1; return [dt / l, -dr / l]; }), nr = (o, s) => o.map((v, j) => v * s[0] + dir[j] * s[1]);
    for (let i = 0; i + 1 < n; i++) { const col = rows[i][3] || c, s = slope[i], s0 = i && !rows[i][2] ? [s[0] + slope[i - 1][0], s[1] + slope[i - 1][1]] : s, s1 = i + 2 < n && !rows[i + 1][2] ? [s[0] + slope[i + 1][0], s[1] + slope[i + 1][1]] : s;
      for (let k = 0; k < seg; k++) { const [p, o] = ring(i, k), [q, o2] = ring(i, k + 1), [r, ] = ring(i + 1, k + 1), [t, ] = ring(i + 1, k), A = mul(col, lit(k)), D = mul(col, lit(k + 1)); this.quad([p, q, r, t], [nr(o, s0), nr(o2, s0), nr(o2, s1), nr(o, s1)], [A, D, D, A]); } }
    for (const [i, sg] of [[0, -1], [n - 1, 1]]) if (rows[i][1] > 1e-4) for (let k = 0; k < seg; k++) { const m = a.map((v, j) => v + dir[j] * rows[i][0]), e = dir.map((v) => v * sg), col = mul(rows[Math.min(i, n - 1)][3] || c, 0.92); this.tri([m, ring(i, k)[0], ring(i, k + 1)[0]], [e, e, e], [col, col, col]); }
  }
  // a square post on an outer corner of the wall, once for both walls that meet there
  post(x, z, h, y0, y1, c, o = {}) { const id = [x, z, y0, y1].map((v) => v.toFixed(2)).join(); if (!(this.done ||= new Set()).has(id)) { this.done.add(id); const F = (s, y, d) => [x + s, d, z + y]; this.plate(F, [[-h, -h], [h, -h], [h, h], [-h, h]], y0, y1, c, { side: 1, foot: 0.8, edge: 1.12, ...o, bevel: Math.min(o.bevel ?? 0.03, h * 0.5) }); } }
}
// The wall stands back `inset` metres behind what is in front of it. Fill it out again where nothing is: beside a side that carries cover, and on a block too small for it
export function fillOut(K, q, inset, c) { const z = fit(q), i = z < 1 ? inset * z * 0.75 : inset, E = 0.45; for (const b of q.body) { const on = (f, a, at) => q.stretches.some((s) => s.f === f && Math.abs(s.c - at) < E && s.cells.some((k) => { const [y0, y1, s0, s1] = a ? [k.q0, k.q1, k.p0, k.p1] : [k.p0, k.p1, k.q0, k.q1], o = 2 - a; return y0 < b.hi[1] - 0.05 && y1 > b.lo[1] + 0.05 && s0 < b.hi[o] - 0.05 && s1 > b.lo[o] + 0.05; }));
  const cov = [on('left', 0, b.lo[0]), on('right', 0, b.hi[0]), on('back', 2, b.lo[2]), on('front', 2, b.hi[2])]; if (z >= 1 && !cov.some(Boolean)) continue; const [x0, x1, z0, z1] = [b.lo[0] + (cov[0] ? 0.003 : i), b.hi[0] - (cov[1] ? 0.003 : i), b.lo[2] + (cov[2] ? 0.003 : i), b.hi[2] - (cov[3] ? 0.003 : i)];
  if (x1 - x0 > 0.1 && z1 - z0 > 0.1) K.plate((s, t, h) => [s, h, t], [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], b.lo[1] + 0.006, b.hi[1] - 0.006, c, { side: 1, foot: 0.8, bevel: 0 }); } }
// Bare ground: a kerb closes the top of everything that stands in front of the wall, level with the ground. -> the walls below it
export function kerbed(K, list, inset, c) { return list.map((w) => { if (!w.top || w.H < 0.12) return w; const h = Math.min(0.13, w.H * 0.3), OUT = 0.07; for (const [on, s] of [[w.ca, w.a], [w.cb, w.b]]) if (on) { const [x, z] = cornerAt(w, s, inset / 2); K.post(x, z, inset / 2 + OUT, w.y1 - h, w.y1 - 0.004, c); }
  K.box(w.F, w.ca ? w.a + inset : w.a, w.cb ? w.b - inset : w.b, w.y1 - h, w.y1 - 0.004, -inset - 0.06, OUT, c); return { ...w, y1: w.y1 - h, H: w.H - h, top: false, bare: true }; }); }
// Behind an open frame the wall stands back `inset` metres. This closes the corner between the two, so that no sky shows past the post
export const closeCorner = (K, w, s, near, inset, y0, y1, c) => { const h = (inset + 0.06 - near) / 2; if (h < 0.02) return; const [x, z] = cornerAt(w, s, near + h); K.post(x, z, h, y0, y1, c, { bevel: 0.005, edge: 1 }); };
export const circle = (s, y, r, seg = 12, turn = 0) => Array.from({ length: seg }, (_, i) => { const t = turn + i / seg * TAU; return [s + Math.cos(t) * r, y + Math.sin(t) * r]; });
export const arch = (s, y0, w, h, seg = 8) => [[s - w, y0], [s + w, y0], ...Array.from({ length: seg + 1 }, (_, i) => { const t = i / seg * Math.PI; return [s + Math.cos(t) * w, y0 + h - w + Math.sin(t) * w]; })];
// the turn a cog of N2 teeth needs to mesh with one of N1 teeth turned t1; at: the angle from the first to the second
export const mesh = (N1, t1, at, N2) => { const a = ((at - t1) * N1 / TAU % 1 + 1) % 1; return at + Math.PI - (0.5 - a) * TAU / N2; };

// The open walls, each with F(s, y, d): s metres along, y height, d out of the wall's plane. a..b, y0..y1, ca / cb: an outer corner there. into: how far it runs up into the cover
export const wallsOf = (q, into = 0.05) => B.walls(q, into).map((w) => ({ ...w, y0: w.y0 + 0.012 /* clear of the wall's own underside */ })).map((w) => ({ ...w, H: w.y1 - w.y0, F: (s, y, d) => { const p = [0, y, 0]; p[w.k] = s; p[w.o] = w.plane + w.sg * d; return p; }, R: chance(w.a, w.plane, w.k * 3 + w.sg, w.y0) }));
// Even bays of about `size` metres, -> [[from, to, number, chance], ...]
export const bays = (a, b, size, ...seed) => { const n = Math.max(1, Math.round((b - a) / size)); return Array.from({ length: n }, (_, i) => { const f = a + (b - a) * i / n, t = a + (b - a) * (i + 1) / n; return [f, t, i, chance((f + t) / 2, ...seed)]; }); };

let lamp = null; // furnace light and lit windows
export const glowMaterial = () => { if (!lamp) { lamp = terrainMaterial({ amp: 0, shade: [1, 1, 1] }); lamp.emissive.set('#8a4a10'); } return lamp; };
let paint = null; // painted iron and brass: like the small things on the beach, with a little warmth in the shade
export const paintedMaterial = () => { if (!paint) { paint = terrainMaterial({ amp: 0, shade: [1, 1, 1], finish: warm(0.45) }); paint.emissive.set('#120d08'); } return paint; };
export const parts = (K, G = null) => [K.mesh(paintedMaterial(), 'works'), G && G.mesh(glowMaterial(), 'glow')].filter(Boolean);

// ---- sides and paintings ----
// One of the two choices: a plain colour with a painting laid over it, and another painting (round) for land without models in front of it
export const sidesFor = (hex, paintIt, inset = 0) => ({ inset, v1: { paint: flatPaint(hex, 4), plain: flatPaint(hex), material: { paint: paintIt } }, v2: { paint: flatPaint(hex), plain: flatPaint(hex), layers: [[60, inset, '#ffffff']], material: { paint: paintIt } } });
export const both = (mode, hex, paintIt, round = paintIt, inset = 0) => { const paint = round.round(mode === 'v1' ? 16 : 4); return { ...sidesFor(hex, paintIt, inset), crisp: { paint }, curved: { paint } }; };
// A painting w x h metres, `px` points to the metre, that repeats: draw(g, put) in metres, y down; put(x, y, r, f) draws f(X, Y) again over the borders it crosses
export const drawn = (w, h, px, draw) => () => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const g = c.getContext('2d'); g.scale(c.width / w, c.height / h);
  draw(g, (x, y, r, f) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) if (x + ox > -r && x + ox < w + r && y + oy > -r && y + oy < h + r) f(x + ox, y + oy); }, rng(w * 97 + h * 31), w, h); return c; };
export const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const shade = (hex, k) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return `rgb(${c.map((v) => Math.round(clamp(k > 1 ? v + (255 - v) * (k - 1) : v * k, 0, 255))).join()})`; };
// a raised plate with a soft light along its top and left and a shade along its foot
export function panel(g, x, y, w, h, r, hex, k = 1, lift = 0.03) { g.fillStyle = shade(hex, 0.68 * k); rr(g, x, y, w, h, r); g.fillStyle = shade(hex, 1.3 * k); rr(g, x, y, w - lift * 0.5, h - lift, r); g.fillStyle = shade(hex, k); rr(g, x + lift * 0.8, y + lift * 0.8, w - lift * 1.6, h - lift * 1.9, Math.max(0.01, r - lift * 0.6)); }
export function stud(g, x, y, r, hex) { g.fillStyle = shade(hex, 0.62); g.beginPath(); g.arc(x + r * 0.2, y + r * 0.3, r, 0, TAU); g.fill(); g.fillStyle = shade(hex, 1.14); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = shade(hex, 1.5); g.beginPath(); g.arc(x - r * 0.25, y - r * 0.3, r * 0.42, 0, TAU); g.fill(); }
// soft wear over a finished painting: broad faint patches, lighter and darker
export function worn(g, put, R, w, h, many = 30, a = 0.05) { for (let i = 0; i < many; i++) { const r = 0.3 + R() * 0.9, c = R() < 0.5 ? '255,244,214' : '60,34,30'; put(R() * w, R() * h, r, (x, y) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); }); } }

// ---- lying on the floor ---- loose nuts, bolts and small cogs, where the meadow has its blades of grass
const LOOSE = ['#f0b83c', '#e9e2d2', '#d77a45'].map(lin);
function nut(K, put, R) { const F = (s, y, d) => put(s, d, y), c = LOOSE[R() * 3 | 0], r = 0.12 + 0.04 * R(); K.plate(F, circle(0, 0, r, 6), -0.03, 0.09, c, { bevel: 0.02 }); K.disc(F, 0, 0, r * 0.5, 0.02, 0.094, mul(c, 0.36), { seg: 8, bevel: 0.004 }); }
function bolt(K, put, R) { const c = LOOSE[R() * 3 | 0], r = 0.05, a = put(0, 0.085, 0), dir = put(1, 0.085, 0).map((v, k) => v - a[k]), up = put(0, 1.085, 0).map((v, k) => v - a[k]); K.lathe(a, dir, [[0, 0.095, 1], [0.08, 0.095, 1], [0.08, r, 1], [0.2, r, 0], [0.34, r, 1, mul(c, 0.8)], [0.37, r * 0.7, 1]], c, { seg: 6, up }); }
function smallCog(K, put, R) { const F = (s, y, d) => put(s, d, y), c = LOOSE[R() * 3 | 0]; K.cog(F, 0, 0, 8, 0.05, 0, -0.03, 0.07, c); }
export const loose = (density = 0.05) => ({ ...B.litter([]), density, margin: 0.5, max: 120, material: () => paintedMaterial(), draw(Bt, { p, n, R }) { const K = Object.assign(new Shop(), { pos: Bt.pos, nor: Bt.nor, col: Bt.col, idx: Bt.idx }), put = B.stand(p, n, R() * TAU), k = R(); (k < 0.45 ? nut : k < 0.8 ? bolt : smallCog)(K, put, R); } });
// Places on the floor with room m metres every way, on a lattice of `g` metres that lies on the floor painting: [{ F(s, y, d), R }], s and y level, d up. share: how many are taken
export function floorSpots({ stretches }, { g, m, share, at = 0.5, max = 40 }) {
  const out = []; for (const S of stretches) { if (S.f !== 'top') continue; const on = (x, z) => S.cells.some((c) => z > c.p0 - 0.001 && z < c.p1 + 0.001 && x > c.q0 - 0.001 && x < c.q1 + 0.001), lo = [1e9, 1e9], hi = [-1e9, -1e9]; for (const c of S.cells) { lo[0] = Math.min(lo[0], c.q0); hi[0] = Math.max(hi[0], c.q1); lo[1] = Math.min(lo[1], c.p0); hi[1] = Math.max(hi[1], c.p1); }
    for (let i = Math.floor(lo[0] / g); i * g < hi[0]; i++) for (let j = Math.floor(lo[1] / g); j * g < hi[1]; j++) { const x = (i + at) * g, z = (j + at) * g, R = chance(i, j, 77, S.c); if (R() > share) continue; let ok = true; for (const a of [-1, -0.5, 0, 0.5, 1]) for (const b of [-1, -0.5, 0, 0.5, 1]) if (!on(x + a * m, z + b * m)) ok = false; if (!ok || out.some((o) => o.y === S.c && Math.hypot(o.x - x, o.z - z) < m * 2.6)) continue;
      out.push({ x, z, y: S.c, R, F: (s, y, d) => [x + s, S.c + d, z + y] }); } }
  return out.length > max ? out.sort((a, b) => a.R() - b.R()).slice(0, max) : out;
}
// a hand wheel or a flywheel facing out of the wall
export function wheel(K, F, s, y, r, d0, d1, c, { spokes = 5, dark, hub = c, turn = 0 }) { K.disc(F, s, y, r, d0, d1, c, { seg: 16, bevel: Math.min(0.03, r * 0.1) }); K.disc(F, s, y, r * 0.76, d1 - 0.03, d1 + 0.005, dark, { seg: 16, bevel: 0.004 }); for (let i = 0; i < spokes; i++) { const t = turn + i / spokes * TAU; K.bar(F, [s, y], [s + Math.cos(t) * r * 0.8, y + Math.sin(t) * r * 0.8], r * 0.17, d1 - 0.03, d1 + 0.025, c); } K.disc(F, s, y, r * 0.26, d1 - 0.03, d1 + 0.05, hub, { seg: 8 }); }
export function gauge(K, F, s, y, r, d, R) { K.disc(F, s, y, r, d - 0.12, d + 0.04, tone('#d99a35'), { seg: 12 }); K.disc(F, s, y, r * 0.8, d, d + 0.05, tone('#fff3d8'), { seg: 10, bevel: 0.006 }); const t = 0.5 + R() * 2.2; for (const k of [0.35, 1.57, 2.8]) K.bar(F, [s + Math.cos(k) * r * 0.5, y + Math.sin(k) * r * 0.5], [s + Math.cos(k) * r * 0.72, y + Math.sin(k) * r * 0.72], r * 0.12, d + 0.04, d + 0.056, tone('#5a4038'), { bevel: 0 }); K.bar(F, [s - Math.cos(t) * r * 0.15, y - Math.sin(t) * r * 0.15], [s + Math.cos(t) * r * 0.62, y + Math.sin(t) * r * 0.62], r * 0.13, d + 0.04, d + 0.064, tone('#e0492f'), { bevel: 0 }); }
// the wall's height shared out in rows measured from the highest ground, so joined blocks line up: [[y0, y1, number], ...]
export function rows(q, w, sizes, least = 0.4) { const peak = Math.max(...q.body.map((b) => b.hi[1])), out = []; let y = peak, i = 0; while (y > w.y0 + 0.01 && i < 200) { let to = y - sizes[i % sizes.length]; if (to < w.y0 + least) to = w.y0; const a = Math.max(to, w.y0), b = Math.min(y, w.y1); if (b - a > 0.01) out.push([a, b, i]); y = to; i++; }
  for (let k = 0; k < out.length; k++) if (out[k][1] - out[k][0] < least && out.length > 1) { const n = k ? k - 1 : 1; out[n][0] = Math.min(out[n][0], out[k][0]); out[n][1] = Math.max(out[n][1], out[k][1]); out.splice(k--, 1); } return out; }
// a corner of the wall as a place [x, z], `into` metres in from both faces
export const cornerAt = (w, s, into) => { const sg = s === w.a ? 1 : -1, c = [0, 0]; c[w.k ? 1 : 0] = s + sg * into; c[w.k ? 0 : 1] = w.plane - w.sg * into; return c; };
export const TREAD = (hex) => (g, put, R, w, h) => { g.fillStyle = hex; g.fillRect(0, 0, w, h); const P = 2; for (let j = 0; j < h / P; j++) for (let i = 0; i < w / P; i++) { const k = 0.97 + R() * 0.06; g.fillStyle = shade(hex, k); g.fillRect(i * P, j * P, P, P); }
  const n = 0.25; for (let j = 0; j < h / n; j++) for (let i = 0; i < w / n; i++) { const x = (i + 0.5) * n, y = (j + 0.5) * n, t = (i + j) % 2 ? 0.785 : -0.785, one = (dx, dy, c, l) => { g.save(); g.translate(x + dx, y + dy); g.rotate(t); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 0.088 * l, 0.03 * l, 0, 0, TAU); g.fill(); g.restore(); }; one(0.009, 0.014, shade(hex, 0.76), 1); one(0, 0, shade(hex, 1.2), 1); one(-0.003, -0.005, shade(hex, 1.34), 0.6); }
  for (let j = 0; j < h / P; j++) for (let i = 0; i < w / P; i++) { const x = i * P, y = j * P; g.fillStyle = shade(hex, 1.02); g.fillRect(x, y, P, 0.13); g.fillRect(x, y + P - 0.13, P, 0.13); g.fillRect(x, y, 0.13, P); g.fillRect(x + P - 0.13, y, 0.13, P); g.fillStyle = shade(hex, 0.62); g.fillRect(x, y, P, 0.022); g.fillRect(x, y, 0.022, P); g.fillStyle = shade(hex, 1.3); g.fillRect(x + 0.022, y + 0.022, P - 0.022, 0.02); g.fillRect(x + 0.022, y + 0.022, 0.02, P - 0.022); for (let a = 0; a < 4; a++) for (const [u, v] of [[0.25 + a * 0.5, 0.075], [0.075, 0.25 + a * 0.5]]) stud(g, x + u, y + v, 0.026, hex); }
  worn(g, put, R, w, h, 26, 0.04); };
export const floorPaint = (key, hex, f, lip = 1.03, size = 8, px = 128) => overlay(key, drawn(size, size, px, f), size, hex, 'ground', lip);
export const wallPaint = (key, hex, f, w = 6, h = 3) => overlay(key, drawn(w, h, 128, f), w, hex, 'wall', 1, h / w);
export const COVER = (hex, paint, glow = '#22201a') => ({ paint: flatPaint(hex), patch: 7, glow, tint: { warm: [1.04, 1, 0.95], cool: [0.95, 0.97, 1.0], soft: [0.2, 0.8] }, material: { finish: warm(0.6), paint } });
export const SIDES = { tint: { warm: [1.03, 1, 0.97], cool: [0.95, 0.93, 0.93], freq: [1 / 7, 1 / 3, 1 / 7] }, glow: '#33221a', material: { finish: warm(0.7) } };
export const piecesOf = B.pieces;
