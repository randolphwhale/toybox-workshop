import { Model, M, THREE, TAU, clamp, extrude, lathe, pillow, rbox, rng, sstep, tint, V3 } from '../worldkit.js';
import { crisp } from './_craft.js';
import { wood } from './_scenery_craft.js';
import { addFire, burn } from '../r3/_hazards_fire.js';
// A place to camp, out of three parts a maker can have or leave out: a sleeping bag, a small campfire (a ring of stones, three logs leaning
// together, and the game's own fire) and a tent. Alone, each stands in the middle; together, the tent goes over the bag, with the fire beside it.
// Nodes: `flame`.
const BLANKET = 0x3f74dc, LINEN = 0xfbf1df, STONE = 0xa9a69c, LOG = 0x8a5230, CANVAS = 0xf0b048;
const hex = (c, d) => new THREE.Color(c ?? d).getHex();
// a stone: a box with its corners cut, a little different each time
function stone(r, seed) { const R = rng(seed * 97 + 5), g = new THREE.DodecahedronGeometry(r, 0), P = g.attributes.position, by = new Map(); for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 1e3)).join(); if (!by.has(k)) by.set(k, 0.88 + R() * 0.2); const f = by.get(k); P.setXYZ(i, P.getX(i) * f * 1.12, Math.max(-r * 0.55, P.getY(i) * f * 0.86), P.getZ(i) * f); } g.computeVertexNormals(); return g; }
// a cloth of some thickness over f(u, v) -> [x, y, z]; its other side lies `thick` away along `away`, a direction or a function of u and v
function cloth(f, nu, nv, thick, away) {
  const p = [], uv = [], ix = [], at = (u, v, k) => { const q = f(u, v), d = typeof away === 'function' ? away(u, v) : away, L = Math.hypot(...d); return q.map((c, i) => c + (k ? d[i] / L * thick : 0)); };
  const c = f(0.5, 0.4), e = f(0.6, 0.4), b = f(0.5, 0.5), a = typeof away === 'function' ? away(0.5, 0.4) : away, turn = V3(...e).sub(V3(...c)).cross(V3(...b).sub(V3(...c))).dot(V3(...a)) > 0; // the near side looks away from the thickness
  const grid = (fn, n, m, way) => { const flip = way !== turn; const o = p.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { p.push(...fn(i / n, j / m)); uv.push(i / n, j / m); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; ix.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); } };
  grid((u, v) => at(u, v, 0), nu, nv, false); grid((u, v) => at(u, v, 1), nu, nv, true);
  grid((u, w) => at(u, 0, w), nu, 1, true); grid((u, w) => at(u, 1, w), nu, 1, false); grid((v, w) => at(0, v, w), nv, 1, false); grid((v, w) => at(1, v, w), nv, 1, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// where the parts stand
export const layout = ({ bag = true, fire = true, tent = false } = {}) => { const bed = bag || tent; return { bag, fire, tent, bx: bed && fire ? (tent ? -1 : -0.72) : 0, fx: bed ? (tent ? 0.98 : 0.72) : 0, bz: tent ? 0.3 : 0 }; };
const TENT = { w: 1.04, h: 1.72, z0: -1.4, z1: 1.2, t: 0.08 };

// the bag: narrow at the feet and round at the end, in padded rolls, open at the top with its lining folded down
function bagOn(m, { bx, bz }, b) {
  const shell = M(b, { rim: 0.12, glow: 0.06 }), dark = M(tint(b, -0.13), { rim: 0.1 }), linen = M(LINEN, { rim: 0.1, glow: 0.06 }), at = (x, y, z) => ({ p: [bx + x, y, bz + z] });
  const wide = (z) => { const k = (z + 0.45) / 1.47; return 0.47 - 0.11 * sstep(0.1, 1, k); }, END = 1.02;
  // the underside: one flat bag-shaped cushion that reaches up under the pillow
  const out = [[-0.47, -0.9], [-0.37, -1], [0.37, -1], [0.47, -0.9], [0.47, -0.2], [0.37, 0.84], [0.22, END], [-0.22, END], [-0.37, 0.84], [-0.47, -0.2]].map(([x, z]) => [x, -z]);
  m.add(extrude(out, 0.09, { bevel: 0.025, round: 0, bseg: 1 }).rotateX(-Math.PI / 2).translate(0, 0.055, 0), dark, at(0, 0, 0));
  // five padded rolls across it, each a little narrower than the last, and a round one for the feet
  const N = 5, z0 = -0.38, step = 0.272;
  for (let i = 0; i < N; i++) { const z = z0 + (i + 0.5) * step, w = wide(z) * 2 - 0.03; m.add(pillow(w, 0.24, step + 0.035, 0.085, 0.03, 2), shell, at(0, 0.07, z)); }
  // the lining, folded down over the first roll, with the bag's own edge below it
  m.add(pillow(0.97, 0.13, 0.27, 0.06, 0.02, 2), linen, { p: [bx, 0.225, bz - 0.31], r: [0.06, 0, 0] });
  m.add(pillow(0.95, 0.09, 0.09, 0.035, 0.008, 2), dark, at(0, 0.255, -0.155));
  // a plump pillow
  m.add(pillow(0.74, 0.2, 0.44, 0.09, 0.06, 2), linen, { p: [bx, 0.09, bz - 0.74], r: [0.1, 0, 0] });
}
function tentOn(m, { bx }, c, logs) {
  const { w, h, z0, z1, t } = TENT, canvas = M(c, { rim: 0.1, glow: 0.05 }), hem = M(LINEN, { rim: 0.1, glow: 0.05 }), L = z1 - z0, at = { p: [bx, 0, 0] };
  const sag = (v) => 0.06 * Math.sin(Math.PI * v), X = (k, v) => w * (1 - k) - 0.075 * Math.sin(Math.PI * k) * Math.sin(Math.PI * clamp(v * 0.9 + 0.05)), Y = (k, v) => k * (h - sag(v));
  for (const s of [-1, 1]) { const f = (a, b) => (u, v) => { const k = a + (b - a) * (s > 0 ? u : 1 - u); return [s * X(k, v), Y(k, v), z0 + v * L]; };
    const into = [-s * h, -w, 0]; m.add(cloth(f(0.11, 1), 5, 5, t, into), canvas, at); m.add(cloth(f(0, 0.11), 1, 5, t, into), hem, at); // a pale hem along the ground
    // the front flap, drawn back to its side: wide at the ground, nothing at the top, its free edge curling out
    const flap = (u, v) => { const k = v * 0.97, out = w * (1 - k) - 0.02, inn = out * (0.5 + 0.1 * Math.sin(Math.PI * v)), q = s > 0 ? u : 1 - u; return [s * (inn + (out - inn) * q), k * h, z1 - 0.01 + 0.2 * (1 - q) ** 2 * (1 - v * 0.7)]; };
    m.add(cloth(flap, 3, 4, t, [0, 0, -1]), canvas, at);
    m.add(crisp(rbox(0.16, 0.09, 0.13, 0.03, { seg: 1 })), hem, { p: [bx + s * w * 0.53, h * 0.4, z1 + 0.05], r: [0, 0, s * 0.95] }); // the tie that holds it
    for (const z of [z0 + 0.03, z1 - 0.03]) { const a = Math.atan2(w, h), g = crisp(lathe([[0, 0], [0.05, 0], [0.045, h + 0.22], [0, h + 0.22]], { seg: 6, fillet: 0 })); m.add(g, logs, { p: [bx + s * (w + 0.01), 0, z + (z > 0 ? 0.07 : -0.07)], r: [0, 0, s * a] }); } // crossed poles at both ends
  }
  m.add(cloth((u, v) => { const k = v * 0.985; return [(2 * u - 1) * w * (1 - k) * 0.99, k * h, z0 + 0.005]; }, 4, 4, t, [0, 0, 1]), canvas, at);
  m.add(rbox(w * 2 - 0.16, 0.06, L - 0.14, 0.02, { seg: 1 }), M(tint(c, -0.16, -0.1), { rim: 0.06 }), { p: [bx, 0, (z0 + z1) / 2] }); // the groundsheet
}
function fireOn(m, { fx: FX }, colors, logs) {
  const s = hex(colors.stone, STONE), rocks = [0, -0.04, 0.035].map((k) => M(tint(s, k), { rim: 0.1 }));
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2; m.add(stone(0.185, i + 1), rocks[i % 3], { p: [FX + Math.cos(a) * 0.5, 0.11, Math.sin(a) * 0.5], r: [0, -a + Math.PI / 2, 0] }); }
  m.add(crisp(lathe([[0, 0], [0.42, 0], [0.4, 0.03], [0, 0.03]], { seg: 7, fillet: 0 })), M(0x3a3036), { p: [FX, 0, 0] });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, out = V3(Math.cos(a), 0, Math.sin(a)), g = crisp(lathe([[0, 0], [0.075, 0], [0.066, 0.66], [0, 0.66]], { seg: 6, fillet: 0 })); g.rotateZ(0.86); m.add(g, logs, { p: [FX + out.x * 0.36, 0.05, out.z * 0.36], r: [0, -a, 0] }); }
  addFire(m, { style: 'comet', p: [FX, 0.1, 0], r: 0.23, h: 0.95, colour: colors.flame || undefined, glow: { r: 1.05, y: -0.06 } });
}
// how much room it takes: what is there decides
export const room = (opts) => { const P = layout(opts), w = Math.max(P.tent ? -P.bx + TENT.w : P.bag ? -P.bx + 0.5 : 0, P.fire ? P.fx + 0.62 : 0.4); return [w * 2, P.tent ? 1.85 : P.fire ? 1.05 : 0.4, P.tent ? 3 : P.bag ? 2.1 : 1.3].map((v) => +v.toFixed(2)); };
export const hitbox = (opts) => { const P = layout(opts); return [P.tent ? { type: 'tent', size: [TENT.w * 2, TENT.h, TENT.z1 - TENT.z0 + 0.1], pos: [P.bx, 0, (TENT.z0 + TENT.z1) / 2], note: 'tent' } : P.bag && { type: 'box', size: [0.94, 0.26, 2.02], pos: [P.bx, 0, 0], note: 'sleeping bag' }, P.fire && { type: 'cylinder', size: [0.62, 0.24], pos: [P.fx, 0, 0], note: 'ring of stones' }].filter(Boolean); };
export default {
  id: 'campsite', old: 'rpg_rest_spot', label: 'Campsite', family: 'Signs and shops', size: [2.6, 1.05, 2.1],
  palette: [{ key: 'blanket', label: 'Sleeping bag', design: '#3f74dc' }, { key: 'tent', label: 'Tent', design: '#f0b048', apart: 'Canvas and flames are two things: a green tent keeps its orange fire.' }, { key: 'flame', label: 'Fire', design: '#ff8a18' }, { key: 'stone', label: 'Stones', design: '#a9a69c' }, { key: 'wood', label: 'Wood', design: '#8a5230' }],
  build({ colors = {}, ...opts } = {}) {
    const m = new Model(), P = layout(opts), logs = wood(hex(colors.wood, LOG), { grain: 0.5, edge: 0.5 });
    if (P.bag) bagOn(m, P, hex(colors.blanket, BLANKET)); if (P.tent) tentOn(m, P, hex(colors.tent, CANVAS), logs); if (P.fire) fireOn(m, P, colors, logs);
    const g = m.done({ ao: 0.5 }); if (P.fire) burn(g.getObjectByName('flame'), 0); return g;
  },
  animate(g, t, { flare = 9 } = {}) { const f = g.getObjectByName('flame'), k = Math.exp(-2.2 * flare); if (f) burn(f, t, 1 + k * 0.25, 1 + k * 0.6); }, // flare: seconds since he rested
  variants: [{ label: 'Bag and fire', opts: {} }, { label: 'All three', opts: { tent: true } }, { label: 'Tent alone', opts: { tent: true, bag: false, fire: false } }, { label: 'Fire alone', opts: { bag: false } }, { label: 'Bag alone', opts: { fire: false } }, { label: 'Tent and bag', opts: { tent: true, fire: false } }],
  hitbox,
  blurb: 'A sleeping bag, a small campfire and a tent, in any mix. Lad lies down, and wakes up well.',
  notes: 'Keeps what the old one had: a blue sleeping bag with a pale pillow, a ring of stones, crossed logs and a fire. The fire is the game\'s own.',
};
