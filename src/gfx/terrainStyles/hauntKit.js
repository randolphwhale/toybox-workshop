// What the haunting grounds share. The bog's kit has the closed little shapes and the free edges, the desert's the pictures worked out point by point.
import * as THREE from 'three';
import { canvas, rng } from '../terrainPaint.js';
import { hash } from './desertKit.js';

// strokes that follow a flow which repeats at the borders: grass combed into whorls, the grain of old wood
// flow(x, y) -> angle, x and y 0..1. tone(k, R) -> css colour, k = 0..1 through the pile
export function combed(S, { n, len, wide, flow, tone, base, seed = 5, step = 5 }) {
  return canvas(S, S, (g) => { const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, S, S); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < n; i++) { let x = R() * S, y = R() * S; const L = len[0] + R() * (len[1] - len[0]), P = [[x, y]]; let x0 = x, x1 = x, y0 = y, y1 = y;
      for (let d = 0; d < L; d += step) { const a = flow(x / S, y / S); x += Math.cos(a) * step; y += Math.sin(a) * step; P.push([x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      g.strokeStyle = tone(i / n, R); g.lineWidth = wide[0] + R() * (wide[1] - wide[0]);
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (x1 + ox < -4 || x0 + ox > S + 4 || y1 + oy < -4 || y0 + oy > S + 4) continue; g.beginPath(); P.forEach(([u, v], k) => (k ? g.lineTo(u + ox, v + oy) : g.moveTo(u + ox, v + oy))); g.stroke(); } } });
}
// even places along the whole of an edge from bogKit's edges(), round its corners too: fn(place, random source). The lattice is fixed to the land.
export function rimAlong(e, cell, salt, fn) { for (let i = Math.floor(e.start / cell); i * cell < e.end; i++) { const R = rng(hash(e.line % 9973, salt, i)), s = (i + 0.25 + 0.5 * R()) * cell; if (s > e.start && s < e.end) fn(s, R, i); } }

// The open upright walls of a union of blocks as rectangles: [{ s0, s1, y0, y1, n (out), u (along), pt(s, out, y), foot, head (nothing of the wall goes on below, above), lip (true: the cover hangs over its top), line }]
// lipT: how far the cover comes down over a wall it lies on
export function walls(blocks, lipT) {
  const eps = 0.004, uniq = (l) => [...new Set(l.map((v) => Math.round(v * 500) / 500))].sort((a, b) => a - b), Y = uniq(blocks.flatMap((b) => [b.lo[1], b.hi[1]])), out = [], solid = (x, y, z) => blocks.some((b) => x > b.lo[0] + eps && x < b.hi[0] - eps && y > b.lo[1] + eps && y < b.hi[1] - eps && z > b.lo[2] + eps && z < b.hi[2] - eps);
  for (const [a, sg, face] of [[2, 1, 'front'], [2, -1, 'back'], [0, 1, 'right'], [0, -1, 'left']]) { const k = 2 - a, S = uniq(blocks.flatMap((b) => [b.lo[k], b.hi[k]]));
    for (const at of uniq(blocks.map((b) => (sg > 0 ? b.hi[a] : b.lo[a])))) { const pt = (s, o, y) => { const p = [0, y, 0]; p[a] = at + sg * o; p[k] = s; return p; }, on = new Set(), id = (i, j) => i * 4096 + j;
      for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j + 1 < Y.length; j++) { const s = (S[i] + S[i + 1]) / 2, y = (Y[j] + Y[j + 1]) / 2, mine = blocks.find((b) => Math.abs((sg > 0 ? b.hi[a] : b.lo[a]) - at) < eps && s > b.lo[k] && s < b.hi[k] && y > b.lo[1] && y < b.hi[1]); if (mine && !mine.faces.includes(face) && !solid(...pt(s, 0.03, y))) on.add(id(i, j)); }
      const all = new Set(on);
      for (let j = 0; j + 1 < Y.length; j++) for (let i = 0; i + 1 < S.length; i++) { if (!on.has(id(i, j))) continue; let i1 = i, j1 = j; const row = (q) => { for (let x = i; x <= i1; x++) if (!on.has(id(x, q))) return false; return true; }; while (on.has(id(i1 + 1, j))) i1++; while (row(j1 + 1)) j1++;
        for (let x = i; x <= i1; x++) for (let y = j; y <= j1; y++) on.delete(id(x, y));
        const mid = (S[i] + S[i1 + 1]) / 2, y0 = Y[j], y1 = Y[j1 + 1], lip = blocks.some((b) => b.faces.includes('top') && Math.abs(b.hi[1] - y1) < eps && !solid(...pt(mid, -0.03, y1 + 0.03)) && [mid].every((s) => s > b.lo[k] && s < b.hi[k] && at - sg * 0.03 > b.lo[a] && at - sg * 0.03 < b.hi[a])), sill = blocks.some((b) => b.faces.includes('bottom') && Math.abs(b.lo[1] - y0) < eps);
        // clear of the cover of lower ground that this wall stands on
        const u = [0, 0, 0], n = [0, 0, 0]; u[k] = 1; n[a] = sg; let foot = true, head = true; for (let x = i; x <= i1; x++) { if (all.has(id(x, j - 1))) foot = false; if (all.has(id(x, j1 + 1))) head = false; }
        const beside = (e, d) => (blocks.some((b) => b.faces.includes(a === 2 ? (d < 0 ? 'left' : 'right') : d < 0 ? 'back' : 'front') && Math.abs((d < 0 ? b.lo[k] : b.hi[k]) - e) < eps && y0 < b.hi[1] - eps && y1 > b.lo[1] + eps && at - sg * 0.03 > b.lo[a] && at - sg * 0.03 < b.hi[a]) ? lipT : 0); // the side round the corner is covered: stop at the cover's edge
        out.push({ s0: S[i] + beside(S[i], -1), s1: S[i1 + 1] - beside(S[i1 + 1], 1), y0: y0 + (sill ? lipT : 0), y1: y1 - (lip ? lipT : 0), n, u, pt, foot, head, lip, line: hash(a, sg, at, y1) % 99991 }); } } }
  return out;
}
// Boards: flat pieces of joinery with a slanted rim. add(wall, [s0, s1, y0, y1], [out behind, out in front], bevel, brightness or colour, { turn, grain: 'x' | 'y' })
export class Boards {
  constructor(tile = 2) { this.pos = []; this.nor = []; this.col = []; this.uv = []; this.idx = []; this.tile = tile; }
  quad(P, c, uv) { const [a, b, , d] = P, x = b.map((v, i) => v - a[i]), y = d.map((v, i) => v - a[i]), n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n) || 1, f = this.pos.length / 3; P.forEach((p, i) => { this.pos.push(...p); this.nor.push(n[0] / l, n[1] / l, n[2] / l); this.col.push(...c); this.uv.push(...uv[i]); }); this.idx.push(f, f + 1, f + 2, f, f + 2, f + 3); }
  add(w, [s0, s1, y0, y1], [back, front], bevel, tone = 1, { turn = 0, grain = 'y', off = 0 } = {}) {
    if (s1 - s0 < bevel * 2.2 || y1 - y0 < bevel * 2.2) return; const c = Array.isArray(tone) ? tone : [tone, tone, tone], ms = (s0 + s1) / 2, my = (y0 + y1) / 2, C = Math.cos(turn), Z = Math.sin(turn), flip = w.n[0] - w.n[2] > 0; // which way round the corners run, seen from outside
    const at = (s, y, o) => { const x = s - ms, h = y - my; return w.pt(ms + x * C - h * Z, o, my + x * Z + h * C); }, uv = (s, y) => (grain === 'y' ? [s / this.tile + off, y / this.tile + off * 0.7] : [y / this.tile + off, s / this.tile + off * 0.7]);
    const ring = (b, o) => { const q = [[s0 + b, y0 + b], [s1 - b, y0 + b], [s1 - b, y1 - b], [s0 + b, y1 - b]]; if (flip) q.reverse(); return q.map(([s, y]) => ({ p: at(s, y, o), t: uv(s, y) })); }, A = ring(0, back), B = ring(0, front - bevel), D = ring(bevel, front), side = (P, Q) => { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad([P[i].p, P[j].p, Q[j].p, Q[i].p], c, [P[i].t, P[j].t, Q[j].t, Q[i].t]); } };
    side(A, B); side(B, D); this.quad(D.map((q) => q.p), c, D.map((q) => q.t)); this.quad([...A].reverse().map((q) => q.p), c, [...A].reverse().map((q) => q.t));
  }
  mesh(material, name) { if (!this.idx.length) return null; const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.pos, 3], ['normal', this.nor, 3], ['color', this.col, 3], ['uv', this.uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(this.idx); const m = new THREE.Mesh(g, material); m.name = name; m.castShadow = m.receiveShadow = true; return m; }
}
