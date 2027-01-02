import { Model, M, THREE, TAU, extrude, rbox, lathe, metreUV, clamp, mix, sstep } from '../worldkit.js';
import { beam, crisp, painted } from '../world/changing_room.js';
import { shine, steel } from '../world/_plain.js';
// Garage: a small workshop with one idea, half a giant kart wheel. It stands on the lintel as the front gable, and the round roof behind it has
// the same bow. Below it a roller door; inside, a turntable, a spanner on the back wall and two spare tyres.
export const COLOURS = { walls: '#e84a3f', door: '#fff3d6', roof: '#5aa9e6', tyre: '#3b3f4c', wheel: '#ffc824', floor: '#b9bfd0' };
// HW: outside of the walls. IN: half the doorway. LINT: top of the doorway. TOP: where the wheel stands. FZ, BZ: outside of front and back
export const HW = 2.75, WALL = 0.3, IN = 2.25, LINT = 3.45, TOP = 3.8, FZ = 3.35, BZ = -3.35, FLOOR = 0.1, TABLE = 2.0, DOORZ = FZ - 0.62;
const R = 2.68, RIM = 1.98, SLATS = 7;
const arc = (r, n, a0 = 0, a1 = Math.PI, cx = 0, cy = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0]; });
const flat = (g) => crisp(metreUV(g)), slab = (pts, d, bevel = 0.03) => extrude(pts, d, { bevel, round: 0, steps: 0, bseg: 1 });
// half a tyre, standing on its two cut ends: fat blocks of tread round the outside
function tyre() {
  const n = 9, out = []; for (let i = 0; i < n; i++) for (const [f, r] of [[0.0, R], [0.68, R], [0.74, R - 0.13], [0.94, R - 0.13]]) { const a = Math.min(Math.PI, (i + f) / (n - 0.32) * Math.PI); out.push([Math.cos(a) * r, Math.sin(a) * r, 0]); if (i === n - 1 && f === 0.68) return [...out, ...arc(RIM, 20).reverse()]; }
}
// the wheel in it: a deep rim, a hub and five fat spokes, of which the lower ones end at the lintel
function spokes() {
  const g = []; for (const a of [0.5, 1.5, 2.5].map((k) => k * Math.PI / 3)) g.push(rbox(1.5, 0.44, 0.2, 0.06, { seg: 1 }).translate(1.15, 0, 0).rotateZ(a)); return g;
}
function spanner(L, r, w) { // open at both ends
  const c = L / 2 - r, a0 = Math.asin(w / r), half = [], n = 5, at = (a) => [c + Math.cos(a) * r, Math.sin(a) * r, 0];
  for (let i = 0; i <= n; i++) half.push(at(-Math.PI + a0 + (Math.PI - a0 - 0.5) * i / n)); half.push([c - r * 0.1, -r * 0.4, 0], [c - r * 0.1, r * 0.4, 0]); for (let i = n; i >= 0; i--) half.push(at(Math.PI - a0 - (Math.PI - a0 - 0.5) * i / n));
  return extrude([...half, ...half.map(([x, y]) => [-x, -y, 0])], 0.12, { bevel: 0, round: 0, steps: 0 });
}
function build(o = {}) {
  const c = { ...COLOURS }; for (const k in c) if (/^#[0-9a-f]{6}$/i.test(o[k] || '')) c[k] = o[k];
  const m = new Model(), wall = M(c.walls, { tex: painted(), glow: 0.14 }), post = M(c.walls, { glow: 0.14 }), inside = M(c.door, { glow: 0.2 }), rubber = M(c.tyre, { glow: 0.1 }), gold = shine(c.wheel, { reflect: 0.08, glow: 0.16 }), ground = M(c.floor, { glow: 0.1 });
  const len = FZ - BZ, soft = (x, y) => 0.84 + 0.16 * sstep(0, 1.6, y);
  // floor, with a low slope to drive up at the door
  m.add(flat(slab([[BZ + 0.05, 0, 0], [FZ + 0.25, 0, 0], [FZ - 0.05, FLOOR, 0], [BZ + 0.05, FLOOR, 0]], (HW - 0.1) * 2, 0.005).rotateY(-Math.PI / 2)), ground, { ao: false });
  // walls: painted boards outside, pale inside, with a plain rail along the top and a fat post at every corner
  for (const s of [-1, 1]) {
    m.add(metreUV(new THREE.BoxGeometry(0.16, TOP - 0.1, len - 0.5)), wall, { p: [s * (HW - 0.1), (TOP - 0.1) / 2, 0], shade: soft });
    m.add(new THREE.BoxGeometry(0.1, TOP - 0.2, len - 0.5), inside, { p: [s * (HW - 0.22), (TOP - 0.2) / 2 + 0.05, 0], shade: soft });
    for (const z of [FZ - 0.25, BZ + 0.2]) m.add(beam(0.5, TOP, z > 0 ? 0.5 : 0.4, 0.04), post, { p: [s * (HW - 0.25), 0, z], shade: soft });
    m.add(beam(0.3, 0.22, len - 0.5, 0.03), post, { p: [s * (HW - 0.11), TOP - 0.22, 0] });
  }
  m.add(beam(HW * 2, 0.35, 0.5, 0.04), post, { p: [0, LINT, FZ - 0.25] });
  // back: boards up to the roof's bow
  const gable = (r) => [[-r, 0, 0], [r, 0, 0], [r, TOP, 0], ...arc(r, 14, 0, Math.PI, 0, TOP).slice(1, -1), [-r, TOP, 0]];
  m.add(flat(slab(gable(HW - 0.28), 0.16, 0)), wall, { p: [0, 0, BZ + 0.16], shade: soft }); m.add(flat(slab(gable(HW - 0.34), 0.08, 0)), inside, { p: [0, 0, BZ + 0.28], shade: soft });
  m.add(beam(HW * 2 - 0.9, 0.3, 0.14, 0.03), post, { p: [0, TOP - 0.3, BZ + 0.08] });
  // roof: one round sheet with raised seams, tucked into the tyre
  const top = [], n = 8, r = HW - 0.2; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI, w = 0.05 / r; for (const [d, q] of i === 0 ? [[0, 0.07], [w, 0.08], [w, 0]] : i === n ? [[-w, 0], [-w, 0.08], [0, 0.07]] : [[-Math.PI / n / 2, 0], [-w, 0], [-w, 0.08], [w, 0.08], [w, 0]]) top.push([Math.cos(a + d) * (r + q), Math.sin(a + d) * (r + q), 0]); }
  m.add(crisp(slab([...top, ...arc(r - 0.14, 12).reverse()], len - 0.5, 0)), shine(c.roof, { reflect: 0.04 }), { p: [0, TOP, -0.1] });
  // the giant wheel
  m.add(crisp(slab(tyre(), 0.62, 0.07)), rubber, { p: [0, TOP, FZ - 0.3], ao: false });
  const disc = (q, k = 20) => [...arc(q, k)];
  m.add(crisp(slab([...arc(RIM + 0.02, 20), ...arc(RIM - 0.24, 20).reverse()], 0.5, 0.05)), gold, { p: [0, TOP, FZ - 0.27], ao: false });
  m.add(crisp(slab(disc(RIM - 0.1, 14), 0.12, 0)), post, { p: [0, TOP, FZ - 0.4] });
  for (const g of spokes()) m.add(crisp(g), gold, { p: [0, TOP, FZ - 0.25], ao: false });
  m.add(crisp(slab(disc(0.62, 12), 0.34, 0.06)), gold, { p: [0, TOP, FZ - 0.2], ao: false }); m.add(crisp(slab(disc(0.34, 10), 0.1, 0.03)), rubber, { p: [0, TOP, FZ + 0.0] });
  // turntable: a dark ring, a pale plate and an arrow that points out of the door
  const table = m.node('gaTable', [0, FLOOR, 0]), t = { in: table, ao: false, shadow: false };
  m.add(lathe([[TABLE, 0], [TABLE - 0.05, 0.05], [TABLE - 0.25, 0.05]], { seg: 28, fillet: 0 }), rubber, t); m.add(lathe([[TABLE - 0.24, 0.045], [0, 0.045]], { seg: 28, fillet: 0 }), inside, t);
  m.add(extrude([[-0.3, -1.25, 0], [0.3, -1.25, 0], [0.3, 0.2, 0], [0.85, 0.2, 0], [0, 1.3, 0], [-0.85, 0.2, 0], [-0.3, 0.2, 0]], 0.03, { bevel: 0, round: 0, steps: 0 }).rotateX(Math.PI / 2), gold, { ...t, p: [0, 0.045, 0] });
  // inside: the spanner on the back wall, two spare tyres in the corner
  m.add(crisp(spanner(2.3, 0.34, 0.14)), steel(), { p: [0.3, 2, BZ + 0.4], r: [0, 0, 0.45] });
  for (let i = 0; i < 2; i++) m.add(lathe([[0.2, 0], [0.44, 0.02], [0.48, 0.15], [0.44, 0.28], [0.2, 0.3], [0.2, 0]], { seg: 14, fillet: 0 }), rubber, { p: [-HW + 0.8 + i * 0.05, FLOOR + i * 0.3, BZ + 0.85] });
  // the roller door hangs from its drum behind the lintel; pulling its height in rolls it up
  m.add(lathe([[0, 0], [0.2, 0], [0.2, IN * 2 + 0.3], [0, IN * 2 + 0.3]], { seg: 12, fillet: 0.02, steps: 1 }).rotateZ(Math.PI / 2), inside, { p: [IN + 0.15, LINT + 0.12, DOORZ - 0.08] });
  const h = LINT - FLOOR, sl = h / SLATS, f = [], door = m.node('gaDoor', [0, LINT, DOORZ]);
  for (let i = 0; i < SLATS; i++) f.push([0.02, -h + i * sl, 0], [0.08, -h + (i + 0.16) * sl, 0], [0.08, -h + (i + 0.84) * sl, 0], [0.02, -h + (i + 1) * sl, 0]);
  m.add(crisp(extrude([[-0.05, -h, 0], ...f, [-0.05, 0, 0]], IN * 2 + 0.1, { bevel: 0, round: 0, steps: 0 }).rotateY(-Math.PI / 2)), inside, { in: door, ao: false });
  m.add(beam(IN * 2 + 0.1, 0.16, 0.2, 0.02), inside, { in: door, p: [0, -h, 0.02], ao: false });
  const g = m.done({ ao: 0.35, reach: 0.4 }); pose(g, { shut: o.door === 'shut' ? 1 : 0 }); return g;
}
// shut: 0 rolled up, 1 down. turn: the turntable
export function pose(g, { shut = 0, turn = 0 } = {}) { const d = g.getObjectByName('gaDoor'), t = g.getObjectByName('gaTable'); if (d) d.scale.y = mix(0.03, 1, clamp(shut)); if (t) t.rotation.y = turn; }

export default {
  id: 'kart_garage', old: 'garage_bay', label: 'Garage', family: 'Racing', size: [5.5, 6.5, 6.95], build, pose,
  animate(g, t, o = {}) { if (o.door) return pose(g, { shut: o.door === 'shut' ? 1 : 0 }); const u = t % 6; pose(g, { shut: u < 1 ? 0 : u < 2 ? sstep(1, 2, u) : u < 4 ? 1 : 1 - sstep(4, 5, u), turn: u > 2 && u < 4 ? sstep(2, 4, u) * TAU : 0 }); },
  variants: [{ label: 'Open', opts: { door: 'open' } }, { label: 'Shut', opts: { door: 'shut' } }],
  hitbox: () => [
    { type: 'box', size: [(HW - 0.1) * 2, FLOOR, FZ - BZ - 0.1], pos: [0, 0, 0], note: 'floor, a low step' },
    ...[-1, 1].map((s) => ({ type: 'box', size: [WALL, TOP, FZ - BZ], pos: [s * (HW - WALL / 2), 0, 0], note: 'side wall' })),
    ...[-1, 1].map((s) => ({ type: 'box', size: [0.5, TOP, 0.5], pos: [s * (HW - 0.25), 0, FZ - 0.25], note: 'front post' })),
    { type: 'box', size: [HW * 2, TOP, WALL], pos: [0, 0, BZ + WALL / 2], note: 'back wall' },
    { type: 'box', size: [HW * 2, TOP - LINT, 0.5], pos: [0, LINT, FZ - 0.25], note: 'over the door' },
    ...[0, 1, 2, 3, 4, 5].map((i) => { const a = (i + 0.5) / 6 * Math.PI, q = HW - 0.25, w = 2 * (HW - 0.15) * Math.tan(Math.PI / 12); return { type: 'box', size: [w, 0.2, FZ - BZ - 0.4], pos: [Math.cos(a) * q, TOP + Math.sin(a) * q, -0.1], rot: [0, 0, a - Math.PI / 2], mid: true, note: 'round roof' }; }),
    { type: 'halfdisc', size: [R, 0.6], pos: [0, TOP, FZ - 0.3], note: 'the giant wheel' },
  ],
  notes: 'Half a giant kart wheel stands over the door and gives the round roof behind it its bow. Nodes: `gaDoor` (scale y rolls it up), `gaTable` turns.',
};
