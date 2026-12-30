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
export function rimAlong(e, cell, salt, fn) { for (let i = Math.floor(e.start / cell); i * cell < e.end; i++) { const R = rng(hash(e.line % 9973, salt, i)), s = (i + 0.25 + 0.5 * R()) * cell; if (s > e.start && s < e.end && room(e, s)) fn(s, R, i); } }
const room = (e, s, least = 0.3) => { if (e.dropAt) e.drop = e.dropAt(s); return e.drop >= least; }; // on sloping land the wall below an edge is not the same height everywhere
// The edges that landDress() gets (edges.js) with the handles of bogKit's edges(), so that one function hangs things on blocks and on every other land. `top` is
// the height where the edge starts: rim() and pt() follow the land up and down from there. drop changes along the way: dropAt(s), and rimAlong() sets it.
export function landEdges(list, K, seed = 0) {
  return list.filter((q) => q.long > 0.5).map((q) => { const P = q.points, n = P.length, top = P[0].p[1], lerp = (a, b, t) => a + (b - a) * t;
    const at = (s) => { let i = 1; while (i < n - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], t = Math.min(1, Math.max(0, (s - a.s) / Math.max(1e-6, b.s - a.s))), ox = lerp(a.out[0], b.out[0], t), oz = lerp(a.out[2], b.out[2], t), l = Math.hypot(ox, oz) || 1; return { x: lerp(a.p[0], b.p[0], t), y: lerp(a.p[1], b.p[1], t), z: lerp(a.p[2], b.p[2], t), ox: ox / l, oz: oz / l, drop: lerp(a.drop, b.drop, t) }; };
    const rim = (s, out, y) => { const c = at(s); return [c.x + c.ox * out, y + c.y - top, c.z + c.oz * out]; };
    // ground that is level all along its edge: whether a place lies on it, a little way in from the border
    const level = P.every((v) => Math.abs(v.p[1] - top) < 0.02), on = (x, z) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [ax, , az] = P[i].p, [bx, , bz] = P[j].p; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } return c; };
    return { ground: level && n > 2 ? ([x, , z]) => [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].every(([u, w]) => on(x + u, z + w)) : null, a: 0.12, b: q.long - 0.12, start: 0, end: q.long, top, lip: P[0].lip, drop: P[0].drop, dropAt: (s) => at(s).drop, line: hash(Math.round(P[0].p[0] * 16), Math.round(P[0].p[2] * 16), Math.round(top * 16), seed), turns: [q.closed, q.closed], rim, pt: (s, out, y) => rim(s, out - K.overhang, y) }; });
}

// The straight, level stretches of wall under those edges (landDress), each both as an edge for things that stand under the lip and as a wall like walls() gives
export function straights(list, K) {
  const out = []; for (const q of list) { const P = q.points; for (let i = 0; i + 1 < P.length; i++) { const A = P[i]; let j = i; const same = (b) => b.out[0] * A.out[0] + b.out[2] * A.out[2] > 0.9995 && Math.abs(b.p[1] - A.p[1]) < 0.01 && Math.abs(b.drop - A.drop) < 0.02 && Math.abs((b.p[0] - A.p[0]) * A.out[0] + (b.p[2] - A.p[2]) * A.out[2]) < 0.01; while (j + 1 < P.length && same(P[j + 1])) j++; if (j === i) continue;
    const B = P[j], first = i; i = j - 1; const L = Math.hypot(B.p[0] - A.p[0], B.p[2] - A.p[2]); if (L < 0.4 || A.drop < 0.3) { i = j - 1; continue; } const d = [(B.p[0] - A.p[0]) / L, (B.p[2] - A.p[2]) / L], n = A.out, pt = (s, o, y) => [A.p[0] + d[0] * s + n[0] * (o - K.overhang), y, A.p[2] + d[1] * s + n[2] * (o - K.overhang)], more = Math.max(0, K.capR - K.overhang);
    if (A.over && Array.from({ length: Math.ceil(L / 0.4) + 1 }, (_, k) => pt(Math.min(L, k * 0.4), -0.2, 0)).some(([x, , z]) => A.over({ x, z, nx: n[0], nz: n[2] }))) continue; // a pipe opens this wall
    const s0 = P[first].bend || (q.closed && !first) ? -more : 0, s1 = B.bend || (q.closed && j === P.length - 1) ? L + more : L, line = hash(Math.round(A.p[0] * 16), Math.round(A.p[2] * 16), Math.round(A.p[1] * 16)) % 99991;
    out.push({ s0, s1, y0: A.lip - A.drop, y1: A.lip, n, u: [d[0], 0, d[1]], pt, foot: true, head: true, lip: true, flip: true, line, a: s0, b: s1, top: A.p[1], drop: A.drop }); } }
  return out.map((w) => ({ ...w, edge: { a: w.a, b: w.b, top: w.top, lip: w.y1, drop: w.drop, line: w.line, pt: w.pt } }));
}
// Places on those walls, like desertKit's wallSpots(): [{ p, u, n, r, R, a, sg, at, s, y }]
export function landSpots(list, K, { cell = [2.6, 2], chance = 0.5, r = [0.3, 0.8], top = 0.3, foot = 0.1, max = 24, skip = null }) {
  const out = []; for (const w of straights(list, K)) for (let i = Math.floor(w.s0 / cell[0]); i * cell[0] < w.s1; i++) for (let j = 0; j * cell[1] < w.drop; j++) { const R = rng(hash(w.line, i, j)); if (R() > chance || out.length >= max * 2) continue; let s = (i + 0.2 + 0.6 * R()) * cell[0], y = w.y0 + (j + 0.2 + 0.6 * R()) * cell[1]; const want = r[0] + (r[1] - r[0]) * R(), lo = w.y0 + foot, hi = w.y1 - Math.max(0, top - K.capT), fit = Math.min(want, (w.s1 - w.s0) / 2 - 0.2, (hi - lo) / 2 - 0.02); if (fit < r[0]) continue;
    s = Math.min(w.s1 - fit - 0.18, Math.max(w.s0 + fit + 0.18, s)); y = Math.min(hi - fit, Math.max(lo + fit, y)); if (out.some((o) => o.at === w.line && Math.hypot(o.s - s, o.y - y) < (o.r + fit) * 0.95)) continue; const q = { p: w.pt(s, 0, y), u: [-w.u[0], 0, -w.u[2]], n: w.n, r: fit, R, a: 0, sg: 1, at: w.line, s, y }; if (!skip?.(q)) out.push(q); }
  return out;
}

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
    if (s1 - s0 < bevel * 2.2 || y1 - y0 < bevel * 2.2) return; const c = Array.isArray(tone) ? tone : [tone, tone, tone], ms = (s0 + s1) / 2, my = (y0 + y1) / 2, C = Math.cos(turn), Z = Math.sin(turn), flip = w.flip ?? w.n[0] - w.n[2] > 0; // which way round the corners run, seen from outside
    const at = (s, y, o) => { const x = s - ms, h = y - my; return w.pt(ms + x * C - h * Z, o, my + x * Z + h * C); }, uv = (s, y) => (grain === 'y' ? [s / this.tile + off, y / this.tile + off * 0.7] : [y / this.tile + off, s / this.tile + off * 0.7]);
    const ring = (b, o) => { const q = [[s0 + b, y0 + b], [s1 - b, y0 + b], [s1 - b, y1 - b], [s0 + b, y1 - b]]; if (flip) q.reverse(); return q.map(([s, y]) => ({ p: at(s, y, o), t: uv(s, y) })); }, A = ring(0, back), B = ring(0, front - bevel), D = ring(bevel, front), side = (P, Q) => { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad([P[i].p, P[j].p, Q[j].p, Q[i].p], c, [P[i].t, P[j].t, Q[j].t, Q[i].t]); } };
    side(A, B); side(B, D); this.quad(D.map((q) => q.p), c, D.map((q) => q.t)); this.quad([...A].reverse().map((q) => q.p), c, [...A].reverse().map((q) => q.t));
  }
  mesh(material, name) { if (!this.idx.length) return null; const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.pos, 3], ['normal', this.nor, 3], ['color', this.col, 3], ['uv', this.uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(this.idx); const m = new THREE.Mesh(g, material); m.name = name; m.castShadow = m.receiveShadow = true; return m; }
}
