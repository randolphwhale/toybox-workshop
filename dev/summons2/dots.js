// The seven creatures that took over from borrowed overworld enemies. Their mark, and every Sum Mon's: plain dot eyes, set straight on the skin.
import * as THREE from 'three';
import * as K from '../../src/successor/models/kit.js';
import { INK, me, jo, rig, curve, horn, leaf, wrap } from './creatures.js';
const { V3, TAU } = K, { sin, cos, abs, max, min, PI } = Math, ray = new THREE.Raycaster();
// where a line from straight ahead meets the skin, and which way the skin faces there
function skin(R, mesh, x, y, lift = 0) { R.root.updateMatrixWorld(true); ray.set(V3(x, y, 4), V3(0, 0, -1)); const h = ray.intersectObjects([].concat(mesh), false)[0]; if (!h) throw new Error('no skin at ' + [x, y]); const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.z < 0) n.negate(); return { p: h.point.addScaledVector(n, lift), n }; }
const stick = (R, on, mesh, x, y, ...kids) => { const { p, n } = skin(R, mesh, x, y), g = jo(on, on.worldToLocal(p.clone()).toArray(), ...kids); g.quaternion.setFromUnitVectors(V3(0, 0, 1), n); return g; };
export function dots(R, on, mesh, dx, y, w, h, { cx = 0, ink = INK, spark = true, lift = 0 } = {}) {
  for (const s of [-1, 1]) { const g = stick(R, on, mesh, cx + s * dx, y, me(K.ball(w, h, w * (lift ? 0.3 : 0.45)), ink)); if (lift) g.translateZ(lift); if (spark) g.add(me(K.ball(w * 0.36, h * 0.27, w * 0.14), K.glow('#ffffff'), [w * 0.12, h * 0.45, w * (lift ? 0.24 : 0.36)])); R.J.lids.push(g); }
}
export const mouth = (R, on, mesh, pts, r = 0.014, c = INK, lift = 0.003) => on.add(curve(pts.map(([x, y]) => on.worldToLocal(skin(R, mesh, x, y, lift).p).toArray()), r, c));
export const blush = (R, on, mesh, dx, y, w, c, lift = 0) => { for (const s of [-1, 1]) stick(R, on, mesh, s * dx, y, me(K.ball(w, w * 0.6, w * 0.16), c)).translateZ(lift); };
const vc = (o = {}) => K.mat('#ffffff', { ...o, vertexColors: true }), C3 = (c) => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
const both = (f) => { for (const s of [-1, 1]) f(s, s < 0 ? 'L' : 'R'); };

// ---------- a rhino that is also a kettle. The spout is its horn, and it goes when it boils
const kettle = () => {
  const R = rig(), { body } = R.J, C = '#e23f33', D = '#a82430', M = '#ffe9c8', G = '#ffc23d', F = '#3b2a3a'; for (const z of [0.3, -0.56]) body.add(me(K.ball(0.06), G, [0, 0.56, z * 0.98]));
  const pot = me(K.gradY(K.loft([[0.13, 0.27, 0.32], [0.18, 0.4, 0.47], [0.32, 0.47, 0.55], [0.48, 0.44, 0.51], [0.62, 0.33, 0.39], [0.69, 0.24, 0.29], [0.7, 0.2, 0.24]], { seg: 34, rings: 22 }), 0.12, 0.5, '#b92a33', C), vc({ finish: 'gloss', env: 0.08 }), [0, 0, -0.12]); body.add(pot);
  const lid = jo(body, [0, 0.69, -0.12]); R.J.lid = lid; lid.add(me(K.loft([[-0.02, 0.265, 0.315], [0.025, 0.275, 0.325], [0.05, 0.25, 0.3], [0.1, 0.17, 0.2], [0.125, 0.05, 0.06]], { seg: 28, rings: 10 }), M), me(K.ball(0.062, 0.055, 0.062), G, [0, 0.165, 0]), me(K.loft([[0.1, 0.04, 0.04], [0.14, 0.03, 0.03]], { seg: 12, rings: 3 }), G));
  // carrying handle, over the back from shoulder to rump
  body.add(me(K.tube([V3(0, 0.55, 0.3), V3(0, 0.86, 0.28), V3(0, 1.04, 0.08), V3(0, 1.06, -0.28), V3(0, 0.9, -0.52), V3(0, 0.55, -0.56)], 0.035, 0.035, { seg: 10, rings: 26 }), F), me(K.tube([V3(0, 1.045, 0.08), V3(0, 1.08, -0.1), V3(0, 1.06, -0.28)], 0.062, 0.055, { seg: 12, rings: 12 }), G));
  const head = jo(body, [0, 0.42, 0.44]); R.J.head = head;
  const face = me(K.loft([[-0.12, 0.22, 0.2, 0], [0, 0.29, 0.26], [0.14, 0.27, 0.245, 0], [0.27, 0.235, 0.2, 0.02], [0.35, 0.17, 0.14, 0.03], [0.39, 0.05, 0.04, 0.03]], { seg: 30, rings: 18 }), C, [0, 0, 0], [PI / 2, 0, 0]); head.add(face);
  head.add(me(K.loft([[0.2, 0.2, 0.15, 0.05], [0.225, 0.255, 0.2, 0.05], [0.3, 0.262, 0.205, 0.05], [0.39, 0.22, 0.165, 0.05], [0.44, 0.1, 0.08, 0.05], [0.45, 0.01, 0.01, 0.05]], { seg: 30, rings: 18 }), M, [0, 0, 0], [PI / 2, 0, 0]));
  both((s) => head.add(me(K.ball(0.02, 0.028, 0.012), F, [s * 0.085, -0.035, 0.44], [0, s * 0.3, 0])));
  // spout
  head.add(me(K.tube([V3(0, 0.04, 0.3), V3(0, 0.2, 0.36), V3(0, 0.34, 0.41), V3(0, 0.47, 0.5)], (v) => 0.1 - 0.052 * v + 0.024 * K.sstep(0.85, 1, v), (v) => 0.1 - 0.052 * v + 0.024 * K.sstep(0.85, 1, v), { seg: 16, rings: 20 }), G), me(K.ball(0.052, 0.018, 0.052), F, [0, 0.472, 0.502], [0.6, 0, 0]));
  dots(R, head, face, 0.17, 0.56, 0.036, 0.056);
  both((s) => { const e = jo(head, [s * 0.21, 0.19, 0]); e.add(me(K.loft([[0, 0.05, 0.03], [0.07, 0.07, 0.03], [0.15, 0.04, 0.02], [0.18, 0.008, 0.008]], { seg: 12, rings: 8 }), D, [0, 0, 0], [-0.15, 0, -s * 0.55])); });
  const puff = R.J.puff = jo(head, [0, 0.56, 0.56]); for (const [x, y, z, r] of [[0, 0, 0, 0.07], [0.06, 0.09, 0.01, 0.09], [-0.05, 0.14, -0.02, 0.075]]) puff.add(me(K.ball(r), '#ffffff', [x, y, z]));
  for (const [x, z, k] of [[-1, 0.2, 'footL'], [1, 0.2, 'footR'], [-1, -0.42, 'backL'], [1, -0.42, 'backR']]) { const f = jo(R.J.hop, [x * 0.25, 0, z]); f.add(me(K.loft([[0, 0.12, 0.125], [0.05, 0.13, 0.135], [0.07, 0.115, 0.12]], { seg: 16, rings: 5 }), F), me(K.loft([[0.06, 0.112, 0.117], [0.2, 0.125, 0.13], [0.28, 0.08, 0.08]], { seg: 16, rings: 6 }), D)); R.J[k] = f; }
  body.add(curve([[0, 0.34, -0.64], [0.02, 0.36, -0.74], [0.05, 0.3, -0.8]], 0.03, D)); return R;
};
// ---------- a volcano with enormous arms and a very small face
const chum = () => {
  const R = rig(), { body } = R.J, HOT = K.glow('#ff9a2e'), HOTTER = K.glow('#ffd65a');
  const g = K.loft([[0.12, 0.4, 0.38], [0.17, 0.54, 0.5], [0.3, 0.59, 0.54], [0.5, 0.54, 0.49], [0.74, 0.44, 0.405], [0.96, 0.35, 0.32], [1.12, 0.3, 0.28], [1.2, 0.29, 0.27], [1.22, 0.24, 0.225], [1.14, 0.2, 0.19]], { seg: 44, rings: 34, capB: false, f: (u, v) => 1 + 0.028 * sin(u * TAU * 7 + 1) * (1 - K.sstep(0.6, 0.9, v)) });
  const m = me(K.gradY(g, 0.15, 1.1, '#8c2b36', '#d8543c'), vc()); body.add(m, me(K.ball(0.215, 0.05, 0.2), HOTTER, [0, 1.155, 0]));
  // lava runs over the rim like a fringe
  for (const [a, l, w] of [[-0.95, 0.24, 0.07], [-0.22, 0.2, 0.085], [0.4, 0.13, 0.075], [1.0, 0.16, 0.08], [2.2, 0.34, 0.09], [3.2, 0.2, 0.08], [4.2, 0.3, 0.085]]) { const at = (y, r) => V3(sin(a) * r, y, cos(a) * r * 0.93), rr = (y) => K.mix(0.29, 0.46, K.clamp((1.2 - y) / 0.46, 0, 1)) + 0.006; body.add(me(K.tube([at(1.17, 0.215), at(1.225, 0.262), at(1.16, rr(1.16)), at(1.18 - l * 0.6, rr(1.18 - l * 0.6)), at(1.18 - l, rr(1.18 - l))], (v) => w * (0.9 - 0.25 * sin(v * PI)) , (v) => 0.03 + 0.012 * v, { seg: 12, rings: 18, up: V3(sin(a), 0.3, cos(a)) }), HOT)); const e = at(1.18 - l, rr(1.18 - l) - 0.006); body.add(me(K.ball(w * 1.08, w * 1.25, 0.05), HOT, e.toArray(), [0, a, 0])); } body.add(me(K.ring(1.195, 0.275, 0.256, 0.07, 0.075), HOT));
  dots(R, body, m, 0.17, 0.77, 0.036, 0.055); mouth(R, body, m, [[-0.07, 0.69], [-0.035, 0.665], [0, 0.657], [0.035, 0.665], [0.07, 0.69]], 0.014);
  both((s, k) => { const a = jo(body, [s * 0.47, 0.8, 0.06]); a.add(me(K.gradY(K.loft([[-0.62, 0.08, 0.08, 0.04], [-0.57, 0.2, 0.2, 0.05], [-0.42, 0.24, 0.235, 0.05], [-0.27, 0.18, 0.18, 0.02], [-0.12, 0.13, 0.135], [0.02, 0.14, 0.14], [0.1, 0.06, 0.06]], { seg: 22, rings: 18 }), -0.6, -0.1, '#5e1f30', '#b93f38'), vc(), [0, 0, 0], [0, 0, s * 0.62])); for (let i = 0; i < 3; i++) a.add(me(K.ball(0.075, 0.066, 0.05), '#f2793a', [s * (0.2 + i * 0.115), -0.47 + i * 0.075, 0.262 - abs(i - 1) * 0.02])); R.J['arm' + k] = a;
    const f = jo(R.J.hop, [s * 0.28, 0, 0.1]); f.add(me(K.loft([[0, 0.18, 0.2, 0.04], [0.06, 0.2, 0.22, 0.04], [0.15, 0.17, 0.17], [0.24, 0.1, 0.1]], { seg: 18, rings: 8 }), '#6b2230')); R.J['foot' + k] = f; });
  const puff = R.J.puff = jo(body, [0, 1.36, 0]); for (const [x, y, z, r] of [[0, 0, 0, 0.13], [0.12, 0.08, 0, 0.12], [-0.12, 0.07, 0.02, 0.1], [0.01, 0.16, 0, 0.12]]) puff.add(me(K.ball(r, r * 0.88, r), '#fff3e6', [x, y, z])); return R;
};
// ---------- a watermelon in low spirits. Its eyes are two of its own pips
const melon = () => {
  const R = rig(), { body } = R.J, a = C3('#2f8f45'), b = C3('#9bdc6a');
  const prof = [[0.1, 0.16, 0.16], [0.14, 0.34, 0.33], [0.3, 0.475, 0.45], [0.5, 0.5, 0.475], [0.7, 0.44, 0.42], [0.86, 0.29, 0.28], [0.93, 0.13, 0.13], [0.925, 0.02, 0.02]];
  const cutZ = 0.355, shape = K.loft(prof, { seg: 90, rings: 44 }); K.lumpy(shape, (v) => { v.z = min(v.z, cutZ); });
  const m = me(K.tint(shape, (x, y, z) => { if (z > cutZ - 0.004) return C3('#dff3bd'); const w = sin(Math.atan2(x, z) * 9 + 0.55 * sin(y * 21)); return w > 0.25 ? a : w > 0 ? a.map((q, i) => K.mix(b[i], q, w * 4)) : b; }), vc({ finish: 'satin' })); body.add(m);
  // the cut: white rind, then flesh
  const cut = (k, z, c, d) => me(K.loft([[0, 0.31 * k, 0.3 * k], [d, 0.31 * k, 0.3 * k], [d + 0.01, 0.3 * k, 0.29 * k], [d + 0.022, 0.16 * k, 0.155 * k], [d + 0.024, 0.02, 0.02]], { seg: 34, rings: 14 }), c, [0, 0.515, z], [PI / 2, 0, 0]);
  body.add(cut(1, 0.34, '#f0f9d8', 0.02)); const flesh = cut(0.89, 0.345, '#ff6f78', 0.03); body.add(flesh);
  dots(R, body, flesh, 0.125, 0.52, 0.034, 0.055, { spark: false }); for (const [x, y, r] of [[-0.21, 0.4, 0.5], [0.2, 0.36, -0.5], [0.02, 0.69, 0]]) { stick(R, body, flesh, x, y, me(K.ball(0.015, 0.026, 0.01), '#7d2140', [0, 0, 0], [0, 0, r])); }
  // lips pursed to shoot
  const x = R.J.lips = stick(R, body, flesh, 0, 0.415); x.add(me(new THREE.TorusGeometry(0.036, 0.023, 10, 20), '#d63e58', [0, 0, 0.012]), me(K.ball(0.032, 0.032, 0.01), '#5a1430', [0, 0, 0.008]));
  // brows lifted in the middle: a sigh
  both((s) => { const e = stick(R, body, flesh, s * 0.125, 0.615); e.add(curve([[-0.045, -s * 0.018, 0.008], [0, 0.004, 0.012], [0.045, s * 0.018, 0.008]].map(([px, py, pz]) => [px, -py * -1 * -1, pz]), 0.011, '#7d2140')); });
  const top = R.J.x = jo(body, [0, 0.9, 0]); top.add(curve([[0, -0.02, 0], [0.02, 0.1, 0.01], [0.1, 0.17, 0.04], [0.21, 0.13, 0.1], [0.25, 0.02, 0.13]], 0.026, '#4d8b34'), me(leaf(0.3, 0.12), '#5cbd4c', [0.03, 0.09, 0], [0.35, 0.3, 1.25]), me(leaf(0.17, 0.08), '#7ed35c', [0.24, 0.05, 0.13], [0.2, 0, -2.7]));
  both((s, k) => { const a = jo(body, [s * 0.44, 0.42, 0.12]); a.add(me(leaf(0.3, 0.095), '#4faf48', [0, 0, 0], [-0.25, 0, -s * 2.55])); R.J['arm' + k] = a; const f = jo(R.J.hop, [s * 0.19, 0, 0.1]); f.add(me(K.loft([[0, 0.12, 0.16, 0.03], [0.05, 0.13, 0.17, 0.03], [0.13, 0.09, 0.1], [0.2, 0.05, 0.05]], { seg: 16, rings: 8 }), '#4d8b34')); R.J['foot' + k] = f; });
  return R;
};
// ---------- two standing stones and a lid: a shelter that walks
const dolmoss = () => {
  const R = rig(), { body } = R.J, S = '#aebb9b', D = '#7f9279', G = '#58b947', L = '#8ad75c';
  const rough = (g, k, p = 0) => K.lumpy(g, (v) => { const q = 1 + k * sin(v.x * 7 + p) * cos(v.z * 8 + v.y * 6 + p); v.multiplyScalar(q); });
  const cap = me(rough(K.gradY(K.rbox(1.24, 0.42, 0.74, 0.15, 5), -0.2, 0.1, D, S), 0.025), vc(), [0, 0.75, 0]); body.add(cap);
  // moss laid over the top, hanging lower in places
  const n = 96, moss = K.loft([[-0.02, 0.6, 0.355], [0.03, 0.655, 0.405], [0.13, 0.64, 0.395], [0.2, 0.5, 0.3], [0.245, 0.22, 0.14], [0.25, 0.02, 0.02]], { seg: n, rings: 16, f: () => 1 }); K.lumpy(moss, (v) => { const a = Math.atan2(v.x, v.z), e = 1 - K.sstep(0, 0.13, v.y), sq = 1 / Math.pow(Math.pow(abs(sin(a)), 4) + Math.pow(abs(cos(a)), 4), 0.25); v.x *= K.mix(1, sq, 0.62); v.z *= K.mix(1, sq, 0.62); v.y -= e * (0.05 + 0.055 * cos(a * 6) + 0.012 * sin(a * 2)); v.y += 0.018 * sin(v.x * 11) * cos(v.z * 10); });
  body.add(me(K.gradY(moss, -0.08, 0.2, G, L), vc(), [0, 0.84, 0]));
  dots(R, body, cap, 0.2, 0.7, 0.04, 0.06); mouth(R, body, cap, [[-0.06, 0.645], [-0.03, 0.63], [0.03, 0.63], [0.06, 0.645]], 0.013);
  const x = R.J.x = jo(body, [0.3, 1.06, 0.04]); x.add(curve([[0, -0.03, 0], [0.01, 0.09, 0], [0.03, 0.17, 0.01]], 0.014, '#3f9a3c')); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; x.add(me(K.ball(0.042, 0.042, 0.018), '#ffffff', [0.03 + sin(a) * 0.05, 0.19 + cos(a) * 0.05, 0.02])); } x.add(me(K.ball(0.032, 0.032, 0.024), '#ffd34d', [0.03, 0.19, 0.03]));
  both((s, k) => { const f = jo(R.J.hop, [s * 0.4, 0, 0]); f.add(me(rough(K.gradY(K.loft([[0, 0.17, 0.25], [0.04, 0.2, 0.28], [0.3, 0.17, 0.25], [0.56, 0.155, 0.23], [0.62, 0.12, 0.2]], { seg: 22, rings: 12 }), 0, 0.5, '#66705f', D), 0.03, s), vc()), me(K.ball(0.09, 0.045, 0.05), G, [s * 0.05, 0.05, 0.255])); R.J['foot' + k] = f; });
  const sp = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU * 2.1, q = 0.012 + 0.0068 * i * 0.5; sp.push([cos(a) * q, sin(a) * q, 0.004]); } const leg = R.J.footR.children[0], st = skin(R, leg, 0.4, 0.33), sg = jo(R.J.footR, R.J.footR.worldToLocal(st.p.clone()).toArray()); sg.quaternion.setFromUnitVectors(V3(0, 0, 1), st.n); sg.add(me(K.tube(sp.map((q) => V3(...q)), 0.011, 0.011, { seg: 6, rings: 60 }), '#5d6e58'));
  R.J.stiff = 0.35; return R;
};
// ---------- an otter that lives in its swimming ring
const bobber = () => {
  const R = rig(), { body } = R.J, F = '#4a7fc0', D = '#335f9c', M = '#f3ead8';
  const m = me(K.gradY(K.loft([[0.12, 0.17, 0.17], [0.18, 0.27, 0.26], [0.36, 0.3, 0.29], [0.55, 0.26, 0.25], [0.72, 0.245, 0.24], [0.84, 0.31, 0.275], [0.94, 0.345, 0.3], [1.04, 0.31, 0.275], [1.11, 0.18, 0.17], [1.125, 0.02, 0.02]], { seg: 30, rings: 26 }), 0.15, 0.7, D, F), vc()); body.add(m);
  const muz = me(K.ball(0.235, 0.115, 0.13, 28), M, [0, 0.88, 0.215]); body.add(muz, me(K.ball(0.19, 0.17, 0.1), M, [0, 0.57, 0.17]));
  body.add(me(K.ball(0.06, 0.036, 0.035), INK, [0, 0.945, 0.325])); dots(R, body, m, 0.165, 0.99, 0.03, 0.045); mouth(R, body, muz, [[-0.09, 0.878], [-0.07, 0.86], [-0.045, 0.853], [-0.02, 0.86], [0, 0.88], [0.02, 0.86], [0.045, 0.853], [0.07, 0.86], [0.09, 0.878]], 0.011);
  both((s) => { body.add(me(K.ball(0.055, 0.048, 0.035), D, [s * 0.315, 1.03, -0.03], [0, s * 0.3, -s * 0.5])); for (const q of [0, 1]) body.add(curve([[s * 0.19, 0.89 - q * 0.035, 0.27], [s * 0.3, 0.9 - q * 0.06, 0.27], [s * 0.39, 0.885 - q * 0.085, 0.24]], 0.007, '#ffffff')); });
  // the ring: eight stripes, and a valve
  const ring = R.J.ring = jo(body, [0, 0.36, 0]); ring.rotation.x = 0.06; for (let i = 0; i < 8; i++) { const t = new THREE.TorusGeometry(0.4, 0.145, 18, 8, TAU / 8); ring.add(me(t, K.mat(i % 2 ? '#ffffff' : '#ff6b57', { finish: 'gloss', env: 0.06 }), [0, 0, 0], [PI / 2, 0, i * TAU / 8 + TAU / 16])); }
  ring.add(me(K.loft([[0, 0.03, 0.03], [0.05, 0.026, 0.026], [0.07, 0.034, 0.034], [0.085, 0.02, 0.02]], { seg: 10, rings: 6 }), '#ffd34d', [-0.3, 0.12, -0.27], [-0.2, 0, 0.3]));
  body.add(me(K.loft([[0, 0.12, 0.1], [0.2, 0.11, 0.075], [0.42, 0.085, 0.05], [0.56, 0.02, 0.02]], { seg: 14, rings: 12 }), D, [0, 0.19, -0.18], [-1.85, 0, 0]));
  both((s, k) => { const a = jo(body, [s * 0.23, 0.65, 0.08]); a.add(me(K.tube([V3(0, 0, 0), V3(s * 0.09, -0.03, 0.09), V3(s * 0.1, -0.115, 0.22)], (v) => 0.06 + 0.012 * v, (v) => 0.06 + 0.012 * v, { seg: 12, rings: 12 }), D)); R.J['arm' + k] = a; const f = jo(R.J.hop, [s * 0.14, 0, 0.08]); f.add(me(K.loft([[0, 0.1, 0.15, 0.05], [0.04, 0.11, 0.16, 0.05], [0.1, 0.08, 0.1], [0.2, 0.07, 0.07]], { seg: 16, rings: 8 }), D)); R.J['foot' + k] = f; });
  return R;
};
// ---------- a kite out in a thunderstorm, with a key on its tail
const kite = () => {
  const R = rig(), { body } = R.J, Yl = '#ffd23e', O = '#ff9f2e', cy = 1.22, T = [0, 0.47], B = [0, -0.62], W = 0.44;
  const edge = [T, [W, 0], B, [-W, 0]]; const P = (a, k) => { const i = Math.floor(a * 4) % 4, f = a * 4 - Math.floor(a * 4), p = edge[i], q = edge[(i + 1) % 4], in_ = 1 - 0.07 * sin(PI * f); return [K.mix(p[0], q[0], f) * in_ * k, K.mix(p[1], q[1], f) * in_ * k]; };
  const panel = (i, c) => { const o = (() => { const pos = [], idx = [], n = 14; for (let r = 0; r <= n; r++) for (let j = 0; j <= n; j++) { const f = j / n, k = r / n, [x, y] = P((i + min(f, 0.9999)) / 4, k); pos.push(x, y, 0.13 * (1 - k * k) + 0.075 * sin(PI * f) * sin(PI * k)); } for (let r = 0; r < n; r++) for (let j = 0; j < n; j++) { const a = r * (n + 1) + j, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((v, q) => (q % 3 < 2 ? [v] : [])), 2)); g.setIndex(idx); g.computeVertexNormals(); return me(g, K.mat(c, { side: THREE.DoubleSide })); })(); o.receiveShadow = false; return o; };
  const s = jo(body, [0, cy, 0]); const sails = [Yl, O, O, Yl].map((c, i) => panel(i, c)); s.add(...sails);
  const rim = []; for (let i = 0; i < 40; i++) { const [x, y] = P(i / 40, 1); rim.push(V3(x, y, 0)); } s.add(me(K.tube(rim, 0.024, 0.024, { seg: 8, rings: 80, closed: true, up: V3(0, 0, 1) }), '#ffffff'));
  s.add(me(K.tube([V3(0, 0.5, -0.01), V3(0, 0.1, 0.05), V3(0, -0.64, -0.01)], 0.016, 0.016, { seg: 8, rings: 16 }), '#8a5a34'), me(K.tube([V3(-0.47, 0, -0.01), V3(0, 0, 0.05), V3(0.47, 0, -0.01)], 0.016, 0.016, { seg: 8, rings: 16 }), '#8a5a34'));
  dots(R, s, sails, 0.1, cy + 0.17, 0.034, 0.058, { lift: 0.013 }); mouth(R, s, sails, [[-0.055, cy + 0.095], [-0.03, cy + 0.072], [0.001, cy + 0.064], [0.03, cy + 0.072], [0.055, cy + 0.095]], 0.013, INK, 0.014); blush(R, s, sails, 0.175, cy + 0.095, 0.034, '#ff9a5a', 0.009);
  both((q, k) => { const a = jo(s, [q * W, 0, 0]); for (const r of [-0.5, 0.05, 0.6]) a.add(me(leaf(0.24, 0.045), r === 0.05 ? '#ffffff' : O, [0, 0, 0], [0, 0, -q * (PI / 2 + r)])); R.J['arm' + k] = a; });
  // tail: bows on a string, then the key
  R.J.tail = []; let j = jo(s, [0, -0.62, 0]); for (let i = 0; i < 4; i++) { R.J.tail.push(j); j.add(curve([[0, 0, 0], [0, -0.06, 0], [0, -0.12, 0]], 0.01, '#8a5a34')); if (i < 3) both((q) => j.add(me(K.loft([[0, 0.016, 0.016], [0.07, 0.05, 0.022], [0.115, 0.04, 0.016], [0.12, 0.01, 0.008]], { seg: 10, rings: 7 }), i % 2 ? O : '#ffffff', [0, -0.05, 0], [0, 0, -q * 1.57]))); if (i < 3) j = jo(j, [0, -0.12, 0]); }
  const mt = K.mat('#c98a2b', { finish: 'metal' }); j.add(me(new THREE.TorusGeometry(0.05, 0.018, 8, 18), mt, [0, -0.17, 0]), me(K.rbox(0.03, 0.16, 0.025, 0.008), mt, [0, -0.29, 0]), me(K.rbox(0.07, 0.028, 0.022, 0.006), mt, [0.035, -0.355, 0]), me(K.rbox(0.055, 0.028, 0.022, 0.006), mt, [0.03, -0.31, 0]));
  R.J.float = 0.07; return R;
};
// ---------- a lemon battery that wants you to do well
const lemon = () => {
  const R = rig(), { body } = R.J, Yl = '#ffdb3a', D = '#f2b01e', G = '#4fb548';
  const m = me(K.gradY(K.loft([[0.15, 0.03, 0.03], [0.17, 0.085, 0.085], [0.225, 0.13, 0.125], [0.29, 0.26, 0.25], [0.42, 0.375, 0.355], [0.58, 0.42, 0.4], [0.74, 0.38, 0.36], [0.875, 0.265, 0.25], [0.945, 0.13, 0.125], [1.02, 0.085, 0.085], [1.045, 0.02, 0.02]], { seg: 32, rings: 30 }), 0.2, 0.6, D, Yl), vc({ finish: 'satin' })); body.add(m);
  dots(R, body, m, 0.13, 0.62, 0.036, 0.062); blush(R, body, m, 0.22, 0.53, 0.044, '#ff9f45');
  const at = (x, y) => skin(R, m, x, y).p; const mo = K.extrude([[-0.075, 0.02], [0, 0.005], [0.075, 0.02], [0.05, -0.055], [0, -0.075], [-0.05, -0.055]], 0.03, { bevel: 0.008, curve: true }); body.add(me(mo, '#8a2f1d', [0, 0.535, at(0, 0.51).z - 0.008], [0.1, 0, 0]));
  // copper nail, zinc nail, and the spark between
  both((s) => { const c = K.mat(s < 0 ? '#d97a3c' : '#c3ccd8', { finish: 'metal' }), n = jo(body, [s * 0.17, 0.87, 0]); n.rotation.z = -s * 0.32; n.add(me(new THREE.CylinderGeometry(0.026, 0.026, 0.3, 12), c, [0, 0.1, 0]), me(K.loft([[0, 0.05, 0.05], [0.015, 0.075, 0.075], [0.035, 0.075, 0.075], [0.05, 0.05, 0.05]], { seg: 16, rings: 6 }), c, [0, 0.24, 0])); });
  const x = R.J.spark = jo(body, [0, 1.2, 0]); x.add(me(K.tube([V3(-0.2, -0.03, 0), V3(-0.09, 0.05, 0), V3(-0.03, -0.04, 0), V3(0.05, 0.06, 0), V3(0.1, -0.03, 0), V3(0.2, 0.0, 0)], 0.02, 0.02, { seg: 6, rings: 20 }), K.glow('#7fe9ff')));
  body.add(me(leaf(0.32, 0.12), G, [0.02, 1.0, -0.02], [-0.6, 0.5, -0.95]));
  both((s, k) => { const a = jo(body, [s * 0.36, 0.56, 0.06]); a.add(curve([[0, 0, 0], [s * 0.1, -0.05, 0.05], [s * 0.17, -0.12, 0.09]], 0.03, D)); for (let i = 0; i < 9; i++) { const y = 1 - (i + 0.5) / 4.5, q = i * 2.4, r = Math.sqrt(max(0, 1 - y * y)); const l = me(leaf(0.16, 0.055), i % 2 ? G : '#8bd957', [s * 0.19, -0.14, 0.11]); l.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(cos(q) * r, y, sin(q) * r)); a.add(l); } R.J['arm' + k] = a;
    const f = jo(R.J.hop, [s * 0.13, 0, 0.03]); f.add(me(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 10), D, [0, 0.17, 0]), me(K.loft([[0, 0.085, 0.125, 0.035], [0.035, 0.09, 0.13, 0.035], [0.08, 0.07, 0.085, 0.01], [0.105, 0.04, 0.045]], { seg: 16, rings: 8 }), G)); R.J['foot' + k] = f; });
  return R;
};
export const DOTS = Object.fromEntries(Object.entries({ kettle, chum, melon, dolmoss, bobber, kite, lemon }).map(([k, f]) => [k, wrap(k, f)]));
