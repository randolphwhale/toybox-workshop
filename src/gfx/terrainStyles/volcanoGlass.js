// Volcano, Obsidian: lava that cooled so fast that it turned to glass, blue-black and smooth, under soft drifts of pale ash.
// The maker's choice: Broken (great curved chips, each catching the light its own way) or Ribbons (smooth glass with the flow still drawn in it, in folded bands).
import { canvas, softField, soften, rng } from '../terrainPaint.js';
import { terrainMaterial } from '../terrainMaterial.js';
import { flatPaint } from './desertKit.js';
import { stand, lin } from './bogKit.js';
import { relief, spot, wander } from './relief.js';
import { laid, facets, bumps, blend, rgb, smooth, soft, clamp } from './volcanoKit.js';

const ASH = '#cfcdd0', GLASS = '#273650';
const ash = () => canvas(512, 512, (g, S) => { g.fillStyle = ASH; g.fillRect(0, 0, S, S); softField(g, S, 121, 60, 26, 80, ['#e4e2e3', '#b9b6bc', '#d8d5d6'], '58'); const R = rng(122); // flakes
  for (let i = 0; i < 420; i++) { const x = R() * S, y = R() * S, r = 1.2 + 2.6 * R() * R(), c = R() < 0.62 ? 'rgba(236,230,224,0.6)' : 'rgba(120,112,120,0.26)', a = R() * 3; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + ox, y + oy, r * 1.3, r * 0.8, a, 0, 6.2832); g.fill(); } } soften(g, S, S, 0.7); });
// Glass: a cool light along everything that slants away, and a pale band where a face looks at the sky
const SHINE = { key: 'vkGlass', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float f = 1.0 - facing, k = 0.35 + 0.65 * min(1.0, dot(lit, vec3(0.33)) / max(0.03, dot(c, vec3(0.33)))); float sky = smoothstep(0.05, 0.45, n.y + 0.22 * (n.x - n.z)); return lit + k * (vec3(0.14, 0.40, 0.52) * (0.02 + 0.45 * f * f) + vec3(0.30, 0.55, 0.62) * 0.5 * sky * (1.0 - smoothstep(0.6, 0.9, n.y))); }` };
// each chip has a tone of its own, and a few wide rings spreading from where it was struck
const RINGS = { key: 'vkRings', glsl: /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ vec3 h = floor(normalize(cross(dFdx(p), dFdy(p))) * 4.0 + 0.37); float id = tbH(h + 3.0), id2 = tbH(h + 9.0); vec3 o = floor(p / 5.2) * 5.2 + vec3(5.0 * id, 6.0 * id2, 5.0 * tbH(h + 15.0)); float r = length(p - o), px = fwidth(r) * 1.6;
  float ring = smoothstep(0.82, 1.0, sin(r * 9.0 + 0.9 * sin(r * 2.3) + id * 20.0)) * (1.0 - smoothstep(0.15, 0.6, px)) * step(0.45, id2) * (1.0 - smoothstep(0.8, 0.95, abs(n.y)));
  c *= mix(mix(vec3(0.42, 0.40, 0.44), vec3(1.25, 1.55, 1.6), id * id), vec3(0.7), smoothstep(0.8, 0.95, abs(n.y))); c = mix(c, c * vec3(1.5, 0.85, 0.75), step(0.8, id2) * 0.5); return c + vec3(0.02, 0.055, 0.075) * ring; }` };
// ---- ash: soft drifts, blown thin in places so that the dark glass under it shows
const DRIFT = { key: 'vkDrift', glsl: /* glsl */`
float vkBare = 0.0; vec3 vkDark = vec3(0.0);
vec3 tbPaint(vec3 p0, vec3 n, vec3 c){ vec3 p = vTbW, q = p + 1.3 * (vec3(tbN(p * 0.33 + 3.0), 0.5, tbN(p * 0.33 + 40.0)) - 0.5); // in the world's metres, so that a patch runs on from one block into the next
  float k = 0.62 * tbN(vec3(q.x * 0.30 + q.z * 0.16, q.y * 0.2, q.z * 0.52 - q.x * 0.2) + 7.0) + 0.38 * tbN(q * vec3(0.7, 0.5, 1.1) + 19.0), up = smoothstep(0.85, 0.99, n.y), w = max(0.006, fwidth(k));
  k = mix(0.4, k, up); vkBare = smoothstep(0.63 - w, 0.63 + w, k); c *= 1.0 + 0.10 * smoothstep(0.53, 0.62, k); c = mix(c, c * vec3(0.74, 0.73, 0.78), smoothstep(0.61, 0.631, k)); // the drift ends in a soft step
  vkDark = vec3(0.012, 0.022, 0.045) * (0.8 + 0.9 * smoothstep(0.635, 0.78, k)); return mix(c, vkDark, vkBare); }` };
const BARE = { key: 'vkBare', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float f = 1.0 - facing, g = tbN(vec3(p.x * 1.5 + p.z * 1.5, 2.0, p.z * 0.4 - p.x * 0.4)), sky = smoothstep(0.62, 0.66, g) * (1.0 - smoothstep(0.70, 0.74, g)); lit = mix(lit, vkDark * min(1.0, dot(lit, vec3(0.33)) / max(0.01, dot(c, vec3(0.33)))), vkBare); return lit + vkBare * (vec3(0.06, 0.16, 0.22) * f * f + vec3(0.42, 0.62, 0.70) * 0.5 * sky); }` };
// ---- ribbons: bands folded as the glass crept. 8 m ----
const ribbons = (() => { const n = [soft(3, 3, 131), soft(6, 6, 132), soft(3, 3, 133), soft(13, 13, 134)], R = rng(135), pal = ['#151d2f', '#31507a', '#1c2a42', '#6c94ad', '#182238', '#3d6488', '#74443a', '#1f3050', '#a9c0c8', '#24395a'].map(rgb), B = 17, tone = [];
  let y = 0, was = -1; const cut = []; while (y < 1) { let c; do c = Math.floor(R() * pal.length); while (c === was || ((c === 3 || c === 8 || c === 6) && (was === 3 || was === 8 || was === 6))); was = c; cut.push([y, pal[c]]); y += (c === 8 || c === 3 ? 0.3 : 0.5 + 1.5 * R()) / B; } cut.forEach((q) => { q[0] /= y; });
  const pick = (h) => { h -= Math.floor(h); let i = cut.length - 1; while (i && cut[i][0] > h) i--; return i; }, H = (u, v) => v * 2 + (n[0](u, v) - 0.5) * 0.95 + (n[1](u, v) - 0.5) * 0.36 + (n[3](u, v) - 0.5) * 0.05;
  return (u, v) => { const h = H(u, v), i = pick(h), e = pick(h + 0.006); let col = cut[i][1]; const a = (h - Math.floor(h)), next = cut[(i + 1) % cut.length][0] || 1; col = i === e ? col : blend(col, cut[e][1], smooth(0.006, 0, next - a)); const glow = n[1](v, u); col = blend(col, rgb('#6fa6b8'), 0.16 * smooth(0.5, 0.85, glow)); return { c: col, d: 0.3 * n[1](u + 0.3, v) + 0.14 * n[0](v, u) }; }; })();
const knot = (i, j, s) => ((i + j) & 1 ? 0.34 + 0.36 * spot(i + s, j * 3 + 7) : 0.14 * spot(i + s, j * 3 + 7));
const LIP = relief({ along: 0.4, up: 0.5, reach: 0.45, mean: 0.09, depth: (t) => 0.15 * wander(t * 0.62, 67) + 0.04 * wander(t * 2.2, 68) });
// Splinters of glass standing in the ash
const G = ['#1f2c42', '#3c5a7c', '#7fb8cc'].map((c) => lin(c));
let glass = null; const shardGlass = () => { if (!glass) { glass = terrainMaterial({ shade: [1, 1, 1], flat: true, finish: SHINE }); glass.emissive.set(0x0a1018); glass.userData.mapColor = true; } return glass; };
const shards = stand((S, R) => { const n = 2 + Math.floor(R() * 2), a0 = R() * 6; for (let i = 0; i < n; i++) { const a = a0 + i * 2.2, k = (i ? 0.6 : 1) * (0.75 + 0.5 * R()), o = i ? 0.13 : 0, lean = i ? 0.45 : 0.15, x = Math.cos(a) * o, z = Math.sin(a) * o, h = 0.44 * k, r = 0.12 * k, q = (y, w, sh) => Array.from({ length: 5 }, (_, j) => { const g = a + j * 1.2566; return [x + Math.cos(a) * lean * y + Math.cos(g) * w, y + sh * Math.cos(g - a) * w, z + Math.sin(a) * lean * y + Math.sin(g) * w * 0.7]; }); S.add([q(-0.06, r * 0.9, 0), q(h * 0.45, r, 0), q(h * 0.8, r * 0.62, 1.1), [[x + Math.cos(a) * (lean * h + r * 0.25), h * 1.08, z + Math.sin(a) * (lean * h + r * 0.25)]]], [G[0], G[1], G[2], G[2]]); } }, 0);

export default {
  id: 'volcanoGlass', label: 'Volcano: Obsidian', words: { cover: 'Ash', earth: 'Obsidian' },
  design: { cover: ASH, earth: { v1: '#2a3d58', v2: GLASS } },
  shape: { overhang: 0.23, capT: 0.46, capR: 0.44, capBevel: 0.22, bodyR: 0.22, bodyBevel: 0.08 },
  lipShade: 0.68, sideTop: 1.15, sideBottom: 0.86,
  cover: { paint: ash, patch: 6, tint: { warm: [1.06, 1.02, 0.98], cool: [0.88, 0.9, 0.95], soft: [0.15, 0.85] }, glow: 0x0c0a0a, material: { paint: DRIFT, finish: BARE, shade: [0.85, 0.95, 0.95] }, ...LIP },
  sides: { tint: { warm: [1.0, 1.05, 1.05], cool: [0.96, 0.9, 0.98], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: 0x060a12, material: { finish: SHINE } },
  blades: { density: 0.05, max: 130, margin: 0.55, draw: shards, material: shardGlass },
  vary: { label: 'Glass',
    v2: { label: 'Broken', sides: { material: { flat: true, paint: RINGS }, curved: { flat: false }, v2: { paint: flatPaint('#ffffff'), plain: flatPaint('#ffffff'), layers: [[999, 0, GLASS]], ...facets({ wide: 1.15, high: 1.05, knot, spot, mean: 0.28 }) } } },
    v1: { label: 'Ribbons', sides: { material: { paint: laid({ key: 'ribbons', at: ribbons, size: 8, base: '#2a3d58', runs: true, on: 'wall' }) }, v1: { paint: flatPaint('#2a3d58', 4), plain: flatPaint('#2a3d58'), ...bumps({ at: ribbons, size: 8, step: 0.4, mean: 0.18, reach: 0.6 }) } } } },
};
