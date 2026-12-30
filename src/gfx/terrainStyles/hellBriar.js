// Hell, burning field: the meadow as it grows down there. Crimson grass that never stops smouldering, on bruised plum earth.
//   briars  thorned stems as thick as an arm climb the wall and hook over the edge, with buds that glow.
//   embers  the grass hangs far over the edge in long tongues, and burns at the tips.
import { batchMesh, beside, blend, clamp, colour, curve, edgeSpots, flatPaint, frame, glowing, infernal, lampMesh, marks, newBatch, onLand, overlay, picture, put, rgb, smooth, soft, standing, step, TAU, template, tube, turned, UP, wallFor, THREE } from './hellKit.js';
import { grassTop } from './meadow.js';
import { terrainMaterial } from '../terrainMaterial.js';

const GRASS = '#a82540', EARTH = '#7a4a78', OVER = 0.17;
const field = () => grassTop({ base: GRASS, warm: '#ff6a3c', cool: '#7c1a50', n: 22000, w: [0.9, 1.45], l: [6, 13], a: 0.26, light: 0.2, spread: 0.88, blur: 0.5 });
// Where the grass smoulders: slow patches glow at the roots
const SMOULDER = marks('hellSmoulder', /* glsl */`
vec3 hellMark(vec3 p, vec3 n, vec3 c, vec3 own){ float a = 0.6 * tbN(p * 0.33 + 5.0) + 0.4 * tbN(p * 0.9 + 21.0), patchy = smoothstep(0.52, 0.80, a), strand = smoothstep(0.10, 0.34, c.r * 0.35 + c.g);
  float k = patchy * (0.12 + 0.88 * strand); tbHot = clamp(0.75 * k, 0.0, 1.0); return mix(c, vec3(1.0, 0.27, 0.05), 0.5 * k); }`);
function plum() { // 8 m: soft level beds, broken by roots
  const a = soft(5, 9, 701), b = soft(14, 20, 702), w = soft(5, 5, 703), r1 = soft(9, 4, 704), r2 = soft(15, 6, 705), where = soft(5, 4, 706), base = rgb(EARTH), l = rgb('#a4688f'), d = rgb('#52305c');
  return picture(1024, 1024, (u, v) => { const y = v + (w(u, v) - 0.5) * 0.07, k = y * 9, i = Math.floor(k), f = k - i, t = [0.3, -0.35, 0.12, -0.2, 0.42, -0.1, 0.22, -0.4, 0.02][((i % 9) + 9) % 9], n = [0.3, -0.35, 0.12, -0.2, 0.42, -0.1, 0.22, -0.4, 0.02][(((i + 1) % 9) + 9) % 9], s = t + (n - t) * smooth(0.86, 1, f) + (a(u, v) - 0.5) * 0.5 + (b(u, v) - 0.5) * 0.3; let col = blend(base, s > 0 ? l : d, clamp(Math.abs(s)));
    for (const [f, k, wide, g0] of [[r1, 0.5, 0.045, 0], [r2, 0.5, 0.035, 0.37]]) { const e = f(u, v + g0) - k, here = smooth(0.45, 0.62, where(u + g0, v)), th = wide * here, m = Math.abs(e); if (th > 0.004) { col = blend(col, d, 0.75 * smooth(th * 1.9, th, m)); if (m < th) col = blend(col, e < 0 ? l : rgb('#8c4a70'), smooth(th, th * 0.55, m) * 0.9); } } return col; });
}
const S1 = colour('#3f2140'), S2 = colour('#6b3357'), T1 = colour('#f0c090'), T2 = colour('#8a4560'), E1 = colour('#ffd860'), E2 = colour('#ff8a1e'), E3 = colour('#e8301e');
const thorn = () => template('hellthorn', () => turned([[0, -0.1], [0.3, -0.1], [0.24, 0.1], [0.1, 0.55], [0, 1]], 6, { bend: (x, y, z) => [x + 0.25 * Math.max(0, y) ** 2, y, z] }));
const bud = () => template('hellbud', () => turned([[0, -0.6], [0.45, -0.45], [0.6, 0], [0.4, 0.5], [0.12, 0.85], [0, 1]], 9, { shape: (a) => 1 + 0.08 * Math.cos(a * 3) }));
const leafcup = () => template('hellcup', () => turned([[0, -0.75], [0.35, -0.72], [0.66, -0.2], [0.62, 0.1], [0.5, 0], [0, -0.2]], 9, { bend: (x, y, z) => [x, y + (y > 0 ? 0.2 * Math.cos(Math.atan2(z, x) * 3) : 0), z] }));
function briars({ runs }) {
  const B = newBatch(), G = newBatch(); let left = 60;
  for (const { p, out, R, run, w, near } of edgeSpots(runs, { every: 1.9, jitter: 0.28, chance: 1, ends: 0.4, max: 60 })) { if (run.drop < 0.6 || left-- <= 0) continue; const u = beside(out), land = !run.from, along = Math.abs(u[0]) > 0.5 ? 0 : 2, sg = land ? 1 : u[along], lo = land ? -w * 0.42 : run.from[along] + run.round[0] * 0.6 + 0.25, hi = land ? w * 0.42 : run.to[along] - run.round[1] * 0.6 - 0.25, H = run.drop, thick = 0.11 + 0.07 * Math.min(1, H / 4) + 0.03 * R(), way = R() < 0.5 ? -1 : 1, swing = (0.5 + 0.5 * R()) * Math.min(1.3, 0.4 + H * 0.28), ph = R() * 1.5;
    const lip = run.lip, top = run.top, pt = (s, y, z) => { if (land) { const e = near(clamp(s, lo, hi)), k = clamp((y - lip + H) / H, 0, 1), q = step(e.p, [e.out, z]); q[1] = y + k * (e.p[1] - top); return q; } let a = p[along] + s * sg; a = clamp(a, lo, hi); const q = step(p, [out, z]); q[along] = a; q[1] = y; return q; };
    const pts = curve(Math.max(8, Math.round(H * 3.2)), (t) => pt(way * swing * Math.sin(t * (2.6 + H * 0.35) + ph), lip - H + t * (H - 0.06) - (t ? 0 : 0.1), -OVER + thick * 0.55 + 0.05 * Math.sin(t * 9))); const end = way * swing * Math.sin(2.6 + H * 0.35 + ph);
    pts.push(pt(end + 0.05 * way, lip + 0.06, thick * 0.7), pt(end + 0.12 * way, top + 0.02, thick * 0.55), pt(end + 0.22 * way, top + 0.17, -0.22), pt(end + 0.33 * way, top + 0.1, -0.5), pt(end + 0.36 * way, top - 0.03, -0.66));
    const n = pts.length, g = tube(pts, (t) => thick * (1.12 - 0.5 * t), { seg: 7, up: out }); put(B, g, new THREE.Matrix4(), (x, y) => (y > top - 0.05 ? S2 : S1));
    for (let i = 1; i < n - 1; i++) { const q = pts[i], a = R() * 2 - 1, side = i % 2 ? 1 : -1, d = [u[0] * side + out[0] * 0.75, 0.25 + 0.3 * a, u[2] * side + out[2] * 0.75], l = Math.hypot(...d), e = d.map((x) => x / l), k = thick * (1.7 + 0.6 * R()); put(B, thorn(), standing(step(q, [e, thick * 0.55]), e, [k * 0.75, k, k * 0.75], R() * 6), (x, y) => (y > 0.45 ? T1 : T2)); }
    for (const i of [Math.floor(n * 0.35), Math.floor(n * 0.68)]) { if (R() < 0.35 || H < 1.2) continue; const d = [out[0] * 0.8 + u[0] * 0.3 * way, 0.6, out[2] * 0.8 + u[2] * 0.3 * way], l = Math.hypot(...d), e = d.map((x) => x / l), k = 0.15 + 0.06 * R(), q = step(pts[i], [e, thick + k * 0.4]); put(B, leafcup(), standing(q, e, k * 1.15), S2); put(G, bud(), standing(q, e, k), (x, y) => (y > 0.45 ? E1 : y > -0.1 ? E2 : E3)); } }
  return [batchMesh(B), lampMesh(G, batchMesh)].filter(Boolean);
}
// Hanging grass: flat pointed blades, each bent its own way. y runs down, 0..1. The last stretch burns: its colour says so
const blade = (k) => template('hellblade' + k, () => { const g = new THREE.BufferGeometry(), pos = [], idx = []; [[0, 1], [0.3, 0.98], [0.6, 0.72], [0.82, 0.4]].forEach(([t, w]) => { const x = 0.35 * Math.sin(t * 2.2 + k * 1.7) * t, z = 0.10 * Math.sin(t * Math.PI); pos.push(x - w * 0.5, -t, z - 0.03, x, -t, z + 0.07 * w, x + w * 0.5, -t, z - 0.03); }); pos.push(0.35 * Math.sin(2.2 + k * 1.7), -1, 0.02);
  for (let i = 0; i < 3; i++) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) idx.push(i * 3 + a, i * 3 + 3 + a, i * 3 + b, i * 3 + b, i * 3 + 3 + a, i * 3 + 3 + b); for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) idx.push(9 + a, 12, 9 + b); idx.push(0, 1, 2); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; });
let fringeMat = null; const tips = () => (fringeMat ||= terrainMaterial({ amp: 0, finish: { key: 'hellTips', glsl: 'vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 colour, float facing){ return mix(lit * vec3(1.1, 1.0, 0.95), colour * 1.2, smoothstep(0.07, 0.24, colour.g)); }' } }));
function embers({ runs, shift }) {
  const B = newBatch(), tone = ['#c02a40', '#96204a', '#d43c3c', '#a82544'].map((c) => colour(c, 1, shift.cover)), dark = colour('#701a42', 1, shift.cover);
  for (const { p, out, R, run } of edgeSpots(runs, { every: 0.115, jitter: 0.5, chance: 1, ends: 0.02, max: 520 })) { if (run.drop < 0.3) continue; const s = p[0] * out[2] ** 2 + p[2] * out[0] ** 2, wave = 0.5 + 0.5 * Math.sin(s * 1.9 + run.top) * Math.cos(s * 0.7 + 1), l = Math.min(run.drop * 0.8, 0.26 + 0.85 * wave ** 1.5 * (0.5 + 0.5 * R()) + 0.16 * R()), w = 0.17 + 0.09 * R(), q = step(p, [out, -0.05 + 0.05 * R()]); q[1] = run.lip + 0.13;
    const c = tone[Math.floor(R() * 4)], hot = l > 0.5 && R() < 0.6; put(B, blade(Math.floor(R() * 5)), frame(q, beside(out), UP, [w * (R() < 0.5 ? 1 : -1), l + 0.13, 0.9]), (x, y) => (y < -0.95 ? (hot ? E1 : dark) : y < -0.75 ? (hot ? E2 : dark) : y < -0.5 && !hot ? dark : c)); }
  return batchMesh(B, tips());
}
// A tuft standing in the field: a few of those blades the other way up, lit at the tips
function tuft(B, { p, n, R }) { const many = 3 + Math.floor(R() * 3), turn = R() * TAU; for (let i = 0; i < many; i++) { const a = turn + i * 2.1, l = 0.3 + 0.26 * R(), hot = R() < 0.75, c = R() < 0.5 ? T_A : T_B; put(B, blade(Math.floor(R() * 5)), standing(step(p, [n, -0.03]), n, 1, a).multiply(new THREE.Matrix4().makeTranslation(0.05, 0, 0)).multiply(new THREE.Matrix4().makeRotationZ(-0.25 - 0.3 * R())).multiply(new THREE.Matrix4().makeScale(0.11, -l, 0.7)), (x, y) => (y < -0.95 ? (hot ? E1 : c) : y < -0.75 && hot ? E2 : c)); } }
const T_A = colour('#b8283e'), T_B = colour('#8a1f48'), wall = overlay('hellplum', plum, 8, EARTH, 'wall');
export default {
  id: 'hellBriar', label: 'Hell: burning field', words: { cover: 'Grass', earth: 'Earth' }, design: { cover: GRASS, earth: { v1: EARTH, v2: EARTH } },
  shape: { overhang: OVER, capT: 0.42, capR: 0.36, capBevel: 0.17, bodyR: 0.24, bodyBevel: 0.14 }, lipShade: 0.62, sideTop: 1.08, sideBottom: 0.78, curved: {},
  cover: { paint: field, patch: 4.5, tint: { warm: [1.12, 1.06, 0.9], cool: [0.86, 0.8, 1.1], soft: [0.2, 0.8] }, material: { paint: SMOULDER, finish: infernal({ warm: 0.6, glow: 1.2 }), shade: [0.75, 0.9, 1] } },
  sides: { tint: { warm: [1.08, 1, 0.98], cool: [0.86, 0.9, 1.02], freq: [1 / 6, 1 / 3, 1 / 6] }, glow: '#2a1530', material: { finish: infernal({ warm: 0.5, hot: false }) } },
  blades: { density: 0.2, max: 260, margin: 0.35, draw: tuft, material: () => tips() },
  vary: { label: 'Edge', v2: { label: 'Briars', sides: wallFor('v2', EARTH, wall), ...onLand(briars) }, v1: { label: 'Embers', sides: wallFor('v1', EARTH, wall), ...onLand(embers) } },
};
