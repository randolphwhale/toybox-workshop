// Dessert, chocolate. Its two looks: Tablet (a bar of milk chocolate, moulded into big pillowy pieces on top and all the way down the sides) and
// Wafer (crisp golden wafers with hazelnut cream between them, under a coat of poured chocolate that runs down in long drops).
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { relief } from './relief.js';
import { PRESSED, RUN, ANY, LEVEL, cloudy, wrap, glsl3, every, poured, gloss } from './dessertKit.js';

const MILK = '#a96a41', WAFER = '#f0bd74';
const SQ = 1.5, SW = 1.5, SH = 1.0; // the pieces: metres across on top, and along and up the sides
const silk = () => cloudy(MILK, ['#b5754a', '#9d6039'], { seed: 9, n: 36, r: [60, 130], a: '48', blur: 4 });
function swirls() { return canvas(512, 512, (g, S) => { const R = rng(61); g.fillStyle = MILK; g.fillRect(0, 0, S, S); softField(g, S, 9, 36, 60, 130, ['#b5754a', '#9d6039'], '48'); g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const x = R() * S, y = R() * S, r = 50 + R() * 90, a = R() * 6.28, l = 1 + R(); wrap(S, S, (ox, oy) => { for (const [d, w, col] of [[0, 26, 'rgba(196,132,88,0.12)'], [20, 14, 'rgba(120,66,36,0.07)']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x + ox, y + oy, r + d, a, a + l); g.stroke(); } }); } soften(g, S, S, 7); }); }
// Which way a surface faces picks the two axes its pieces lie along
const FACE = 'vec2 tbFace(vec3 p, vec3 n){ vec3 a = abs(n); return a.y > max(a.x, a.z) ? p.xz : a.x > a.z ? p.zy : p.xy; }\n';
const PIECES = { key: 'chocPieces', glsl: FACE + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ vec2 g = tbFace(p, n) / ${SQ.toFixed(2)} + 0.5, f = abs(fract(g) - 0.5), id = floor(g); vec2 e = (0.5 - f) * ${SQ.toFixed(2)}; float d = min(e.x, e.y), px = length(fwidth(p)), up = smoothstep(0.93, 0.985, max(abs(n.y), max(abs(n.x), abs(n.z))));
  float h = smoothstep(0.03, 0.16 + px * 0.5, d), inner = smoothstep(0.30, 0.34 + px, d) ; tbPress(up * smoothstep(0.3, 0.05, px) * 0.055 * h);
  c *= 0.97 + 0.07 * tbH(vec3(id, 5.0)); c *= 1.0 - 0.42 * up * (1.0 - smoothstep(0.02, 0.05 + px, d)) * min(1.0, 0.1 / px); return c * (1.0 + 0.035 * inner); }` };
const SLABS = { key: 'chocSlabs', glsl: /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ return c * (0.97 + 0.06 * tbH(vec3(floor((p.x + p.z) / ${SW.toFixed(2)}), floor(p.y / ${SH.toFixed(2)}), 5.0))); }` };
// The same pieces for round land, where they are only painted: they go round it in rows
const ROUND = { key: 'chocRound', glsl: ANY + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.80, 0.95, abs(n.y)), x = tbRun(p, n); vec2 e = vec2(0.5 - abs(fract(x) - 0.5), 0.5 - abs(fract(p.y) - 0.5)); float d = min(e.x, e.y) * (1.0 - tbSeam(n)), px = length(fwidth(p));
  tbPress(side * smoothstep(0.3, 0.05, px) * 0.09 * smoothstep(0.03, 0.18 + px * 0.5, d)); return c * (1.0 - 0.4 * side * (1.0 - smoothstep(0.02, 0.06 + px, d)) * min(1.0, 0.1 / px)); }` };
const edge = (x, period) => { const f = x - Math.floor(x / period) * period; return Math.min(f, period - f); }, lines = (p) => every(p, [0.03, 0.22, 0.27, p - 0.27, p - 0.22, p - 0.03]);
const slabs = relief({ reach: 0.45, mean: 0.02, along: lines(SW), up: lines(SH), depth: (t, h) => { const d = Math.min(edge(t, SW), edge(h, SH)), u = Math.min(1, Math.max(0, (d - 0.03) / 0.19)); return [0.19 * (1 - u), 0.72 + 0.32 * Math.min(1, u + 0.25)]; } });

// Wafer: sheets pressed with a fine square grid, and smooth hazelnut cream between them
const P = 1, SHEET = 0.36;
const SHEETS = (run) => ({ key: 'chocWafer' + run.length, glsl: run + LEVEL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.80, 0.95, abs(n.y)), Y = tbLevel(p, n), i = floor(Y / ${P.toFixed(1)}), f = Y - i * ${P.toFixed(1)}, w = fwidth(p.y) + 0.005, cream = smoothstep(${SHEET} - w, ${SHEET} + w, f), px = length(fwidth(p));
  float x = abs(fract(tbRun(p, n) * 4.4) - 0.5) / 4.4, y = abs(f - 0.18), groove = side * (1.0 - smoothstep(0.012, 0.045, min(x, y))), near = smoothstep(0.12, 0.03, px);
  tbPress(side * (1.0 - cream) * near * -0.022 * groove); vec3 crisp = c * mix(1.0, 0.72, groove * mix(0.35, 1.0, near)) * (0.92 + 0.16 * tbN(p * vec3(0.8, 0.2, 0.8) + i * 5.0));
  return mix(crisp, ${glsl3('#c98d5e')} * (0.95 + 0.1 * tbN(p * 1.3)), cream); }` });
const stack = relief({ bands: true, reach: 0.45, mean: 0.06, along: 1.2, up: every(P, [0.03, 0.17, SHEET - 0.03, SHEET + 0.03, SHEET + 0.12, 0.63, P - 0.12, P - 0.03]), depth: (t, h) => { const f = h - Math.floor(h / P) * P; if (f < SHEET) return [0, 1.05]; const u = Math.abs((f - SHEET) / (P - SHEET) * 2 - 1); return [0.07 + 0.08 * u * u, 1 - 0.2 * u * u]; } });
const GLOSS = gloss('Choc', { line: 0.16, sky: 0.10, warm: 'vec3(1.12, 0.98, 0.86)', tint: 'vec3(1.0, 0.86, 0.72)' });

export default {
  id: 'dessertChocolate', label: 'Dessert: Chocolate', words: { cover: 'Chocolate', earth: 'Sides' },
  design: { cover: MILK, earth: { v1: WAFER, v2: MILK } },
  shape: { overhang: 0.14, capT: 0.42, capR: 0.34, capBevel: 0.17, bodyR: 0.3, bodyBevel: 0.12 },
  lipShade: 0.76, sideTop: 1.04, sideBottom: 0.86,
  cover: { paint: swirls, patch: 6, tint: { warm: [1.05, 1.02, 0.98], cool: [0.96, 0.95, 0.95], soft: [0.2, 0.8] }, glow: 0x281408, material: { finish: GLOSS, shade: [0.6, 0.8, 0.9] } },
  sides: {
    tint: { warm: [1.04, 1.01, 0.97], cool: [0.97, 0.95, 0.93], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: 0x2c170a, grain: () => cloudy('#808080', ['#949088', '#6e6a68'], { seed: 41, n: 60, r: [30, 80], a: '40' }),
    v2: { paint: () => cloudy('#f6f2ee', ['#ffffff', '#e6dcd4'], { a: '48', blur: 4 }), layers: [[999, 0, MILK]], material: { paint: SLABS, finish: GLOSS, shade: [0.7, 0.9, 1] }, ...slabs },
    v1: { paint: () => cloudy(WAFER, ['#f8cd8a', '#e2a85c'], { a: '40' }), plain: null, material: { ink: PRESSED, paint: SHEETS(RUN), finish: gloss('Wafer', { line: 0, sky: 0.05, warm: 'vec3(1.12, 0.96, 0.8)' }), shade: [0.7, 0.9, 1.1] }, ...stack },
  },
  vary: { label: 'Bar', v2: { label: 'Tablet', shape: { overhang: 0.12, capR: 0.3, capBevel: 0.15 }, cover: { paint: silk, material: { ink: PRESSED, paint: PIECES } }, curved: { paint: null }, sides: { curved: { ink: PRESSED, paint: ROUND } } },
    v1: { label: 'Wafer', sides: { curved: { paint: SHEETS(ANY) } }, dress: (q) => poured(q, { base: 0.14, cell: 1.0, long: [0.2, 1.0], wide: [0.14, 0.24], salt: 7, name: 'poured-chocolate' }), landDress: (q) => poured(q, { base: 0.14, cell: 1.0, long: [0.2, 1.0], wide: [0.14, 0.24], salt: 7, name: 'poured-chocolate' }) } },
};
