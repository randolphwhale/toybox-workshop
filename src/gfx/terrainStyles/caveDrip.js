// Cave, dripstone: everything here was poured, drop by drop. Smooth ivory flowstone with clear mineral pools on top, honey and rust walls under it.
// Its two sides: Curtains (the stone hangs in long folds, striped where the water ran) and Spikes (stalactites under the edge, stalagmites at the foot).
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { relief, spot, wander, drift } from './relief.js';
import * as C from './caveKit.js';
const { lin, TAU, smooth } = C;

const TOP = '#f3dfbf', WALL = '#f0b48c';
const calcite = () => canvas(512, 512, (g, S) => { g.fillStyle = TOP; g.fillRect(0, 0, S, S); softField(g, S, 33, 44, 44, 110, ['#fbeed2', '#e2c394', '#eed8b8'], '48'); const R = rng(35); g.lineCap = 'round';
  for (let i = 0; i < 44; i++) { const x = R() * S, y = R() * S, r = 16 + R() * 34, a = R() * TAU, l = 1.1 + R() * 1.6; C.wrapped(S, S, x, y, 60, (X, Y) => { g.strokeStyle = 'rgba(212,146,116,0.17)'; g.lineWidth = 5; g.beginPath(); g.arc(X, Y, r, a, a + l); g.stroke(); g.strokeStyle = 'rgba(255,255,246,0.40)'; g.lineWidth = 3.4; g.beginPath(); g.arc(X, Y, r + 4.4, a + 0.08, a + l - 0.08); g.stroke(); }); } soften(g, S, S, 2.2); });
// Rimstone: here and there the ground is stepped in little basins, side by side, each held by its own smooth rim. Cells that follow no grid; slower noise
// says which stretches are wet. dripPool: .x = metres (about) in from the rim's middle, .y = which basin, .z = 1 where there is one, .w = how near
const POOL = /* glsl */`vec4 dripPool(vec3 p, vec3 n){ if (n.y < 0.8) return vec4(9.0, 0.0, 0.0, 9.0); vec2 q = p.xz * 0.72; q += 0.42 * vec2(tbN(vec3(q * 0.9, 3.0)), tbN(vec3(q * 0.9, 9.0))) + 0.05 * sin(q.yx * 9.0); q = vec2(0.8 * q.x - 0.6 * q.y, 0.6 * q.x + 0.8 * q.y);
  vec2 g = floor(q), who = g, A = vec2(0.0); float a = 9.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 c = g + vec2(i, j), d = c + 0.14 + 0.72 * vec2(tbH(vec3(c, 1.0)), tbH(vec3(c, 2.0))) - q; float l = dot(d, d); if (l < a) { a = l; who = c; A = d; } }
  float e = 9.0, on; 
  #define WETAT(c) step(0.535, tbN(vec3((c) * 0.31, 6.0)) + 0.10 * (tbH(vec3(c, 5.0)) - 0.5))
  on = WETAT(who); float shore = 9.0; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { vec2 c = g + vec2(i, j); if (c == who) continue; vec2 d = c + 0.14 + 0.72 * vec2(tbH(vec3(c, 1.0)), tbH(vec3(c, 2.0))) - q; float m = dot(0.5 * (A + d), normalize(d - A)); e = min(e, m); if (WETAT(c) > on) shore = min(shore, m); }
  return vec4(e, tbH(vec3(who, 8.0)), on, shore) ; }
`;
const POOLS = { key: 'dripPool', glsl: POOL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ vec4 k = dripPool(vTbW, n); float w = 0.8 * (fwidth(p.x) + fwidth(p.z)) * 0.72 + 0.004, wet = k.z * smoothstep(0.085 - w, 0.085 + w, k.x), rim = max(k.z * (1.0 - wet), 1.0 - smoothstep(0.07 - w, 0.07 + w, k.w)) * smoothstep(0.8, 0.95, n.y);
  c *= mix(vec3(1.0), vec3(0.90, 0.72, 0.60), (1.0 - k.z) * (1.0 - smoothstep(0.07, 0.32, k.w)) * smoothstep(0.8, 0.95, n.y)); c = mix(c, vec3(1.0, 0.93, 0.84), rim); vec3 water = mix(vec3(0.42, 0.86, 0.78), mix(vec3(0.05, 0.50, 0.58), vec3(0.12, 0.62, 0.62), k.y), smoothstep(0.08, 0.30, k.x)); return mix(c, water, wet * smoothstep(0.8, 0.95, n.y)); }` };
const WET = { key: 'dripWet', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float k = min(1.0, dot(lit, vec3(0.3, 0.59, 0.11)) / max(0.03, dot(c, vec3(0.3, 0.59, 0.11)))), f = 1.0 - facing, pool = smoothstep(0.02, 0.14, c.g - c.r); f *= f;
  lit *= mix(vec3(1.10, 0.96, 0.92), vec3(1.0), smoothstep(0.45, 1.0, k)); return lit + vec3(1.0, 0.92, 0.80) * f * 0.10 * k * (1.0 - pool) + mix(vec3(0.10, 0.34, 0.36), vec3(0.62, 0.92, 0.98), smoothstep(0.15, 0.8, f)) * k * pool * (0.05 + 0.42 * f); }` };
// Where the water ran: streaks of cream, honey and rust straight down the wall, bending a little together
const STREAK = { key: 'dripStreak', glsl: /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float up = smoothstep(0.7, 0.95, abs(n.y)); vec3 w = vec3(p.x + 0.35 * sin(p.y * 0.7 + p.z), p.y * 0.07, p.z + 0.35 * sin(p.y * 0.6 + p.x)); float a = tbN(w * vec3(1.15, 1.0, 1.15) + 11.0), b = tbN(w * vec3(3.4, 1.4, 3.4) + 37.0), t = 0.62 * a + 0.38 * b;
  vec3 k = mix(vec3(0.96, 0.74, 0.70), vec3(1.0), smoothstep(0.28, 0.42, t)); k = mix(k, vec3(1.10, 1.42, 1.72), smoothstep(0.54, 0.66, t)); return c * mix(k, vec3(1.0), up); }` };
const GLAZE = { key: 'dripGlaze', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float f = 1.0 - facing, k = min(1.0, dot(lit, vec3(0.9))); return lit + vec3(1.0, 0.86, 0.70) * f * f * 0.20 * k; }` };
// Folds: full and round towards you, a tight dark crease between two
const at = (i, w, s) => (i + 0.5 * (spot(i, s) - 0.5)) * w;
const folds = (w, big, seed) => (t, h) => { const x = t + 0.2 * Math.sin(h * 0.8 + 2 * wander(t * 0.13, 4)); let i = Math.floor(x / w); while (at(i, w, seed) > x) i--; while (at(i + 1, w, seed) <= x) i++; const f = (x - at(i, w, seed)) / (at(i + 1, w, seed) - at(i, w, seed)), s = Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)), d = 0.13 * spot(i, seed + 1); return [0.02 + d + big * (1 - s), 1.08 - 0.46 * (1 - s) - d * 0.5]; };
const curtains = relief({ along: 0.2, up: 0.95, reach: 0.7, mean: 0.17, depth: folds(0.86, 0.3, 21) });
const poured = relief({ along: 0.5, up: 0.3, reach: 0.6, mean: 0.14, depth: (t, h) => { const s = 0.5 + 0.5 * Math.sin(h * 2.6 + 4 * drift(t * 0.24, h * 0.1, 3) + 1.2 * Math.sin(t * 0.7)); return [0.05 + 0.15 * s * (0.5 + wander(t * 0.4, 6)) + 0.05 * wander(t * 1.2, 7), 1.05 - 0.24 * s]; } });

const PALE = [lin('#f0b27a'), lin('#fde6c2'), lin('#fffaf0')], tinted = (t) => (t < 0.5 ? PALE[0].map((v, i) => C.mix(v, PALE[1][i], t * 2)) : PALE[1].map((v, i) => C.mix(v, PALE[2][i], t * 2 - 1))), base = lin(WALL), rel = (t) => tinted(t).map((v, i) => v / base[i]);
function dress(q) {
  const { runs, K: size, seed, shift, mode } = q, list = C.edges(runs, size, seed), M = new C.Kit(), P = new C.Kit(); const some = C.share(list, mode === 'v2' ? 0.6 : 0.9, 100);
  for (const e of list) {
    C.along(e, mode === 'v2' ? 0.6 : 0.9, 0.26, 5, (s, R) => { if (R() > 0.72 * some) return; C.tongue(M, e, size, s, Math.min(e.drop * 0.6, 0.2 + 0.6 * R() * R()), 0.13 + 0.07 * R(), { fat: 0.11, neck: 0.74, drop: 0.78, seg: 6, shade: (t) => 0.9 + 0.12 * t }); });
    if (mode === 'v1') {
      C.along(e, 0.4, 0.3, 15, (s, R) => { const crowd = 0.5 + 0.5 * Math.sin(s * 0.75 + e.line % 5); if (e.drop < 0.55 || R() > (0.25 + 0.7 * crowd) * Math.min(1, some * 1.1)) return; const big = 0.35 + 0.65 * crowd * R(), len = Math.min(e.drop * 0.55, 0.25 + 1.0 * big), r = 0.075 + 0.1 * big, p = e.pt(s, Math.max(0.07, size.overhang * 0.45), e.lip + 0.02); C.spike(P, p, r, -len, R, (t) => rel(0.15 + 0.85 * t), { sink: 0.08, blunt: 0.13, seg: 6 }); });
      C.along(e, 1.15, 0.45, 17, (s, R) => { if (e.drop < 1.3 || R() > 0.66 * Math.min(1, some * 1.5)) return; const n = 1 + (R() * 2.6 | 0); for (let i = 0; i < n; i++) { const k = i ? 0.5 : 1, len = Math.min(e.drop * 0.5, 0.45 + 0.85 * R()) * k, p = e.pt(s + [0, 0.3, -0.27][i], 0.1 + 0.06 * R(), e.lip - e.drop); C.spike(P, p, (0.17 + 0.07 * R()) * (i ? 0.7 : 1), len, R, (t) => rel(0.05 + 0.95 * t), { sink: 0.06, blunt: 0.24, waist: 0.12, seg: 7 }); } });
    }
  }
  return [M.mesh(C.groundOf('dripcover', shift.cover, () => ({ color: TOP, finish: GLAZE, shade: [0.6, 0.9, 1.1] }), 0.22), 'poured-edge'), P.mesh(C.groundOf('dripspike', shift.earth, () => ({ color: WALL, finish: GLAZE, shade: [1, 1, 1] })), 'dripstones')].filter(Boolean);
}
const nubs = (K, put, R) => { const n = 1 + (R() * 3 | 0), g = R() * TAU, a = C.unit(put(0, 1, 0).map((v, i) => v - put(0, 0, 0)[i])); if (a[1] < 0.9) return; for (let i = 0; i < n; i++) { const o = i ? 0.17 : 0, k = i ? 0.55 : 1; C.spike(K, put(Math.cos(g + i * 2.3) * o, 0, Math.sin(g + i * 2.3) * o), 0.1 * (i ? 0.75 : 1), (0.2 + 0.24 * R()) * k, R, (t) => tinted(0.25 + 0.75 * t), { sink: 0.05, blunt: 0.3, seg: 7 }); } };

export default {
  id: 'caveDrip', label: 'Cave: Dripstone', words: { cover: 'Flowstone', earth: 'Dripstone' }, vary: { label: 'Dripstone', v2: { label: 'Curtains' }, v1: { label: 'Spikes' } },
  design: { cover: TOP, earth: { v1: WALL, v2: WALL } },
  shape: { overhang: 0.18, capT: 0.44, capR: 0.44, capBevel: 0.21, bodyR: 0.42, bodyBevel: 0.13 },
  lipShade: 0.76, sideTop: 1.06, sideBottom: 0.86,
  cover: { paint: calcite, patch: 6, tint: { warm: [1.0, 0.985, 0.95], cool: [0.97, 0.93, 0.9], soft: [0.2, 0.8] }, glow: 0x20140a, material: { paint: POOLS, finish: WET, shade: [0.7, 1, 1.2] } },
  sides: { tint: { warm: [1.03, 1.02, 0.96], cool: [0.96, 0.9, 0.96], freq: [1 / 7, 1 / 5, 1 / 7] }, glow: 0x4a2a18, grain: () => C.greyCut(41), material: { paint: STREAK, finish: GLAZE, shade: [0.7, 1, 1.2] },
    v2: { paint: () => C.stoneTile('#f6f1ea', '#ffffff', '#e4d6c8', 43, { pits: 0 }), layers: [[400, 0, WALL]], ...curtains }, v1: { paint: () => C.stoneTile(WALL, '#eeb57f', '#d8945c', 45, { pits: 0 }), plain: () => C.flat(WALL), ...poured } },
  blades: C.litter([[1, nubs]], { density: 0.05, max: 60, margin: 0.6, least: 2.4 }),
  dress,
};
