// Hell, boneyard: a floor of worn bones trodden flat, over bruised violet earth.
//   ribs    huge ribs grow out of the foot of the wall and hold the floor up like the beams of a hall.
//   skulls  the wall is stacked from skulls, row on row, with the ends of long bones packed between.
import { rng } from '../terrainPaint.js';
import { batchMesh, beside, blend, clamp, colour, curve, edgeSpots, flatPaint, frame, infernal, newBatch, onLand, overlay, picture, put, rgb, smooth, soft, standing, step, TAU, template, tube, turned, UP, wallFor, wallSpots, THREE } from './hellKit.js';

const FLOOR = '#eadbbb', EARTH = '#6a4687', DARK = '#53396f', OVER = 0.17;
function trodden() { // 9 m: long bones and knuckles lying every way, trodden flat into violet dust
  const R = rng(531), list = []; for (let n = 0; n < 6000 && list.length < 100; n++) { const big = list.length < 30, s = { x: R(), y: R(), t: R() * Math.PI, l: big ? 0.066 + 0.03 * R() : 0, w: big ? 0.0165 + 0.004 * R() : 0.008 + 0.012 * R(), k: R() }, gapTo = (o) => { let d = 9; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) d = Math.min(d, Math.hypot((((s.x + Math.cos(s.t) * s.l * i - o.x - Math.cos(o.t) * o.l * j) % 1) + 1.5) % 1 - 0.5, (((s.y + Math.sin(s.t) * s.l * i - o.y - Math.sin(o.t) * o.l * j) % 1) + 1.5) % 1 - 0.5)); return d; }; if (list.every((o) => gapTo(o) > (s.w + o.w) * (big ? 1.7 : 1.32))) list.push(s); }
  const N = 16, bins = Array.from({ length: N * N }, () => []); list.forEach((s) => { const seen = new Set(), r = s.l + s.w * 2.6; for (let a = -r; a <= r + 1e-9; a += r / 6) for (let b = -r; b <= r + 1e-9; b += r / 6) seen.add((Math.floor((s.x + a + 2) * N) % N) + N * (Math.floor((s.y + b + 2) * N) % N)); seen.forEach((q) => bins[q].push(s)); });
  const near = (u, v) => { let d = 9, who = null; u = ((u % 1) + 1) % 1; v = ((v % 1) + 1) % 1; for (const s of bins[Math.floor(u * N) + N * Math.floor(v * N)]) { const X = (u - s.x + 1.5) % 1 - 0.5, Y = (v - s.y + 1.5) % 1 - 0.5, c = Math.cos(s.t), z = Math.sin(s.t), p = X * c + Y * z, q = Y * c - X * z; let e; if (!s.l) e = Math.hypot(p, q * (1 + 0.35 * s.k)) - s.w; else { e = Math.hypot(Math.max(Math.abs(p) - s.l * 0.85, 0), q) - s.w * 0.78; for (const j of [-1, 1]) e = Math.min(e, Math.hypot(Math.abs(p) - s.l * 0.95, q - j * s.w * 0.85) - s.w * 1.1); } if (e < d) { d = e; who = s; } } return [d, who]; };
  const a = soft(6, 6, 502), b = soft(19, 19, 503), grain = soft(240, 240, 504), base = rgb(FLOOR), light = rgb('#fffaea'), shade = rgb('#c2a284'), dust = rgb('#b99ab8'), dust2 = rgb('#9f7aa8');
  return picture(1024, 1024, (u, v) => { const [d, s] = near(u, v), g = 1 + (grain(u, v) - 0.5) * 0.05, t = a(u, v) * 0.65 + b(u, v) * 0.35; let col = blend(dust, dust2, clamp(0.55 * smooth(0.014, 0, d) + (0.5 - t) * 1.2)); col = blend(col, rgb('#dcc6cf'), 0.6 * smooth(0.52, 0.72, t));
    if (s && d < 0.0012) { let m = blend(base, s.k > 0.5 ? light : shade, Math.abs(s.k - 0.5) * 0.8); const lit = near(u + 0.0025, v + 0.0035)[0] - near(u - 0.0025, v - 0.0035)[0]; m = blend(m, lit > 0 ? shade : light, Math.min(0.85, Math.abs(lit) * 170) * smooth(-0.016, -0.001, d)); col = blend(col, m, smooth(0.0012, -0.0008, d) * (1 - 0.85 * smooth(0.5, 0.68, b(u, v + 0.3) * 0.6 + a(u + 0.4, v) * 0.4))); }
    return col.map((x) => Math.min(255, x * g)); });
}
const bruise = (hex, seed) => () => { // slow swirls in the earth, 8 m
  const a = soft(5, 7, seed), b = soft(12, 15, seed + 1), w = soft(6, 6, seed + 2), base = rgb(hex), l = blend(base, rgb('#a873b8'), 0.55), d = blend(base, rgb('#33204c'), 0.55);
  return picture(512, 512, (u, v) => { const y = v + (w(u, v) - 0.5) * 0.12, t = (a(u, y) - 0.5) + (b(u, y) - 0.5) * 0.5, s = Math.sin((y * 9 + a(u, y) * 1.6) * TAU) * 0.12; return blend(base, t + s > 0 ? l : d, clamp(Math.abs(t + s) * 1.2)); }); };
const BONE = colour('#fff1d2'), BONE2 = colour('#e3c69a'), SHADE = colour('#bf9a78'), HOLE = colour('#3a2048');
// One rib in the wall's plane out: from the foot, swelling out and back in under the lip. h = open height
const ribShape = (h, k) => template(`hellrib${h.toFixed(2)}_${k}`, () => tube(curve(12, (t) => { const y = -0.12 + t * (h + 0.2), belly = Math.sin(Math.min(1, t * 1.02) * Math.PI); return [0.2 * k * Math.min(1, h / 2) * Math.sin(t * Math.PI), y, 0.02 + (0.12 + 0.2 * Math.min(1, h / 3)) * belly + 0.1 * smooth(0.8, 1, t)]; }), (t) => (0.13 + 0.035 * Math.min(2, h / 2)) * (1.18 - 0.42 * Math.sin(t * Math.PI) + 0.25 * smooth(0.86, 1, t)), { seg: 9, up: [1, 0, 0], squash: 1 }));
const knob = () => template('hellknob', () => turned([[0, -0.6], [0.7, -0.55], [1, 0], [0.75, 0.6], [0, 0.72]], 10));
function ribs({ runs }) {
  const B = newBatch();
  for (const { p, out, R, run } of edgeSpots(runs, { every: 1.15, jitter: 0.07, chance: 1, ends: 0.2, max: 190 })) { if (run.drop < 0.55) continue; const q = step(p, [out, -OVER]); q[1] = run.lip - run.drop; const h = Math.round(run.drop * 4) / 4, k = R() < 0.5 ? 1 : -1, m = frame(q, beside(out), UP, [1, run.drop / h, 1]);
    put(B, ribShape(h, k), m, (x, y) => (y < 0.25 ? BONE2 : BONE)); const s = 0.17 + 0.04 * Math.min(2, h / 2); put(B, knob(), frame(step(q, [UP, 0.05], [out, 0.05]), beside(out), UP, [s * 1.25, s, s * 1.1]), BONE2); }
  return batchMesh(B);
}
// A skull 2 m across looking along +z: a round dome, cheeks, sockets, nose and a row of teeth
const dome = () => template('helldome', () => { const g = turned([[0, -0.98], [0.42, -0.95], [0.52, -0.62], [0.66, -0.42], [0.92, -0.12], [1, 0.25], [0.9, 0.62], [0.58, 0.9], [0, 1.02]], 11, { bend: (x, y, z) => [x, y, z * (z > 0 ? 0.86 : 0.6) + (y < -0.4 && z > 0 ? 0.16 : 0)] }); return g; });
const socket = () => template('hellsocket', () => turned([[0, -0.4], [1, -0.4], [0.94, 0.02], [0.7, 0.05], [0, 0.03]], 10));
const tooth = () => template('hellteeth', () => turned([[0, -0.3], [1, -0.3], [0.9, 0.05], [0, 0.05]], 4));
const nose = () => template('hellnose', () => { const s = new THREE.Shape([[0, 1], [0.8, -0.7], [0, -0.35], [-0.8, -0.7]].map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }); return g; });
function skull(B, p, u, r, R) { const lean = (R() - 0.5) * 0.36, m = frame(p, u, UP, r, lean), T = (x, y, z, rx = 0, ry = 0, s = [1, 1, 1]) => m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeRotationY(ry)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 + rx)).multiply(new THREE.Matrix4().makeScale(...s)), old = R() < 0.35;
  put(B, dome(), m, (x, y) => (y < -0.55 ? BONE2 : old ? BONE2 : BONE)); const wide = 0.27 + 0.04 * R();
  for (const s of [-1, 1]) put(B, socket(), T(s * 0.4, 0.02, 0.73, -0.12, s * 0.42, [wide, 0.35, wide * 1.15]), HOLE);
  put(B, nose(), m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -0.36, 0.45)).multiply(new THREE.Matrix4().makeScale(0.13, 0.14, 0.42 / 0.5)), HOLE);
  for (const x of [-0.24, -0.08, 0.08, 0.24]) put(B, tooth(), T(x, -0.8, 0.585 - x * x, 0.05, x * 0.9, [0.018, 0.1, 0.13]), SHADE); }
// A long bone lying along the wall, 2 long: a slim shaft and two round knuckles at each end
const femur = () => template('hellfemur', () => turned([[0, -1.04], [0.13, -1.03], [0.2, -0.93], [0.17, -0.82], [0.095, -0.66], [0.08, 0], [0.095, 0.66], [0.17, 0.82], [0.2, 0.93], [0.13, 1.03], [0, 1.04]], 8, { bend: (x, y, z) => { const e = smooth(0.66, 0.9, Math.abs(y)); return [x * (1 + 0.6 * e), y - Math.sign(y) * 0.12 * e * smooth(0.17, 0, Math.abs(x)), z]; } }));
function skulls({ runs, blocks }) {
  const B = newBatch(), S = 0.62, bone = (p, u, l, tilt, w) => put(B, femur(), frame(p, UP, [-u[0], 0, -u[2]], [w, l, w], tilt), (x, y) => (Math.abs(y) > 0.72 ? BONE2 : BONE));
  for (const { p, out, R, run } of edgeSpots(runs, { every: S, jitter: 0.03, chance: 1, ends: 0.1, max: 280 })) { if (run.drop < 0.62) continue; const q = step(p, [out, -OVER - 0.02]), u = beside(out); q[1] = run.lip - 0.3; skull(B, q, u, 0.29 + 0.02 * R(), R); } // a full row under the lip
  for (const { p, out, R, run } of edgeSpots(runs, { every: S * 2, jitter: 0.02, chance: 1, ends: 0.55, max: 140 })) { if (run.drop < 1.05) continue; const q = step(p, [out, -OVER + 0.02]); q[1] = run.lip - 0.72; bone(q, beside(out), 0.6, (R() - 0.5) * 0.1, 0.62); } // resting on a rail of long bones
  for (const { p, u, n, r, R } of wallSpots(blocks, { cell: [2.1, 1.7], chance: 0.8, r: [0.4, 0.74], top: 1.4, foot: 0.04, max: 18 })) { const k = r * 0.46, a = R() < 0.6; // a heap: three skulls, or crossed bones behind one
    if (a) for (const [x, y] of [[-0.5, -0.45], [0.5, -0.45], [0, 0.38]]) skull(B, step(p, [u, x * k * 2], [UP, y * k * 2], [n, -0.04]), u, k * (0.95 + 0.1 * R()), R); else { for (const t of [-0.62, 0.62]) bone(step(p, [n, 0.03]), u, r * 0.95, t, r * 0.95); skull(B, step(p, [n, 0.1]), u, r * 0.56, R); } }
  return batchMesh(B);
}
export default {
  id: 'hellBone', label: 'Hell: boneyard', words: { cover: 'Bones', earth: 'Earth' }, design: { cover: FLOOR, earth: { v1: DARK, v2: EARTH } },
  shape: { overhang: OVER, capT: 0.42, capR: 0.36, capBevel: 0.17, bodyR: 0.22, bodyBevel: 0.13 }, lipShade: 0.72, sideTop: 1.1, sideBottom: 0.78, blades: false, curved: {},
  cover: { paint: flatPaint(FLOOR), patch: 7, tint: { warm: [1.03, 1, 0.95], cool: [0.95, 0.92, 1], soft: [0.2, 0.8] }, material: { paint: overlay('helltrodden', trodden, 9, FLOOR, 'ground', 0.97), finish: infernal({ warm: 0.6, hot: false }) } },
  sides: { tint: { warm: [1.1, 1, 0.98], cool: [0.86, 0.9, 1.04], freq: [1 / 6, 1 / 3, 1 / 6] }, glow: '#241433', material: { finish: infernal({ warm: 0.5, hot: false }) } },
  vary: { label: 'Bones',
    v2: { label: 'Ribs', sides: wallFor('v2', EARTH, overlay('hellbruise', bruise(EARTH, 511), 8, EARTH, 'wall')), ...onLand(ribs) },
    v1: { label: 'Skulls', sides: wallFor('v1', DARK, overlay('hellbruise2', bruise(DARK, 521), 8, DARK, 'wall')), ...onLand(skulls) } },
};
