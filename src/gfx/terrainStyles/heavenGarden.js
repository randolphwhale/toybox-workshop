// Heaven, Paradise garden: pale mint lawn strewn with blossom, on walls of smooth blush or pearl-blue stone.
//   Garlands  swags of leaves and roses along the edge, with trails of lilac blossom between them
//   Springs   clear water that runs over the edge between the flowers and down to the foot of the wall
import * as THREE from 'three';
import { floorPaint, along, colour, GLASS_LIGHT, picture, printed, putUv, radiance, rgb, STONE_LIGHT } from './heavenKit.js';
import { cells, flatPaint, hash, mix, oneWall, overlay, put, smooth, soft, standing, TAU, template, tube, turned } from './desertKit.js';
import { places, sweep } from './edges.js';
import { rng } from '../terrainPaint.js';

const MINT = '#c3f0d0', BLUSH = '#fbd9cf', PEARL = '#cfe6fb', OVER = 0.2, DEEP = 0.16;
const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
const PEARL_LIGHT = radiance('Pearl', [1.55, 1.7, 1.95], [1.22, 1.3, 1.42]), LAWN_LIGHT = radiance('Lawn', [1.8, 1.86, 1.8], [1.32, 1.34, 1.32]);
// ---- the lawn: 14 m to a repeat. Broad soft drifts of light, small clover, and blossom that lies thick in some places and thin in others
const PETAL = ['#ffffff', '#ffd9e6', '#ffb7cf', '#fff2c9'];
function flower(g, r, hue, a) { g.rotate(a); for (const [d, c] of [[r * 0.13, css([90, 170, 140], 0.28)], [0, css(rgb(hue))]]) { g.fillStyle = c; for (let i = 0; i < 5; i++) { const t = i / 5 * TAU; g.beginPath(); g.ellipse(Math.cos(t) * r * 0.56, Math.sin(t) * r * 0.56 + d, r * 0.46, r * 0.38, t, 0, TAU); g.fill(); } } g.fillStyle = '#ffcf57'; g.beginPath(); g.arc(0, 0, r * 0.26, 0, TAU); g.fill(); }
function lawn() {
  const N = 1024, S = 14, m = N / S, a = soft(4, 4, 711), b = soft(9, 9, 712), c = rgb(MINT), hi = rgb('#d9f7d6'), lo = rgb('#a3e0c4'), cv = picture(N, N, (u, v) => { const k = 0.65 * a(u, v) + 0.35 * b(u, v); return k > 0.5 ? c.map((x, i) => mix(x, hi[i], smooth(0.5, 0.72, k))) : c.map((x, i) => mix(x, lo[i], smooth(0.5, 0.28, k))); }); if (!cv) return null;
  const g = cv.getContext('2d'), R = rng(713), each = (x, y, r, f) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { const X = x + ox, Y = y + oy; if (X < -r || X > N + r || Y < -r || Y > N + r) continue; g.save(); g.translate(X, Y); f(); g.restore(); } };
  for (let i = 0; i < 620; i++) { const x = R() * N, y = R() * N, r = (0.1 + 0.05 * R()) * m, t = R() * TAU, dark = R() < 0.5; each(x, y, r * 2, () => { g.rotate(t); g.fillStyle = dark ? 'rgba(122,206,170,.5)' : 'rgba(228,252,222,.7)'; for (let k = 0; k < 3; k++) { g.beginPath(); const q = k / 3 * TAU; g.ellipse(Math.cos(q) * r * 0.6, Math.sin(q) * r * 0.6, r * 0.55, r * 0.45, q, 0, TAU); g.fill(); } }); }
  const thick = soft(5, 5, 714), put = []; for (let i = 0; i < 2600 && put.length < 150; i++) { const x = R(), y = R(), r = 0.12 + 0.13 * R() ** 2; if (thick(x, y) < 0.42 + 0.5 * R() ** 2) continue; if (put.some((q) => { const dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y); return Math.hypot(Math.min(dx, 1 - dx), Math.min(dy, 1 - dy)) * S < q[2] + r + 0.08; })) continue; put.push([x, y, r]); const hue = PETAL[Math.floor(R() * 4)], t = R() * TAU; each(x * N, y * N, r * m * 1.3, () => flower(g, r * m, hue, t)); }
  for (let i = 0; i < 90; i++) { const x = R() * N, y = R() * N, t = R() * TAU, hue = PETAL[1 + Math.floor(R() * 2)]; each(x, y, 10, () => { g.rotate(t); g.fillStyle = css(rgb(hue), 0.9); g.beginPath(); g.ellipse(0, 0, 0.085 * m, 0.055 * m, 0, 0, TAU); g.fill(); }); } return cv;
}
const ground = floorPaint('heavenLawn', lawn, 14, MINT);
// ---- the walls: big smooth stones, barely parted, 10 m to a repeat
const stones = (hex, seam, light, seed) => () => { const c = cells(6, 7, seed, 0.6, 0.05), t = soft(6, 7, seed + 1), A = rgb(hex), B = rgb(seam), L = rgb(light); return picture(768, 768, (u, v) => { const q = c(u, v), k = (t(u - q.x / 6, v - q.y / 7) - 0.5) * 0.6, base = A.map((x, i) => mix(x, L[i], 0.35 + k + 0.35 * smooth(0.3, -0.5, q.y))); return base.map((x, i) => mix(x, B[i], 0.75 * smooth(0.075, 0.02, q.edge))); }); };
const blush = overlay('heavenBlush', stones(BLUSH, '#eab0a8', '#fff0e6', 721), 10, BLUSH, 'wall'), pearl = overlay('heavenPearl', stones(PEARL, '#a3c4ea', '#f2faff', 731), 10, PEARL, 'wall');
// ---- flowers and leaves
const bloom = () => template('heavenBloom', () => turned([[0, -0.12], [1, 0.18], [0.42, 0.2], [0, 0.34]], 15, { shape: (a, i) => (i === 0 ? 0.72 + 0.28 * Math.sqrt(Math.abs(Math.cos(a * 2.5))) : 1) }));
// a trail of small blossom, like wisteria: thick at the top, bumpy, to a point. 1 m long
const trail = () => template('heavenTrail', () => turned([[0, 0], [0.23, 0.12], [0.16, 0.26], [0.21, 0.38], [0.13, 0.52], [0.16, 0.64], [0.07, 0.82], [0, 1]], 6, { shape: (a, i) => 1 + 0.16 * Math.cos(a * 3 + i * 1.7) }));
const leaf = () => template('heavenLeaf', () => turned([[0, 0], [0.3, 0.25], [0.36, 0.55], [0, 1]], 4, { bend: (x, y, z) => [x, y, z * 0.35 + 0.25 * y * y] }));
const C = { white: colour('#ffffff'), pink: colour('#ffc1d6'), rose: colour('#ff8fb4'), gold: colour('#ffd15c'), leaf: colour('#6fcf97'), dark: colour('#4db586'), lilac: colour('#c9a9fb'), violet: colour('#a987f0'), pale: colour('#e9dcff'), foam: colour('#ffffff') };
const petals = (c) => (x, y, z) => (Math.hypot(x, z) < 0.3 && y > 0.1 ? C.gold : y < 0.03 ? c.map((v, i) => mix(v, C.rose[i], 0.35)) : c);
const pick = [C.white, C.pink, C.rose];
const spot = (q, back, y, side = 0) => [q.p[0] + q.along[0] * side - q.out[0] * back, y, q.p[2] + q.along[2] * side - q.out[2] * back];
const dirOf = (q, side, up, out) => { const v = [0, 1, 2].map((i) => q.along[i] * side + q.out[i] * out + (i === 1 ? up : 0)), l = Math.hypot(...v); return v.map((x) => x / l); };
const blossom = (B, q, y, side, r, hue, out = 1, up = 0.35, back = 0) => put(B.bloom, bloom(), standing(spot(q, back, y, side), dirOf(q, (hash(q.s, side, y) % 100) / 250 - 0.2, up, out), r, hash(q.s, y) % 7), petals(hue));
const leafAt = (B, q, y, side, r, turn, back = 0.03, c = C.leaf) => put(B.bloom, leaf(), standing(spot(q, back, y, side), dirOf(q, Math.sin(turn), Math.cos(turn), 0.35), r, Math.atan2(q.out[0], q.out[2])), c);
// a swag between two spots on the edge: a thick rope of leaves that hangs through, w wide and d deep. Made at the origin, laid along x
const swag = (w, d) => { w = Math.round(w * 10) / 10; d = Math.round(d * 10) / 10; return template(`heavenSwag${w},${d}`, () => tube(Array.from({ length: 13 }, (_, i) => { const t = i / 6 - 1; return [t * w / 2, -d * (1 - t * t), 0.03 + 0.07 * (1 - t * t)]; }), (t) => 0.08 + 0.07 * Math.sin(Math.PI * t) + 0.045 * (Math.round(t * 12) % 2), { seg: 6 })); };
const face = (q, back, y, side = 0) => new THREE.Matrix4().makeRotationY(Math.atan2(q.out[0], q.out[2])).setPosition(...spot(q, back, y, side));
const EDGE = [[-0.5, 0.05], [-0.09, 0.05], [-0.06, -0.04], [-0.12, -0.13], [-0.5, -0.13]];
function garlands(B, edges) {
  for (const e of edges) { sweep(B.stone, e, EDGE, colour('#fff1e8')); for (const q of places(e, 2.3, { margin: 0.15, least: 0.9, max: 90 })) { if (q.room < 0.5) continue; const R = rng(hash(q.s, q.p[0], q.p[2])), d = Math.min(0.62, q.room - 0.3, q.w * 0.3), y = q.low - 0.08, W = q.w / 2;
      put(B.bloom, swag(q.w, d), face(q, 0.09, y), (x, yy) => (Math.round((x + 50) * 8) % 2 ? C.leaf : C.dark)); const mid = q.i % 2 ? C.white : C.pink;
      blossom(B, q, y - d - 0.02, 0, 0.24, mid, 1, 0.1, -0.06); for (const s of [-1, 1]) { blossom(B, q, y - d * 0.72, s * W * 0.52, 0.17, q.i % 2 ? C.rose : C.white, 1, 0.2, -0.05); leafAt(B, q, y - d * 0.95, s * W * 0.3, 0.3, s * 2.2, -0.02); }
      const ends = [-W, ...(q.i === q.n - 1 ? [W] : [])]; for (const s of ends) { blossom(B, q, y + 0.04, s, 0.27, (q.i + (s > 0 ? 1 : 0)) % 2 ? C.rose : C.white, 1, 0.25, -0.05); leafAt(B, q, y - 0.06, s, 0.36, 2.5, -0.01); leafAt(B, q, y - 0.06, s, 0.36, -2.5, -0.01);
        const long = Math.min(0.75 + 0.75 * R(), q.room - 0.35); if (long > 0.35) put(B.bloom, trail(), standing(spot(q, 0.05, y - 0.12, s), [0, -1, 0], [0.62, long, 0.62], q.i), (x, yy) => (yy < 0.4 ? C.pale.map((v, i) => mix(v, C.lilac[i], yy / 0.4)) : C.lilac.map((v, i) => mix(v, C.violet[i], (yy - 0.4) / 0.6)))); } } }
}
// ---- water: a sheet that bends over the edge and falls, painted with long pale threads
let waterMap = null; const water = () => { if (!waterMap && typeof document !== 'undefined') { const a = soft(13, 2, 741), b = soft(29, 3, 742), A = rgb('#8fe0f8'), L = rgb('#f4fdff'); waterMap = new THREE.CanvasTexture(picture(256, 512, (u, v) => { const k = 0.6 * a(u, v) + 0.4 * b(u, v), e = Math.abs(u - 0.5) * 2; return A.map((x, i) => mix(x, L[i], Math.max(0.85 * smooth(0.52, 0.68, k), 0.7 * smooth(0.86, 0.97, e)))); })); waterMap.wrapT = THREE.RepeatWrapping; waterMap.colorSpace = THREE.SRGBColorSpace; waterMap.anisotropy = 8; } return waterMap; };
let waterMat = null; const falling = () => (waterMat ||= printed('Water', water, GLASS_LIGHT));
const fall = (w, h) => { w = Math.round(w * 20) / 20; h = Math.round(h * 10) / 10; return template(`heavenFall${w},${h}`, () => { const row = [[-0.85, 0.012], [-0.68, 0.03], [-0.3, 0.035], [-0.06, -0.01], [0.055, -0.14], [0.085, -0.4], [0.085, -h * 0.6], [0.085, -h]], cols = [-1, -0.5, 0, 0.5, 1], pos = [], uv = [], idx = [], n = cols.length; let s = 0;
  row.forEach(([z, y], i) => { if (i) s += Math.hypot(z - row[i - 1][0], y - row[i - 1][1]); const k = i ? (i === 1 ? 0.82 : 1 + 0.12 * smooth(0.3, 1, i / 7)) : 0.4; for (const c of cols) { pos.push(c * w / 2 * k, y, z + (Math.abs(c) === 1 ? -0.05 : c ? 0.015 : 0)); uv.push(c / 2 + 0.5, s / 3); } }); const front = pos.length / 3; for (let i = 0; i < row.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  row.forEach(([z, y], i) => { const k = i ? (i === 1 ? 0.82 : 1 + 0.12 * smooth(0.3, 1, i / 7)) : 0.4, back = i < 4 ? [0, -0.12] : [-0.16, 0]; for (const c of [-1, 1]) { pos.push(c * w / 2 * k, y + back[1], z - 0.05 + back[0]); uv.push(c > 0 ? 0.98 : 0.02, 0); } }); for (let i = 0; i < row.length - 1; i++) { const a = front + i * 2, p = i * n; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, p, a, p + n, p + n, a, a + 2, p + n - 1, p + 2 * n - 1, a + 1, a + 1, p + 2 * n - 1, a + 3); }
  for (const [r, f] of [[0, 0], [row.length - 1, 1]]) { const p = r * n, a = front + r * 2; for (let j = 0; j < n - 1; j++) idx.push(...(f ? [p + j, a, p + j + 1] : [p + j, p + j + 1, a])); idx.push(...(f ? [p + n - 1, a, a + 1] : [p + n - 1, a + 1, a])); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }); };
const puff = () => template('heavenPuff', () => turned([[0, -0.5], [0.8, -0.3], [1, 0.1], [0.6, 0.62], [0, 0.8]], 8));
function springs(B, edges) {
  for (const e of edges) { sweep(B.stone, e, EDGE, colour('#f4fbff')); for (const q of places(e, 3.4, { margin: 0.35, least: 1.3, max: 80 })) { if (q.room < 0.35) continue; const R = rng(hash(q.s, q.p[0], q.p[2])), w = Math.min(1.5, q.w * 0.42) * (0.85 + 0.3 * R()), level = q.room > q.drop - 0.12 && q.deep > 0.6, top = q.p[1], h = q.low - q.room, H = top - h;
      if (level) { putUv(B.water, fall(w, H), face(q, 0, top), [1, 1, 1]); const n = Math.max(3, Math.round(w / 0.36)); if (q.room > 0.6) for (let i = 0; i < n; i++) { const r = 0.2 + 0.09 * R(); put(B.bloom, puff(), standing(spot(q, -0.06, h + 0.06, ((i + 0.5) / n - 0.5) * w * 1.25), [0, 1, 0], [r, r * 0.8, r]), C.foam); }
        for (const s of [-1, 1]) { put(B.bloom, puff(), standing(spot(q, 0.16, top - 0.06, s * (w / 2 + 0.14)), [0, 1, 0], [0.25, 0.25, 0.3]), colour('#eef7ff')); } }
      const free = level ? [-1, 1].map((s) => s * (w / 2 + 0.42)) : [0]; for (const s of free) { if (Math.abs(s) > q.w / 2) continue; const y = q.low + 0.06; blossom(B, q, y, s, 0.26, pick[Math.floor(R() * 2)], 1, 0.3, -0.06); blossom(B, q, y - 0.2, s + 0.24, 0.17, C.rose, 1, 0, -0.03); leafAt(B, q, y - 0.12, s, 0.36, 2.5, -0.01); leafAt(B, q, y - 0.12, s, 0.34, -2.2, -0.01); leafAt(B, q, y + 0.02, s + 0.12, 0.34, 1.2, -0.01, C.dark); } } }
}
// ---- standing flowers here and there on the lawn
const lily = (B, s) => { const h = 0.2 + 0.1 * s.R(), up = s.n, p = s.p, hue = pick[Math.floor(s.R() * 3)], a = s.R() * TAU, at = (x, y, z) => [p[0] + x + up[0] * y, p[1] + up[1] * y, p[2] + z + up[2] * y]; for (let i = 0; i < 3; i++) { const t = a + i / 3 * TAU; put(B, leaf(), standing(at(0, -0.02, 0), [Math.cos(t) * 0.75, 0.65, Math.sin(t) * 0.75], 0.32, t), i % 2 ? C.dark : C.leaf); }
  for (let i = 0; i < 2; i++) { const t = a + 1 + i * 2.6, r = i ? 0.15 : 0.2; put(B, bloom(), standing(at(Math.cos(t) * 0.12 * (i + 0.4), h - i * 0.07, Math.sin(t) * 0.12 * (i + 0.4)), [Math.cos(t) * 0.35, 0.93, Math.sin(t) * 0.35], r, t), petals(hue)); } };
let bloomMat = null;
const flora = () => (bloomMat ||= printed('Plain', () => { if (!white) { white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true; } return white; }, LAWN_LIGHT)); let white = null;
export default {
  id: 'heaven_garden', label: 'Heaven: Paradise garden', words: { cover: 'Lawn', earth: 'Stone' }, design: { cover: MINT, earth: { v1: PEARL, v2: BLUSH } },
  shape: { overhang: OVER, capT: 0.4, capR: 0.36, capBevel: 0.19, bodyR: 0.4, bodyBevel: 0.12 }, lipShade: 0.88, sideTop: 1, sideBottom: 0.9,
  cover: { paint: flatPaint(MINT), patch: 8, tint: { warm: [1.02, 1.01, 0.97], cool: [0.97, 0.99, 1.0], soft: [0.2, 0.8] }, glow: 0x060c08, material: { finish: LAWN_LIGHT, paint: ground } },
  sides: { tint: { warm: [1.02, 1, 0.98], cool: [0.97, 0.97, 1.0], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: '#1c1616', inset: DEEP, material: { finish: STONE_LIGHT } },
  blades: { density: 0.05, max: 90, margin: 0.7, least: 2, draw: lily, material: flora },
  vary: { label: 'Edge',
    v2: { label: 'Garlands', sides: { ...oneWall(BLUSH, blush), crisp: { paint: blush.round(4) }, v2: { paint: flatPaint(BLUSH), plain: flatPaint(BLUSH), layers: [[999, DEEP, '#ffffff']], material: { paint: blush } } }, ...along(garlands, { bloom: flora }) },
    v1: { label: 'Springs', sides: { ...oneWall(PEARL, pearl), crisp: { paint: pearl.round(16) }, material: { finish: PEARL_LIGHT }, glow: '#10161e' }, ...along(springs, { bloom: flora, water: falling }) } },
};
