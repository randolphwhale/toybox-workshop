// Dessert, jelly: clear fruit jelly with light in it. Deep in the middle, bright where it turns an edge, and a soft shine on every rim.
// Its two looks: Moulded (turned out of a fluted mould, tier on tier) and Layered (set in layers of five fruits, with slices of fruit in them).
import { relief } from './relief.js';
import { PRESSED, RUN, ANY, LEVEL, SET, EDGE, cloudy, glsl3, every } from './dessertKit.js';

const RED = '#ff4a6e', PALE = '#ffb0b8';
// Light goes through: shade stays bright and full of colour, and edges seen at a slant glow
const clear = (key, thick) => ({ key: 'jelly' + key, glsl: EDGE + /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float k = min(1.1, dot(lit, vec3(0.3, 0.59, 0.11)) / max(0.03, dot(c, vec3(0.3, 0.59, 0.11)))), f = 1.0 - facing, day = smoothstep(0.02, 0.45, k), e = smoothstep(0.42, 0.62, n.y) * smoothstep(0.92, 0.76, n.y) * tbEdge(p, n);
  lit = mix(lit, c * (0.25 + 0.95 * day), ${thick}); lit += c * (0.45 * f * f + 0.25 * e) * day; return lit + (vec3(1.0, 0.95, 0.95) * 0.42 * e + vec3(0.90, 0.92, 1.0) * 0.34 * f * f * f) * k; }` }), CLEAR = clear('Clear', 0.55), LOBES = clear('Lobes', 0.25);
// Slow clouds of light inside, and a few round bubbles
const DEEP = { key: 'jellyDeep', glsl: SET + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float m = tbN(p * 0.30 + 3.0); c = mix(c * vec3(0.92, 0.70, 0.76), c * vec3(1.0, 1.20, 1.10), smoothstep(0.1, 0.9, m));
  vec4 q = tbSet(p, n, 2.1, 0.55); if (q.w < 0.0) return c; float r = 0.05 + 0.07 * fract(q.w * 5.0), d = length(q.xy), px = length(fwidth(p)); float in1 = smoothstep(r + px, r - px, d), ring = in1 * smoothstep(r * 0.45, r, d), lit = smoothstep(r * 0.34 + px, r * 0.2, length(q.xy - vec2(-0.3, 0.35) * r));
  c = mix(c, c * 1.12 + 0.05, in1 * 0.5); return mix(c, vec3(1.0, 0.80, 0.82), 0.45 * ring + 0.7 * lit * in1); }` };
const TIER = 2, LOBE = 0.86;
const FLUTED = { key: 'jellyFluted', glsl: LEVEL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float m = tbN(p * 0.45 + 3.0) * 0.65 + tbN(p.zyx * 0.23 + 9.0) * 0.35, f = fract(tbLevel(p, n) / ${TIER.toFixed(1)}); c = mix(c * vec3(0.90, 0.62, 0.68), c * vec3(1.0, 1.15, 1.08), smoothstep(0.1, 0.9, m)); return c * mix(vec3(1.02, 1.75, 1.45), vec3(0.80, 0.42, 0.55), smoothstep(0.0, 0.9, f)); }` };
// On round land the flutes are only painted
const ROUND = { key: 'jellyRound', glsl: ANY + LEVEL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.80, 0.95, abs(n.y)), y = tbLevel(p, n) / ${TIER.toFixed(1)}, w = abs(cos((tbRun(p, n) + 0.5 * mod(floor(y), 2.0)) * 3.14159265)), px = length(fwidth(p)), h = pow(w * (1.0 - tbSeam(n)), 0.6); tbPress(side * smoothstep(0.3, 0.08, px) * 0.16 * h);
  return c * mix(vec3(1.02, 1.6, 1.4), vec3(0.80, 0.42, 0.55), smoothstep(0.0, 0.9, fract(y))) * mix(vec3(1.0), vec3(0.55, 0.40, 0.45) + 0.55 * h, side); }` };
const mould = relief({ reach: 0.7, mean: 0.12, along: 0.145, up: every(TIER, [0.04, 0.2, 0.9, TIER - 0.4, TIER - 0.2, TIER - 0.08, TIER - 0.02]), depth: (t, h) => { const j = Math.floor(h / TIER), f = h / TIER - j, c = Math.abs(Math.cos((t / LOBE + (j & 1 ? 0.5 : 0)) * Math.PI)), top = Math.min(1, Math.max(0, (f - 0.82) / 0.18)), foot = Math.max(0, 1 - f / 0.06), round = 0.17 * (1 - Math.sqrt(1 - top * top)) + 0.05 * foot * foot; return [round + 0.2 * (1 - Math.pow(c, 0.62)) + 0.08 * f, 0.66 + 0.42 * Math.pow(c, 0.5)]; } });
const L = 1;
const FRUITS = (run) => ({ key: 'jellyFruits' + run.length, glsl: run + LEVEL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float side = 1.0 - smoothstep(0.80, 0.95, abs(n.y)), y = tbLevel(p, n) / ${L.toFixed(1)}, i = floor(y), f = y - i, k = mod(i, 5.0), px = length(fwidth(p)), m = tbN(p * 0.7 + i * 7.0);
  vec3 a = k < 0.5 ? ${glsl3('#ff4d70')} : k < 1.5 ? ${glsl3('#ffa24a')} : k < 2.5 ? ${glsl3('#ffe35c')} : k < 3.5 ? ${glsl3('#a4e35f')} : ${glsl3('#b07cf0')}; a *= 0.88 + 0.2 * smoothstep(0.05, 0.95, m); a = mix(a * 0.82, a * 1.12, smoothstep(0.0, 0.9, f));
  float run = tbRun(p, n) / 2.2 + 0.5 * mod(i, 2.0), col = floor(run); vec4 q; q.w = tbH(vec3(col, i, 3.0)); q.xy = vec2((run - col - 0.5 - 0.35 * (tbH(vec3(col, i, 8.0)) - 0.5)) * 2.2, (f - 0.5 - 0.12 * (q.w - 0.5)) * ${L.toFixed(1)});
  if (tbH(vec3(col, i, 5.0)) < 0.62 && side > 0.0) { float r = 0.27 + 0.08 * fract(q.w * 3.0), d = length(q.xy), w = px + 0.012, inside = smoothstep(r + w, r - w, d); vec3 fruit;
    if (fract(q.w * 7.0) < 0.6) { float an = atan(q.y, q.x) + q.w * 9.0, seg = abs(fract(an / 6.2832 * 8.0) - 0.5) / 8.0 * 6.2832 * d, flesh = smoothstep(0.012, 0.035 + px, (3.1416 / 8.0 * d) - seg) * smoothstep(r * 0.84, r * 0.76, d) * smoothstep(0.03, 0.07, d); fruit = mix(vec3(1.0, 0.86, 0.62), vec3(1.0, 0.42, 0.04), flesh); fruit = mix(fruit, vec3(1.0, 0.45, 0.03), smoothstep(r * 0.90, r * 0.95, d)); } // a slice of orange
    else fruit = mix(vec3(0.75, 0.02, 0.07), vec3(1.0, 0.30, 0.30), smoothstep(r * 0.8, 0.0, length(q.xy - vec2(-0.25, 0.3) * r))); // a cherry
    a = mix(a, mix(fruit, a, 0.34), inside * side); }
  a = mix(a, a * 0.5 + 0.5, 0.55 * side * smoothstep(0.045 + px, 0.0, min(f, 1.0 - f))); return c * a / ${glsl3(PALE)}; }` });
const set = relief({ bands: true, reach: 0.4, mean: 0.05, along: 1.2, up: every(L, [0.02, 0.09, 0.22, L / 2, L - 0.22, L - 0.09, L - 0.02]), depth: (t, h) => { const f = h / L - Math.floor(h / L), u = Math.abs(f * 2 - 1); return [0.09 * Math.pow(u, 7), 1.02]; } });

export default {
  id: 'dessertJelly', label: 'Dessert: Jelly', words: { cover: 'Jelly', earth: 'Sides' },
  design: { cover: RED, earth: { v1: '#ff4d70', v2: RED } },
  shape: { overhang: 0.16, capT: 0.46, capR: 0.6, capBevel: 0.19, bodyR: 0.4, bodyBevel: 0.08 },
  lipShade: 0.82, sideTop: 1.04, sideBottom: 0.9,
  cover: { paint: () => cloudy(RED, ['#ff5d7e', '#f53e64'], { a: '40', blur: 5 }), patch: 6, tint: { warm: [1.0, 1.06, 1.0], cool: [0.97, 0.9, 0.98], soft: [0.2, 0.8] }, glow: 0x3a0612, material: { paint: DEEP, finish: CLEAR, shade: [0.4, 0.9, 0.8] } },
  sides: {
    tint: { warm: [1.02, 1.0, 1.0], cool: [0.98, 0.95, 0.97], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: 0x3a0612, grain: () => cloudy('#808080', ['#969090', '#6c6868'], { seed: 41, n: 50, r: [40, 100], a: '40' }),
    v2: { paint: () => cloudy('#ffffff', ['#ffffff', '#ffe8ec'], { a: '40', blur: 5 }), layers: [[999, 0, RED]], material: { paint: FLUTED, finish: LOBES, shade: [0.75, 1.7, 1.3] }, ...mould },
    v1: { paint: () => cloudy(PALE, ['#ff8ba6', '#fb7592'], { a: '40', blur: 5 }), plain: null, material: { paint: FRUITS(RUN), finish: CLEAR, shade: [0.6, 0.8, 0.8] }, ...set },
  },
  vary: { label: 'Jelly', v2: { label: 'Moulded', sides: { curved: { ink: PRESSED, paint: ROUND } } }, v1: { label: 'Layered', sides: { curved: { paint: FRUITS(ANY) } } } },
};
