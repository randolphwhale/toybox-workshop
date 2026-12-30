// Dessert, biscuit. Its two looks: Gingerbread (thick slabs of baked gingerbread, piped with white icing, under a smooth coat of icing with an even scalloped
// hem) and Macaron (towers of pastel macarons: smooth shells on a frilly foot, with cream between the halves).
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { relief } from './relief.js';
import { PRESSED, RUN, ANY, LEVEL, cloudy, wrap, glsl3, every, poured, warmShade } from './dessertKit.js';

const ICING = '#fff8f0', GINGER = '#eba35e', SHELL = '#cdb2f2', ALMOND = '#fff1df';
function royal() { return canvas(512, 512, (g, S) => { const R = rng(71); g.fillStyle = ICING; g.fillRect(0, 0, S, S); softField(g, S, 9, 40, 60, 130, ['#fffdf8', '#f4e8e6'], '60'); g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const x = R() * S, y = R() * S, r = 70 + R() * 80, a = R() * 6.28, l = 0.8 + R() * 0.7; wrap(S, S, (ox, oy) => { for (const [d, w, col] of [[0, 20, 'rgba(255,255,255,0.28)'], [15, 12, 'rgba(222,200,206,0.10)']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x + ox, y + oy, r + d, a, a + l); g.stroke(); } }); } soften(g, S, S, 5); }); }
function baked() { return canvas(512, 512, (g, S) => { const R = rng(73); g.fillStyle = '#f6efe8'; g.fillRect(0, 0, S, S); softField(g, S, 7, 50, 24, 80, ['#ffffff', '#d9b592'], '38'); for (let i = 0; i < 130; i++) { const x = R() * S, y = R() * S, r = 1.5 + R() * 3; wrap(S, S, (ox, oy) => { g.fillStyle = R() < 0.6 ? 'rgba(150,84,40,0.20)' : 'rgba(255,250,240,0.35)'; g.beginPath(); g.ellipse(x + ox, y + oy, r, r * 0.75, i, 0, 6.2832); g.fill(); }); } soften(g, S, S, 1); }); }
const T = 1.5; // one slab
// Icing piped on each slab: a row of loops, as even as a baker's hand makes them, with a dot under each point
const PIPED = (run, W) => ({ key: 'gingerPiped' + run.length, glsl: run + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.70, 0.90, abs(n.y)), y = p.y - floor(p.y / ${T.toFixed(1)}) * ${T.toFixed(1)}, x = tbRun(p, n) / ${W}, f = (abs(fract(x) - 0.5) * 2.0), px = length(fwidth(p)) * 0.7;
  c *= mix(vec3(1.0), vec3(0.84, 0.70, 0.58), side * max(smoothstep(0.30, 0.0, y), smoothstep(${(T - 0.3).toFixed(2)}, ${T.toFixed(1)}, y))); // darker baked at its edges
  float arc = 1.12 - 0.40 * sqrt(max(0.0, 1.0 - f * f * 0.98)), slope = 0.40 * f / max(0.18, sqrt(max(0.0, 1.0 - f * f * 0.98))) / (${W} * 0.5), d = abs(y - arc) / sqrt(1.0 + slope * slope); d = min(d, length(vec2((1.0 - f) * ${W} * 0.5, y - 1.16)) - 0.045); // the loops, and a dot where two meet
  float r = 0.06, on = side * smoothstep(r + px, r - px, d), h = sqrt(max(0.0, 1.0 - min(1.0, d / 0.075) * min(1.0, d / 0.075))); tbPress(side * smoothstep(0.12, 0.04, px) * 0.05 * h);
  c *= 1.0 - 0.18 * side * smoothstep(0.13, 0.05, d); return mix(c, ${glsl3('#fff6ec')}, on); }` });
const slabs = relief({ bands: true, reach: 0.4, mean: 0.05, along: 1.2, up: every(T, [0.02, 0.08, 0.2, T - 0.2, T - 0.08, T - 0.02]), depth: (t, h) => { const f = h - Math.floor(h / T) * T, d = Math.min(f, T - f), u = Math.max(0, 1 - d / 0.2); return [0.02 + 0.16 * (1 - Math.sqrt(1 - u * u)), 1.03 - 0.25 * u * u]; } });

// One macaron, from the bottom up: shell, foot, cream, foot, shell
const M = 1.5, Z = [0.48, 0.63, 0.87, 1.02];
const STACK = (run) => ({ key: 'macaron' + run.length, glsl: run + LEVEL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.88, 0.98, abs(n.y)), Y = tbLevel(p, n), i = floor(Y / ${M}), y = Y - i * ${M}, k = mod(i, 5.0), px = fwidth(p.y) + 0.004, x = tbRun(p, n), ruff = tbN(vec3(x * 9.0, i * 3.0, 2.0)), y1 = y + side * (ruff - 0.5) * 0.05;
  vec3 a = k < 0.5 ? ${glsl3('#ffa9c0')} : k < 1.5 ? ${glsl3('#c3e59a')} : k < 2.5 ? ${glsl3('#ffe08a')} : k < 3.5 ? ${glsl3('#9fd9f2')} : ${glsl3('#cdb2f2')};
  a *= mix(vec3(1.0), vec3(0.62, 0.50, 0.58), smoothstep(0.86, 0.94, y / ${M}) * (1.0 - smoothstep(0.90, 0.97, n.y)) * step(0.02, 1.0 - n.y)); // the crease under the next shell
  float foot = smoothstep(${Z[0]} - px, ${Z[0]} + px, y1) * (1.0 - smoothstep(${Z[3]} - px, ${Z[3]} + px, y1)), cream = smoothstep(${Z[1]} - px, ${Z[1]} + px, y1) * (1.0 - smoothstep(${Z[2]} - px, ${Z[2]} + px, y1)), bub = tbN(vec3(x * 7.0, p.y * 8.0, 4.0)), near = smoothstep(0.10, 0.02, px);
  tbPress(side * (foot - cream) * near * 0.045 * bub); vec3 s = c * a / ${glsl3(ALMOND)}, ft = s * (1.0 + 0.22 * near * side * (bub - 0.5)) * vec3(1.03, 1.0, 0.93);
  return mix(mix(s, ft, foot), ${glsl3('#fff4e2')} * mix(vec3(1.0), a, 0.18), cream); }` });
const macarons = relief({ bands: true, reach: 0.55, mean: 0.12, along: 0.9, up: every(M, [0.02, 0.07, 0.16, 0.3, Z[0] - 0.03, Z[0] + 0.03, Z[1] - 0.03, Z[1] + 0.03, 0.75, Z[2] - 0.03, Z[2] + 0.03, Z[3] - 0.03, Z[3] + 0.03, M - 0.3, M - 0.16, M - 0.07, M - 0.02]), depth: (t, h) => { const f = h - Math.floor(h / M) * M, m = Math.min(f, M - f); // the same from both ends
  if (m < Z[0]) { const u = 1 - m / Z[0]; return [0.09 + 0.25 * (1 - Math.sqrt(1 - u * u * 0.97)), 1.06 - 0.3 * Math.pow(u, 5)]; } if (m < Z[1]) return [0.06, 1.05]; const u = (f - 0.75) / 0.12; return [0.17 + 0.05 * u * u, 0.94]; } });
const SPICE = warmShade('Spice', 'vec3(1.12, 0.95, 0.80)'), SOFT = warmShade('Pastel', 'vec3(1.04, 0.95, 1.06)');

export default {
  id: 'dessertBiscuit', label: 'Dessert: Biscuit', words: { cover: 'Icing', earth: 'Biscuit' },
  design: { cover: ICING, earth: { v1: '#ffa9c0', v2: GINGER } },
  shape: { overhang: 0.15, capT: 0.4, capR: 0.4, capBevel: 0.18, bodyR: 0.36, bodyBevel: 0.12 },
  lipShade: 0.8, sideTop: 1.04, sideBottom: 0.88,
  cover: { paint: royal, patch: 5.5, tint: { warm: [1.0, 0.99, 0.96], cool: [0.97, 0.95, 0.97], soft: [0.2, 0.8] }, glow: 0x2c2024, material: { finish: warmShade('Royal', 'vec3(1.02, 0.94, 1.02)'), shade: [0.6, 0.9, 0.7] } },
  sides: {
    tint: { warm: [1.05, 1.0, 0.95], cool: [0.95, 0.92, 0.9], freq: [1 / 6, 1 / 3, 1 / 6] }, glow: 0x361a0a, grain: () => cloudy('#808080', ['#989488', '#6a6460'], { seed: 41, n: 90, r: [10, 44], a: '40', blur: 1 }),
    v2: { paint: baked, layers: [[999, 0, GINGER]], material: { ink: PRESSED, paint: PIPED(RUN, '1.30'), finish: SPICE, shade: [0.7, 0.9, 1.05] }, ...slabs },
    v1: { paint: () => cloudy(ALMOND, ['#fff8ec', '#fbe8d2'], { a: '30' }), plain: null, material: { ink: PRESSED, paint: STACK(RUN), finish: SOFT, shade: [0.8, 1, 0.8] }, ...macarons },
  },
  vary: { label: 'Biscuit', v2: { label: 'Gingerbread', sides: { curved: { paint: PIPED(ANY, '1.30') } }, dress: (q) => poured(q, { base: 0.07, cell: 0.42, long: [0.16, 0.16], wide: [0.14, 0.14], even: true, chance: 1, name: 'scalloped-icing' }), landDress: (q) => poured(q, { base: 0.07, cell: 0.42, long: [0.16, 0.16], wide: [0.14, 0.14], even: true, chance: 1, name: 'scalloped-icing' }) },
    v1: { label: 'Macaron', words: { cover: 'Shell', earth: 'Macarons' }, design: { cover: SHELL }, shape: { overhang: 0.17, capT: 0.5, capR: 0.6, capBevel: 0.2 }, sides: { curved: { paint: STACK(ANY) } },
      cover: { paint: () => cloudy(SHELL, ['#d5bdf5', '#c7acee'], { a: '40', n: 50, blur: 5 }), glow: 0x1c1430, tint: { warm: [1.04, 1.0, 0.98], cool: [0.94, 0.96, 1.0] }, material: { finish: SOFT } } } },
};
