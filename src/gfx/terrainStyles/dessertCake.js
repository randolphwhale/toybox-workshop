// Dessert, layer cake: soft pink buttercream, spread with a palette knife, that runs over the edge in fat drips.
// Its two looks: Sliced (the cake is cut open: golden sponge with a baked crust, cream squeezed out between the layers, jam under every other one) and
// Frilled (the whole cake is iced in overlapping frills, from pale cream to strawberry).
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { relief, spot } from './relief.js';
import { PRESSED, RUN, ANY, LEVEL, cloudy, wrap, glsl3, every, poured, warmShade, stand, plantMaterial, lin, sprinkle } from './dessertKit.js';

const ICING = '#ff9dbb', SPONGE = '#ffd684', FRILL = '#ffe9d6', ROSE = '#ffa6be';
const TIER = 1.5, CREAM = 0.3; // metres from one layer of cream to the next, and how thick it is

function buttercream() { // broad sweeps of the knife: a wide smooth stroke, and one soft ridge where each ended
  return canvas(512, 512, (g, S) => {
    const R = rng(43); g.fillStyle = ICING; g.fillRect(0, 0, S, S); softField(g, S, 9, 40, 60, 130, ['#ffaac4', '#fb8fb0'], '40'); g.lineCap = 'round';
    for (let i = 0; i < 15; i++) { const x = R() * S, y = R() * S, r = 80 + R() * 70, a = R() * 6.28, l = 0.7 + R() * 0.7; wrap(S, S, (ox, oy) => { for (const [d, k, col] of [[-16, 34, 'rgba(255,186,206,0.18)'], [6, 10, 'rgba(255,220,230,0.24)'], [17, 11, 'rgba(230,110,150,0.11)']]) { g.strokeStyle = col; g.lineWidth = k; g.beginPath(); g.arc(x + ox, y + oy, r + d, a, a + l); g.stroke(); } }); }
    soften(g, S, S, 5);
  });
}
function crumb(base, hole, light) { // sponge: fine open crumb
  return canvas(512, 512, (g, S) => {
    const R = rng(23); g.fillStyle = base; g.fillRect(0, 0, S, S); softField(g, S, 7, 50, 24, 70, [light, hole], '20');
    for (let i = 0; i < 420; i++) { const x = R() * S, y = R() * S, r = 1.6 + R() * R() * 5.5, k = 0.6 + R() * 0.35, a = (R() - 0.5) * 0.8; wrap(S, S, (ox, oy) => { if (x + ox < -9 || x + ox > S + 9 || y + oy < -9 || y + oy > S + 9) return; g.globalAlpha = 0.5; g.fillStyle = light; g.beginPath(); g.ellipse(x + ox, y + oy + 1.4, r * 1.1, r * k * 1.1, a, 0, 6.2832); g.fill(); g.globalAlpha = 0.42; g.fillStyle = hole; g.beginPath(); g.ellipse(x + ox, y + oy, r, r * k, a, 0, 6.2832); g.fill(); }); }
    g.globalAlpha = 1; soften(g, S, S, 0.9);
  });
}
// The layers, by height
const LAYERS = { key: 'cakeLayers', glsl: LEVEL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.80, 0.95, abs(n.y)); float y = tbLevel(p, n) + side * 0.022 * (tbN(p * 2.3) - 0.5), i = floor(y / ${TIER.toFixed(2)}), f = y - i * ${TIER.toFixed(2)}, w = fwidth(y) + 0.006, top = ${(TIER - CREAM).toFixed(2)};
  float cream = smoothstep(top - w, top + w, f) + 1.0 - smoothstep(-w, w, f + 0.0); cream = min(1.0, cream);
  float jam = step(0.5, fract(i * 0.5 + 0.1)) * smoothstep(top - w, top + w, f) * (1.0 - smoothstep(top + 0.11 - w, top + 0.11 + w, f + side * 0.05 * (tbN(p * vec3(3.1, 0.0, 3.1) + 9.0) - 0.5)));
  float crust = max(smoothstep(0.11, 0.0, f), smoothstep(top - 0.10, top, f));
  vec3 k = mix(c, c * vec3(0.80, 0.56, 0.36), crust * 0.75 * side); k = mix(k, ${glsl3('#fff3df')}, cream); k = mix(k, ${glsl3('#e23a55')}, jam);
  return k; }` };
const cut = relief({ bands: true, reach: 0.4, mean: 0.1, along: 1.1, up: every(TIER, [0.02, 0.10, TIER - CREAM - 0.09, TIER - CREAM - 0.01, TIER - CREAM + 0.06, TIER - 0.15, TIER - 0.06]), depth: (t, h) => { const f = ((h % TIER) + TIER) % TIER, u = (f - (TIER - CREAM / 2)) / (CREAM / 2); return Math.abs(u) < 1 ? [0.1 - 0.1 * Math.sqrt(1 - u * u), 1.04] : [0.1, 0.98]; } });

// Frills: each hangs over the one below it, and its hem waves in and out
const H = 0.6, hem = (t, j) => Math.sin(t * 7.4 + 6.28 * spot(j, 3) + 1.1 * Math.sin(t * 1.7 + j));
const frills = relief({ bands: true, reach: 0.5, mean: 0.12, along: 0.21, up: every(H, [0.035, 0.1, 0.34, 0.6]), depth: (t, h) => { const j = Math.floor(h / H), f = h / H - j; return [0.03 + 0.2 * Math.sqrt(f) - 0.045 * (1 - f) * hem(t, j) + 0.02, 1.08 - 0.34 * f * f]; } });
const OMBRE = (run) => ({ key: 'cakeFrills' + run.length, glsl: run + LEVEL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.80, 0.97, abs(n.y)), y = tbLevel(p, n), j = floor(y / ${H.toFixed(2)}), f = y / ${H.toFixed(2)} - j, x = tbRun(p, n), a = 0.5 + 0.5 * sin(j * 0.72 + 2.6);
  vec3 k = mix(vec3(1.0), ${glsl3('#ff9cb8')} / ${glsl3(FRILL)}, 0.12 + 0.75 * a);
  float w = fwidth(p.y) + 0.004, fold = sin(x * 7.4 + j * 2.1 + 0.8 * sin(x * 1.9 + j)); c *= k; c *= 1.0 + side * 0.05 * fold * (1.0 - f);
  c = mix(c, vec3(1.0, 0.95, 0.90), side * 0.55 * (1.0 - smoothstep(0.045 - w, 0.045 + w, f * ${H}))); tbPress(side * 0.012 * fold * (1.0 - f)); return c; }` });

const COL = ['#ffffff', '#ffd24a', '#5cc8e8', '#8ed66a', '#ff6f91'].map((c) => lin(c)), BLUSH = warmShade('Blush', 'vec3(1.12, 0.92, 0.98)');
const sprinkles = stand((S, R) => { const n = 3 + (R() * 3 | 0); for (let i = 0; i < n; i++) { const a = R() * 6.28, o = 0.1 + 0.28 * R(); sprinkle(S, Math.cos(a) * o + i * 0.05, Math.sin(a) * o, R() * 6.28, 0.13, 0.034, COL[R() * COL.length | 0]); } }, 0.4);

export default {
  id: 'dessertCake', label: 'Dessert: Layer Cake', words: { cover: 'Icing', earth: 'Cake' },
  design: { cover: ICING, earth: { v1: ROSE, v2: SPONGE } },
  shape: { overhang: 0.15, capT: 0.4, capR: 0.42, capBevel: 0.18, bodyR: 0.34, bodyBevel: 0.12 },
  lipShade: 0.8, sideTop: 1.04, sideBottom: 0.86,
  cover: { paint: buttercream, patch: 5.5, tint: { warm: [1.02, 1.03, 1.0], cool: [0.98, 0.93, 0.97], soft: [0.2, 0.8] }, glow: 0x3a1420, material: { finish: BLUSH, shade: [0.3, 0.8, 0.6] } },
  sides: {
    tint: { warm: [1.03, 1.0, 0.97], cool: [0.97, 0.95, 0.93], freq: [1 / 7, 1 / 3, 1 / 7] }, glow: 0x4a3010, grain: () => cloudy('#808080', ['#989690', '#6c6864'], { seed: 41, n: 90, r: [10, 40], a: '40', blur: 1 }),
    v2: { paint: () => crumb('#f6f0e6', '#c89a58', '#ffffff'), layers: [[999, 0, SPONGE]], material: { paint: LAYERS, finish: warmShade('Sponge', 'vec3(1.12, 0.98, 0.82)'), shade: [0.7, 0.9, 1.1] }, ...cut },
    v1: { paint: () => cloudy(FRILL, ['#fff3e6', '#fbdcc8'], { a: '40' }), plain: null, material: { ink: PRESSED, paint: OMBRE(RUN), finish: BLUSH, shade: [0.6, 1, 0.9] }, ...frills },
  },
  blades: { density: 0.035, max: 110, margin: 0.6, draw: sprinkles, material: plantMaterial },
  dress: (q) => poured(q), landDress: (q) => poured(q),
  vary: { label: 'Cake', v2: { label: 'Sliced' }, v1: { label: 'Frilled', sides: { curved: { paint: OMBRE(ANY) } } } },
};
