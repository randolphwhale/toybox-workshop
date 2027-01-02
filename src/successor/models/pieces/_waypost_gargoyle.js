import { Model, M, THREE, V3, ball, clamp, extrude, lathe, mix, rbox, sstep, tint, tube } from '../worldkit.js';
import { crisp } from './_craft.js';
import { breathe, glow, hex, states } from './_waypost_light.js';
// The grim one. A winged beast of stone crouches on a broken pillar with a shrine in its front. Until Lad has been here it is only a statue.
// Then the candles burn and its eyes glow, and when he travels it wakes, takes him by the arms and carries him off (play/flight.js).
//   beast() -> the creature alone, feet at 0, looking along +z     pose(g, { fly: 0 perched .. 1 in the air, flap: wing beat in radians, reach: 0..1, look })
// Nodes of the beast: body > head, armL, armR, legL, legR, tail, wingL > spanL > tipL, and the same on the right. Left is -x.
const STONE = 0x7b8194, HIDE = 0x666d86, EMBER = 0xff7a2c, TOP = 2.3;
const stoneMat = (c, k = 0) => M(tint(c, k), { tex: 'stone', rim: 0.12 });
const taper = (a, b, c = b) => (v) => (v < 0.5 ? mix(a, b, v * 2) : mix(b, c, v * 2 - 1));
function limb(m, at, hide, pts, w, claws, horn, { rings = 6 } = {}) { // a leg with its foot: three hooked toes in front, one behind
  m.add(tube(pts, w, w, { seg: 7, rings }), hide, at); const [x, y, z] = pts[pts.length - 1];
  for (const [dx, dz] of claws) m.add(tube([[x + dx * 0.25, y + 0.05, z + dz * 0.2], [x + dx * 0.8, y + 0.06, z + dz * 0.75], [x + dx * 1.15, y - 0.07, z + dz * 1.1]], taper(0.075, 0.065, 0.02), undefined, { seg: 5, rings: 3 }), horn, at);
}
const TOES = [[-0.17, 0.2], [0, 0.27], [0.17, 0.2], [0, -0.19]];
function wing(m, s, parent, hide, skin) { // built flat in x (outwards) and y (up); the nodes fold it
  const side = s < 0 ? 'L' : 'R', W = m.node('wing' + side, [s * 0.2, 0.98, -0.2], parent), P = m.node('span' + side, [0, 0, 0], W), T = m.node('tip' + side, [s * 0.95, 0.5, 0], P); W.rotation.order = 'ZXY'; T.rotation.order = 'ZXY';
  const X = (l) => (s > 0 ? l.map(([x, y]) => [x, y]) : l.map(([x, y]) => [-x, y]).reverse()), web = (o, at) => m.add(crisp(extrude(X(o), 0.085, { bevel: 0.02, round: 0.03, steps: 1, bseg: 1 })), skin, { in: at }), bone = (pts, w, at) => m.add(tube(pts.map(([x, y]) => [s * x, y, 0]), w, w, { seg: 6, rings: 4 }), hide, { in: at });
  web([[0, 0.08], [0.5, 0.22], [0.95, 0.5], [0.88, -0.02], [0.84, -0.42], [0.6, -0.3], [0.42, -0.52], [0.2, -0.34], [0, -0.5]], P); bone([[-0.02, 0], [0.5, 0.2], [0.97, 0.52]], taper(0.115, 0.085, 0.08), P);
  web([[-0.02, 0.02], [0.6, 0.12], [1.3, -0.12], [1.02, -0.26], [0.92, -0.66], [0.64, -0.52], [0.42, -0.98], [0.16, -0.74], [-0.1, -0.92], [-0.07, -0.5]], T);
  bone([[-0.02, 0], [0.62, 0.11], [1.33, -0.13]], taper(0.08, 0.07, 0.03), T); bone([[0, 0], [0.5, -0.22], [0.94, -0.68]], taper(0.07, 0.06, 0.03), T); bone([[0, 0], [0.24, -0.45], [0.42, -1]], taper(0.07, 0.06, 0.03), T);
  m.add(tube([[s * -0.02, 0, 0], [s * 0.03, 0.14, 0.03], [s * -0.03, 0.29, 0.1]], taper(0.07, 0.055, 0.015), undefined, { seg: 5, rings: 3 }), skin, { in: T }); // the thumb claw
}
export function addBeast(m, parent, c, light, lit) {
  const hide = stoneMat(c), skin = stoneMat(c, -0.075), horn = M(tint(c, 0.2, -0.06), { rim: 0.14 }), B = m.node('body', [0, 0, 0], parent), at = { in: B };
  // a hunched back, a deep chest, and a low head on a thick neck
  m.add(tube([[0, 0.42, -0.5], [0, 0.56, -0.34], [0, 0.82, -0.1], [0, 0.98, 0.16], [0, 0.96, 0.34]], (v) => 0.2 + 0.17 * Math.sin(Math.PI * clamp(v * 0.95 + 0.08)) + 0.03 * v, (v) => 0.2 + 0.15 * Math.sin(Math.PI * clamp(v * 1.05 + 0.05)), { seg: 10, rings: 8, up: V3(0, 0, -1) }), hide, at);
  for (const [y, z, r] of [[0.82, -0.52, -1.0], [1.05, -0.33, -0.8], [1.22, -0.1, -0.45]]) m.add(crisp(lathe([[0, 0], [0.08, 0], [0, 0.2]], { seg: 5, fillet: 0 })), horn, { ...at, p: [0, y - 0.06, z], r: [r, 0, 0] }); // spines down the back
  const H = m.node('head', [0, 1.06, 0.36], B), h = { in: H };
  m.add(tube([[0, -0.1, -0.16], [0, 0.03, 0.02], [0, 0.1, 0.16]], taper(0.22, 0.19, 0.18), undefined, { seg: 9, rings: 3 }), hide, h);
  m.add(ball(0.23, 12, 9, 1, 0.9, 1.1), hide, { ...h, p: [0, 0.13, 0.22] });
  m.add(tube([[0, 0.16, 0.34], [0, 0.15, 0.52], [0, 0.02, 0.66], [0, -0.1, 0.65]], taper(0.145, 0.11, 0.02), taper(0.1, 0.1, 0.03), { seg: 8, rings: 5 }), horn, h); // the hooked beak
  m.add(tube([[0, 0.01, 0.3], [0, -0.03, 0.46], [0, -0.03, 0.56]], taper(0.11, 0.08, 0.03), 0.05, { seg: 6, rings: 3 }), hide, h);
  for (const s of [-1, 1]) {
    m.add(tube([[s * 0.13, 0.26, 0.16], [s * 0.25, 0.43, 0.02], [s * 0.27, 0.58, -0.2], [s * 0.2, 0.66, -0.42]], taper(0.085, 0.07, 0.015), undefined, { seg: 6, rings: 6 }), horn, h); // long horns, swept back
    m.add(rbox(0.2, 0.075, 0.13, 0.025, { seg: 1 }), hide, { ...h, p: [s * 0.125, 0.25, 0.4], r: [0.35, s * 0.5, s * 0.42] }); // a heavy brow over each eye
    m.add(crisp(extrude([[0, -0.07], [0.26, 0.06], [0.05, 0.08]].map(([x, y]) => [s * x, y]), 0.08, { bevel: 0.02, round: 0, bseg: 1 })), hide, { ...h, p: [s * 0.2, 0.17, 0.12], r: [0, s * 0.5, 0] }); // ears
    const arm = m.node(s < 0 ? 'armL' : 'armR', [s * 0.3, 0.9, 0.2], B), leg = m.node(s < 0 ? 'legL' : 'legR', [s * 0.25, 0.5, -0.36], B);
    m.add(ball(0.185, 9, 7, 1, 1.1, 1.1), hide, { in: arm, ao: false, p: [-s * 0.03, 0.02, 0] }); // a round shoulder, without baked shade, which would show as a dark patch when the arm swings
    limb(m, { in: arm, ao: false }, hide, [[0, 0.02, 0], [s * 0.13, -0.28, -0.04], [s * 0.05, -0.6, 0.15], [s * 0.02, -0.84, 0.2]], taper(0.15, 0.1, 0.085), TOES, horn);
    limb(m, { in: leg }, hide, [[0, 0.02, 0.02], [s * 0.14, 0.02, 0.32], [s * 0.12, -0.18, 0.05], [s * 0.1, -0.44, 0.1]], taper(0.19, 0.16, 0.085), TOES, horn);
    wing(m, s, B, hide, skin);
  }
  const eyes = states(m, H); for (const s of [-1, 1]) { const q = { p: [s * 0.14, 0.185, 0.41], r: [0.2, s * 0.55, 0], ao: false }; m.add(ball(0.055, 8, 6, 1.1, 0.8, 0.7), M(light, { kind: 'glow' }), { ...q, in: eyes.on, shadow: false }); m.add(ball(0.055, 8, 6, 1.1, 0.8, 0.7), M(0x262a38), { ...q, in: eyes.off }); }
  const tail = m.node('tail', [0, 0.46, -0.5], B); m.add(tube([[0, 0.02, 0.06], [0, -0.1, -0.22], [0.05, -0.5, -0.38], [0.1, -0.9, -0.3], [0.02, -1.15, -0.34]], taper(0.15, 0.085, 0.05), undefined, { seg: 7, rings: 8 }), hide, { in: tail });
  m.add(crisp(extrude([[0, 0.16], [0.17, -0.02], [0, -0.28], [-0.17, -0.02]], 0.09, { bevel: 0.02, round: 0, bseg: 1 })), horn, { in: tail, p: [0.01, -1.22, -0.35] }); return B;
}
const lerp = (g, name, a, b, k) => { const n = g.getObjectByName(name); if (n) n.rotation.set(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)); return n; };
export function pose(g, { fly = 0, flap = 0, reach = 0, look = 0, breath = 0 } = {}) {
  const k = sstep(0, 1, fly), beat = Math.sin(flap) * k, B = g.getObjectByName('body'); if (!B) return; B.rotation.x = mix(0, 0.5, k) * (1 - reach * 0.45); B.position.y = k * (0.1 - beat * 0.13) + breath * 0.012;
  for (const [n, s] of [['L', -1], ['R', 1]]) { // folded: raised behind the shoulders like two blades. In the air: out to the sides, the tips a beat behind
    lerp(g, 'wing' + n, [-0.3, s * 0.95, s * (0.62 + breath * 0.015)], [0, 0, s * (0.1 + beat * 0.62)], k); lerp(g, 'span' + n, [0, 0, 0], [1.25, 0, 0], k);
    const tip = lerp(g, 'tip' + n, [0, -s * 0.16, -s * 1.32], [0, 0, s * 0.02], k); if (tip) tip.position.z = 0.1 * (1 - k); if (tip) tip.rotation.y += -s * (Math.sin(flap - 0.9) * 0.42 * k); // in the flat of the wing this lifts and drops the tip
    lerp(g, 'arm' + n, [0, 0, 0], [mix(0.25, -0.42, reach), 0, s * (0.04 + 0.2 * reach)], k)?.scale.setY(1 + 0.42 * reach); lerp(g, 'leg' + n, [0, 0, 0], [1.05, 0, 0], k);
  }
  const t = g.getObjectByName('tail'), h = g.getObjectByName('head'); if (t) t.rotation.set(k * 1.05 + beat * 0.14, 0, 0); if (h) h.rotation.set(mix(0.12, -0.3, k) + reach * 0.5, look * (1 - k), 0);
}
function pillar(m, c, light) {
  const s = stoneMat(c), pale = stoneMat(c, 0.05), deep = M(0x23252f), w = 0.96, niche = [[-0.21, 0.74], [-0.21, 1.28], [-0.14, 1.47], [0, 1.64], [0.14, 1.47], [0.21, 1.28], [0.21, 0.74]];
  m.add(crisp(rbox(1.4, 0.24, 1.4, 0.05, { seg: 1 })), s, {}); m.add(crisp(rbox(1.16, 0.22, 1.16, 0.05, { seg: 1 })), pale, { p: [0, 0.22, 0] });
  m.add(rbox(w, 1.5, 0.62, 0.03, { seg: 1 }), s, { p: [0, 0.42, -0.17] });
  m.add(crisp(extrude([[-w / 2, 0.42], [w / 2, 0.42], [w / 2, 1.92], [-w / 2, 1.92]], 0.34, { bevel: 0.03, round: 0, holes: [niche], bseg: 1 })), s, { p: [0, 0, 0.3] });
  m.add(new THREE.PlaneGeometry(0.44, 0.94), deep, { p: [0, 1.19, 0.15] });
  for (const x of [-1, 1]) m.add(crisp(extrude([[0, 0], [0.3, 0], [0.3, 0.16], [0, 0.95]].map(([a, b]) => [x * a, b]), 0.3, { bevel: 0.03, round: 0, bseg: 1 })), pale, { p: [x * 0.46, 0.42, -0.12] }); // a short buttress on each side
  m.add(crisp(lathe([[0, 0], [0.62, 0], [0.8, 0.2], [0.8, 0.4], [0, 0.4]], { seg: 8, fillet: 0.02, steps: 1 })), pale, { p: [0, 1.9, 0], r: [0, Math.PI / 8, 0] });
  const { on, off } = states(m), wax = M(0xe9dcc0, { rim: 0.1 });
  for (const [x, h, z] of [[-0.115, 0.2, 0.28], [0.015, 0.34, 0.24], [0.125, 0.14, 0.3]]) { m.add(crisp(lathe([[0, 0], [0.062, 0], [0.055, h], [0, h]], { seg: 7, fillet: 0 })), wax, { p: [x, 0.74, z] }); m.add(tube([[x, 0.72 + h, z], [x, 0.8 + h, z], [x + 0.012, 0.91 + h, z]], taper(0.03, 0.05, 0.006), undefined, { seg: 6, rings: 4 }), M(light, { kind: 'glow' }), { in: on, ao: false, shadow: false }); m.add(crisp(lathe([[0, 0], [0.022, 0], [0.022, 0.05], [0, 0.05]], { seg: 4, fillet: 0 })), M(0x1c1d24), { p: [x, 0.74 + h, z], in: off, ao: false }); }
}
export const beast = ({ colors = {} } = {}) => { const m = new Model(); addBeast(m, m.node('beast'), hex(colors.hide, HIDE), hex(colors.light, EMBER)); const g = m.done({ ao: 0.5, ground: false }); g.traverse((o) => { if (o.name === 'dark') o.visible = false; }); return g; };
export const gargoyle = {
  size: [2.4, 4.1, 2.4], lamp: [0, 1.15, 0.5], bubble: 4.3, top: TOP, pose,
  build({ state, colors }) {
    const m = new Model(), light = hex(colors.light, EMBER); pillar(m, hex(colors.stone, STONE), light); addBeast(m, m.node('beast', [0, TOP, 0.12]), hex(colors.hide, HIDE), light);
    const g = glow(m.done({ ao: 0.5 }), light, state, [0, 1.1, 0.5], 1.7, 0.5); pose(g); return g;
  },
  animate(g, t, { found = 9, away = false } = {}) { const lit = g.getObjectByName('lit')?.visible; breathe(g, t, found); if (away) return; const k = lit ? 1 : 0; pose(g, { look: k * 0.32 * Math.sin(t * 0.5) * Math.abs(Math.sin(t * 0.23)), breath: k * Math.sin(t * 1.7) }); },
  hitbox: [{ type: 'box', size: [1.4, 0.24, 1.4], pos: [0, 0, 0], note: 'step' }, { type: 'box', size: [1, 1.7, 1], pos: [0, 0.22, 0], note: 'pillar' }, { type: 'cylinder', size: [0.78, 0.4], pos: [0, 1.9, 0], note: 'capital' }, { type: 'cylinder', size: [0.45, 1.3], pos: [0, TOP, 0.1], note: 'the beast' }],
};
