import { Model, M, THREE, TAU, ball, lathe, paint, rng, softBlobs, tint, tube, wrapDraw } from '../worldkit.js';
import { crisp } from './_craft.js';
import { goldMetal, wood } from './_scenery_craft.js';
import { breathe, glow, hex, states, LIGHT } from './_waypost_light.js';
// The globe of a classroom: a turned wooden stand, a brass arm round one side, and a world that leans and turns. Classroom globes have a
// lamp inside: this one comes on when Lad has found the place, and then the world turns slowly. Its continents are made up.
const SEA = 0x3b8fe0, LAND = 0x74c04f, STAND = 0x9a5f34, R = 0.66, Y = 1.5, LEAN = -0.41;
const LANDS = [[0.16, 0.37, 0.2, 7], [0.25, 0.68, 0.14, 3], [0.5, 0.33, 0.16, 5], [0.57, 0.62, 0.17, 11], [0.82, 0.42, 0.2, 2], [0.9, 0.74, 0.1, 9], [0.41, 0.78, 0.06, 4], [0.68, 0.2, 0.08, 6], [0.36, 0.52, 0.05, 8]];
const world = (sea, land) => paint(`waypost_globe_${sea}_${land}`, 512, 256, 0, (g, w, h) => {
  const c = (x) => new THREE.Color(x).getStyle(); g.fillStyle = c(sea); g.fillRect(0, 0, w, h); softBlobs(g, w, h, 6, 14, 30, 70, [c(tint(sea, 0.08)), c(tint(sea, -0.05))], 0.35);
  const shape = (x, y, r, seed, grow) => { const R0 = rng(seed), P = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, q = r * h * (0.45 + R0() * 0.85) + grow, wide = 1 / Math.max(0.5, Math.sin(Math.PI * y)); return [x * w + Math.cos(a) * q * 1.15 * wide, y * h + Math.sin(a) * q]; });
    g.beginPath(); P.forEach((p, i) => { const n = P[(i + 1) % P.length], m = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]; if (i) g.quadraticCurveTo(...p, ...m); else { const l = P[P.length - 1]; g.moveTo((l[0] + p[0]) / 2, (l[1] + p[1]) / 2); g.quadraticCurveTo(...p, ...m); } }); g.fill(); };
  for (const [grow, col] of [[7, tint(sea, 0.15)], [0, land]]) { g.fillStyle = c(col); for (const [x, y, r, s] of LANDS) for (const dx of [-1, 0, 1]) shape(x + dx, y, r, s, grow); }
  g.fillStyle = c(tint(land, 0.1, 0.05, -0.05)); for (const [x, y, r, s] of LANDS.slice(0, 5)) for (const dx of [-1, 0, 1]) shape(x + dx + 0.012, y - 0.02, r * 0.42, s + 20, 0);
  g.fillStyle = '#f7fbff'; g.fillRect(0, 0, w, h * 0.085); g.fillRect(0, h * 0.925, w, h);
}, { repeat: true });
export const globe = {
  size: [1.5, 2.4, 1.5], lamp: [0, Y, 0], bubble: 2.75,
  build({ state, colors }) {
    const m = new Model(), light = hex(colors.light, LIGHT), sea = hex(colors.sea, SEA), land = hex(colors.land, LAND), timber = wood(hex(colors.timber, STAND), { grain: 0.12, edge: 0 }), brass = goldMetal(), tex = world(sea, land);
    m.add(crisp(lathe([[0, 0], [0.48, 0], [0.48, 0.11], [0.38, 0.11], [0.34, 0.17], [0.13, 0.22], [0.09, 0.3], [0.09, 0.44], [0.16, 0.44], [0.16, 0.54], [0.09, 0.54], [0.09, 0.74], [0, 0.74]], { seg: 18, fillet: 0, steps: 1 })), timber, {});
    const arc = Array.from({ length: 13 }, (_, i) => { const a = Math.PI / 2 - i / 12 * Math.PI + LEAN * 1; return [Math.cos(a) * (R + 0.11), Y + Math.sin(a) * (R + 0.11), 0]; }); // from the top of the axis round to its foot
    m.add(tube(arc, 0.055, 0.04, { seg: 8, rings: 18, up: new THREE.Vector3(0, 0, 1), square: 5 }), brass, { ao: false });
    for (const s of [1, -1]) { const a = Math.PI / 2 + LEAN; m.add(crisp(lathe([[0, -0.07], [0.075, -0.07], [0.075, 0.09], [0.05, 0.13], [0, 0.13]], { seg: 10, fillet: 0 })), brass, { p: [Math.cos(a) * (R + 0.04) * s, Y + Math.sin(a) * (R + 0.04) * s, 0], r: [0, 0, LEAN + (s < 0 ? Math.PI : 0)], ao: false }); }
    const axis = m.node('globe', [0, Y, 0], undefined, [0, 0, LEAN]), turn = m.node('turn', [0, 0, 0], axis), { on, off } = states(m, turn), o = { ao: false };
    m.add(ball(R, 28, 18), M(0xffffff, { tex, kind: 'gloss', reflect: 0.08, glow: 0.5 }), { ...o, in: on });
    m.add(ball(R, 28, 18), M(0xb9c0d6, { tex, kind: 'gloss', reflect: 0.05 }), { ...o, in: off });
    return glow(m.done({ ao: 0.4 }), light, state, [0, 0, 0], 2.7, 0.42);
  },
  animate(g, t, { found = 9, busy = 0 } = {}) { const n = g.getObjectByName('turn'); if (n && g.getObjectByName('lit').visible) n.rotation.y = t * 0.35 + (1 - Math.exp(-1.6 * Math.min(found, 6))) * 9 + busy * 14; breathe(g, t, found); },
  hitbox: [{ type: 'cylinder', size: [0.5, 0.16], pos: [0, 0, 0], note: 'foot' }, { type: 'cylinder', size: [0.15, 0.8], pos: [0, 0.1, 0], note: 'stand' }, { type: 'sphere', size: [R + 0.02], pos: [0, Y, 0], note: 'the world' }],
};
