// Heaven, Temple: marble laid with gold on top, and under it the halls it stands on.
//   Columns  a row of half columns with gold rings, in front of a rosy wall
//   Arches   an arcade: round arches with a sky-blue wall behind them. On a tall wall the rows stand on one another
import * as THREE from 'three';
import { along, blend, colour, GOLD, picture, rgb, smooth, soft, STONE_LIGHT } from './heavenKit.js';
import { flatPaint, oneWall, overlay, put, standing, template, turned } from './desertKit.js';
import { places, sweep } from './edges.js';
import { rng } from '../terrainPaint.js';

const FLOOR = '#f4e6d2', STONE = '#f7ecdc', ROSE = '#f6b9a2', SKY = '#8fcdf2', DEEP = 0.34, OVER = 0.2;
// ---- the floor: great slabs, 8 m to a repeat, each its own cut of the marble, with a thin line of gold between them
const ridge = (n) => 1 - Math.abs(n * 2 - 1);
function marble() { // 12 m to a repeat. The veins of a slab all run one way, and no two slabs beside each other are cut alike
  const R = rng(311), N = 3, cut = Array.from({ length: 9 }, (_, i) => [R(), R(), (i * 4) % 9 / 9, R() < 0.5]), warp = soft(8, 8, 312), warp2 = soft(21, 21, 313), band = soft(2, 11, 314), hair = soft(4, 27, 315), cloud = soft(8, 8, 316), A = rgb(FLOOR), hues = [rgb('#fdf4e2'), rgb('#f8dfcd'), rgb('#f9e8c6')], line = rgb('#d9ab98'), gold = rgb('#eab54c'), lit = rgb('#fffbf0');
  return picture(1024, 1024, (u, v) => {
    const y = v * N, j = Math.floor(y), x = u * N + (j % 3) * 0.37, i = ((Math.floor(x) % N) + N) % N, c = cut[i + N * j], fx = x - Math.floor(x), fy = y - j, e = Math.min(fx, 1 - fx, fy, 1 - fy) * 12 / N;
    const w = (warp(u + c[0], v) - 0.5) * 0.13 + (warp2(u, v + c[1]) - 0.5) * 0.03, a = c[3] ? u + v : u - v, d = (c[3] ? v - u : u + v) + w, vein = ridge(band(a + c[0], d + c[1])), thin = ridge(hair(a + c[1], d + c[0]));
    let col = blend(A, hues[Math.floor(c[2] * 3)], 0.75 + 0.5 * (cloud(u, v) - 0.5)); col = blend(col, lit, 0.35 * smooth(0.5, 0.75, cloud(v + 0.3, u))); col = blend(col, line, 0.42 * smooth(0.9, 1, vein) + 0.1 * smooth(0.55, 1, vein)); col = blend(col, line, 0.16 * smooth(0.9, 1, thin)); col = blend(col, lit, 0.6 * smooth(0.16, 0.07, e));
    return blend(col, gold, smooth(0.048, 0.03, e)); });
}
const S = colour(STONE), S2 = colour('#efdccb'), G = colour(GOLD);
// ---- mouldings, as [out, up] from the edge under the marble
const BEAM = [[-0.62, 0.05], [-0.06, 0.05], [-0.06, -0.06], [-0.13, -0.17], [-0.13, -0.42], [-0.62, -0.42]], RING = [[-0.2, -0.17], [-0.085, -0.17], [-0.05, -0.215], [-0.085, -0.26], [-0.2, -0.26]];
const FOOT = [[-0.62, 0.34], [-0.2, 0.34], [-0.13, 0.27], [-0.1, 0.0], [-0.1, -0.05], [-0.62, -0.05]];
// ---- one half column, a metre high and one wide: shaft with soft flutes. Its head and foot are pieces of their own, so that they never stretch
const shaft = () => template('heavenShaft', () => turned([[0, -0.02], [0.44, -0.02], [0.44, 0.25], [0.42, 0.6], [0.37, 1.02], [0, 1.02]], 20, { shape: (a) => 1 - 0.09 * (0.5 + 0.5 * Math.cos(a * 10)) }));
const base = () => template('heavenBase', () => turned([[0, 0], [0.62, 0, 1], [0.62, 0.16, 1], [0.52, 0.18], [0.57, 0.25], [0.56, 0.33], [0.46, 0.37], [0, 0.37]], 16));
const ring = () => template('heavenRing', () => turned([[0, -0.07], [0.42, -0.07], [0.5, 0], [0.42, 0.07], [0, 0.07]], 16));
const head = () => template('heavenHead', () => turned([[0, 0], [0.37, 0], [0.4, 0.06], [0.52, 0.2], [0.56, 0.24, 1], [0.6, 0.24, 1], [0.6, 0.38], [0, 0.38]], 16));
const UP = [0, 1, 0];
const spot = (q, back, y) => [q.p[0] - q.out[0] * back, y, q.p[2] - q.out[2] * back];
function mouldings(B, e, least) { const tall = e.points.every((v) => v.drop > least); sweep(B.stone, e, BEAM, S); sweep(B.gold, e, RING, G); return tall; }
function columns(B, edges) {
  for (const e of edges) { const tall = mouldings(B, e, 1.0); if (tall) sweep(B.stone, e, FOOT, S2, { foot: true });
    for (const q of places(e, 1.9, { margin: 0.42, least: 0.7, max: 130 })) { const y1 = q.low - 0.4, H = q.room - 0.4, y0 = y1 - H + (tall ? 0.33 : 0); if (H < 0.7) continue; const w = Math.min(0.72, 0.34 + H * 0.12), back = Math.min(OVER + 0.17, q.deep * 0.5), d = Math.min(w, (q.deep - back) / 0.62), at = (y, k = w) => standing(spot(q, back, y), UP, [w, k, d], Math.atan2(q.out[0], q.out[2])), h = y1 - y0;
      put(B.stone, base(), at(y0), S); put(B.stone, head(), at(y1 - 0.36 * w), S); put(B.stone, shaft(), at(y0 + 0.34 * w, h - 0.66 * w), S); put(B.gold, ring(), at(y1 - 0.36 * w), G); if (h > 2.2) put(B.gold, ring(), at(y0 + 0.4 * w), G); } }
}
// ---- one bay of the arcade: a plate with a round arch cut out of it. w and h in metres
function bay(w, h) { w = Math.round(w * 50) / 50; h = Math.round(h * 20) / 20;
  return template(`heavenBay${w},${h}`, () => { const r = Math.min(w / 2 - 0.24, h * 0.42), s = new THREE.Shape([[-w / 2, 0], [-r, 0], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI - i / 12 * Math.PI; return [Math.cos(a) * r, h - r - 0.2 + Math.sin(a) * r]; }), [r, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map((p) => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }); g.userData.r = r; return g; }); }
const hoop = (r) => { r = Math.round(r * 50) / 50; return template('heavenHoop' + r, () => { const n = 12, m = 5, pos = [], nor = [], idx = []; // a gold line round the arch
  for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI; for (let j = 0; j < m; j++) { const b = j / m * 2 * Math.PI, k = Math.cos(b); pos.push(Math.cos(a) * (r + 0.055 * k), Math.sin(a) * (r + 0.055 * k), Math.sin(b) * 0.055); nor.push(Math.cos(a) * k, Math.sin(a) * k, Math.sin(b)); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = i * m + j, q = i * m + (j + 1) % m; idx.push(p, q, p + m, q, q + m, p + m); } for (const [o, f] of [[0, 1], [n * m, 0]]) for (let j = 1; j < m - 1; j++) idx.push(...(f ? [o, o + j + 1, o + j] : [o, o + j, o + j + 1]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; }); };
const facing = (q, back, y, k = 1) => new THREE.Matrix4().makeRotationY(Math.atan2(q.out[0], q.out[2])).multiply(new THREE.Matrix4().makeScale(1, 1, k)).setPosition(...spot(q, back, y));
function arches(B, edges) {
  for (const e of edges) { const tall = mouldings(B, e, 1.4), drop = Math.min(...e.points.map((v) => v.drop)), rows = Math.max(1, Math.round((drop - 0.4) / 3.4));
    if (tall && rows > 1) for (let k = 1; k < rows; k++) { const y = -0.4 - (drop - 0.4) * k / rows, level = e.points.every((v) => Math.abs(v.drop - drop) < 0.01); if (level) { sweep(B.stone, e, [[-0.5, y + 0.16], [-0.14, y + 0.16], [-0.09, y + 0.1], [-0.14, y - 0.08], [-0.5, y - 0.08]], S); } }
    for (const q of places(e, 1.85, { margin: 0.2, least: 1.1, max: 110 })) { const all = q.room - 0.4; if (all < 0.9) continue; const n = Math.max(1, Math.round(all / 3.4)), h = all / n;
      for (let k = 0; k < n; k++) { const y = q.low - 0.4 - h * (k + 1), thin = Math.min(1, Math.max(0.2, (q.deep - OVER) / 0.3)), g = bay(q.w, h), r = g.userData.r; put(B.stone, g, facing(q, OVER + 0.3 * thin, y, thin), S); put(B.gold, hoop(r + 0.07), facing(q, OVER - 0.01, y + h - r - 0.2), G); } }
    // a pier on every corner, to close the gap between the bays of the two walls
    for (const q of places(e, 1e9, { corners: true, least: 1e9 })) { const H = q.drop - 0.38; if (H < 0.9) continue; put(B.stone, pier(), standing(spot(q, 0.3, q.lip - q.drop), UP, [0.5, H, 0.5], Math.atan2(q.out[0], q.out[2])), S2); } }
}
const pier = () => template('heavenPier', () => turned([[0, -0.01], [0.62, -0.01, 1], [0.62, 1.01, 1], [0, 1.01]], 12));

const floor = overlay('heavenMarble', marble, 12, FLOOR, 'ground', 1.0);
export default {
  id: 'heaven_temple', label: 'Heaven: Temple', words: { cover: 'Marble', earth: 'Wall' }, design: { cover: FLOOR, earth: { v1: SKY, v2: ROSE } },
  shape: { overhang: OVER, capT: 0.4, capR: 0.34, capBevel: 0.12, bodyR: 0.5, bodyBevel: 0.12 }, lipShade: 0.86, sideTop: 1, sideBottom: 0.88, blades: false,
  cover: { paint: flatPaint(FLOOR), patch: 7, tint: { warm: [1.02, 1, 0.97], cool: [0.97, 0.97, 1.0], soft: [0.2, 0.8] }, glow: 0x100c08, material: { finish: STONE_LIGHT, paint: floor } },
  sides: { tint: { warm: [1.02, 1, 0.98], cool: [0.97, 0.96, 0.98], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: '#2a1c1c', inset: DEEP, material: { finish: STONE_LIGHT } },
  vary: { label: 'Walls',
    v2: { label: 'Columns', sides: { ...oneWall(ROSE, null), v2: { paint: flatPaint(ROSE), plain: flatPaint(ROSE), layers: [[999, DEEP, '#ffffff']] } }, ...along(columns) },
    v1: { label: 'Arches', sides: { ...oneWall(SKY, null) }, ...along(arches) } },
};
