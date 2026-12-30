// Cave, geode: plain warm rock outside, and inside it a treasure of violet stone. The ground is cut and polished agate, its rings running on like tree rings.
// Its two sides: Amethyst (rough rind with geodes broken open in it, full of crystals) and Agate (the walls are cut too, ring within ring).
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { relief, spot, wander, drift } from './relief.js';
import * as C from './caveKit.js';
const { lin, TAU, smooth, mix } = C;

const TOP = '#a478dc', RIND = '#dfb9a2', RING = '#b07ad6';
// Rings: a slow bend in the stone, cut in bands of uneven width, no two neighbours alike, with a thin white line here and there.
// Fine bands fade into their mean where they get too small to see
const RINGS = /* glsl */`
float tbField(vec3 p){ return 5.2 * tbN(p * 0.17 + 4.0) + 1.5 * tbN(p * 0.43 + 21.0) + 0.16 * tbN(p * 1.7 + 50.0); }
float tbR(float x, float s){ return fract(sin(x * 12.9898 + s * 78.233) * 43758.5453); }
vec3 tbRing(float v, float px, vec3 lo, vec3 hi, vec3 rose){ float x = v + 0.33 * sin(v * 2.9), i = floor(x), f = x - i, w = px * 1.4 + 0.012, a = tbR(i, 1.0) * 0.6 + 0.4 * mod(i, 2.0), b = tbR(i + 1.0, 1.0) * 0.6 + 0.4 * mod(i + 1.0, 2.0); float t = mix(a, b, smoothstep(1.0 - w, 1.0, f)), r = mix(step(0.80, tbR(i, 2.0)), step(0.80, tbR(i + 1.0, 2.0)), smoothstep(1.0 - w, 1.0, f));
  vec3 c = mix(mix(lo, hi, t), rose, r * 0.75); return mix(c, mix(lo, hi, 0.5), smoothstep(0.25, 0.8, px)); }
float tbWhite(float v, float px){ float x = v * 0.5 + 0.21, f = abs(fract(x) - 0.5), on = step(0.45, tbR(floor(x), 3.0)); return on * (1.0 - smoothstep(0.022, 0.022 + px * 0.7 + 0.012, f)) * (1.0 - smoothstep(0.2, 0.7, px)); }`;
const FLOOR = { key: 'agateFloor', glsl: RINGS + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float v = tbField(vTbW) * 1.9, px = fwidth(v); c *= tbRing(v, px, vec3(0.84, 0.78, 0.92), vec3(1.16, 1.28, 1.08), vec3(1.42, 1.16, 1.02)); return mix(c, vec3(0.93, 0.86, 1.0), 0.72 * tbWhite(v, px)); }` };
const WALLS = { key: 'agateWall', glsl: RINGS + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float v = tbField(vTbW * vec3(1.0, 1.35, 1.0) + 60.0) * 3.7, px = fwidth(v); c *= tbRing(v, px, vec3(0.58, 0.54, 0.86), vec3(1.26, 1.70, 1.20), vec3(1.75, 1.45, 0.62)); return mix(c, vec3(1.0, 0.95, 1.0), 0.85 * tbWhite(v, px)); }` };
const POLISH = { key: 'agatePolish', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float f = 1.0 - facing, k = min(1.0, dot(lit, vec3(1.2))); f *= f; return lit * mix(vec3(1.04, 0.92, 1.12), vec3(1.0), smoothstep(0.35, 0.9, k)) + vec3(0.86, 0.80, 1.0) * f * f * 0.30 * k; }` };
const gloss = () => canvas(256, 256, (g, S) => { g.fillStyle = TOP; g.fillRect(0, 0, S, S); softField(g, S, 61, 16, 30, 80, ['#b088e4', '#986cd0'], '38'); });
const rind = relief({ along: 0.45, up: 0.45, reach: 0.6, mean: 0.13, depth: (t, h) => { const s = drift(t * 0.85, h * 0.95, 11), b = drift(t * 2.1, h * 2.1, 12); return [0.02 + 0.26 * s + 0.08 * b, 1.14 - 0.26 * s - 0.1 * b]; } });

const HUE = [lin('#8a45d8'), lin('#b06cf0'), lin('#e08cf0'), lin('#7a52e6')], BAND = [lin('#a9826c'), lin('#dcbfa8'), lin('#fff4f2'), lin('#d9a8f0'), lin('#7b3fc4'), lin('#5b2aa6')];
function dress(q) {
  if (q.mode !== 'v2') return null; const K = new C.Kit(), S = new C.Solid(); const all = C.faces(q, 0), some = C.wallShare(all, 6, 30);
  for (const w of all) { const high = w.y1 - w.y0; if (high < 1 || w.b - w.a < 1.4) continue; const step = 2.3;
    let end = w.a; for (let i = Math.floor(w.a / step); i * step < w.b; i++) { const R = C.chance(i, w.plane, w.k * 2 + w.sg, 5), r = Math.min(0.42 + 0.62 * R(), high * 0.36, (w.b - w.a) * 0.34), k = 0.72 + 0.2 * R(), h = 0.15 + 0.7 * R(), s = Math.min(w.b - r - 0.3, Math.max(w.a + r + 0.3, (i + 0.2 + 0.6 * R()) * step)), low = w.low(s), y = low + r + 0.12 + (w.y1 - low - 2 * r - 0.24) * h; if (s - r * 1.2 < end || R() > some || w.y1 - low < 2 * r + 0.3 || !w.fits(s, r * 1.1)) continue; end = s + r * 1.2;
      const turn = R() * TAU, n = 14, at = (u, v, o) => w.at(s + u, y + v, o), edge = Array.from({ length: n }, () => 0.93 + 0.13 * R());
      const ring = ([f, o]) => Array.from({ length: n }, (_, j) => { const a = j / n * TAU; return at(Math.cos(a) * r * f * edge[j], Math.sin(a) * r * k * f * edge[j], o); }), prof = [[1.14, -0.26, 0], [1.1, 0.0, 0], [1.0, 0.085, 1], [0.9, 0.1, 1], [0.83, 0.07, 2], [0.76, 0.045, 2], [0.71, 0.0, 3], [0.62, -0.02, 4], [0.45, -0.04, 5]];
      K.loft(prof.map(ring), [at(0, 0, -0.27), at(0, 0, -0.045)], (j) => BAND[j < 0 ? 0 : j > 8 ? 5 : prof[j][2]]);
      const out = w.out(s), side = C.alongOf(w, s); // crystals grow in from the rim towards the middle, and out towards you
      const many = Math.round(8 + r * 7); for (let j = 0; j < many; j++) { const inner = j >= many * 0.62, a = turn + j * 2.399, f = inner ? 0.26 * Math.sqrt(R()) : 0.52 + 0.1 * R(), u = Math.cos(a) * r * f, v = Math.sin(a) * r * k * f, lean = inner ? 0.25 : -0.55, d = [0, 1, 2].map((j) => out[j] + side[j] * Math.cos(a) * lean + (j === 1 ? Math.sin(a) * lean : 0)); const big = (inner ? 0.85 : 1) * r * (0.75 + 0.5 * R());
        C.gem(S, at(u, v, -0.05), d, 0.13 * big + 0.02, 0.42 * big, HUE[R() * 4 | 0], { sink: 0.05, tip: 0.5, turn: R() * 6 }); } } }
  return [K.mesh(C.smallMaterial(), 'geode-rims'), S.mesh(C.jewelMaterial(), 'geode-crystals')].filter(Boolean);
}
// On the ground: a few crystals coming up through the stone
const cluster = (B0, { p, n, R }) => { const put = C.stand(p, n, R() * TAU), o = put(0, 0, 0), k = 0.85 + 0.6 * R(), hue = HUE[R() * 4 | 0], many = 3 + (R() * 2 | 0); for (let i = 0; i < many; i++) { const a = i * 2.1, l = i ? 0.55 : 0.12, f = i ? 0.1 * k : 0, d = put(Math.cos(a) * l, 1, Math.sin(a) * l).map((v, j) => v - o[j]); C.gem(B0, put(Math.cos(a) * f, 0, Math.sin(a) * f), d, [0.085, 0.066, 0.055, 0.05, 0.045][i] * k, [0.4, 0.27, 0.22, 0.17, 0.15][i] * k, hue, { sink: 0.06, tip: 0.42, turn: R() * 6 }); } };

export default {
  id: 'caveGeode', label: 'Cave: Geode', words: { cover: 'Agate', earth: 'Rind' }, vary: { label: 'Walls', v2: { label: 'Amethyst' }, v1: { label: 'Agate', words: { cover: 'Agate', earth: 'Agate' }, sides: { material: { paint: WALLS, finish: POLISH, shade: [0.8, 1.1, 0.7] }, glow: 0x2c1440 } } },
  design: { cover: TOP, earth: { v1: RING, v2: RIND } },
  shape: { overhang: 0.14, capT: 0.36, capR: 0.36, capBevel: 0.13, bodyR: 0.36, bodyBevel: 0.13 },
  lipShade: 0.74, sideTop: 1.06, sideBottom: 0.84,
  cover: { paint: gloss, patch: 7, tint: { warm: [1.05, 1.0, 0.98], cool: [0.94, 0.96, 1.0], soft: [0.2, 0.8] }, glow: 0x180c2c, material: { paint: FLOOR, finish: POLISH, shade: [0.9, 1, 0.6] } },
  sides: { tint: { warm: [1.05, 1.02, 0.98], cool: [0.92, 0.9, 0.97], freq: [1 / 6, 1 / 4, 1 / 6] }, glow: 0x3a2820, grain: () => C.greyCut(63), material: { shade: [0.85, 1, 1] },
    v2: { paint: () => C.stoneTile('#f3eeea', '#ffffff', '#d6c8c2', 65, { pits: 60 }), layers: [[400, 0, RIND]], ...rind }, v1: { paint: () => C.flat(RING), plain: () => C.flat(RING) } },
  blades: { density: 0.04, max: 90, margin: 0.7, least: 2.4, draw: cluster, material: () => C.jewelMaterial() },
  dress, landDress: dress,
};
