// Volcano, Cinders: the slope of a cinder cone. Rust-red cinders lie loose on dark rock that froze while it was still full of gas.
// The maker's choice: Bubbles (hollows of every size where the gas was) or Beds (layers from many eruptions, with the bombs that landed in them).
import * as THREE from 'three';
import { flatPaint, wallSpots, newBatch, put, batchMesh, frame, turned, template, colour, standing, TAU } from './desertKit.js';
import { rng } from '../terrainPaint.js';
import { relief, wander } from './relief.js';
import { stonesAt, tones, laid, bumps, blend, rgb, smooth, soft, clamp } from './volcanoKit.js';

const TOP = '#b9512f', ROCK = '#5c6170', BED = '#8f5743';
// ---- loose cinders: fine grit with bigger ones lying in it. 6 m ----
const cinders = (() => { const small = stonesAt(64, 64, 31, 0.72), big = stonesAt(17, 17, 32, 0.7, 0.06), t1 = tones(4096, 33), t2 = tones(289, 34), blot = soft(12, 12, 35), bend = soft(60, 60, 36);
  const base = rgb(TOP), pale = rgb('#dd7c45'), deep = rgb('#8a3524'), coal = rgb('#5b3c3c');
  return (u, v) => { const s = small(u, v), b = big(u + (bend(u, v) - 0.5) * 0.012, v + (bend(v, u) - 0.5) * 0.012), k = t1[s.id];
    let col = blend(base, k > 0.5 ? pale : deep, Math.abs(k - 0.5) * 0.5 + (blot(u, v) - 0.5) * 0.1); col = blend(blend(col, deep, 0.24), col, smooth(0.03, 0.22, s.edge)); col = blend(col, pale, 0.22 * smooth(0.0, 0.4, -s.y - s.x) * smooth(0.05, 0.2, s.edge));
    const z = t2[b.id], r = 0.13 + 0.2 * z, d = Math.hypot(b.x, b.y) * (1 + 0.25 * (bend(u * 0.7, v * 0.7) - 0.5)); // only some of the bigger ones
    if (z > 0.72) { const on = smooth(r, r - 0.05, d), c2 = blend(z > 0.86 ? coal : blend(base, deep, 0.35), pale, clamp(0.3 - (b.x + b.y) * 1.4)); col = blend(col, deep, 0.6 * smooth(r + 0.09, r - 0.02, Math.hypot(b.x - 0.03, b.y - 0.045))); col = blend(col, c2, on); }
    return { c: col }; }; })();
// ---- rock full of bubbles: 7 m. The hollows are real ones ----
const bubbles = (() => { const n = 78, S = 7, R = rng(41), list = []; for (let i = 0; i < 4000 && list.length < n; i++) { const r = list.length < 12 ? 0.42 + 0.26 * R() : list.length < 40 ? 0.2 + 0.16 * R() : 0.09 + 0.06 * R(), x = R() * S, y = R() * S, w = (a) => Math.abs(((a + S * 1.5) % S) - S / 2); if (list.every((q) => Math.hypot(w(q.x - x), w(q.y - y)) > q.r + r + 0.14)) list.push({ x, y, r }); }
  const G = 28, grid = Array.from({ length: G * G }, () => []); list.forEach((q) => { const m = Math.ceil((q.r * 1.35) / S * G) + 1, i = Math.floor(q.x / S * G), j = Math.floor(q.y / S * G); for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) grid[(i + a + G) % G + G * ((j + b + G) % G)].push(q); });
  const fine = soft(150, 150, 42), blot = soft(16, 16, 43), lump = soft(11, 11, 44), base = rgb(ROCK), light = rgb('#8d94a4'), dark = rgb('#30303d'), rust = rgb('#94503c');
  return (u, v) => { u -= Math.floor(u); v -= Math.floor(v); const x = u * S, y = v * S; let col = blend(base, light, clamp(0.12 + (blot(u, v) - 0.5) * 0.7 + (fine(u, v) - 0.5) * 0.25)), d = 0.1 * lump(u, v);
    for (const q of grid[Math.min(G - 1, Math.floor(u * G)) + G * Math.min(G - 1, Math.floor(v * G))]) { let dx = x - q.x, dy = y - q.y; if (dx > S / 2) dx -= S; if (dx < -S / 2) dx += S; if (dy > S / 2) dy -= S; if (dy < -S / 2) dy += S; const l = Math.hypot(dx, dy * 1.12) / q.r; if (l > 1.4) continue;
      col = blend(col, light, 0.5 * smooth(1.32, 1.02, l)); // the thin rim
      if (l < 1.04) { const depth = Math.sqrt(Math.max(0, 1 - l * l)), under = clamp(0.5 + dy / q.r * 0.6); let c = blend(rust, dark, clamp(0.25 + 0.75 * under)); c = blend(c, light, 0.12); col = blend(col, c, smooth(1.04, 0.92, l)); d += Math.min(0.32, q.r * 0.72) * depth; } }
    return { c: col, d }; }; })();
// ---- beds: each eruption's own colour and size of stone. 8 m ----
const beds = (() => { const S = 8, R = rng(51), pal = ['#a14b31', '#5b5660', '#c06a3c', '#7a3e33', '#6b636b', '#b5573a', '#4e4a55', '#d08a52'], L = []; let y = 0, was = -1; while (y < S - 0.3) { const h = 0.3 + 0.75 * R() ** 1.5; let c; do c = Math.floor(R() * pal.length); while (c === was); was = c; L.push({ y, c: rgb(pal[c]), coarse: R(), d: R() * 0.13 }); y += h; } L.forEach((b) => { b.y *= S / y; });
  const wave = soft(4, 4, 52), w2 = soft(15, 15, 53), st = [stonesAt(56, 56, 54, 0.72), stonesAt(30, 38, 55, 0.72, 0.06)], T = [tones(3136, 56), tones(1140, 57)], blot = soft(14, 20, 58), light = [255, 214, 178], dark = [40, 24, 28];
  return (u, v0) => { const v = (((v0 + (wave(u, v0) - 0.5) * 0.05 + (w2(u, v0) - 0.5) * 0.012) % 1) + 1) % 1, m = v * S; let i = L.length - 1; while (i > 0 && L[i].y > m) i--; const b = L[i], top = (i + 1 < L.length ? L[i + 1].y : S) - m, foot = m - b.y, k = b.coarse > 0.55 ? 1 : 0, s = st[k](u, v0), t = T[k][s.id];
    let col = blend(b.c, t > 0.5 ? light : dark, Math.abs(t - 0.5) * (k ? 0.36 : 0.2) + Math.max(0, blot(u, v0) - 0.5) * 0.1); col = blend(blend(col, dark, k ? 0.42 : 0.22), col, smooth(0.02, k ? 0.16 : 0.2, s.edge)); col = blend(col, light, (k ? 0.2 : 0.08) * smooth(0, 0.35, s.y) * smooth(0.05, 0.2, s.edge));
    col = blend(col, dark, 0.4 * smooth(0.13, 0, top)); col = blend(col, light, 0.12 * smooth(0.1, 0, foot)); return { c: col, d: b.d + 0.06 * smooth(0.12, 0, top) + (k ? 0.03 * (1 - smooth(0, 0.3, s.edge)) : 0) }; }; })();
// ---- bombs: lumps that flew while soft, drawn out at both ends ----
const bomb = (k) => template('volcanoBomb' + k, () => { const R = rng(70 + k), w = Array.from({ length: 6 }, () => 0.9 + 0.2 * R()); return turned([[0, -1], [0.34, -0.86], [0.72, -0.5], [0.95, -0.05], [0.8, 0.42], [0.42, 0.78], [0, 1.02]], 9, { shape: (a, i) => w[i] * (1 + 0.07 * Math.sin(a * 3 + k + i)) }); });
function bombs({ body, blocks, shift, cover }) {
  const B = newBatch(), stone = colour('#5a525c', 1), pale = colour('#918692', 1), warm = colour('#8a5a50', 1);
  for (const { p, n, u, r, R } of wallSpots(blocks, { cell: [2.7, 2.1], chance: 0.62, r: [0.2, 0.48], top: 0.6, foot: 0.15, max: 22 })) { const k = Math.floor(R() * 4), a = (R() - 0.5) * 1.3, v = [0, 1, 0]; put(B, bomb(k), frame(p.map((x, i) => x - n[i] * r * 0.3), u, v, [r * 0.82, r * 1.05, r * 0.85], 1.57 + a), (x, y, z) => (Math.abs(y + 0.25 * x) < 0.13 ? warm : z + 0.4 * x > 0.45 ? pale : stone)); }
  return batchMesh(B);
}
// loose stones on top
const loose = (B, { p, n, R }) => { const cols = [colour('#6b4745'), colour('#cf6c3e'), colour('#8c3b2a')], many = 1 + Math.floor(R() * 3); for (let i = 0; i < many; i++) { const s = (i ? 0.055 : 0.1) * (0.8 + 0.7 * R()), a = R() * TAU, o = i ? 0.17 : 0, q = [p[0] + Math.cos(a) * o * (Math.abs(n[1]) > 0.5 ? 1 : 0), p[1], p[2] + Math.sin(a) * o * (Math.abs(n[1]) > 0.5 ? 1 : 0)].map((x, k) => x + n[k] * s * 0.35), c = cols[Math.floor(R() * 3)], hi = c.map((x) => Math.min(1, x * 1.35)); put(B, bomb(i % 4), standing(q, n, [s, s * 0.78, s * 0.9], R() * TAU, 0.5), (x, y) => (y > 0.25 ? hi : c)); } };

const LIP = relief({ along: 0.34, up: 0.5, reach: 0.4, mean: 0.07, depth: (t) => 0.14 * wander(t * 1.25, 63) + 0.03 * wander(t * 3.1, 64) });
const TINT = { warm: [1.08, 1.05, 0.98], cool: [0.88, 0.85, 0.95] };
import { plainMaterial } from './desertKit.js';
export default {
  id: 'volcanoCinder', label: 'Volcano: Cinders', words: { cover: 'Cinders', earth: 'Rock' },
  design: { cover: TOP, earth: { v1: BED, v2: ROCK } },
  shape: { overhang: 0.2, capT: 0.4, capR: 0.34, capBevel: 0.17, bodyR: 0.24, bodyBevel: 0.12 },
  lipShade: 0.62, sideTop: 1.07, sideBottom: 0.82,
  cover: { paint: flatPaint(TOP), patch: 5, tint: { ...TINT, soft: [0.2, 0.8] }, glow: 0x180604, material: { paint: laid({ key: 'cinders', at: cinders, size: 6, base: TOP }) }, ...LIP },
  sides: { tint: { warm: [1.05, 1, 0.96], cool: [0.9, 0.92, 1.0], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: 0x14141c },
  blades: { density: 0.09, max: 160, margin: 0.45, draw: loose, material: () => plainMaterial() },
  vary: { label: 'Rock',
    v2: { label: 'Bubbles', sides: { material: { paint: laid({ key: 'bubbles', at: bubbles, size: 7, base: ROCK, on: 'wall' }) }, v2: { paint: flatPaint(ROCK), plain: flatPaint(ROCK), layers: [[999, 0, '#ffffff']], ...bumps({ at: bubbles, size: 7, step: 0.25, mean: 0.1, reach: 0.6 }) } } },
    v1: { label: 'Beds', dress: bombs, sides: { glow: 0x1c0f0c, material: { paint: laid({ key: 'beds', at: beds, size: 8, base: BED, runs: true, on: 'wall' }) }, v1: { paint: flatPaint(BED, 4), plain: flatPaint(BED), ...bumps({ at: beds, size: 8, step: 0.36, mean: 0.07, reach: 0.4 }) } } } },
};
