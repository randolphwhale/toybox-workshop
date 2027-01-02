// Fishing Rod: a fat toy rod. A teal grip with a round butt, a big sunny reel with a red knob at the side of it, and a pole in two
// colours that tapers to a round red ring at its tip. Weapon space: the middle of the fist is the origin, the pole runs up +Y and leans a
// little to +Z. The reel hangs under it, at -Z. One draw call for the pole (it bends), one for the crank (it turns).
import { Model, THREE, V3, ball, clamp, lathe, mix, tube, TAU } from '../worldkit.js';
import { shine, WHITE } from '../world/_plain.js';
const DESIGN = { pole: '#ff9d0a', grip: '#0aa08f', reel: '#fbe3b4', knob: '#ee2f22' };
export const LONG = 1.5, HAND = -0.2; // of the whole rod from the fist; where the grip ends under it
export const palette = [{ key: 'pole', label: 'Pole', design: DESIGN.pole }, { key: 'grip', label: 'Grip', design: DESIGN.grip }, { key: 'reel', label: 'Reel', design: DESIGN.reel }, { key: 'knob', label: 'Float and knob', design: DESIGN.knob }];
const colours = (o) => ({ ...DESIGN, ...Object.fromEntries(Object.entries(o?.palette || {}).filter(([, v]) => v)) });
const darker = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const CRANK = [0.115, 0.32, -0.15]; // where the crank turns
export function weapon(opts = {}) {
  const c = colours(opts), m = new Model(), toy = shine(WHITE, { glow: 0, reflect: 0.02 }), rod = m.node('rod'), o = { in: rod, ao: false };
  m.add(lathe([[0, HAND], [0.066, HAND + 0.01], [0.07, HAND + 0.06], [0.045, HAND + 0.1], [0.045, 0.1], [0.066, 0.13], [0.066, 0.17], [0, 0.175]], { seg: 8, steps: 1, fillet: 0.008 }), toy, { ...o, tone: c.grip });
  const r = (v) => mix(0.046, 0.019, v), part = (a, b, tone, rings) => m.add(tube([[0, a, 0], [0, (a + b) / 2, 0], [0, b, 0]], (v) => r(mix(a, b, v) / LONG), undefined, { seg: 5, rings }), toy, { ...o, tone });
  part(0.14, 0.98, c.pole, 5); part(0.96, LONG, '#fff4dc', 4);
  for (const y of [0.6, 0.98]) m.add(lathe([[0, 0], [r(y / LONG) + 0.016, 0.0], [r(y / LONG) + 0.016, 0.07], [0, 0.07]], { seg: 6, steps: 1, fillet: 0.01 }), toy, { ...o, tone: c.knob, p: [0, y - 0.025, 0] });
  for (const y of [0.6, 0.98]) m.add(new THREE.TorusGeometry(0.036, 0.013, 3, 6), toy, { ...o, tone: c.reel, p: [0, y + 0.01, -0.075], r: [Math.PI / 2, 0, 0] });
  m.add(new THREE.TorusGeometry(0.046, 0.02, 4, 8), toy, { ...o, tone: c.knob, p: [0, LONG + 0.03, 0] });
  // the reel: a fat drum across the pole
  const drum = (x, w, R, tone) => m.add(lathe([[0, -w / 2], [R, -w / 2], [R, w / 2], [0, w / 2]], { seg: 10, steps: 1, fillet: 0.014 }), toy, { ...o, tone, p: [x, CRANK[1], CRANK[2]], r: [0, 0, Math.PI / 2] });
  drum(-0.062, 0.04, 0.14, c.reel); drum(0.062, 0.04, 0.14, c.reel); drum(0, 0.09, 0.1, darker(c.pole, 0.86));
  m.add(lathe([[0, 0], [0.028, 0], [0.028, 0.1], [0, 0.1]], { seg: 6, steps: 1, fillet: 0.004 }), toy, { ...o, tone: c.reel, p: [0, CRANK[1], -0.09], r: [Math.PI / 2, 0, 0] });
  const crank = m.node('crank', CRANK, rod), k = { in: crank, ao: false };
  m.add(lathe([[0, -0.012], [0.034, -0.012], [0.034, 0.012], [0, 0.012]], { seg: 6, steps: 1, fillet: 0.004 }), toy, { ...k, tone: c.knob, r: [0, 0, Math.PI / 2] });
  m.add(tube([[0, 0, 0], [0, 0.06, 0], [0, 0.12, 0]], 0.017, undefined, { seg: 5, rings: 2 }), toy, { ...k, tone: c.reel });
  m.add(ball(0.045, 7, 5), toy, { ...k, tone: c.knob, p: [0.035, 0.125, 0] });
  const tip = m.node('rodTip', [0, LONG + 0.03, 0], rod); tip.userData.node = true;
  return m.done({ ao: 0, ground: false });
}
// bends the pole: k how much (0 to 1), towards x, z in the rod's own space. The geometry must be this rod's own
const _p = V3();
export function bend(root, k, x = 0, z = 1) {
  const rod = root.getObjectByName('rod'), tip = root.getObjectByName('rodTip'), body = rod?.children.find((q) => q.isMesh), g = body?.geometry; if (!g) return;
  const was = (root.userData.straight ||= { p: g.attributes.position.array.slice(), k: 0, x: 0, z: 1 }); if (Math.abs(k - was.k) < 0.004 && (k < 0.01 || Math.abs(x - was.x) + Math.abs(z - was.z) < 0.02)) return; Object.assign(was, { k, x, z });
  const P = g.attributes.position, at = (y) => clamp((y - 0.2) / (LONG - 0.2), 0, 1.03), lean = (h) => k * h * h * 0.62, sink = (h) => k * k * h * h * h * 0.3;
  for (let i = 0; i < P.count; i++) { _p.fromArray(was.p, i * 3); const h = at(_p.y), s = lean(h); P.setXYZ(i, _p.x + x * s, _p.y - sink(h), _p.z + z * s); } P.needsUpdate = true;
  const h = at(LONG + 0.03); tip.position.set(x * lean(h), LONG + 0.03 - sink(h), z * lean(h));
}
// the float: a round cap in two colours on a short stick. Its water line at the origin, +Y out of the water
export function float(opts = {}) {
  const c = colours(opts), m = new Model(), toy = shine(WHITE, { glow: 0.12 }), o = { ao: false }, half = (a, b) => Array.from({ length: 6 }, (_, i) => { const q = mix(a, b, i / 5); return [Math.cos(q) * 0.13, Math.sin(q) * 0.13]; });
  m.add(lathe(half(-Math.PI / 2, 0), { seg: 12, steps: 1, fillet: 0.001 }), toy, { ...o, tone: '#fff8e8', p: [0, 0.03, 0] }); m.add(lathe(half(0, Math.PI / 2), { seg: 12, steps: 1, fillet: 0.001 }), toy, { ...o, tone: c.knob, p: [0, 0.03, 0] });
  m.add(lathe([[0, 0.13], [0.03, 0.13], [0.024, 0.28], [0, 0.29]], { seg: 7, steps: 1, fillet: 0.008 }), toy, { ...o, tone: c.reel }); return m.done({ ao: 0, ground: false });
}
// lying in the field: leaning, turning round its middle
export function field(opts = {}) {
  const root = new THREE.Group(), at = new THREE.Group(), w = weapon(opts); at.name = 'float'; at.position.y = 0.72; w.rotation.set(0, 0, -0.62); w.position.set(-0.36, -0.5, 0); w.scale.setScalar(0.92); at.add(w); root.add(at); return root;
}
export default {
  id: 'gear_fishing_rod', label: 'Fishing Rod', family: 'Gear', size: [0.3, 1.8, 0.3],
  variants: [{ label: 'Held', opts: {} }, { label: 'Bent', opts: { bent: 1 } }, { label: 'In the field', opts: { lying: 1 } }, { label: 'Float', opts: { bob: 1 } }],
  build(o = {}) { if (o.bob) return float(o); if (o.lying) return field(o); const w = weapon(o); if (o.bent) bend(w, 1, 0, 1); return w; },
};
