// Volcano, Moss: an old lava field that has come back to life. Thick cushions of bright moss lie over rough dark rock and hang over its edges.
// The maker's choice: Boulders (a wall of rounded blocks with moss grown into the joints) or Ferns (smooth curtains of old lava, with ferns and red blossom rooted in them).
import { terrainMaterial } from '../terrainMaterial.js';
import { flatPaint, wallSpots } from './desertKit.js';
import { Shapes, stand, lin, mixed } from './bogKit.js';
import { relief, wander } from './relief.js';
import { stonesAt, tones, laid, bumps, KEEP, KEPT, blend, rgb, smooth, soft, clamp } from './volcanoKit.js';

const TOP = '#a9c734', ROCK = '#6a6266';
// ---- cushions of moss: soft mounds, each lit from above, close together. 8 m ----
const cushions = (() => { const at = stonesAt(8, 8, 71, 0.74, 0.13), sm = stonesAt(23, 23, 72, 0.72, 0.09), bend = soft(16, 16, 73), bend2 = soft(16, 16, 74), fine = soft(170, 170, 75), fuzz = soft(80, 80, 76), t = tones(64, 77), t2 = tones(529, 78), blot = soft(7, 7, 79);
  const base = rgb(TOP), light = rgb('#d3e254'), cool = rgb('#7fb23a'), deep = rgb('#4f7f34');
  return (u, v) => { const x = u + (bend(u, v) - 0.5) * 0.05, y = v + (bend2(u, v) - 0.5) * 0.05, a = at(x, y), b = sm(x, y), e = Math.max(0, a.edge), f = Math.max(0, b.edge), up = clamp(e / 0.42), hump = Math.sqrt(1 - (1 - up) ** 2);
    let col = blend(base, t[a.id] > 0.5 ? light : cool, Math.abs(t[a.id] - 0.5) * 0.5 + Math.max(0, blot(u, v) - 0.5) * 0.3); col = blend(col, light, clamp(0.38 * hump * smooth(0.7, -0.6, a.x + a.y) + (t2[b.id] - 0.5) * 0.24)); col = blend(blend(col, cool, 0.4), col, smooth(0.0, 0.16, f)); col = blend(blend(col, deep, 0.14 + 0.6 * smooth(0.5, 0.72, blot(v, u) * 0.6 + bend(u * 1, v * 1) * 0.4)), col, smooth(-0.02, 0.26, e));
    const k = 1 + (fine(u, v) - 0.5) * 0.16 + (fuzz(u, v) - 0.5) * 0.1; return { c: col.map((q) => q * k) }; }; })();
// ---- boulders, moss in the joints: 8 m ----
const boulders = (() => { const at = stonesAt(6, 7, 81, 0.7, 0.045), bend = soft(14, 14, 82), fine = soft(150, 150, 83), t = tones(42, 84), blot = soft(24, 24, 85), pit = soft(60, 60, 86);
  const base = rgb(ROCK), light = rgb('#918587'), dark = rgb('#3f373e'), moss = rgb('#93b534'), mossDeep = rgb('#5d8433');
  return (u, v) => { const c = at(u + (bend(u, v) - 0.5) * 0.04, v + (bend(v, u) - 0.5) * 0.04), e = Math.max(0, c.edge), up = clamp(e / 0.3), dome = 1 - (1 - up) ** 2.4;
    let col = blend(base, light, clamp(0.08 + t[c.id] * 0.45 + c.y * 0.5 * dome + (blot(u, v) - 0.5) * 0.4)); col = blend(col, dark, 0.3 * smooth(0.62, 0.78, pit(u, v))); col = blend(dark, col, smooth(0.0, 0.13, e));
    const grown = e + (blot(v, u) - 0.5) * 0.12 + (0.5 - blot(u, v)) * 0.03 - 0.075 * t[(c.id * 5) % 42] - (c.y < -0.1 ? 0 : 0.05 * c.y); col = blend(blend(mossDeep, moss, smooth(0.0, 0.07, 0.11 - grown + fine(u, v) * 0.03)), col, smooth(0.045, 0.062, grown));
    const k = 1 + (fine(u, v) - 0.5) * 0.12; return { c: col.map((q) => q * k), a: 1 - smooth(0.045, 0.062, grown), d: 0.4 * (1 - dome) + 0.09 * t[(c.id * 3) % 42] }; }; })();
// ---- old lava hanging in folds: 8 m ----
const folds = (() => { const w = soft(5, 3, 91), w2 = soft(13, 5, 92), fine = soft(140, 140, 93), blot = soft(10, 16, 94), base = rgb(ROCK), light = rgb('#978a8b'), dark = rgb('#443b41');
  const h = (u, v) => { const x = u * 7 + (w(u, v) - 0.5) * 1.6 + (w2(u, v) - 0.5) * 0.35; return Math.abs(Math.sin(x * Math.PI)) ** 0.75; };
  return (u, v) => { const a = h(u, v), b = h(u + 0.012, v); let col = blend(base, light, clamp(0.08 + 0.34 * a + (a - b) * 0.9 + (blot(u, v) - 0.5) * 0.35)); col = blend(dark, col, smooth(0.05, 0.6, a));  const k = 1 + (fine(u, v) - 0.5) * 0.1; return { c: col.map((q) => q * k), d: 0.34 * (1 - a) }; }; })();

// the cushions bulge over the edge
const LIP = relief({ along: 0.28, up: 0.5, reach: 0.45, mean: 0.08, depth: (t) => 0.2 * (1 - Math.abs(Math.sin(t * 2.45 + 2.4 * wander(t * 0.5, 65))) ** 0.7) });
let leaf = null; const plants = () => { if (!leaf) { leaf = terrainMaterial({ shade: [1, 1, 1] }); leaf.emissive.set(0x14180a); leaf.userData.mapColor = true; } return leaf; };
const LOW = lin('#3f7d2f'), MID = lin('#6fae35'), TIP = lin('#c4dd55'), RED = lin('#e23d2c'), REDTIP = lin('#ff8a4a'), POLLEN = lin('#ffd25a');
// One frond: a bending rib with leaflets that get shorter towards its tip, folded a little along the rib. at, out (the way it reaches), up and side are unit vectors
function frond(S, at, out, up, side, long, droop, young = 0) {
  const n = 13, pt = (t, w, l) => at.map((x, k) => x + out[k] * long * (t * (1 - 0.18 * t)) + up[k] * (long * (0.62 * t - droop * t * t) + l) + side[k] * w), ring = [], col = [];
  for (let i = 0; i <= n; i++) { const t = i / n, w = long * (0.24 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)) ** 0.8) * (i % 2 ? 1 : 0.34), th = 0.022 * (1 - t) + 0.006, c = mixed(mixed(LOW, MID, Math.min(1, t * 1.6)), TIP, Math.max(0, t - 0.35) * 0.9 + young * 0.2);
    if (i === n) { ring.push([pt(1, 0, 0)]); col.push(c); } else { const d = i % 2 ? 0.035 * long : -0.01; ring.push([pt(t, 0, th), pt(t + (i % 2 ? 0.07 : 0), w, -w * 0.32 - d), pt(t, 0, -th), pt(t + (i % 2 ? 0.07 : 0), -w, -w * 0.32 - d)]); col.push([mixed(c, TIP, 0.18), c, mixed(c, LOW, 0.5), c]); } }
  S.add(ring, col);
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function hanging({ body, blocks }) { // ferns rooted in the wall, and red pompoms of blossom among some of them
  const S = new Shapes();
  for (const { p, n, u, r, R } of wallSpots(blocks, { cell: [2.3, 1.9], chance: 0.62, r: [0.3, 0.62], top: 0.55, foot: 0.12, max: 16 })) { const many = 4 + Math.floor(R() * 2), size = r * 1.35, root = p.map((x, k) => x - n[k] * 0.2);
    for (let i = 0; i < many; i++) { const a = (i / (many - 1) - 0.5) * 2.5 + (R() - 0.5) * 0.3, c = Math.cos(a), s = Math.sin(a), out = n.map((x, k) => (x * (0.62 + 0.3 * c) + u[k] * s * 0.9)), l = Math.hypot(...out), o = out.map((x) => x / l); frond(S, root, o, [0, 1, 0], cross(o, [0, 1, 0]), size * (0.95 + 0.35 * R()) + 0.16, 1.05 + 0.45 * R(), R()); }
    if (R() < 0.5) for (let i = 0; i < 2; i++) blossom(S, p.map((x, k) => x + n[k] * (0.16 + 0.1 * i) + u[k] * (i ? -0.2 : 0.13) * size * 1.6 + (k === 1 ? 0.12 + 0.1 * R() : 0)), n, 0.1 + 0.035 * R(), R); }
  return S.mesh(plants(), 'ferns');
}
function blossom(S, c, n, r, R) { // a pompom: a round heart with a ring of soft points
  const N = 8, a = R() * 6, up = Math.abs(n[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], s = cross(up, n), l = Math.hypot(...s), e1 = s.map((x) => x / l), e2 = cross(n, e1), ring = (q, h, wave) => Array.from({ length: N * 2 }, (_, i) => { const g = a + i / N * Math.PI, k = q * (i % 2 && wave ? 0.66 : 1); return c.map((x, j) => x + (e1[j] * Math.cos(g) + e2[j] * Math.sin(g)) * r * k + n[j] * r * h); });
  S.add([[c.map((x, j) => x - n[j] * r * 0.7)], ring(0.5, -0.5), ring(1.18, -0.05, 1), ring(0.8, 0.45, 1), ring(0.34, 0.72), [c.map((x, j) => x + n[j] * r * 0.8)]], [RED, RED, REDTIP, RED, POLLEN, POLLEN]);
}
const fernOnGround = stand((S, R) => { const n = 5, a0 = R() * 6.28, k = 0.34 + 0.16 * R(); for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + (R() - 0.5) * 0.4, o = [Math.cos(a), 0, Math.sin(a)]; frond(S, [0, -0.02, 0], o, [0, 1, 0], [-o[2], 0, o[0]], k * (0.85 + 0.3 * R()), 0.42, R()); } if (R() < 0.35) { S.tube([[0, 0, 0], [0.02, 0.2, 0.01], [0.03, 0.34, 0.02]], [[0.018, LOW], [0.015, MID], [0.02, MID]], 5); blossom(S, [0.03, 0.4, 0.02], [0, 1, 0], 0.1, R); } }, 0.35);
const STONE = [lin('#5d5459'), lin('#8b7f82'), lin('#a5bd3c')];
const mossyStones = stand((S, R) => { const n = 1 + Math.floor(R() * 2), a = R() * 6; for (let i = 0; i < n; i++) { const k = (i ? 0.13 : 0.22) * (0.8 + 0.5 * R()), o = i ? 0.28 : 0, m = R() < 0.6; S.turned([Math.cos(a) * o, 0, Math.sin(a) * o], [[-0.08, k * 0.8, STONE[0]], [k * 0.18, k, STONE[0]], [k * 0.5, k * 0.82, m ? STONE[2] : STONE[1]], [k * 0.72, k * 0.42, m ? STONE[2] : STONE[1]], [k * 0.78, 0, m ? STONE[2] : STONE[1]]], 7, a + i); } }, 0.25);

export default {
  id: 'volcanoMoss', label: 'Volcano: Moss', words: { cover: 'Moss', earth: 'Old Lava' },
  design: { cover: TOP, earth: { v1: ROCK, v2: ROCK } },
  shape: { overhang: 0.24, capT: 0.5, capR: 0.44, capBevel: 0.23, bodyR: 0.26, bodyBevel: 0.16 },
  lipShade: 0.56, sideTop: 1.08, sideBottom: 0.84,
  cover: { paint: flatPaint(TOP), patch: 5, tint: { warm: [1.07, 1.02, 0.9], cool: [0.84, 0.93, 0.98], soft: [0.2, 0.8] }, glow: 0x0a0e02, material: { paint: laid({ key: 'cushions', at: cushions, size: 8, base: TOP }), shade: [0.95, 0.75, 0.85] }, ...LIP },
  sides: { tint: { warm: [1.06, 1, 0.95], cool: [0.9, 0.94, 1.0], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: 0x1a1516 },
  vary: { label: 'Rock',
    v2: { label: 'Boulders', blades: { density: 0.05, max: 130, margin: 0.5, draw: mossyStones, material: plants }, sides: { material: { paint: laid({ key: 'boulders', at: boulders, size: 8, base: ROCK, on: 'wall', then: KEEP }), finish: KEPT }, v2: { paint: flatPaint(ROCK), plain: flatPaint(ROCK), layers: [[999, 0, '#ffffff']], ...bumps({ at: boulders, size: 8, step: 0.34, mean: 0.12, reach: 0.65 }) } } },
    v1: { label: 'Ferns', dress: hanging, blades: { density: 0.05, max: 110, margin: 0.55, draw: fernOnGround, material: plants }, sides: { material: { paint: laid({ key: 'folds', at: folds, size: 8, base: ROCK, runs: true, on: 'wall' }) }, v1: { paint: flatPaint(ROCK, 4), plain: flatPaint(ROCK), ...bumps({ at: folds, size: 8, step: 0.32, mean: 0.12, reach: 0.6 }) } } } },
};
