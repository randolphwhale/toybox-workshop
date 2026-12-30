// Dessert, ice cream: mint ice cream with chunks of dark chocolate, whose scooped edge swells out over the sides.
// Its two looks: Waffle (crisp golden waffle, pressed in diamonds) and Flavours (thick scooped layers of strawberry, vanilla and chocolate).
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { relief, drift } from './relief.js';
import { PRESSED, RUN, ANY, TURN, LEVEL, SET, cloudy, wrap, glsl3, every, poured, warmShade } from './dessertKit.js';

const MINT = '#a6eecb', WAFFLE = '#ffcc7a', CREAM = '#fff0cf';
function scooped() { // creamy, with short soft furrows where the scoop went over it
  return canvas(512, 512, (g, S) => {
    const R = rng(51); g.fillStyle = MINT; g.fillRect(0, 0, S, S); softField(g, S, 9, 50, 40, 110, ['#b9f5d8', '#94e2bd'], '50'); g.lineCap = 'round';
    for (let i = 0; i < 120; i++) { const x = R() * S, y = R() * S, l = 24 + R() * 50, a = 0.5 + (R() - 0.5) * 1.3, dx = Math.cos(a) * l, dy = Math.sin(a) * l, b = (R() - 0.5) * 24; wrap(S, S, (ox, oy) => { for (const [d, w, col] of [[0, 7, 'rgba(214,255,234,0.24)'], [6, 6, 'rgba(92,184,146,0.13)']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x + ox, y + oy + d); g.quadraticCurveTo(x + ox + dx / 2 + b, y + oy + d + dy / 2 - b, x + ox + dx, y + oy + d + dy); g.stroke(); } }); }
    soften(g, S, S, 3);
  });
}
// Chunks of chocolate: broken pieces, five-sided, half sunk in
const CHUNKS = { key: 'iceChunks', glsl: SET + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ vec4 q = tbSet(p, n, 1.55, 0.6); if (q.w < 0.0) return c; float t = q.w * 6.2832, r = 0.11 + 0.08 * fract(q.w * 5.3), px = length(fwidth(p)) * 0.7, d = -1.0;
  for (int i = 0; i < 5; i++) { float a = t + float(i) * 1.2566 + 0.3 * sin(t * 3.0 + float(i) * 2.0); d = max(d, dot(q.xy, vec2(cos(a), sin(a))) - r * (0.85 + 0.22 * fract(q.w * 9.0 + float(i) * 0.37))); }
  c *= 1.0 - 0.22 * smoothstep(0.045, 0.0, d); vec3 k = mix(${glsl3('#5b3020')}, ${glsl3('#8a5236')}, smoothstep(-0.05, -0.012, d) * 0.7); return mix(c, k, smoothstep(px, -px, d)); }` };
const DIAMONDS = (run, s) => ({ key: 'iceWaffle' + run.length, glsl: run + TURN + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.80, 0.95, abs(n.y)), x = tbRun(p, n) ${s}, y = p.y * 1.02; vec2 g = vec2(x + y, x - y) / 0.94, f = abs(fract(g) - 0.5), id = floor(g); float d = (0.5 - max(f.x, f.y)) * 0.94 * 0.707, px = length(fwidth(p));
  float ridge = 1.0 - smoothstep(0.045, 0.045 + max(0.09, px), d), far = smoothstep(0.35, 0.1, px); // d: metres from the middle of the nearest ridge
  ridge = max(ridge, ${run === RUN ? 'tbTurn_(n)' : 'tbSeam(n)'}); tbPress(side * far * 0.075 * ridge); vec3 pit = c * vec3(0.90, 0.72, 0.50) * (0.94 + 0.12 * tbH(vec3(id, 3.0))), toast = c * mix(vec3(1.06, 1.05, 1.0), vec3(0.92, 0.72, 0.5), smoothstep(0.55, 0.8, tbN(p * 0.55 + 3.0)));
  return mix(c, mix(pit, toast, ridge), side); }` });
const T = 1, FLAVOUR = { key: 'iceFlavours', glsl: LEVEL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.80, 0.95, abs(n.y)), y = tbLevel(p, n) / ${T.toFixed(1)}, i = floor(y), k = mod(i, 3.0), rough = tbN(p * vec3(0.9, 4.2, 0.9) + vec3(0.0, 1.5 * tbN(p * 0.8), 0.0)) + 0.35 * tbN(p * vec3(2.2, 9.0, 2.2) + 7.0), px = length(fwidth(p));
  vec3 a = k < 0.5 ? ${glsl3('#ff9fb4')} : k < 1.5 ? ${glsl3('#ffeebc')} : ${glsl3('#bb7f60')}; c *= a / ${glsl3(CREAM)}; c *= 1.0 + side * 0.09 * (rough - 0.67); tbPress(side * 0.034 * rough * smoothstep(0.12, 0.03, px)); return c; }` };
const scoops = relief({ bands: true, reach: 0.5, mean: 0.12, along: 0.42, up: every(T, [0.03, 0.12, 0.28, T / 2, T - 0.28, T - 0.12, T - 0.03]), depth: (t, h) => { const f = h / T - Math.floor(h / T), u = Math.abs(f * 2 - 1); return [0.02 + 0.24 * Math.pow(u, 6) + 0.1 * drift(t * 0.9, h * 1.1, 3), 1.05 - 0.3 * Math.pow(u, 8)]; } });
const COOL = warmShade('Mint', 'vec3(0.92, 1.06, 1.04)'), WARM = warmShade('Waffle', 'vec3(1.12, 0.96, 0.78)');

export default {
  id: 'dessertIce', label: 'Dessert: Ice Cream', words: { cover: 'Ice cream', earth: 'Waffle' },
  design: { cover: MINT, earth: { v1: '#ff9fb4', v2: WAFFLE } },
  shape: { overhang: 0.17, capT: 0.46, capR: 0.5, capBevel: 0.2, bodyR: 0.4, bodyBevel: 0.12 },
  lipShade: 0.8, sideTop: 1.04, sideBottom: 0.86,
  cover: { paint: scooped, patch: 5, tint: { warm: [1.03, 1.0, 0.96], cool: [0.94, 0.98, 1.0], soft: [0.2, 0.8] }, glow: 0x0f2a20, material: { paint: CHUNKS, finish: COOL, shade: [1, 0.6, 0.7] } },
  sides: {
    tint: { warm: [1.04, 1.0, 0.95], cool: [0.96, 0.93, 0.9], freq: [1 / 6, 1 / 3, 1 / 6] }, glow: 0x4a2e12, grain: () => cloudy('#808080', ['#969390', '#6e6a66'], { seed: 41, n: 90, r: [14, 50], a: '40' }),
    v2: { paint: () => cloudy('#ffffff', ['#ffffff', '#f0dcc0'], { a: '40' }), layers: [[999, 0, WAFFLE]], material: { ink: PRESSED, paint: DIAMONDS(RUN, ''), finish: WARM, shade: [0.7, 0.9, 1.1] } },
    v1: { paint: () => cloudy(CREAM, ['#fff8e4', '#fbe6be'], { a: '40' }), plain: null, material: { ink: PRESSED, paint: FLAVOUR, finish: warmShade('Scoop', 'vec3(1.08, 0.95, 0.95)'), shade: [0.7, 1, 0.9] }, ...scoops },
  },
  dress: (q) => poured(q, { base: 0.17, cell: 0.62, long: [0.13, 0.32], wide: [0.17, 0.2], thick: 0.27, even: true, chance: 1, name: 'scooped-edge' }), landDress: (q) => poured(q, { base: 0.17, cell: 0.62, long: [0.13, 0.32], wide: [0.17, 0.2], thick: 0.27, even: true, chance: 1, name: 'scooped-edge' }),
  vary: { label: 'Sides', v2: { label: 'Waffle', sides: { curved: { paint: DIAMONDS(ANY, '') } } }, v1: { label: 'Flavours' } },
};
