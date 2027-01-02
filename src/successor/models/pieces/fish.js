// A fish: one plump toy body with a big eye and a soft tail. Three builds, two colours. Nose +Z, the middle of its body at the origin, about a metre long.
// It lies under clear water most of the time, so it is read by its outline and by where the light belly meets the back.
import { Model, THREE, V3, ball, clamp, mix, skinGrid, smooth, sstep, TAU } from '../worldkit.js';
import { shine, WHITE, INK } from '../world/_plain.js';
export const BUILDS = { round: { w: 0.19, h: 0.27, l: 0.86, fat: 0.62 }, long: { w: 0.115, h: 0.135, l: 1.24, fat: 0.6 }, flat: { w: 0.36, h: 0.1, l: 0.9, fat: 0.6 } };
export const COLOURS = { back: '#ff8a2a', belly: '#fff3da' };
// how wide the body is, k from the root of the tail (0) to the nose (1)
const girth = (k, fat) => Math.max(0.001, k < fat ? mix(0.24, 1, Math.sin(k / fat * Math.PI / 2) ** 1.15) : Math.sqrt(Math.max(0, 1 - ((k - fat) / (1 - fat)) ** 2.3)));
// a fin: a rounded leaf, thick in its middle and thin at the rim, standing up from the origin. Points are [along Z, up]
function leaf(pts, thick) {
  const R = new THREE.CatmullRomCurve3(pts.map(([z, y]) => V3(0, y, z)), true, 'catmullrom', 0.5).getPoints(Math.round(pts.length * 2.2)).slice(0, -1), m = R.reduce((a, p) => a.add(p), V3()).multiplyScalar(1 / R.length), P = [];
  let area = 0; R.forEach((p, i) => { const q = R[(i + 1) % R.length]; area += p.z * q.y - q.z * p.y; }); if (area < 0) R.reverse();
  R.forEach((p, i) => { const q = R[(i + 1) % R.length]; for (const s of [-1, 1]) for (const v of s < 0 ? [p, q] : [q, p]) P.push(v.x, v.y, v.z, ...(v === (s < 0 ? q : p) ? [s * thick, m.y, m.z] : [])); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return smooth(g, -1);
}
export default {
  id: 'fish', label: 'Fish', family: 'Water', size: [0.5, 0.6, 1.3],
  variants: [{ label: 'Round', opts: { kind: 'round' } }, { label: 'Long', opts: { kind: 'long', back: '#3f8fe8', belly: '#eaf6ff' } }, { label: 'Flat', opts: { kind: 'flat', back: '#8a6ae0', belly: '#f4ecff' } }],
  build({ kind = 'round', back = COLOURS.back, belly = COLOURS.belly } = {}) {
    const B = BUILDS[kind] || BUILDS.round, m = new Model(), toy = shine(WHITE, { glow: 0 }), b = new THREE.Color(back), c = new THREE.Color(belly), body = m.node('body'), root = -B.l * 0.36, nose = B.l * 0.46, o = { ao: false, in: body };
    const g = skinGrid(12, 8, (u, v) => { const k = v ** 0.9, r = girth(k, B.fat), a = u * TAU; return V3(Math.cos(a) * B.w * r, Math.sin(a) * B.h * r * (Math.sin(a) < 0 ? 0.92 : 1), mix(root, nose, k)); }, { capA: true, uvm: false });
    const P = g.attributes.position, col = new Float32Array(P.count * 3), q = new THREE.Color(); for (let i = 0; i < P.count; i++) { q.copy(c).lerp(b, sstep(-0.42, -0.12, P.getY(i) / B.h)); q.toArray(col, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.add(g, toy, o);
    const fin = '#' + b.clone().multiplyScalar(0.78).getHexString(), T = 0.035;
    m.add(leaf([[-0.16, -0.03], [-0.1, 0.13], [0.06, 0.15], [0.2, -0.03]], T), toy, { ...o, tone: fin, p: [0, B.h * 0.93, 0.02] }); // on its back
    const at = kind === 'flat' ? 0.62 : 0.5; for (const s of [-1, 1]) m.add(leaf([[0.07, 0], [-0.02, 0.17], [-0.15, 0.19], [-0.09, 0]], T), toy, { ...o, tone: fin, p: [s * B.w * 0.82, -B.h * 0.25, B.l * 0.12], r: [0, 0, -s * (kind === 'flat' ? 1.45 : 2.05)], s: kind === 'flat' ? 1.5 : 1 });
    const ez = mix(root, nose, 0.8), er = clamp(Math.min(B.w * 0.42, 0.085), 0.055, 0.085), ew = girth(0.8 ** (1 / 0.9), B.fat) * B.w * at * 1.55; for (const s of [-1, 1]) { const flat = kind === 'flat', p = flat ? [s * B.w * 0.36, B.h * 0.72, ez] : [s * ew, B.h * 0.24, ez]; m.add(ball(er, 7, 5), toy, { ...o, tone: WHITE, p }); m.add(ball(er * 0.66, 6, 4), toy, { ...o, tone: INK, p: flat ? [p[0], p[1] + er * 0.5, p[2] + er * 0.3] : [p[0] + s * er * 0.5, p[1], p[2] + er * 0.22] }); }
    const tail = m.node('tail', [0, 0, root + 0.02]), k = B.l / 0.9, tf = leaf([[0.05, 0], [-0.12, 0.2], [-0.32, 0.27], [-0.25, 0], [-0.32, -0.27], [-0.12, -0.2], [0.05, 0]], T); if (kind === 'flat') tf.rotateZ(Math.PI / 2); m.add(tf, toy, { ao: false, in: tail, tone: fin, s: kind === 'long' ? 0.72 : 0.84 * k });
    return m.done({ ao: 0, ground: false });
  },
  // t: seconds; go: how hard it swims, 0 to 1
  animate(g, t, { go = 0.3, phase = 0 } = {}) { const a = Math.sin(t * (3 + go * 15) + phase), b = g.getObjectByName('body'), c = g.getObjectByName('tail'); if (b) b.rotation.y = a * (0.05 + go * 0.09); if (c) c.rotation.y = -Math.sin(t * (3 + go * 15) + phase - 0.9) * (0.28 + go * 0.4); },
};
