// What the cave styles share: stone paintings, shapes that hang from the edge of the ground or stand at the foot of a wall, crystals in colour, and
// a material for things that shine by themselves. Built on the beach's kit for closed little models and the bog's places along an edge.
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { terrainMaterial } from '../terrainMaterial.js';
import { Solid, crystal } from './iceKit.js';
import * as B from './beachKit.js';
export { edges, along } from './bogKit.js';
export * from './beachKit.js';
export { Solid };

// A quiet stone tile: soft clouds and a few smooth pits, no direction
export const stoneTile = (base, light, dark, seed, { clouds = 46, pits = 26, edge = 1.4 } = {}) => canvas(512, 512, (g, S) => {
  g.fillStyle = base; g.fillRect(0, 0, S, S); softField(g, S, seed, clouds, 34, 100, [light, dark], '40'); const R = rng(seed + 5);
  for (let i = 0; i < pits; i++) { const x = R() * S, y = R() * S, r = 5 + R() * 13, k = 0.6 + 0.35 * R(), a = R() * 3.14; B.wrapped(S, S, x, y, 30, (X, Y) => { g.globalAlpha = 0.34; g.fillStyle = light; g.beginPath(); g.ellipse(X + 1.6, Y + 2.2, r, r * k, a, 0, B.TAU); g.fill(); g.fillStyle = dark; g.beginPath(); g.ellipse(X, Y, r * 0.94, r * k * 0.92, a, 0, B.TAU); g.fill(); g.globalAlpha = 1; }); }
  soften(g, S, S, edge);
});
export const flat = (c) => canvas(8, 8, (g, S) => { g.fillStyle = c; g.fillRect(0, 0, S, S); });
export const greyCut = (seed) => canvas(512, 512, (g, S) => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); softField(g, S, seed, 60, 26, 84, ['#9a969a', '#68666c', '#8e8c90'], '44'); soften(g, S, S, 1.6); });

// How many of something to grow along these edges so that a very long coast stays cheap: a share of what would stand there, the same everywhere
export const share = (list, each, most) => Math.min(1, most / Math.max(1, list.reduce((n, e) => n + Math.max(0, e.b - e.a) / each, 0)));
export const wallShare = (walls, area, most) => Math.min(1, most / Math.max(1, walls.reduce((n, w) => n + (w.b - w.a) * (w.y1 - w.y0) / area, 0)));

// Marks that shine by themselves, by day a little and by night a lot. from, to: how bright a painted colour must be to count
export const shining = (key, from, to, k = 0.55) => ({ key: 'shine' + key, glsl: `vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float g = smoothstep(${from.toFixed(3)}, ${to.toFixed(3)}, dot(c, vec3(0.2126, 0.7152, 0.0722))); return max(lit, c * g * ${k.toFixed(3)} * 1.7); }` });
let lamp = null; // little lights: colour from the points, never darker than nearly full
export const lampMaterial = () => (lamp ||= terrainMaterial({ shade: [1, 1, 1], finish: { key: 'caveLamp', glsl: 'vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ return max(lit, c * 0.86) + c * 0.10 * facing; }' } }));
let jewel = null; // cut stones and metal: a firm light on some faces, the sky at a slant
export const jewelMaterial = () => (jewel ||= terrainMaterial({ shade: [1, 1, 1], finish: { key: 'caveJewel', glsl: 'vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float f = 1.0 - facing; return max(lit, c * 0.42) + (c * 0.5 + 0.12) * f * f * 0.5 * min(1.0, 0.25 + dot(lit, vec3(0.6))); }' } }));
// one material a maker's colour, for things made of the ground itself
const own = new Map(); export const groundOf = (key, shift, make, share = 0.12) => { const k = key + (shift?.key || ''); let m = own.get(k); if (!m) { const o = make(); m = terrainMaterial({ shift, ...o }); m.emissive.set(shift ? shift.picked : o.color).multiplyScalar(share); own.set(k, m); } return m; };

// A coloured crystal (iceKit's), flat faces
export function gem(S, foot, dir, r, len, hue, opts) { const a = S.col.length; crystal(S, foot, dir, r, len, opts); for (let i = a; i < S.col.length; i++) S.col[i] *= hue[i % 3]; }

// A tongue of the cover running over the lip and down the wall: grows out of the round edge, ends in a full drop.
// e: an edge (edges()), s: place along it, L: metres below the lip, w: half its width. shade(t) -> brightness, t = 0 at the lip .. 1
export function tongue(K, e, size, s, L, w, { fat = 0.1, sway = 0, shade = (t) => 0.86 + 0.22 * t, seg = 7, neck = 0.8, drop = 1 } = {}) {
  const o = size.overhang, t = Math.min(size.capBevel, (e.top - e.lip) / 2), skin = (h) => o - t + Math.sqrt(Math.max(0, t * t - (t - h) * (t - h)));
  const rows = [[-t * 0.8, w * 2.3, skin(t * 0.8) - 0.05], [-t * 0.3, w * 2, skin(t * 0.3) + 0.012], [-0.012, w * 1.6, Math.max(fat * 0.8, skin(t * 0.1) + 0.03)], [Math.min(0.06, L * 0.2), w * 1.15, fat], [L * 0.4, w * neck, fat * 0.94], [L * 0.7, w * neck * drop, fat * 1.02], [L * 0.88, w * neck * 0.84 * drop, fat * 1.0], [L * 0.975, w * neck * 0.42 * drop, fat * 0.66]].filter((q, i, a) => !i || q[0] > a[i - 1][0] + 0.004);
  const mid = (d) => s + sway * B.smooth(0, 1, d / L), rings = rows.map(([d, a, out]) => Array.from({ length: seg }, (_, i) => { const q = i / (seg - 1) * Math.PI, end = i === 0 || i === seg - 1; return e.pt(mid(d) + Math.cos(q) * a, end ? -0.2 : Math.max(0, out * Math.pow(Math.sin(q), 0.75)), e.lip - d); }));
  K.loft(rings, [e.pt(s, -0.1, e.lip + t * 0.8), e.pt(mid(L), -0.02, e.lip - L)], (k) => { const c = shade(Math.max(0, k < 0 ? 0 : k >= rows.length ? 1 : rows[k][0] / L)); return [c, c, c]; });
}
// A hanging spike with soft swellings, and the same standing up. at: middle of its root, len below 0 hangs
export function spike(K, at, r, len, R, colour, { seg = 8, sink = 0.12, blunt = 0.16, lean = [0, 0], waist = 0.07 } = {}) {
  const ph = R() * 6, prof = [[-sink / Math.abs(len), 1.22], [0.05, 1], [0.22, 0.8], [0.42, 0.6], [0.63, 0.42], [0.83, 0.27], [0.965, blunt]].map(([t, k], i) => [t, k * (1 + (i > 1 && i < 6 ? waist * Math.sin(ph + i * 2.4) : 0))]);
  const ring = ([t, k]) => Array.from({ length: seg }, (_, i) => { const a = i / seg * B.TAU + ph, q = Math.max(0, t); return [at[0] + lean[0] * q + Math.cos(a) * r * k, at[1] + len * t, at[2] + lean[1] * q + Math.sin(a) * r * k]; });
  K.loft(prof.map(ring), [[at[0], at[1] - Math.sign(len) * sink, at[2]], [at[0] + lean[0], at[1] + len, at[2] + lean[1]]], (k) => colour(Math.min(1, Math.max(0, k / (prof.length - 1)))));
}
// A mushroom on its own axes: put(x, up, z). tone: { cap, rim, under, stem } linear colours
export function mushroom(K, put, { h, r, x = 0, z = 0, lean = 0, turn = 0, tone, seg = 9, dome = 0.72, spots = null, R = null }) {
  const c = Math.cos(turn), d = Math.sin(turn), at = (q) => [x + c * lean * q * q, h * q, z + d * lean * q * q], tilt = lean / Math.max(h, 0.1) * 0.7;
  K.rod([-0.2, 0.05, 0.55, 1.04].map((q) => { const p = at(q); return put(...p); }), [r * 0.34, r * 0.3, r * 0.2, r * 0.22], () => tone.stem, { seg: 6 });
  const o = at(1), ring = (f, y) => Array.from({ length: seg }, (_, i) => { const a = turn + i / seg * B.TAU, u = Math.cos(a) * r * f, v = Math.sin(a) * r * f; return put(o[0] + c * u - d * v, o[1] + y * r - u * tilt, o[2] + d * u + c * v); });
  K.loft([ring(0.3, 0.12), ring(0.86, -0.02), ring(1, 0.08), ring(0.93, dome * 0.46), ring(0.62, dome * 0.84), ring(0.26, dome * 0.98)], [put(o[0], o[1] + 0.14 * r, o[2]), put(o[0], o[1] + dome * r, o[2])], (k) => (k < 1 ? tone.under : k < 2 ? tone.under.map((v) => v * 1.1) : k < 3 ? tone.rim : tone.cap));
  if (spots && R) for (let i = 0; i < 5; i++) { const a = turn + i * 2.4 + R(), f = i ? 0.5 + 0.22 * (i & 1) : 0.05, y = dome * Math.sqrt(1 - f * f * 0.86) , q = r * (0.12 + 0.07 * R()), u = Math.cos(a) * r * f, v = Math.sin(a) * r * f, m = put(o[0] + u, o[1] + y * r, o[2] + v), up = put(o[0] + u * 1.5, o[1] + y * r + r * 0.7, o[2] + v * 1.5), n = B.unit(up.map((w, j) => w - m[j])), lay = B.stand(m, n, a); K.lump(lay, () => q, [[0.9, -0.05 * r - 0.01], [1, 0.02 * r], [0.7, 0.07 * r]], 0.09 * r, () => spots, 6); }
}
