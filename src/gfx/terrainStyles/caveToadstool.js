// Cave, toadstool: the land is one enormous mushroom. A thick domed cap with gills under its rim, on a pale fibrous stem.
// Its two sides: Spotted (a red cap with cream spots, a torn skirt round the stem) and Chanterelle (all gold: a wavy cap whose ridges run down into the stem).
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { relief, spot, wander } from './relief.js';
import * as C from './caveKit.js';
const { lin, TAU, smooth, mix } = C;

const CAP = '#ee5a4c', STEM = '#f6e7cd', GOLD = '#ffb93a', RIDGE = '#ffbb48';
const skin = (base, light, dark, seed) => canvas(512, 512, (g, S) => { g.fillStyle = base; g.fillRect(0, 0, S, S); softField(g, S, seed, 50, 40, 110, [light, dark], '4c'); const R = rng(seed + 3); g.lineCap = 'round'; // smooth skin with short soft fibres, every way
  for (let i = 0; i < 700; i++) { const x = R() * S, y = R() * S, a = R() * TAU, l = 8 + R() * 16; g.globalAlpha = 0.13; g.strokeStyle = R() < 0.55 ? light : dark; g.lineWidth = 2.5; C.wrapped(S, S, x, y, 30, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); }); } g.globalAlpha = 1; soften(g, S, S, 1.3); });
const fibres = (base, seed) => canvas(512, 512, (g, S) => { const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, S, S); // long soft strands straight down
  for (let i = 0; i < 150; i++) { const x = R() * S, y = R() * S, l = 90 + R() * 260, w = 2 + R() * 6, b = (R() - 0.5) * 16; g.strokeStyle = R() < 0.5 ? 'rgba(255,255,252,0.34)' : 'rgba(226,170,120,0.13)'; g.lineWidth = w; g.lineCap = 'round'; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + b, y + oy + l / 2, x + ox, y + oy + l); g.stroke(); } } soften(g, S, S, 1.4); });
// Spots: big and small, each whole and a little uneven, with a lit edge and a soft shadow round it. They are balls in space, each inside its own box of a
// slanted lattice that slower noise bends, and a spot is where the skin cuts one: round and whole on any slope, over the rim and round every corner
const SPOTS = { key: 'capSpots', glsl: /* glsl */`
vec3 tbCream(vec3 c, float k, float w){ c *= 1.0 - 0.26 * smoothstep(-0.045, 0.0, k); return mix(c, mix(vec3(0.90, 0.70, 0.52), vec3(1.0, 0.93, 0.80), smoothstep(0.0, 0.05, k)), smoothstep(-w, w, k)); }
vec3 tbPaint(vec3 p, vec3 n, vec3 c){
  vec3 g = mat3(0.80, 0.36, -0.48, -0.60, 0.48, -0.64, 0.0, 0.80, 0.60) * vTbW / 1.35 + 40.3; g += 1.1 * vec3(tbN(vTbW * 0.31), tbN(vTbW * 0.31 + 30.0), tbN(vTbW * 0.31 + 70.0)); vec3 b = floor(g); float r = mix(0.17, 0.40, tbH(b + 3.0)); vec3 e = b + 0.5 + (0.86 - 2.0 * r) * (vec3(tbH(b + 1.0), tbH(b + 21.0), tbH(b + 47.0)) - 0.5), d = g - e;
  float w = 0.7 * (fwidth(vTbW.x) + fwidth(vTbW.y) + fwidth(vTbW.z)) / 1.35; return tbCream(c, r * (1.0 + 0.06 * sin(d.x * 14.0 + r * 60.0) + 0.05 * sin(d.z * 17.0 + d.y * 11.0)) - length(d), w);
}` };
// Chanterelle: slow pale waves in the gold, as if it had grown outward in fits
const WAVES = { key: 'goldWaves', glsl: /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float v = 2.6 * tbN(vTbW * 0.23 + 4.0) + 1.0 * tbN(vTbW * 0.61 + 9.0), px = fwidth(v), f = fract(v), up = smoothstep(0.5, 0.9, n.y); float k = smoothstep(0.0, 0.6, f) * (1.0 - smoothstep(0.72, 1.0, f)); k = mix(k, 0.5, smoothstep(0.3, 0.9, px)); return c * mix(vec3(1.0), mix(vec3(0.97, 0.84, 0.66), vec3(1.0, 1.13, 1.5), k), up); }` };
const FOLDS = { key: 'goldFolds', glsl: /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ if (abs(n.y) > 0.97) return c; float v = 9.0 * tbN(vec3(p.x, p.y * 0.05, p.z) * 0.62 + 4.0), px = fwidth(v), f = abs(fract(v) - 0.5) * 2.0; return c * mix(mix(vec3(1.04), vec3(0.94, 0.76, 0.56), smoothstep(0.35, 1.0, f)), vec3(0.98, 0.93, 0.86), smoothstep(0.3, 0.9, px)); }` }; // its ridges, painted, for round land
const SATIN = { key: 'capSatin', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float f = 1.0 - facing, k = min(1.0, dot(lit, vec3(1.1))); return lit * mix(vec3(1.10, 0.94, 0.98), vec3(1.0), smoothstep(0.3, 0.8, k)) + vec3(1.0, 0.80, 0.70) * f * f * 0.13 * k; }` };
const WARM = { key: 'stemWarm', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float k = dot(lit, vec3(0.3, 0.59, 0.11)) / max(0.05, dot(c, vec3(0.3, 0.59, 0.11))); return lit * mix(vec3(1.16, 0.97, 0.88), vec3(1.0), smoothstep(0.4, 0.95, k)); }` };
// The cap's edge: broad and round on top, tucked in sharply below
const dome = (f, h, bevel, y, layer) => Math.hypot(f, h) - bevel;
// Chanterelle ridges: narrow and rounded, wandering, some joining another
const RW = 0.62, line = (i, h) => (i + 0.42 * (spot(i, 31) - 0.5) + 0.66 * (wander(h * 0.24 + i * 3.7, 33) - 0.5)) * RW;
const ridges = relief({ along: 0.155, up: 0.8, reach: 0.7, mean: 0.15, depth: (t, h) => { let i = Math.floor(t / RW) - 1; while (line(i + 1, h) <= t) i++; const d = Math.min(t - line(i, h), line(i + 1, h) - t), s = smooth(0.0, 0.24, d); return [0.03 + 0.24 * s, 1.14 - 0.30 * s]; } });

const SKIRT = [lin('#fff7e6'), lin('#f3d9b4'), lin('#dfb68c')], GILL = [lin('#fff0d8'), lin('#e9c49c'), lin('#c08e72')];
function gills(K, e, size, tone, deep = 0.36) { // the pleated underside, from the rim down to the stem: one skin, folded
  const o = size.overhang, low = (s) => Math.min(deep, e.dropAt(s) * 0.5), long = e.end - e.start, n = 2 * Math.max(2, Math.round(long / (long > 12 ? 0.4 : 0.32))), rings = [], prof = [[-0.12, -0.08, 0], [o - 0.07, -0.08, 0], [o - 0.065, 0.035, 0.3], [o * 0.62, 0.34, 1], [o * 0.28, 0.68, 1], [0.035, 1, 0.55], [-0.12, 1.04, 0]];
  for (let i = 0; i <= n; i++) { const s = e.start + long * i / n, z = i & 1 ? 1 : 0; const L = low(s); rings.push(prof.map(([r, d, k], j) => e.rim(s, r - o - 0.055 * k * z, e.lip - (j > 2 ? d * L : d) + 0.075 * k * z * Math.min(1, L / 0.2)))); }
  const mid = (r) => [0, 1, 2].map((j) => r.reduce((t, p) => t + p[j], 0) / r.length); K.loft(rings, [mid(rings[0]), mid(rings[n])], (i, k) => (i & 1 ? tone[2] : k >= 5 ? tone[1] : tone[0]));
}
// The veil that once closed the cap, now a soft skirt round the stem, hanging in scallops. Along each open wall, and round its outer corners
function skirt(K, q) {
  for (const w of C.walls(q, 0.02)) { const high = w.y1 - w.y0; if (high < 2.1 || !w.ca || !w.cb || w.top || w.b - w.a > 8) continue; const y = w.y1 - Math.min(1.15, high * 0.34), n = Math.max(4, Math.round((w.b - w.a) / 0.17)), r = 0.4, pt = (s, o, h) => { const x = [0, h, 0]; let u = s, v = o; const lo = w.a + r, hi = w.b - r, d = s < lo ? s - lo : s > hi ? s - hi : 0; if (d) { const a = d / r; u = (d < 0 ? lo : hi) + Math.sin(a) * (r + o); v = Math.cos(a) * (r + o) - r; } x[w.k] = u; x[w.o] = w.plane + w.sg * v; return x; };
    const a0 = w.a + r - r * 0.7854, a1 = w.b - r + r * 0.7854, prof = [[-0.09, 0.06, 0], [0.03, 0.05, 0], [0.12, -0.05, 0], [0.2, -0.24, 1], [0.235, -0.42, 1], [0.185, -0.43, 2], [0.12, -0.22, 2], [-0.09, -0.12, 2]], rings = [];
    for (let i = 0; i <= n; i++) { const s = a0 + (a1 - a0) * i / n, t = Math.sin((i / n) * Math.PI * Math.max(2, Math.round((a1 - a0) / 0.75))), wave = Math.abs(t); rings.push(prof.map(([o, h], k) => pt(s, o + (k > 2 && k < 7 ? 0.05 * wave : 0), y + h * (k > 2 && k < 7 ? 0.82 + 0.3 * wave : 1)))); }
    K.loft(rings, [pt(a0, 0.05, y - 0.08), pt(a1, 0.05, y - 0.08)], (i, k) => SKIRT[prof[k]?.[2] ?? 1]); }
}
const RED = { cap: lin(CAP), rim: lin('#ffc9a8'), under: lin('#f3d6b0'), stem: lin(STEM) }, YOLK = { cap: lin('#ffc044'), rim: lin('#ffdf86'), under: lin('#e8912e'), stem: lin('#f9c463') };
function dress(q) {
  const { runs, K: size, seed, mode, shift } = q, K = new C.Kit(), G = new C.Kit(), list = C.edges(q, seed, 0.3);
  const tones = mode === 'v2' ? GILL : null; if (tones) for (const e of list) gills(K, e, size, tones);
  if (mode === 'v2' && !q.edges) skirt(K, q);
  for (const e of C.edges(q, seed)) C.along(e, 3.1, 0.6, 21, (s, R) => { // young ones grow from the foot
    if (e.drop < 1 || R() < 0.4) return; const n = 2 + (R() * 2 | 0); for (let i = 0; i < n; i++) { const k = [1, 0.62, 0.45][i] * (0.85 + 0.35 * R()), put = C.stand(C.foot(e, s + [0, 0.33, -0.3][i], 0.16), [0, 1, 0], R() * TAU); C.mushroom(K, put, { h: 0.48 * k, r: 0.27 * k, lean: 0.06, turn: R() * TAU, tone: mode === 'v2' ? RED : YOLK, seg: 10, dome: mode === 'v2' ? 0.75 : 0.36, spots: mode === 'v2' && k > 0.6 ? SKIRT[0] : null, R }); } });
  return K.mesh(C.smallMaterial(), 'mushroom-parts');
}
const young = (tone, spots, domed) => (K, put, R) => { const n = 1 + (R() * 3 | 0), g = R() * TAU; for (let i = 0; i < n; i++) { const a = g + i * 2.3, o = i ? 0.2 : 0, k = (i ? 0.6 : 1) * (0.8 + 0.4 * R()); C.mushroom(K, put, { x: Math.cos(a) * o, z: Math.sin(a) * o, h: 0.27 * k, r: 0.17 * k, lean: 0.04, turn: a, tone, seg: 9, dome: domed, spots: !i && spots, R }); } };
const white = { ...RED, cap: lin('#fff4e0'), rim: lin('#ffe3c4') };

export default {
  id: 'caveToadstool', label: 'Cave: Toadstool', words: { cover: 'Cap', earth: 'Stem' },
  design: { cover: CAP, earth: { v1: RIDGE, v2: STEM } },
  shape: { overhang: 0.3, capT: 0.6, capR: 0.72, capBevel: 0.28, bodyR: 0.42, bodyBevel: 0.13 },
  lipShade: 0.7, sideTop: 1.04, sideBottom: 0.86,
  cover: { paint: () => skin(CAP, '#f8705c', '#dd4748', 51), patch: 6, tint: { warm: [1.03, 1.08, 0.96], cool: [0.95, 0.86, 1.0], soft: [0.2, 0.8] }, glow: 0x2a0a08, material: { paint: SPOTS, finish: SATIN, shade: [0.8, 1.1, 1] } },
  sides: { tint: { warm: [1.01, 1.0, 0.96], cool: [0.98, 0.94, 0.93], freq: [1 / 6, 1 / 5, 1 / 6] }, glow: 0x5c4630, grain: () => C.greyCut(55), material: { finish: WARM, shade: [0.6, 0.95, 1.15] },
    v2: { paint: () => fibres('#f7f3ec', 57), layers: [[400, 0, STEM]] }, v1: { paint: () => skin(RIDGE, '#ffcb66', '#f8aa38', 59), plain: () => C.flat(RIDGE) } },
  blades: C.litter([[1, young(white, null, 0.7)]], { density: 0.045, max: 55, margin: 0.7 }),
  vary: { label: 'Mushroom', v2: { label: 'Spotted' }, v1: { label: 'Chanterelle', words: { cover: 'Cap', earth: 'Ridges' }, design: { cover: GOLD },
    cover: { paint: () => skin(GOLD, '#ffcd62', '#f5a52a', 53), tint: { warm: [1.0, 1.04, 0.95], cool: [0.98, 0.88, 0.8] }, glow: 0x3a2206, material: { paint: WAVES, shade: [0.4, 0.95, 1.3] }, ...relief({ along: 0.4, up: 0.5, reach: 0.6, mean: 0.12, depth: (t) => 0.12 + 0.11 * Math.sin(t * 2.1 + 2.6 * wander(t * 0.3, 41)) }) },
    sides: { glow: 0x4a2606, curved: { paint: FOLDS }, crisp: { paint: FOLDS }, material: { shade: [0.45, 1.05, 1.5] }, v1: ridges }, shape: { overhang: 0.36 }, blades: C.litter([[1, young(YOLK, null, 0.34)]], { density: 0.05, max: 55, margin: 0.7 }) } },
  dress, landDress: dress,
};
