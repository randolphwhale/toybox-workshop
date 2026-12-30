// Shared by the space designs: marks worked out in the shader from the place in the piece itself. Every round mark is a ball hidden in the ground,
// seen where the surface cuts through it, so it is a true circle on a flat face, runs on round an edge or a whole planet without a seam, and never repeats.
import * as THREE from 'three';
import { rng } from '../terrainPaint.js';
import { edgeSpots, flatPaint, hash, template, turned, TAU, wallSpots } from './desertKit.js';

const turnBy = (a, b) => { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(a, b, a * 0.7 + b)).elements; return `mat3(${[0, 1, 2, 4, 5, 6, 8, 9, 10].map((i) => m[i].toFixed(5)).join()})`; };
// tbSpot(p, n, size, seed, turn, share) -> vec4(r, side, radius, id): r = 0 in the middle, 1 at the border (9 = no mark here); side = 1 on the side toward the painted light,
// -1 away from it; radius in metres; id = the mark's own number, 0..1. size = metres between marks, share = how many places have one
export const SPOTS = /* glsl */`
float tbTurnOf = 0.0; // the angle round the mark tbSpot found last
vec4 tbSpot(vec3 p, vec3 n, float size, float seed, mat3 turn, float share){
  vec3 q = turn * p / size + seed, g = floor(q), f = q - g - 0.5; float id = tbH(g + 0.7); if (id > share) return vec4(9.0, 0.0, 0.0, 0.0);
  float R = 0.18 + 0.19 * tbH(g + 11.3); vec3 off = (vec3(tbH(g + 23.1), tbH(g + 37.9), tbH(g + 51.7)) - 0.5) * (0.98 - 2.6 * R), d = f - off, m = turn * n;
  float h = dot(d, m), s = R * R - h * h; if (s < 0.004) return vec4(9.0, 0.0, 0.0, 0.0); s = sqrt(s); vec3 v = d - h * m; float r = length(v);
  vec3 L = vec3(-0.55, 0.75, 0.45); L = turn * normalize(L - n * dot(L, n) + 1e-4); tbTurnOf = atan(dot(v, cross(L, m)), dot(v, L)); return vec4(r / s, dot(v / max(r, 1e-4), L), s * size, id / share); }
// one crater: x = how much lighter or darker, y = how far inside the bowl
vec2 tbCrater(vec4 s, float px){
  if (s.x > 1.5) return vec2(0.0); float e = px / max(s.z, 0.01), clear = 1.0 - smoothstep(0.25, 0.8, e);
  float bowl = 1.0 - smoothstep(0.90 - e, 0.98 + e, s.x), wall = smoothstep(0.35, 0.80, s.x) * bowl, rim = smoothstep(0.90 - e, 0.98 + e, s.x) * (1.0 - smoothstep(1.04, 1.34, s.x));
  return vec2(-0.9 * s.y * wall + (0.35 + 0.75 * s.y) * rim, bowl) * clear; }
`;
export const TURNS = [turnBy(0.5, 0.9), turnBy(1.3, 0.35), turnBy(2.2, 1.7), turnBy(0.9, 2.6)];
// The nearest two of the points scattered through the stone: vec4(distance to the border between them, id, slope across the cell, 0)
export const FACES = /* glsl */`
vec3 tbCell(vec3 i){ return vec3(tbH(i), tbH(i + 17.3), tbH(i + 41.9)); }
vec4 tbFaces(vec3 q){ vec3 g = floor(q), A = g, da = vec3(0.0), db = vec3(0.0); float a = 9.0, b = 9.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 i = g + vec3(x, y, z), d = i + 0.14 + 0.72 * tbCell(i) - q; float l = dot(d, d); if (l < a) { b = a; db = da; a = l; da = d; A = i; } else if (l < b) { b = l; db = d; } }
  vec3 h = tbCell(A + 5.0); return vec4(dot(0.5 * (da + db), normalize(db - da)), h.x, dot(da, normalize(h - 0.5)), h.y); }
`;
export const PX = 'float px = max(length(dFdx(p)), length(dFdy(p)));';
export const paint = (key, glsl) => ({ key: 'space' + key, glsl });
// Shade that keeps the colour of the ground: the sky's blue light would turn warm dust grey. rgb = what the deepest shade is multiplied by
export const shadeTint = (key, [r, g, b]) => ({ key: 'spaceShade' + key, glsl: `vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 colour, float facing){ vec3 w = vec3(0.2126, 0.7152, 0.0722); return lit * mix(vec3(${[r, g, b].map((x) => x.toFixed(3)).join()}), vec3(1.0), smoothstep(0.35, 0.95, dot(lit, w) / max(dot(colour, w), 0.02))); }` });
// one plain wall with marks in the shader; layers: the Stepped ledges, or left out for a wall without any
export const walls = (mode, hex, marks, more = {}) => ({ [mode]: { paint: flatPaint(mode === 'v1' ? hex : '#ffffff', mode === 'v1' ? 4 : 1), plain: flatPaint(mode === 'v1' ? hex : '#ffffff'), ...(mode === 'v2' ? { layers: [[400, 0, hex]] } : null), material: { paint: marks }, ...more } });
// ---- small models ----
// a crater of radius 1 with a raised rim: stands on ground or wall, y out of it
export const crater = () => template('spaceCrater', () => turned([[0, -0.12], [1.3, -0.12], [1.24, 0], [1.1, 0.10], [0.98, 0.17], [0.88, 0.165], [0.76, 0.09], [0.55, 0.035], [0.28, 0.02], [0, 0.018]], 28, { shape: (a) => 1 + 0.025 * Math.sin(a * 3 + 1) + 0.02 * Math.sin(a * 5) }));
export const ball = () => template('spaceBall', () => turned([[0, -1], [0.38, -0.92], [0.71, -0.71], [0.92, -0.38], [1, 0], [0.92, 0.38], [0.71, 0.71], [0.38, 0.92], [0, 1]], 14));
// a rounded, uneven boulder. fine: more points, for a big one
export const boulder = (i, fine) => template('spaceBoulder' + i + fine, () => turned((fine ? [[0, -1], [0.45, -0.9], [0.8, -0.6], [0.98, -0.2], [0.97, 0.2], [0.82, 0.56], [0.55, 0.82], [0.26, 0.95], [0, 0.98]] : [[0, -1], [0.7, -0.7], [1, 0], [0.8, 0.58], [0.42, 0.9], [0, 0.98]]), fine ? 20 : 11, { bend: (x, y, z) => { const a = Math.atan2(z, x), k = 1 + 0.09 * Math.sin(a * 2 + i * 2.1) + 0.06 * Math.sin(a * 3 + i) + 0.05 * Math.sin(y * 3 + a + i * 1.7); return [x * k, y * (1 + 0.12 * Math.sin(x * 2.4 + z * 1.9 + i * 2.6)), z * k]; } }));
// a lump of rock or ore with flat faces
export const lump = (i) => template('spaceLump' + i, () => { const g = new THREE.IcosahedronGeometry(1, 0), P = g.attributes.position, seen = new Map(); for (let v = 0; v < P.count; v++) { const k = [P.getX(v), P.getY(v), P.getZ(v)].map((x) => Math.round(x * 100)).join(); if (!seen.has(k)) { const n = seen.size, r = 0.8 + 0.34 * ((Math.sin((n + 1) * 12.99 * (i + 1)) * 43758.5) % 1 + 1) % 1; seen.set(k, r); } const r = seen.get(k); P.setXYZ(v, P.getX(v) * r, P.getY(v) * r * 0.85, P.getZ(v) * r); } g.computeVertexNormals(); return g; });
// a stone in a wall, standing with turn 0 (its z axis then points down the wall): paler on top and darker below, or the light from the ground would make it look lit from beneath
export const toned = (c) => (x, y, z) => { const k = 1.02 - 0.24 * Math.max(-1, Math.min(1, z)); return [c[0] * k, c[1] * k, c[2] * k]; };
export { TAU };
// ---- one way to ask for places on any land. fill(q, { walls, edges, up }) puts the models: for blocks from their runs and faces, for Slopes, Rings and paths from the lines of their open edges
//   walls(opts)  as wallSpots()        edges(opts)  as edgeSpots(), and with on(inward, sideways): the spot on the ground there; up: the way out of the ground; lip, drop. hang: for what hangs from the edge and needs no ground
export const anywhere = (fill) => ({
  dress: (q) => fill({ ...q, walls: (o) => wallSpots(q.blocks, o), edges: (o) => edgeSpots(q.runs, o).map((e) => ({ ...e, up: UP, lip: e.run.lip, drop: e.run.drop, on: (inward, side = 0) => e.p.map((x, k) => x - e.out[k] * inward + e.along[k] * side) })) }),
  landDress: (q) => { const E = q.edges.map((e) => line(e, q.seed)), fall = grades(q.edges); return fill({ ...q, walls: (o) => E.flatMap((e) => wallsOf(e, q.K, o)), edges: (o) => E.flatMap((e) => edgeOf(e, fall, o)) }); },
});
const UP = [0, 1, 0], dot = (a, b) => a[0] * b[0] + a[2] * b[2];
function line(edge, seed) { const P = edge.points, long = edge.long; const at = (s) => { if (edge.closed) s = ((s % long) + long) % long; let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], t = Math.min(1, Math.max(0, (s - a.s) / Math.max(1e-6, b.s - a.s))), m = (u, v) => u + (v - u) * t, o = [m(a.out[0], b.out[0]), 0, m(a.out[2], b.out[2])], l = Math.hypot(...o) || 1, dl = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
    return { p: a.p.map((v, k) => m(v, b.p[k])), out: o.map((v) => v / l), lip: m(a.lip, b.lip), foot: Math.max(a.lip - a.drop, b.lip - b.drop), deep: Math.min(a.deep, b.deep), over: a.over || b.over, rise: dl > 1e-3 ? (b.p[1] - a.p[1]) / dl : 0, dir: dl > 1e-3 ? [(b.p[0] - a.p[0]) / dl, 0, (b.p[2] - a.p[2]) / dl] : [-o[2] / l, 0, o[0] / l] }; };
  return { at, long, closed: edge.closed, seed: Math.round((seed || 0) * 1000) }; }
// how the ground rises beside an edge: [per metre x, per metre z]. One flat top (a Slope): from all its edges. Any other: level across, rising along the edge
function grades(edges) { const P = edges.flatMap((e) => e.points), n = P.length || 1, m = [0, 1, 2].map((k) => P.reduce((s, q) => s + q.p[k], 0) / n); let xx = 1e-6, zz = 1e-6, xz = 0, xy = 0, zy = 0; for (const { p } of P) { const x = p[0] - m[0], z = p[2] - m[2], y = p[1] - m[1]; xx += x * x; zz += z * z; xz += x * z; xy += x * y; zy += z * y; }
  const D = xx * zz - xz * xz, g = D > 1e-4 ? [(xy * zz - zy * xz) / D, (zy * xx - xy * xz) / D] : [0, 0]; if (D > 1e-4 && P.every(({ p }) => Math.abs(p[1] - m[1] - g[0] * (p[0] - m[0]) - g[1] * (p[2] - m[2])) < 0.03)) return () => g;
  const bits = edges.flatMap((e) => e.points.slice(1).map((b, i) => { const a = e.points[i], l = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]); return { a, b, l, d: [(b.p[0] - a.p[0]) / l, 0, (b.p[2] - a.p[2]) / l], rise: (b.p[1] - a.p[1]) / l }; })).filter((b) => b.l > 0.05);
  // (the end of a land whose sides bend up or down there: no telling where its ground is, so nothing stands there)
  return (q) => { for (const b of bits) if (Math.abs(b.rise) > 0.05 && Math.abs(dot(b.d, q.dir)) < 0.35) for (const e of [b.a.p, b.b.p]) { const x = e[0] - q.p[0], z = e[2] - q.p[2], inward = -(x * q.out[0] + z * q.out[2]); if (inward > -0.1 && inward < 1.8 && Math.hypot(x, z) < 14) return null; } return [q.dir[0] * q.rise, q.dir[2] * q.rise]; }; }
function edgeOf(e, fall, { every = 1, jitter = 0.35, chance = 1, ends = 0, max = 140, hang = false }) { const out = []; every = Math.max(every, e.long / max); const n = Math.max(1, Math.round(e.long / every)), w = e.long / n; if (e.long < 2 * ends + 0.3) return out;
  for (let i = 0; i < n; i++) { const R = rng(hash(i, e.seed, Math.round(e.long * 10), 5)); if (R() > chance) continue; const s = (i + 0.5 + (R() - 0.5) * 2 * jitter) * w; if (!e.closed && (s < ends || s > e.long - ends)) continue; const q = e.at(s), keep = Math.min(ends, 0.45); if ((!hang && q.deep < 0.55) || dot(e.at(s - ends).out, q.out) < 0.4 || dot(e.at(s + ends).out, q.out) < 0.4 || dot(e.at(s - keep).out, q.out) < 0.8 || dot(e.at(s + keep).out, q.out) < 0.8) continue;
    const g = hang ? [0, 0] : fall(q); if (!g) continue; const [gx, gz] = g, l = Math.hypot(gx, 1, gz); if (l > 1.6 || q.over?.({ x: q.p[0] - q.out[0] * 0.5, z: q.p[2] - q.out[2] * 0.5, nx: q.out[0], nz: q.out[2] })) continue; const along = [-q.out[2], 0, q.out[0]];
    out.push({ p: q.p, out: q.out, along, R, w, up: [-gx / l, 1 / l, -gz / l], lip: q.lip, drop: q.lip - q.foot, on: (inward, side = 0) => { const x = along[0] * side - q.out[0] * inward, z = along[2] * side - q.out[2] * inward; return [q.p[0] + x, q.p[1] + gx * x + gz * z, q.p[2] + z]; } }); }
  return out; }
function wallsOf(e, K, { cell = [2.6, 2], chance = 0.5, r = [0.3, 0.8], top = 0.3, foot = 0.1, max = 24 }) { const out = [], n = Math.max(1, Math.round(e.long / cell[0])), w = e.long / n, below = Math.max(0.02, top - K.capT);
  for (let i = 0; i < n; i++) { const c = e.at((i + 0.5) * w); for (let j = Math.floor(c.foot / cell[1]); j * cell[1] < c.lip; j++) { const R = rng(hash(i, j, e.seed, Math.round(e.long * 10))); if (R() > chance) continue; let s = (i + 0.2 + 0.6 * R()) * w, y = (j + 0.2 + 0.6 * R()) * cell[1], fit = r[0] + (r[1] - r[0]) * R();
    const room = (f) => { const v = [-1, -0.5, 0, 0.5, 1].map((k) => e.at(s + k * (f + 0.05))); return [Math.max(...v.map((q) => q.foot)) + foot, Math.min(...v.map((q) => q.lip)) - below, v]; };
    if (!e.closed) { fit = Math.min(fit, e.long / 2 - 0.2); if (fit < r[0]) continue; s = Math.min(e.long - fit - 0.18, Math.max(fit + 0.18, s)); }
    let [lo, hi, v] = room(fit); if ((hi - lo) / 2 - 0.02 < fit) { fit = (hi - lo) / 2 - 0.02; if (fit < r[0]) continue; [lo, hi, v] = room(fit); } if (v.some((q) => dot(q.out, v[2].out) < 0.93)) { fit = r[0]; [lo, hi, v] = room(fit); if (hi - lo < 2 * fit || v.some((q) => dot(q.out, v[2].out) < 0.93)) continue; }
    y = Math.min(hi - fit, Math.max(lo + fit, y)); const q = v[2]; if (v.some((k) => k.over?.({ x: k.p[0] - k.out[0] * 0.2, z: k.p[2] - k.out[2] * 0.2, nx: k.out[0], nz: k.out[2] }))) continue; if (out.some((o) => { let d = Math.abs(o.s - s); if (e.closed) d = Math.min(d, e.long - d); return Math.hypot(d, o.y - y) < (o.r + fit) * 0.95; })) continue;
    out.push({ p: [q.p[0] - q.out[0] * K.overhang, y, q.p[2] - q.out[2] * K.overhang], n: q.out, u: [q.out[2], 0, -q.out[0]], r: fit, R, s, y }); } }
  const most = Math.round(max * Math.max(1, Math.sqrt(e.long / 24))); if (out.length > most) out.sort((a, b) => b.r - a.r).length = most; return out; }
