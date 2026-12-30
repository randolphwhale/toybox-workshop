// Volcano, Hot springs: hot water has built this land out of cream-coloured stone. Turquoise pools with orange rims lie on top of it.
// The maker's choice: Terraces (basins one above the other, brim-full) or Curtains (stone that ran down the walls and set, streaked orange, with small chimneys on top).
import { canvas, softField, soften } from '../terrainPaint.js';
import { terrainMaterial } from '../terrainMaterial.js';
import { flatPaint } from './desertKit.js';
import { stand, lin } from './bogKit.js';
import { relief, spot, gap, wander } from './relief.js';
import { laid, bumps, blend, rgb, smooth, soft, clamp } from './volcanoKit.js';

const TOP = '#f3e2cb', WALL = '#f0d9bf';
const ground = () => canvas(512, 512, (g, S) => { g.fillStyle = TOP; g.fillRect(0, 0, S, S); softField(g, S, 101, 70, 20, 60, ['#fff4e2', '#e5cbb0', '#fbead6'], '60'); softField(g, S, 102, 160, 4, 11, ['#fffaf0', '#dcbfa3'], '55'); soften(g, S, S, 1.2); });
// Pools, in the world's metres, so that one runs on from one block into the next: level lines of slow noise, each ring in its own colour, as hot water is ringed by what can live in it as it cools
const POOL = /* glsl */`
float vkPool = 0.0, vkRim = 0.0; vec3 vkWater = vec3(0.0);
float springAt(){ vec3 p = vTbW, w = p * 0.27 + 3.0, q = p + 1.7 * (vec3(tbN(w), 0.5, tbN(w + 40.0)) - 0.5); q = vec3(0.8 * q.x - 0.6 * q.z, q.y * 0.5, 0.6 * q.x + 0.8 * q.z) * 0.36; vec3 r = vec3(0.6 * q.x - 0.8 * q.z, q.y, 0.8 * q.x + 0.6 * q.z) * 1.19; return 0.5 * tbN(q + 9.0) + 0.5 * tbN(r + 21.0) + 0.035 * (tbN(p * 1.3) - 0.5); }
vec3 springPaint(vec3 p, vec3 n, vec3 c){ float k = springAt(), up = smoothstep(0.80, 0.98, n.y); k = mix(0.45, k, up); float w = max(0.004, fwidth(k) * 0.7);
  c *= mix(vec3(1.0), vec3(1.0, 0.82, 0.62), smoothstep(0.535, 0.59, k)); // wet stone
  c = mix(c, vec3(0.86, 0.33, 0.09), smoothstep(0.587 - w, 0.587 + w, k) * 0.92); c = mix(c, vec3(1.0, 0.60, 0.20), smoothstep(0.603 - w, 0.603 + w, k));
  vkRim = smoothstep(0.616 - w, 0.616 + w, k); vkPool = smoothstep(0.622 - w, 0.622 + w, k); c = mix(c, vec3(0.93, 0.97, 0.82), vkRim); // a pale lip, and then the water, deeper to the middle
  vec3 water = mix(mix(vec3(0.33, 0.85, 0.74), vec3(0.03, 0.62, 0.70), smoothstep(0.622, 0.665, k)), vec3(0.01, 0.32, 0.56), smoothstep(0.67, 0.75, k)); vkWater = water; return mix(c, water, vkPool); }
`, TOPS = POOL + 'vec3 tbPaint(vec3 p, vec3 n, vec3 c){ return springPaint(p, n, c); }';
const STILL = { key: 'vkStill', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float f = 1.0 - facing, k = min(1.0, dot(lit, vec3(0.33)) / max(0.03, dot(c, vec3(0.33)))); f *= f; lit = mix(lit, vkWater * k, vkPool); float ripple = smoothstep(0.60, 0.68, tbN(p * vec3(2.1, 1.0, 2.1) + 9.0)); return lit + vkPool * k * (vec3(0.35, 0.62, 0.68) * f * 0.9 + vec3(0.10, 0.16, 0.15) * ripple); }` };
// ---- terraces: rows of scalloped basins. Each juts out to a rim and the next stands back behind it, so that the rim holds a ledge of water ----
const OFF = 0.13, H = 1, // no usual height of a block falls on a ledge
   W = 1.35, col = (t) => { const x = t / W + 0.62 * Math.sin(t * 0.7), i = Math.floor(x); return [i, x - i]; }; // neighbouring columns of basins stand half a step apart
const tiers = relief({ along: 0.27, up: (lo, hi) => { const o = []; for (let j = Math.floor(lo / H * 2) - 1; j * H / 2 <= hi; j++) { const y = j * H / 2 + OFF; o.push(...gap(y), y + 0.17, y + 0.34); }; return o.filter((x) => x > lo && x < hi); }, reach: 0.9, mean: 0.16,
  depth(t, h, side) { const [i, x] = col(t), y = (h - OFF) / H + (i & 1) * 0.5, j = Math.floor(y), f = y - j, b = Math.sin(x * Math.PI) ** 0.55, out = (0.4 + 0.14 * spot(i + side * 9, j + 3)) * b, belly = smooth(-0.1, 0.85, f); return [Math.max(0, 0.56 - out * (0.1 + 0.9 * belly)), 0.92 + 0.1 * belly]; } });
const DRIPS = { key: 'vkTiers', glsl: POOL + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c0){ vec3 c = c0; float t = abs(n.x) > abs(n.z) ? p.z : p.x, i = floor(t / ${W.toFixed(2)} + 0.62 * sin(t * 0.7)), y = (p.y - ${OFF}) / ${H.toFixed(2)} + mod(i, 2.0) * 0.5 + 0.02, j = floor(y), f = y - j;
  float s = tbN(vec3(p.x * 4.2, j * 5.0 + p.y * 0.5, p.z * 4.2)), s2 = tbN(vec3(p.x * 0.9 + 9.0, p.y * 0.6, p.z * 0.9)), run = smoothstep(0.40, 0.75, s) * smoothstep(0.40, 0.62, s2) * smoothstep(0.95, 0.6, f);
  c = mix(c, vec3(0.90, 0.46, 0.17), run * 0.75); c = mix(c, vec3(1.0, 0.95, 0.86), smoothstep(0.70, 0.9, f) * 0.85); c *= 1.0 - 0.18 * smoothstep(0.35, 0.0, f);
  float up = smoothstep(0.55, 0.8, n.y), row = (p.y - ${OFF}) / ${(H / 2).toFixed(3)}, ledge = up * step(abs(row - floor(row + 0.5)), 0.09); // a level place between two rows is bare ground, with pools as on top
  c = springPaint(p, n, mix(c, c0, smoothstep(0.55, 0.8, abs(n.y)))); vkPool = max(vkPool * up, ledge); vkWater = mix(vkWater, vec3(0.06, 0.66, 0.70), ledge); return mix(c, vec3(0.06, 0.66, 0.70), ledge); }` };
// ---- curtains: flutes that ran down, 6 m ----
const flutes = (() => { const w = soft(6, 3, 111), w2 = soft(24, 4, 112), streak = soft(40, 3, 113), broad = soft(7, 2, 114), fine = soft(120, 120, 115), wav = soft(8, 26, 116), base = rgb(WALL), light = rgb('#fff6e6'), dark = rgb('#c79a73'), orange = rgb('#e2843a'), rust = rgb('#b9552a'), aqua = rgb('#8ed0c0');
  const h = (u, v) => { const x = u * 9 + (w(u, v) - 0.5) * 1.3 + (w2(u, v) - 0.5) * 0.3; return Math.abs(Math.sin(x * Math.PI)) ** 0.62; };
  return (u, v) => { const a = h(u, v), b = h(u + 0.01, v), s = streak(u + (w(u, v) - 0.5) * 0.1, v) * 0.55 + broad(u, v) * 0.6; let col = blend(base, light, clamp(0.5 * a + (a - b) * 0.8)); col = blend(col, orange, 0.62 * smooth(0.60, 0.80, s)); col = blend(col, rust, 0.45 * smooth(0.8, 0.92, s)); col = blend(col, aqua, 0.4 * smooth(0.36, 0.24, s)); col = blend(blend(col, dark, 0.7), col, smooth(0.05, 0.55, a));
    const k = 1 + (fine(u, v) - 0.5) * 0.06 + 0.07 * (smooth(0.4, 0.6, wav(u, v)) - 0.5); return { c: col.map((q) => q * k), d: 0.32 * (1 - a) }; }; })();
const FLUTES = laid({ key: 'flutes', at: flutes, size: 6, base: WALL, runs: true, on: 'wall' });
// ---- chimneys: small cones of stone, water in the mouth ----
const C = ['#d9a883', '#f1dcc0', '#fff5e4', '#e78a3c', '#27b8bd'].map((c) => lin(c));
let stone = null; const chimneyStone = () => { if (!stone) { stone = terrainMaterial({ shade: [1, 1, 1] }); stone.emissive.set(0x1c1610); stone.userData.mapColor = true; } return stone; };
const chimney = stand((S, R) => { const n = R() < 0.45 ? 2 : 1, a = R() * 6; for (let i = 0; i < n; i++) { const k = (i ? 0.55 : 1) * (0.75 + 0.5 * R()), o = i ? 0.42 : 0; S.turned([Math.cos(a) * o, 0, Math.sin(a) * o], [[-0.06, 0.36 * k, C[0]], [0.03 * k, 0.33 * k, C[3]], [0.07 * k, 0.3 * k, C[1]], [0.16 * k, 0.225 * k, C[0]], [0.19 * k, 0.225 * k, C[1]], [0.34 * k, 0.15 * k, C[1]], [0.42 * k, 0.145 * k, C[2]], [0.44 * k, 0.12 * k, C[2]], [0.41 * k, 0.095 * k, C[3]], [0.4 * k, 0, C[4]]], 10, a); } }, 0.25);
const LIP = relief({ along: 0.32, up: 0.5, reach: 0.4, mean: 0.08, depth: (t) => 0.17 * (1 - Math.abs(Math.sin(t * 2.0 + 2.2 * wander(t * 0.4, 66))) ** 0.6) });

export default {
  id: 'volcanoSpring', label: 'Volcano: Hot springs', words: { cover: 'Spring Stone', earth: 'Mineral' },
  design: { cover: TOP, earth: { v1: WALL, v2: WALL } },
  shape: { overhang: 0.2, capT: 0.36, capR: 0.44, capBevel: 0.16, bodyR: 0.3, bodyBevel: 0.12 },
  lipShade: 0.78, sideTop: 1.04, sideBottom: 0.93,
  cover: { paint: ground, patch: 6, tint: { warm: [1.03, 0.99, 0.94], cool: [0.95, 0.95, 0.97], soft: [0.2, 0.8] }, glow: 0x1a140e, material: { paint: { key: 'vkSpring', glsl: TOPS }, finish: STILL, shade: [0.65, 0.78, 0.82] }, ...LIP },
  sides: { tint: { warm: [1.03, 1, 0.96], cool: [0.96, 0.95, 0.96], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: 0x2e2118 },
  vary: { label: 'Stone',
    v2: { label: 'Terraces', sides: { curved: { paint: FLUTES, finish: null }, material: { paint: DRIPS, finish: STILL, shade: [0.65, 0.78, 0.82] }, v2: { paint: flatPaint(WALL), plain: flatPaint(WALL), layers: [[999, 0, '#ffffff']], ...tiers } } },
    v1: { label: 'Curtains', blades: { density: 0.035, max: 90, margin: 0.7, least: 2.2, draw: chimney, material: chimneyStone }, sides: { material: { paint: FLUTES, shade: [0.65, 0.78, 0.82] }, v1: { paint: flatPaint(WALL, 4), plain: flatPaint(WALL), ...bumps({ at: flutes, size: 6, step: 0.22, rise: 0.75, mean: 0.11, reach: 0.6 }) } } } },
};
