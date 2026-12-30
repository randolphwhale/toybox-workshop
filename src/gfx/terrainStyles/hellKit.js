// Shared by the hell designs: parts of a painting that glow by themselves, glowing little models, and places along the edges.
import * as THREE from 'three';
import { terrainMaterial } from '../terrainMaterial.js';
import { clamp, edgeSpots as blockEdges, hash, mix, wallSpots as blockWalls } from './desertKit.js';
import { places } from './edges.js';
import { rng } from '../terrainPaint.js';
export * from './desertKit.js';

// The painting says what burns: `test` is glsl worked out from the painted colour `c` (0..1), before a maker's colour changes it.
const HOT = '#ifndef TB_HOT\n#define TB_HOT\nfloat tbHot = 0.0;\n#endif\n'; // once per shader: small plants take the finish without the painting
export function burning(paint, test) {
  const wrap = (q) => ({ ...q, key: q.key + 'hot' + test, glsl: HOT + q.glsl.replace('#define tbPaint(P, N, C) tbLay(P, N, C, vMapUv)', `vec3 hellHot(vec3 c){ tbHot = clamp(${test}, 0.0, 1.0); return c; }\n#define tbPaint(P, N, C) hellHot(tbLay(P, N, C, vMapUv))`) });
  return { ...wrap(paint), ...(paint.round ? { round: (band) => wrap(paint.round(band)) } : {}) };
}
// turns a direction from the piece's own frame into the level's: both know how far the next dot on the screen lies
const WAY = /* glsl */`
mat3 hellBase(vec3 a, vec3 b){ vec3 x = a / max(length(a), 1e-9), z = cross(a, b); z /= max(length(z), 1e-12); return mat3(x, cross(z, x), z); }
vec3 hellWay(vec3 p, vec3 w, vec3 n){ return hellBase(dFdx(w), dFdy(w)) * (n * hellBase(dFdx(p), dFdy(p))); }
`;
// Marks worked out in the shader: glsl declares vec3 hellMark(p, n, c, own) and may set tbHot. p: metres in the level where the piece first stood, so that
// marks run on from one piece to the next and still keep still on one that moves. n: the way out there. own: the way out in the piece's own frame
export const marks = (key, glsl) => ({ key, glsl: HOT + WAY + glsl + '\n#define tbPaint(P, N, C) hellMark(vTbW, hellWay(P, vTbW, N), C, N)' });
// The sky's blue shade on red rock turns it grey. This keeps shaded ground warm, lets what burns shine, and gives wet things a soft edge light.
export const infernal = ({ warm = 0.8, glow = 1.15, wet = 0, hot = true }) => ({ key: ['hell', warm, glow, wet, hot].join('_'), glsl: HOT + /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 colour, float facing){ vec3 w = vec3(0.2126, 0.7152, 0.0722); float k = dot(lit, w) / max(dot(colour, w), 0.02), dim = 1.0 - smoothstep(0.35, 1.0, k), f = 1.0 - facing;
  lit *= mix(vec3(1.0), vec3(1.24, 1.0, 0.92), ${warm.toFixed(2)} * dim); lit += vec3(1.0, 0.72, 0.74) * ${wet.toFixed(2)} * f * f * min(1.0, k);
  return ${hot ? `mix(lit, colour * ${glow.toFixed(2)}, tbHot)` : 'lit'}; }` });
let shine = null; // models that give their own light
export const glowing = () => { if (!shine) { shine = terrainMaterial({ amp: 0, shade: [0.75, 0.9, 1], finish: { key: 'hellShine', glsl: 'vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 colour, float facing){ return colour * (0.95 + 0.25 * facing) + lit * 0.08; }' } }); } return shine; };
export const lampMesh = (B, make) => { const m = make(B, glowing()); if (m) { m.castShadow = false; m.receiveShadow = false; } return m; };
// The level direction along a wall that looks towards `out`, so that along x up = out
export const beside = (out) => [out[2], 0, -out[0]];
export const step = (p, ...moves) => moves.reduce((q, [d, k]) => q.map((x, i) => x + d[i] * k), p);
export const UP = [0, 1, 0];
export const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
export const ramp = (list, t) => { const x = Math.min(0.9999, Math.max(0, t)) * (list.length - 1), i = Math.floor(x); return list[i].map((v, k) => mix(v, list[i + 1][k], x - i)); };
// ---- one set of models for every shape of land. onLand(dress) -> { dress, landDress }. On slopes, rings, paths and drawn land the edges
// stand in for both `runs` and `blocks`, and these two find their places along them, with the same options and the same answers.
export const onLand = (dress) => ({ dress, landDress: (q) => { const E = Object.assign([...q.edges], { K: q.K }); return dress({ ...q, runs: E, blocks: E }); } });
const long = (E) => E.reduce((t, e) => t + e.long, 0);
// the place on edge e, s metres along
function onEdge(e, s) { const P = e.points; if (e.closed) s = ((s % e.long) + e.long) % e.long; let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], t = clamp((s - a.s) / Math.max(1e-6, b.s - a.s), 0, 1), x = mix(a.out[0], b.out[0], t), z = mix(a.out[2], b.out[2], t), l = Math.hypot(x, z) || 1; return { p: a.p.map((v, k) => mix(v, b.p[k], t)), out: [x / l, 0, z / l], lip: mix(a.lip, b.lip, t), drop: mix(a.drop, b.drop, t) }; }
export function edgeSpots(E, o = {}) {
  if (!E[0]?.points) return blockEdges(E, o); let { every = 1, jitter = 0.35, chance = 1, ends = 0, max = 140 } = o; const out = []; let side = 0; every *= Math.max(1, Math.ceil(long(E) / every / max - 0.15));
  for (const e of E) { let last = 1e9; for (const q of places(e, every, { margin: ends - 0.16, least: Math.min(0.6, every), max: 1e9 })) { if (q.i <= last) side++; last = q.i; const R = rng(hash(...q.p, 7)); if (R() >= chance || q.drop < 0.05) continue;
    const k = q.n > 1 ? (R() - 0.5) * 2 * jitter * q.w : 0, c = onEdge(e, q.s + k); out.push({ p: c.p, out: c.out, along: beside(c.out).map((x) => -x), R, w: q.w, side, i: q.i, near: (d) => onEdge(e, q.s + k - d), run: { lip: c.lip, top: c.p[1], drop: c.drop } }); } } // near(d): d metres to the side, towards beside(out)
  return out;
}
export function wallSpots(E, o) {
  if (!E[0]?.points) return blockWalls(E, o); const { cell = [2.6, 2], chance = 0.5, r = [0.3, 0.8], top = 0.3, foot = 0.1, max = 24 } = o, K = E.K, out = [];
  for (const e of E) for (const q of places(e, cell[0], { margin: 0.25, least: 2 * r[0] + 0.3, max: 1e9 })) { const hi = q.low - Math.max(0.06, top - K.capT), lo = q.low - q.room + foot, rows = Math.max(1, Math.round((hi - lo) / cell[1])), h = (hi - lo) / rows;
    for (let j = 0; j < rows; j++) { const R = rng(hash(...q.p, j, 11)); if (R() > chance) continue; const fit = Math.min(mix(r[0], r[1], R()), q.w / 2 - 0.1, h / 2 - 0.02); if (fit < r[0]) continue; const s = (R() - 0.5) * 2 * Math.max(0, q.w / 2 - fit - 0.08), y = lo + h * (j + 0.5) + (R() - 0.5) * 2 * Math.max(0, h / 2 - fit);
      const c = onEdge(e, q.s + s), n = c.out, off = [-fit, fit].map((d) => { const v = onEdge(e, q.s + s + d).p; return (c.p[0] - v[0]) * n[0] + (c.p[2] - v[2]) * n[2]; }), sag = Math.max(...off); if (sag > 0.14 || Math.min(...off) < -0.1) continue; // too round for something flat
      out.push({ p: [c.p[0] - n[0] * (K.overhang + Math.max(0, sag)), y, c.p[2] - n[2] * (K.overhang + Math.max(0, sag))], u: beside(n), n, r: fit, R }); } }
  const most = Math.round(max * Math.max(1, Math.sqrt(long(E) / 24))); if (out.length > most) out.sort((x, y) => y.r - x.r).length = most; return out;
}
export { THREE };
