import { Model, M, THREE, lathe, paint, rbox, rng, tint } from '../worldkit.js';
import { crisp } from './_craft.js';
import { plank, wood } from './_scenery_craft.js';
import { breathe, glow, hex, lantern, LIGHT } from './_waypost_light.js';
// A little stand where maps are handed out. The roof is the one idea: a great map, unfolded, still in its creases, so it says what this is from
// far away. Someone stands behind the counter (parts/waypost.js puts them there), and a lantern on the counter lights once Lad has been here.
const WOOD = 0xb0783e, LAND = 0x8fca5c, SEA = 0x58b4ea, PAPER = 0xfbf1d8, RED = 0xe8503f, W = 2.5, D = 1.75, FOLDS = 4, RISE = 0.3, Y = 2.5, TILT = 0.24;
const chart = (land, sea) => paint(`waypost_map_${land}_${sea}`, 512, 352, 0, (g, w, h) => {
  const c = (x) => new THREE.Color(x).getStyle(), blob = (pts) => { g.beginPath(); pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length], m = [(p[0] + n[0]) / 2 * w, (p[1] + n[1]) / 2 * h]; if (!i) { const l = pts[pts.length - 1]; g.moveTo((l[0] + p[0]) / 2 * w, (l[1] + p[1]) / 2 * h); } g.quadraticCurveTo(p[0] * w, p[1] * h, ...m); }); g.closePath(); };
  g.fillStyle = c(PAPER); g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(w * 0.035, h * 0.05, w * 0.93, h * 0.9); g.clip(); g.fillStyle = c(sea); g.fillRect(0, 0, w, h);
  const A = [[0.1, 0.2], [0.3, 0.1], [0.5, 0.22], [0.6, 0.42], [0.46, 0.6], [0.5, 0.82], [0.3, 0.92], [0.12, 0.75], [0.2, 0.5]], B = [[0.68, 0.2], [0.88, 0.14], [0.94, 0.4], [0.84, 0.62], [0.92, 0.84], [0.72, 0.9], [0.66, 0.66], [0.75, 0.44]];
  for (const [col, lw] of [[tint(sea, 0.14), 26], [land, 0]]) for (const P of [A, B]) { blob(P); g.fillStyle = g.strokeStyle = c(col); g.lineWidth = lw; g.lineJoin = 'round'; if (lw) g.stroke(); g.fill(); }
  g.strokeStyle = c(RED); g.lineWidth = 11; g.lineCap = 'round'; g.setLineDash([20, 24]); g.beginPath(); g.moveTo(w * 0.22, h * 0.76); g.bezierCurveTo(w * 0.34, h * 0.4, w * 0.56, h * 0.9, w * 0.8, h * 0.34); g.stroke(); g.setLineDash([]);
  g.lineWidth = 15; g.beginPath(); for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) { const x = w * 0.82 + a * 17, y = h * 0.28 + b * 17; if (b * a === 1 ? a < 0 : a < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); g.restore();
}, { repeat: false });
// the unfolded map: four panels in a zigzag, a thick sheet with the picture on top and bare paper below
function sheet() {
  const n = FOLDS, t = 0.09, P = [], U = [], at = (i) => [-W / 2 + W * i / n, i % 2 ? 0 : RISE], quad = (a, b, c, d, ua, ub, uc, ud) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); U.push(...ua, ...ub, ...uc, ...ua, ...uc, ...ud); }, top = [], rest = [];
  const z0 = -D / 2, z1 = D / 2, paper = [0.5, 0.01], pp = [paper, paper, paper, paper];
  for (let i = 0; i < n; i++) { const [x0, y0] = at(i), [x1, y1] = at(i + 1), u0 = i / n, u1 = (i + 1) / n;
    quad([x0, y0, z1], [x1, y1, z1], [x1, y1, z0], [x0, y0, z0], [u0, 0], [u1, 0], [u1, 1], [u0, 1]);
    quad([x0, y0 - t, z0], [x1, y1 - t, z0], [x1, y1 - t, z1], [x0, y0 - t, z1], ...pp); quad([x0, y0 - t, z1], [x1, y1 - t, z1], [x1, y1, z1], [x0, y0, z1], ...pp); quad([x1, y1 - t, z0], [x0, y0 - t, z0], [x0, y0, z0], [x1, y1, z0], ...pp); }
  for (const s of [-1, 1]) { const x = s * W / 2, y = RISE, a = [x, y - t, s * z1], b = [x, y - t, s * z0], c = [x, y, s * z0], d = [x, y, s * z1]; quad(a, b, c, d, ...pp); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
export const kiosk = {
  size: [2.5, 3, 1.8], lamp: [0.66, 1.3, 0.5], bubble: 3.2, keeper: [-0.1, 0.2, -0.24],
  build({ state, colors }) {
    const m = new Model(), light = hex(colors.light, LIGHT), c = hex(colors.timber, WOOD), board = wood(c, { grain: 0.34, edge: 0.7 }), dark = wood(tint(c, -0.13), { grain: 0.34, edge: 0.6 }), map = M(0xffffff, { tex: chart(hex(colors.land, LAND), hex(colors.sea, SEA)), rim: 0.08, glow: 0.12 });
    // the counter: six upright boards, and a thick top that overhangs them
    for (let i = 0; i < 6; i++) m.add(plank(0.86, 0.345, 0.09, { seed: i + 2, col: i % 4 }), board, { p: [-0.8625 + 0.345 * i, 0.43, 0.72] });
    for (const s of [-1, 1]) m.add(plank(0.86, 0.5, 0.09, { seed: 9 + s, col: 1 }), board, { p: [s * 0.99, 0.43, 0.45], r: [0, Math.PI / 2, 0] });
    m.add(plank(2.3, 0.72, 0.1, { axis: 'x', seed: 4, col: 2, bevel: 0.03 }), dark, { p: [0, 0.91, 0.5], r: [-Math.PI / 2, 0, 0] });
    for (const x of [-1.02, 1.02]) for (const z of [-0.72, 0.76]) m.add(plank(z > 0 ? 1.36 : 2.72, 0.12, 0.12, { seed: 3 + x + z, col: 3 }), dark, { p: [x, z > 0 ? 1.64 : 1.36, z] }); // the posts: those in front stand on the counter
    for (const z of [-0.72, 0.76]) m.add(plank(2.3, 0.13, 0.11, { axis: 'x', seed: 6, col: 0 }), dark, { p: [0, z > 0 ? 2.285 : 2.655, z], r: [TILT, 0, 0] });
    m.add(sheet(), map, { p: [0, Y + 0.12, 0.02], r: [TILT, 0, 0] });
    m.add(rbox(1, 0.2, 0.62, 0.02, { seg: 1 }), dark, { p: [-0.1, 0, -0.24] }); // a step to stand on, so that whoever is there can see over the counter
    // one map lies open on the counter, a few more stand rolled in a box beside him
    const open = new THREE.PlaneGeometry(0.72, 0.48).rotateX(-Math.PI / 2); m.add(rbox(0.74, 0.03, 0.5, 0.008, { seg: 1 }), M(PAPER, { rim: 0.05 }), { p: [-0.1, 0.963, 0.52], r: [0, 0.16, 0] }); m.add(open, map, { p: [-0.1, 0.995, 0.52], r: [0, 0.16, 0], ao: false });
    const paper = M(PAPER, { rim: 0.1 }), red = M(RED, { rim: 0.1 }), R = rng(5);
    m.add(rbox(0.36, 0.34, 0.36, 0.03, { seg: 1 }), board, { p: [-0.84, 0.965, 0.48] });
    for (const [x, z, h, a] of [[-0.92, 0.42, 0.62, 0.1], [-0.76, 0.44, 0.52, -0.14], [-0.85, 0.57, 0.44, 0.02]]) { const r = [R() * 0.1 - 0.05, 0, a]; m.add(crisp(lathe([[0, 0], [0.075, 0], [0.075, h], [0.035, h], [0.035, h - 0.03], [0, h - 0.03]], { seg: 9, fillet: 0 })), paper, { p: [x, 1.05, z], r }); m.add(crisp(lathe([[0.07, 0], [0.087, 0], [0.087, 0.07], [0.07, 0.07]], { seg: 9, fillet: 0 })), red, { p: [x - a * (h - 0.16), 1.05 + h - 0.17, z], r }); }
    const L = m.node('lantern', [0.66, 0.96, 0.5]); L.scale.setScalar(0.82); lantern(m, L, light);
    return glow(m.done({ ao: 0.45 }), light, state, [0, 0.26, 0], 1.7);
  },
  animate(g, t, { found = 9 } = {}) { const L = g.getObjectByName('lantern'), k = Math.exp(-4 * found) * Math.sin(Math.min(found, 2) * 14); if (L) L.scale.set(0.82 - k * 0.15, 0.82 + k * 0.25, 0.82 - k * 0.15); breathe(g, t, found); },
  hitbox: [{ type: 'box', size: [2.3, 0.96, 0.72], pos: [0, 0, 0.5], note: 'counter, stand on it' }, { type: 'box', size: [1, 0.2, 0.62], pos: [-0.1, 0, -0.24], note: 'step' }, { type: 'box', size: [2.5, 0.3, 1.75], pos: [0, 2.58, 0.02], rot: [TILT, 0, 0], note: 'roof, stand on it' }, { type: 'cylinder', size: [0.2, 0.62], pos: [0.66, 0.96, 0.5], note: 'lantern' },
    ...[[-1.02, -0.72], [1.02, -0.72], [-1.02, 0.76], [1.02, 0.76]].map(([x, z]) => ({ type: 'box', size: [0.13, 2.55, 0.13], pos: [x, 0, z], note: 'post' }))],
};
