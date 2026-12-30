// Hell, maw: the land is alive. A broad wet tongue on top, with fat lips hanging over crimson gums.
//   fangs  the gums lie in heavy folds, teeth hang under the lip and more push up from the foot.
//   eyes   smooth hide, veined, and it looks back.
import { batchMesh, beside, blend, cells, clamp, colour, edgeSpots, flatPaint, frame, infernal, newBatch, onLand, oneWall, overlay, picture, put, rgb, smooth, soft, standing, step, TAU, template, turned, UP, wallFor, wallSpots, THREE } from './hellKit.js';

const TONGUE = '#e8697c', GUM = '#a52a48', HIDE = '#8f2a55';
function tongue() { // 6 m, covered in soft round buds, big ones among small
  const small = cells(30, 30, 401, 0.7), big = cells(8, 8, 402, 0.8), a = soft(5, 5, 403), b = soft(14, 14, 404), base = rgb(TONGUE), light = rgb('#ff9fa6'), shade = rgb('#c4405e'), deep = rgb('#a92c50');
  return picture(1024, 1024, (u, v) => { const s = small(u, v), g = big(u, v), t = (a(u, v) - 0.5) * 0.7 + (b(u, v) - 0.5) * 0.4; let col = blend(base, t > 0 ? light : shade, Math.abs(t) * 0.6);
    const bud = (c, r, k) => { const d = Math.hypot(c.x, c.y) / r; if (d < 1.25) { col = blend(col, shade, k * smooth(1.25, 0.95, d) * 0.7); if (d < 1) { col = blend(col, base, k * smooth(1, 0.8, d)); col = blend(col, light, k * smooth(0.75, 0.1, Math.hypot(c.x / r + 0.28, c.y / r + 0.3))); } } };
    bud(s, 0.36, 0.7); if (g.id % 3 === 0) bud(g, 0.2, 1); return col; });
}
function gums() { // muscle: soft strands running up and down, 6 m
  const a = soft(46, 5, 411), b = soft(17, 3, 412), c = soft(7, 7, 413), base = rgb(GUM), light = rgb('#cc4560'), dark = rgb('#7c1a3c');
  return picture(1024, 1024, (u, v) => { const bend = (c(u, v) - 0.5) * 0.05, t = (a(u + bend, v) - 0.5) * 0.9 + (b(u + bend, v) - 0.5) * 0.8; return blend(base, t > 0 ? light : dark, clamp(Math.abs(t) * 1.1)); });
}
function hide() { // smooth, with branching veins standing a little proud, 8 m
  const net = cells(5, 5, 421, 0.9), fine = cells(13, 13, 422, 0.9), a = soft(6, 6, 423), w1 = soft(12, 12, 424), w2 = soft(12, 12, 425), here = soft(5, 5, 426), base = rgb(HIDE), light = rgb('#b54370'), dark = rgb('#6c1c49'), vein = rgb('#d95a6c');
  const at = (u, v) => { const x = u + (w1(u, v) - 0.5) * 0.07, y = v + (w2(u, v) - 0.5) * 0.07, k = smooth(0.35, 0.65, here(u, v)); return Math.max(k * smooth(0.055, 0.012, net(x, y).edge), 0.75 * k * smooth(0.6, 0.8, here(u + 0.3, v)) * smooth(0.07, 0.015, fine(x, y).edge)); };
  return picture(1024, 1024, (u, v) => { const t = a(u, v) - 0.5, h = at(u, v), under = at(u - 0.002, v - 0.004); let col = blend(base, t > 0 ? light : dark, Math.abs(t) * 1.1); col = blend(col, dark, 0.6 * clamp(under - h)); return blend(col, vein, 0.75 * h); });
}
const OVER = 0.17, WHITE = colour('#fff6dd'), CREAM = colour('#f3d79a'), ROOT = colour('#c98a4e'), PINK = colour('#d4506a');
// A tooth 1 m long along +y, curved, blunt; its root sits in a collar of gum
const fang = () => template('fang', () => turned([[0, -0.15], [0.24, -0.15], [0.25, 0.05], [0.21, 0.35], [0.14, 0.65], [0.07, 0.88], [0, 1]], 9, { bend: (x, y, z) => [x, y, z + 0.2 * Math.max(0, y) ** 2] }));
const collar = () => template('collar', () => turned([[0, -0.1], [0.36, -0.1], [0.4, 0.02], [0.33, 0.13], [0.2, 0.16], [0, 0.16]], 10));
const toothCol = (x, y) => (y > 0.45 ? WHITE : y > 0.12 ? CREAM : ROOT);
function fangs({ runs, blocks, shift }) {
  const B = newBatch(), gum = colour('#d14a62');
  for (const { p, out, R, run } of edgeSpots(runs, { every: 0.62, jitter: 0.12, chance: 0.9, ends: 0.12, max: 150 })) { if (run.drop < 0.35) continue; const long = R() < 0.3, l = Math.min(run.drop * 0.75, long ? 0.72 + 0.28 * R() : 0.4 + 0.14 * R()), w = Math.min(1.15 * l, 0.42 + 0.22 * l), q = step(p, [out, -0.09]); q[1] = run.lip + 0.03;
    const m = frame(q, beside(out), [0, -1, 0], [w, l, w]); put(B, fang(), m, toothCol); put(B, collar(), frame(q, beside(out), [0, -1, 0], [w, 0.5, w * 0.85]), gum); }
  // from below: the other jaw, standing off the foot of the wall
  for (const { p, out, R, run } of edgeSpots(runs, { every: 1.5, jitter: 0.3, chance: 0.62, ends: 0.4, max: 50 })) { if (run.drop < 1.7) continue; const l = Math.min(run.drop * 0.42, 0.7 + 0.5 * R()), w = l * 0.72, q = step(p, [out, -0.12]); q[1] = run.lip - run.drop; put(B, fang(), frame(q, [-beside(out)[0], 0, -beside(out)[2]], UP, [w, l, w]), toothCol); put(B, collar(), frame(q, beside(out), UP, [w * 1.15, 0.8, w]), gum); }
  return batchMesh(B);
}
// An eye: a ball half sunk in the wall, a slit, and two heavy lids. Its frame looks along +y.
const ball = () => template('eyeball', () => turned([[0, -0.3], [0.86, -0.3], [1, 0.02], [0.93, 0.32], [0.72, 0.56], [0.5, 0.7], [0.36, 0.755], [0.16, 0.8], [0, 0.805]], 18));
const lid = () => template('eyelid', () => { const rows = 7, seg = 14, pos = [], idx = []; for (const o of [1.1, 0.93]) for (let i = 0; i <= rows; i++) for (let k = 0; k <= seg; k++) { const a = k / seg * Math.PI, b = -0.25 + i / rows * 0.98, r = o + (o > 1 ? 0.06 * smooth(0.6, 1, i / rows) : 0), up = Math.sin(a) * Math.cos(b * 1), side = Math.cos(a); pos.push(side * r * 1.03, Math.sin(b) * r * (0.35 + 0.65 * Math.sin(a)) * 0.95 - 0.04, -up * r); }
  const at = (s, i, k) => s * (rows + 1) * (seg + 1) + i * (seg + 1) + k; for (let i = 0; i < rows; i++) for (let k = 0; k < seg; k++) { idx.push(at(0, i, k), at(0, i, k + 1), at(0, i + 1, k), at(0, i, k + 1), at(0, i + 1, k + 1), at(0, i + 1, k)); idx.push(at(1, i, k), at(1, i + 1, k), at(1, i, k + 1), at(1, i, k + 1), at(1, i + 1, k), at(1, i + 1, k + 1)); } for (let k = 0; k < seg; k++) idx.push(at(0, rows, k), at(0, rows, k + 1), at(1, rows, k), at(0, rows, k + 1), at(1, rows, k + 1), at(1, rows, k), at(0, 0, k), at(1, 0, k), at(0, 0, k + 1), at(0, 0, k + 1), at(1, 0, k), at(1, 0, k + 1));
  for (let i = 0; i < rows; i++) idx.push(at(0, i, 0), at(0, i + 1, 0), at(1, i, 0), at(1, i, 0), at(0, i + 1, 0), at(1, i + 1, 0), at(0, i, seg), at(1, i, seg), at(0, i + 1, seg), at(0, i + 1, seg), at(1, i, seg), at(1, i + 1, seg)); // closed all round
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; });
const iris = () => template('iris', () => turned([[0, -0.05], [1, -0.05], [0.98, 0.0], [0.7, 0.055], [0, 0.08]], 18));
const slit = () => template('slit', () => turned([[0, -0.05], [1, -0.05], [0.9, 0.02], [0, 0.03]], 12, { bend: (x, y, z) => [x * (1 - 0.6 * z * z), y, z] }));
const IRIS = ['#ffd23c', '#a9e04a', '#ff9a3a'].map((c) => [colour(c), colour(c, 0.62)]), SCLERA = colour('#fff3dc'), VEINY = colour('#f3b4a4'), INK = colour('#2a0d22');
function eyes({ blocks, shift }) {
  const B = newBatch(), skin = colour('#b03c67', 1, shift.earth), rim = colour('#d85f7c', 1, shift.earth);
  for (const { p, u, n, r, R } of wallSpots(blocks, { cell: [2.3, 1.9], chance: 0.72, r: [0.32, 0.8], top: 0.62, foot: 0.1, max: 26 })) {
    const k = r * 0.84, q = step(p, [n, -0.12 * k]), look = [(R() - 0.5) * 0.45, (R() - 0.7) * 0.35], base = frame(q, u, [-n[0], -n[1], -n[2]].map((x) => -x), 1); // x along the wall, y out of it, z = u x n = down
    const m = (...s) => base.clone().multiply(new THREE.Matrix4().makeScale(...s)), c = IRIS[Math.floor(R() * 3)], open = 0.18 + 0.3 * R();
    put(B, ball(), m(k, k, k), (x, y, z) => (Math.hypot(x, z) > 0.85 ? VEINY : SCLERA));
    const tip = base.clone().multiply(new THREE.Matrix4().makeRotationZ(-look[0])).multiply(new THREE.Matrix4().makeRotationX(-look[1])); // where it looks
    put(B, iris(), tip.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.77 * k, 0)).multiply(new THREE.Matrix4().makeScale(k * 0.47, k, k * 0.47)), (x, y, z) => (Math.hypot(x, z) > 0.85 ? c[1] : c[0]));
    put(B, slit(), tip.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.845 * k, 0)).multiply(new THREE.Matrix4().makeScale(k * 0.13, k, k * 0.37)), INK);
    for (const s of [1, -1]) put(B, lid(), base.clone().multiply(new THREE.Matrix4().makeRotationX(s * (s > 0 ? open : open + 0.22))).multiply(new THREE.Matrix4().makeScale(k, k, k * s)), (x, y, z) => (y > 0.6 ? rim : skin)); }
  return batchMesh(B);
}
const wet = (k) => infernal({ warm: 0.9, wet: k, hot: false });
export default {
  id: 'hellMaw', label: 'Hell: maw', words: { cover: 'Tongue', earth: 'Gums' }, design: { cover: TONGUE, earth: { v1: HIDE, v2: GUM } },
  shape: { overhang: OVER, capT: 0.44, capR: 0.42, capBevel: 0.17, bodyR: 0.22, bodyBevel: 0.13 }, lipShade: 0.66, sideTop: 1.08, sideBottom: 0.76, blades: false, curved: {},
  cover: { paint: flatPaint(TONGUE), patch: 5, tint: { warm: [1.06, 1.02, 0.96], cool: [0.93, 0.86, 0.95], soft: [0.2, 0.8] }, material: { paint: overlay('helltongue', tongue, 6, TONGUE, 'ground', 1), finish: wet(0.22) } },
  sides: { tint: { warm: [1.08, 1, 0.96], cool: [0.88, 0.86, 1], freq: [1 / 6, 1 / 3, 1 / 6] }, glow: '#3a0e1c', material: { finish: wet(0.16) } },
  vary: { label: 'Flesh',
    v2: { label: 'Fangs', sides: { ...wallFor('v2', GUM, overlay('hellgums', gums, 6, GUM, 'wall')), v2: { ...oneWall(GUM, overlay('hellgums', gums, 6, GUM, 'wall')).v2, layers: [[1.55, 0, '#ffffff'], [1.05, 0.11, '#efd6de'], [1.95, 0.03, '#fff4f4'], [1.25, 0.13, '#ead0da'], [1.75, 0.05, '#ffffff']] } }, ...onLand(fangs) },
    v1: { label: 'Eyes', sides: wallFor('v1', HIDE, overlay('hellhide', hide, 8, HIDE, 'wall')), ...onLand(eyes) } },
};
