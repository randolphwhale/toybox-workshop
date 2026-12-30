// Volcano, Lava: a young flow. Its skin has cooled to dark warm rock, wrinkled into ropes, and between the plates it still glows.
// The maker's choice: Falls (rolls of cooled lava, with bright lava running over the edge and down) or Pillows (the wall is heaped with round pillows, glowing in the gaps).
import { terrainMaterial } from '../terrainMaterial.js';
import { flatPaint } from './desertKit.js';
import { Shapes, groundMaterial, edges, along, smooth as ease } from './bogKit.js';
import { relief, wander } from './relief.js';
import { stonesAt, tones, laid, bumps, HOT, EMBER, blend, rgb, smooth, soft, clamp } from './volcanoKit.js';

const TOP = '#5b5054', WALL = '#64575a';
// ---- the crust: plates, each wrinkled into ropes that bow the way it crept ----
const crust = (() => { const at = stonesAt(5, 5, 7, 0.72, 0.05), bend = soft(12, 12, 8), bend2 = soft(12, 12, 9), fine = soft(150, 150, 10), blot = soft(14, 14, 11), way = tones(25, 12), tone = tones(25, 13), rope = soft(26, 26, 14);
  const base = rgb(TOP), light = rgb('#857478'), dark = rgb('#352c33');
  return (u, v) => { const c = at(u + (bend(u, v) - 0.5) * 0.05, v + (bend2(u, v) - 0.5) * 0.05), e = c.edge * 1.6, a = way[c.id] * 6.283; // metres to the joint; 8 m is five plates
    const x = c.x + Math.cos(a) * 1.15, y = c.y + Math.sin(a) * 1.15, r = Math.hypot(x, y) * 1.6 + (rope(u, v) - 0.5) * 0.3, w = Math.sin(r * 20), lit = Math.sin(r * 20 + 1.1), on = smooth(0.06, 0.3, e) * smooth(0.25, 0.7, tone[c.id] + 0.25 + (blot(u, v) - 0.5) * 0.5);
    let col = blend(base, light, clamp(0.16 + (tone[c.id] - 0.5) * 0.4 + (blot(u, v) - 0.5) * 0.3)); col = blend(col, lit > 0 ? light : dark, Math.abs(lit) ** 1.3 * 0.42 * on); col = blend(col, dark, 0.3 * on * smooth(0.2, 1, -w));
    col = blend(col, light, 0.35 * smooth(0.05, 0.13, e) * smooth(0.3, 0.14, e)); col = blend(dark, col, 0.45 + 0.55 * smooth(0.02, 0.09, e)); const k = 1 + (fine(u, v) - 0.5) * 0.1;
    return { c: col.map((q) => q * k), a: smooth(0.10, 0.01, e) }; }; })();
// ---- the skin of the rolls: it sagged as it cooled and hangs in festoons. 6 m ----
const skin = (() => { const wob = soft(5, 5, 15), w2 = soft(17, 17, 16), fine = soft(110, 110, 17), blot = soft(12, 12, 18), base = rgb(WALL), light = rgb('#8a7a7b'), dark = rgb('#3b3035');
  return (u, v) => { const x = u * 4 + (wob(u, v) - 0.5) * 1.5, f = x - Math.floor(x) - 0.5, y = v * 22 - 5 * f * f + (w2(u, v) - 0.5) * 1.1, s = Math.sin(y * 6.2832), on = smooth(0.35, 0.62, blot(u, v) * 0.6 + wob(v, u) * 0.45); let col = blend(base, light, clamp(0.12 + (blot(u, v) - 0.5) * 0.4)); col = blend(col, s > 0 ? light : dark, Math.abs(s) * (s > 0 ? 0.34 : 0.4) * on); const k = 1 + (fine(u, v) - 0.5) * 0.09; return { c: col.map((q) => q * k) }; }; })();
// ---- pillows: 7 m of them, seven by eight ----
const pillows = (() => { const at = stonesAt(6, 8, 21, 0.7, 0.05), bend = soft(9, 9, 22), fine = soft(130, 130, 23), tone = tones(48, 24), blot = soft(20, 20, 25);
  const base = rgb(WALL), light = rgb('#8c7c7d'), dark = rgb('#33282d');
  return (u, v) => { const c = at(u + (bend(u, v) - 0.5) * 0.05, v + (bend(v, u) - 0.5) * 0.04), e = Math.max(0, c.edge), dome = Math.sqrt(1 - (1 - clamp(e / 0.42)) ** 2);
    let col = blend(base, light, clamp(0.1 + tone[c.id] * 0.4 + c.y * 0.5 * dome + (blot(u, v) - 0.5) * 0.25)); col = blend(dark, col, smooth(0.02, 0.2, e)); const skin = Math.sin((c.y * 1.0 + c.x * c.x * 0.9) * 26 + tone[c.id] * 9); col = blend(col, dark, 0.16 * smooth(0.2, 1, skin) * dome); // cooling wrinkles
    const k = 1 + (fine(u, v) - 0.5) * 0.1; return { c: col.map((q) => q * k), a: smooth(0.12, 0.02, e), d: 0.46 * (1 - dome) }; }; })();

const LIP = relief({ along: 0.32, up: 0.5, reach: 0.4, mean: 0.08, depth: (t) => 0.12 * Math.abs(Math.sin(t * 2.1 + 3 * wander(t * 0.4, 61))) ** 1.5 + 0.04 * wander(t * 0.8, 62) });
// ---- lava running down ----
const FLOW = { key: 'vkFlow', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float skin = tbN(p * vec3(2.6, 0.9, 2.6) + 4.0) + 0.35 * tbN(p * vec3(7.0, 2.2, 7.0)); vec3 deep = c * vec3(0.86, 0.42, 0.3); vec3 o = mix(deep, c, smoothstep(0.35, 0.75, skin)); return mix(o, o * 1.15 + vec3(0.12, 0.10, 0.02), facing * facing * facing); }` };
const lava = groundMaterial(() => terrainMaterial({ color: '#ff7a1c', amp: 0, finish: FLOW, shade: [0.35, 1.1, 1.2] }));
function falls(list, K) {
  const S = new Shapes(); let left = 90;
  for (const e of list) along(e, 1.5, 0.45, 5, (s, R) => {
    if (R() < 0.3 || !left) return; left--; const far = R() < 0.55, L = far ? e.drop - 0.02 : Math.min(e.drop * 0.8, 0.35 + 0.9 * R()), w = (far ? 0.2 + 0.2 * R() : 0.12 + 0.08 * R()) * Math.min(1, 0.5 + e.drop / 3), o = K.overhang, N = 9, sway = (R() - 0.5) * 0.35 * Math.min(1, L / 2), ph = R() * 6;
    const t = Math.min(K.capBevel, (e.top - e.lip) / 2), T = e.top - e.lip, back = 0.22 + 0.25 * R();
    // from a little pool on top, over the lip, down the wall: [down from the top, out from the wall, half width, thick]
    const row = [[0, o - t - back, w * 0.5, 0.02], [-0.0, o - t - back * 0.85, w * 1.25, 0.035], [-0.0, o - t - back * 0.4, w * 1.6, 0.05], [0, o - t, w * 1.25, 0.06], [t * 0.35, o - t * 0.22, w * 1.1, 0.07], [T * 0.62, o + 0.0, w, 0.09], [T + 0.06, o - 0.05, w * 0.92, 0.11], [T + 0.24, 0.05, w * 0.85, 0.12]].map(([d, out, a, th], i) => ({ d, out, a, th, up: i < 4 ? 1 : i === 4 ? 0.7 : 0 }));
    const n = Math.max(2, Math.round(L / 0.45)); for (let i = 1; i <= n; i++) { const f = i / n, d = T + 0.24 + (L - 0.24) * f; if (L < 0.4 && i < n) continue; row.push({ d, out: 0.04, a: w * (0.8 + 0.16 * Math.sin(ph + d * 2.3) + (far ? 0.75 * ease((f - 0.75) * 4) : 0.18 * f)), th: 0.12 + (far ? 0.05 * ease((f - 0.75) * 4) : 0.05 * f), up: 0 }); }
    const last = e.top - e.lip + L, rings = [], cols = []; row.forEach((q, j) => { const f = clamp((q.d - T) / L), sh = sway * ease(f); if (j > 7 && q.d > last + 1e-6) return;
      rings.push(Array.from({ length: N }, (_, i) => { const g = i / (N - 1) * Math.PI, x = Math.cos(g) * q.a + sh, z = Math.sin(g) ** 0.7 * q.th, end = i === 0 || i === N - 1, deep = end ? -0.14 : 0; return e.pt(s + x, q.out + (z + deep) * (1 - q.up), e.top - q.d + (z + deep) * q.up); })); cols.push(Array.from({ length: N }, (_, i) => { const m = Math.sin(i / (N - 1) * Math.PI); const k = 0.62 + 0.6 * m; return [k, k, k]; })); });
    if (!far) { const q = row[row.length - 1]; rings.push([e.pt(s + sway, 0.0, e.top - q.d - 0.1)]); cols.push([1, 1, 1]); }
    S.add(rings, cols); });
  return S.mesh(lava(null), 'lava-falls');
}
const TINT = { warm: [1.07, 1.0, 0.97], cool: [0.9, 0.93, 1.03] };
export default {
  id: 'volcanoLava', label: 'Volcano: Lava', words: { cover: 'Crust', earth: 'Lava Rock' },
  design: { cover: TOP, earth: { v1: WALL, v2: WALL } },
  shape: { overhang: 0.2, capT: 0.44, capR: 0.42, capBevel: 0.2, bodyR: 0.22, bodyBevel: 0.13 },
  lipShade: 0.7, sideTop: 1.08, sideBottom: 0.86, blades: false,
  cover: { paint: flatPaint(TOP), patch: 5, tint: { ...TINT, soft: [0.2, 0.8] }, glow: 0x100a0a, material: { paint: laid({ key: 'crust', at: crust, size: 8, base: TOP, then: HOT({ lo: 0.52, hi: 0.68 }) }), finish: EMBER('Top', { shine: 0.12 }), shade: [0.85, 0.95, 1] }, ...LIP },
  sides: { tint: { ...TINT, freq: [1 / 7, 1 / 3, 1 / 7] }, glow: 0x1c1212 },
  vary: { label: 'Sides',
    v2: { label: 'Falls', dress: ({ runs, K, seed }) => falls(edges(runs, K, seed, 0.6), K), sides: { v2: { paint: flatPaint(WALL), plain: flatPaint(WALL), material: { paint: laid({ key: 'skin', at: skin, size: 6, base: WALL, on: 'wall' }) }, layers: [[1.15, 0, '#ffffff'], [0.85, 0.12, '#ffefec'], [1.4, 0.02, '#e2dcde'], [0.95, 0.14, '#fbeeee'], [1.25, 0.05, '#efe6e6']] } } },
    v1: { label: 'Pillows', sides: { material: { paint: laid({ key: 'pillows', at: pillows, size: 7, base: WALL, on: 'wall', then: HOT({ lo: 0.53, hi: 0.68, freq: 0.21 }) }), finish: EMBER('Side') }, v1: { paint: flatPaint(WALL, 4), plain: flatPaint(WALL), ...bumps({ at: pillows, size: 7, step: 0.34, mean: 0.12, reach: 0.65 }) } } } },
};
