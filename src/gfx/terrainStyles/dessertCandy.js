// Dessert, candy: a crust of lemon sherbet, soft and sugary, on hard candy. Its two looks: Rock (sticks of peppermint rock, its stripes winding round and
// round, polished) and Allsorts (sugary slabs of every colour, with liquorice pressed between them).
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { relief } from './relief.js';
import { PRESSED, RUN, ANY, LEVEL, cloudy, wrap, glsl3, every, warmShade, gloss } from './dessertKit.js';

const LEMON = '#fff06a', MINT = '#fff4f2', SUGAR = '#fff0e4';
function sherbet() { return canvas(512, 512, (g, S) => { const R = rng(81); g.fillStyle = LEMON; g.fillRect(0, 0, S, S); softField(g, S, 9, 60, 30, 90, ['#fff48e', '#fde552'], '40'); soften(g, S, S, 3);
  for (let i = 0; i < 520; i++) { const x = R() * S, y = R() * S, r = 1 + R() * 2; g.fillStyle = R() < 0.7 ? 'rgba(255,255,236,0.8)' : 'rgba(236,190,40,0.24)'; wrap(S, S, (ox, oy) => { if (x + ox < -4 || x + ox > S + 4 || y + oy < -4 || y + oy > S + 4) return; g.beginPath(); g.arc(x + ox, y + oy, r, 0, 6.2832); g.fill(); }); } soften(g, S, S, 0.6); }); }
const sugared = () => canvas(512, 512, (g, S) => { const R = rng(83); g.fillStyle = SUGAR; g.fillRect(0, 0, S, S); for (let i = 0; i < 700; i++) { const x = R() * S, y = R() * S, r = 1.2 + R() * 2; g.fillStyle = R() < 0.6 ? 'rgba(255,255,255,0.8)' : 'rgba(214,176,160,0.45)'; wrap(S, S, (ox, oy) => { g.beginPath(); g.arc(x + ox, y + oy, r, 0, 6.2832); g.fill(); }); } soften(g, S, S, 0.8); });
const W = 1.9; // metres from one stripe to the next, along the wall
const STRIPES = (run, k) => ({ key: 'candyRock' + run.length, glsl: run + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.80, 0.95, abs(n.y)), x = tbRun(p, n) * ${k} + p.y / ${W} * 0.8, f = fract(x), w = fwidth(x) + 0.003, broad = smoothstep(0.0, w, f) * (1.0 - smoothstep(0.46 - w, 0.46, f)), thin = smoothstep(0.70 - w, 0.70, f) * (1.0 - smoothstep(0.78, 0.78 + w, f));
  tbPress(side * smoothstep(0.2, 0.05, length(fwidth(p))) * 0.07 * sqrt(max(0.0, abs(sin(3.14159 * x))) + 0.02)); return mix(c, mix(mix(c, ${glsl3('#ff4f6d')}, broad), ${glsl3('#ff8fa0')}, thin), side); }` });
// Slabs of uneven height, black between the colours: [metres, colour]
const SORTS = [[0.5, '#ff8fb4'], [0.25, '#3a2f3c'], [0.45, '#fff6ea'], [0.25, '#3a2f3c'], [0.6, '#ffc13d'], [0.25, '#3a2f3c'], [0.45, '#7fd0ee'], [0.25, '#3a2f3c']], ALL = SORTS.reduce((s, q) => s + q[0], 0), FROM = SORTS.map((_, i) => SORTS.slice(0, i).reduce((s, q) => s + q[0], 0));
const PRESSED_IN = { key: 'candySorts', glsl: LEVEL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.80, 0.95, abs(n.y)), Y = tbLevel(p, n), y = Y - floor(Y / ${ALL.toFixed(3)}) * ${ALL.toFixed(3)}, w = fwidth(p.y) * 0.6 + 0.004, px = length(fwidth(p)); vec3 a = ${glsl3(SORTS[7][1])}; float dark = 1.0;
  ${SORTS.map(([, col], i) => `{ float t = smoothstep(${FROM[i].toFixed(3)} - w, ${FROM[i].toFixed(3)} + w, y); a = mix(a, ${glsl3(col)}, t); dark = mix(dark, ${(i & 1).toFixed(1)}, t); }`).join('\n  ')}
  float g = tbN(p * 5.0); tbPress(side * (1.0 - dark) * smoothstep(0.12, 0.03, px) * 0.018 * g); return c * a / ${glsl3(SUGAR)}; }` };
const pile = relief({ bands: true, reach: 0.45, mean: 0.05, along: 1.2, up: every(ALL, SORTS.flatMap(([h], i) => (i & 1 ? [0.03, h / 2, h - 0.03] : [0.03, 0.1, h / 2, h - 0.1, h - 0.03]).map((x) => FROM[i] + x))), depth: (t, h) => { const y = h - Math.floor(h / ALL) * ALL; let i = 7; while (FROM[i] > y) i--; const u = Math.abs((y - FROM[i]) / SORTS[i][0] * 2 - 1); return i & 1 ? [0.11, 0.95] : [0.02 + 0.09 * Math.pow(u, 6), 1.04]; } });
const POLISH = gloss('Rock', { line: 0.3, sky: 0.3, warm: 'vec3(1.06, 0.94, 0.98)' }), ZEST = gloss('Lemon', { line: 0.18, sky: 0.12, warm: 'vec3(1.28, 1.06, 0.62)', tint: 'vec3(1.0, 1.0, 0.85)' });

export default {
  id: 'dessertCandy', label: 'Dessert: Candy', words: { cover: 'Sherbet', earth: 'Candy' },
  design: { cover: LEMON, earth: { v1: '#ff8fb4', v2: '#ff4f6d' } },
  shape: { overhang: 0.17, capT: 0.44, capR: 0.42, capBevel: 0.2, bodyR: 0.36, bodyBevel: 0.12 },
  lipShade: 0.74, sideTop: 1.04, sideBottom: 0.88,
  cover: { paint: sherbet, patch: 5, tint: { warm: [1.0, 1.03, 1.05], cool: [0.98, 0.97, 0.9], soft: [0.2, 0.8] }, glow: 0x4c3808, material: { finish: ZEST, shade: [0.5, 0.9, 1.1] } },
  sides: {
    tint: { warm: [1.01, 1.0, 0.98], cool: [0.97, 0.96, 0.98], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: 0x3c282c, grain: () => cloudy('#808080', ['#949090', '#6e6a6c'], { seed: 41, n: 60, r: [30, 80], a: '40' }),
    v2: { paint: () => cloudy('#ffffff', ['#ffffff', '#ffe9e9'], { a: '40', blur: 4 }), layers: [[999, 0, MINT]], material: { ink: PRESSED, paint: STRIPES(RUN, `${(1 / W).toFixed(4)}`), finish: POLISH, shade: [0.6, 1, 0.9] } },
    v1: { paint: sugared, plain: null, material: { ink: PRESSED, paint: PRESSED_IN, finish: warmShade('Sort', 'vec3(1.06, 0.95, 0.96)'), shade: [0.8, 1, 0.9] }, ...pile },
  },
  vary: { label: 'Candy', v2: { label: 'Rock', sides: { curved: { paint: STRIPES(ANY, `${(1 / W).toFixed(4)}`) } } }, v1: { label: 'Allsorts' } },
};
