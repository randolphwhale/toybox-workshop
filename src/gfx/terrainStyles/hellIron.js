// Hell, iron city: the walls of the city below. Black iron plates, riveted, with a floor of dark red tiles in an iron frame.
//   chains   heavy chains hang from hooks along the edge, and spikes stand out of the plates.
//   windows  tall pointed windows with fire behind the bars.
import { batchMesh, beside, blend, burning, clamp, colour, curve, edgeSpots, flatPaint, frame, infernal, lampMesh, newBatch, onLand, overlay, picture, put, rgb, slab, smooth, soft, standing, step, TAU, template, tube, turned, UP, wallFor, wallSpots, THREE } from './hellKit.js';

const TILE = '#b0333f', IRON = '#575068', OVER = 0.16;
function floor() { // 8 m: tiles set in diamonds, a heavy iron strap with rivets every 4 m
  const a = soft(6, 6, 601), grain = soft(230, 230, 602), blot = soft(40, 40, 603), base = rgb(TILE), light = rgb('#d95452'), dark = rgb('#7d1f35'), gap = rgb('#541a30'), iron = rgb(IRON), shine = rgb('#8a82a0'), black = rgb('#322c40');
  return picture(1024, 1024, (u, v) => { const X = u * 8, Y = v * 8, p = (X + Y) / 1, q = (X - Y) / 1, i = Math.floor(p), j = Math.floor(q), x = p - i - 0.5, y = q - j - 0.5, e = 0.5 - Math.max(Math.abs(x), Math.abs(y)), id = (((i * 7 + j * 13) % 5) + 5) % 5, g = 1 + (grain(u, v) - 0.5) * 0.06;
    let col = blend(base, id > 2 ? light : dark, [0.12, 0.3, 0, 0.16, 0.28][id]); col = blend(col, x + y < 0 ? light : dark, 0.4 * smooth(0.12, 0.03, e)); col = blend(gap, col, smooth(0.02, 0.045, e)); col = blend(col, dark, 0.3 * smooth(0.5, 0.8, a(u, v)));
    const sx = Math.abs(((X + 2) % 4) - 2), sy = Math.abs(((Y + 2) % 4) - 2), s = Math.min(sx, sy), W = 0.2; // straps along the lines x, y = 0, 4
    if (s < W + 0.05) { col = blend(col, black, 0.75 * smooth(W + 0.05, W, s)); if (s < W) { col = blend(iron, shine, 0.18 * blot(u, v)); col = blend(col, shine, 0.6 * smooth(0.05, 0.015, W - s)); const along = sx < sy ? Y : X, r = Math.hypot(((along + 0.5) % 1) - 0.5, s); if (sx < sy || sx > sy) { col = blend(col, black, 0.7 * smooth(0.1, 0.085, r)); col = blend(col, shine, smooth(0.08, 0.05, r) * 0.9); } } }
    return col.map((x) => Math.min(255, x * g)); });
}
function plates() { // 8 m: tall plates in offset rows, rivets down each side, rust weeping from the joints
  const a = soft(7, 7, 611), streak = soft(70, 6, 612), grain = soft(200, 200, 613), base = rgb(IRON), light = rgb('#7d7594'), dark = rgb('#393247'), rust = rgb('#a2433f'), H = 1.6, W = 2;
  return picture(1024, 1024, (u, v) => { const X = u * 8, Y = v * 8, j = Math.floor(Y / H), ox = (j % 2) * W / 2, i = Math.floor((X + ox) / W), x = X + ox - i * W, y = Y - j * H, e = Math.min(x, W - x, y, H - y), id = ((i % 4) * 3 + j * 5) % 7, g = 1 + (grain(u, v) - 0.5) * 0.05;
    let col = blend(base, id > 3 ? light : dark, [0.22, 0.1, 0.02, 0.14, 0.06, 0.16, 0.24][id]); col = blend(col, a(u, v) > 0.5 ? light : dark, Math.abs(a(u, v) - 0.5) * 0.5);
    col = blend(col, rust, 0.7 * smooth(0.52, 0.8, streak(u, v)) * smooth(1.2, 0.05, y)); col = blend(col, Math.min(x, y) < Math.min(W - x, H - y) ? light : dark, 0.7 * smooth(0.09, 0.04, e)); col = blend(rgb('#241f30'), col, smooth(0.012, 0.035, e));
    const rx = Math.min(x, W - x) - 0.2, ry = ((y - 0.2) % 0.4 + 0.4) % 0.4, r = Math.hypot(rx, ry > 0.2 ? ry - 0.4 : ry); col = blend(col, dark, 0.8 * smooth(0.082, 0.065, r)); col = blend(col, light, smooth(0.06, 0.03, r)); if (r < 0.06 && rx + ry * 0 < -0.02) col = blend(col, rgb('#a79fc0'), 0.4); return col.map((x) => Math.min(255, x * g)); });
}
const I1 = '#4a4359', I2 = '#6f6786', TIP = '#a9a0c2';
const spike = () => template('hellspike', () => turned([[0, -0.2], [0.46, -0.2], [0.46, 0.05, 1], [0.34, 0.12, 1], [0.24, 0.13], [0.12, 0.6], [0, 1]], 8));
const thornIron = () => template('hellhook', () => tube(curve(8, (t) => [0, 0.62 * t + 0.02, 0.34 * Math.sin(t * 2.1)]), (t) => 0.13 * (1 - 0.86 * t), { seg: 7, up: [1, 0, 0] }));
const link = () => template('helllink', () => { const g = new THREE.TorusGeometry(0.34, 0.13, 5, 9); g.scale(1, 1.45, 1); return g; });
const ring = () => template('hellring', () => turned([[0, -0.5], [0.5, -0.5], [0.5, 0.35], [0.4, 0.5], [0, 0.5]], 8));
function chains({ runs, blocks, shift }) {
  const B = newBatch(), c1 = colour(I1, 1, shift.earth), c2 = colour(I2, 1, shift.earth), c3 = colour(TIP, 1, shift.earth), brass = colour('#c9843c'), brass2 = colour('#e8b05a');
  const hooks = edgeSpots(runs, { every: 2.3, jitter: 0, chance: 1, ends: 0.3, max: 110 }).filter((q) => q.run.drop > 0.5);
  hooks.forEach((h, i) => { const u = beside(h.out), q = step(h.p, [h.out, -0.03]); q[1] = (h.run.top + h.run.lip) / 2; put(B, ring(), frame(q, u, UP, [0.3, 0.36, 0.16]).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), c2); put(B, thornIron(), frame(step(q, [h.out, 0.04]), u, UP, 0.82), (x, y) => (y > 0.42 ? c3 : c1));
    const next = hooks[i + 1]; if (!next || (h.side ? next.side !== h.side || next.i !== h.i + 1 : next.run !== h.run)) return; const q2 = step(next.p, [next.out, 0.05]), a = step(h.p, [h.out, 0.05]); a[1] = q[1] - 0.1; q2[1] = (next.run.top + next.run.lip) / 2 - 0.1; const cross = next.out[0] - h.out[0], away = next.out[2] - h.out[2], bow = 0.125 * Math.hypot(q2[0] - a[0], q2[2] - a[2]) * Math.hypot(cross, away) * Math.sign(cross * (q2[0] - a[0]) + away * (q2[2] - a[2])), mid = [h.out[0] + next.out[0], h.out[2] + next.out[2]].map((x) => x / 2); /* round a curve the chain keeps off the wall */ const span = Math.hypot(q2[0] - a[0], q2[2] - a[2]), sag = Math.min(h.run.drop * 0.6, 0.75), len = span * 1.22, n = Math.max(4, Math.round(len / 0.34));
    const at = (t) => { const s = 4 * t * (1 - t); return [a[0] + (q2[0] - a[0]) * t + mid[0] * bow * s, a[1] + (q2[1] - a[1]) * t - sag * s, a[2] + (q2[2] - a[2]) * t + mid[1] * bow * s]; };
    for (let k = 0; k <= n; k++) { const t = (k + 0.0) / n, o = at(t), p1 = at(Math.min(1, t + 0.02)), p0 = at(Math.max(0, t - 0.02)), d = p1.map((x, j) => x - p0[j]), l = Math.hypot(...d), e = d.map((x) => x / l), w = h.out, side = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]]; put(B, link(), (k % 2 ? frame(o, w, e, 0.29) : frame(o, side, e, 0.29)), k % 2 ? c1 : c2); } });
  for (const { p, n, r, R } of wallSpots(blocks, { cell: [2, 1.6], chance: 0.62, r: [0.3, 0.4], top: 1.25, foot: 0.1, max: 34 })) { const k = r * (1.5 + 0.4 * R()); put(B, spike(), standing(p, n, [k * 0.85, k * 1.1, k * 0.85], 0.4), (x, y) => (y > 0.55 ? c3 : y > 0.13 ? c2 : y > 0.05 ? brass2 : brass)); }
  return batchMesh(B);
}
// Pointed arch, w wide and h high to each side of the middle
const arch = (w, h, n = 7) => { const s = h - w * 1.5, R = w * 2, pts = [[-w, -h], [w, -h]], top = Math.PI / 3 * 1; for (let i = 0; i <= n; i++) { const a = i / n * top; pts.push([-w + R * Math.cos(a), s + R * Math.sin(a) * 0.87]); } for (let i = n - 1; i >= 0; i--) { const a = i / n * top; pts.push([w - R * Math.cos(a), s + R * Math.sin(a) * 0.87]); } return pts; };
function windows({ runs, blocks, shift }) {
  const B = newBatch(), G = newBatch(), c1 = colour(I1, 0.8, shift.earth), c2 = colour(I2, 1, shift.earth), c3 = colour(TIP, 1, shift.earth), hot = [colour('#fff0a0'), colour('#ffb93e'), colour('#ff6a2a'), colour('#d8273a')];
  for (const { p, u, n, r, R } of wallSpots(blocks, { cell: [2.05, 2.5], chance: 0.95, r: [0.42, 0.95], top: 0.62, foot: 0.14, max: 30 })) { const h = r * 0.98, w = Math.min(0.44, h * 0.46), key = `${h.toFixed(1)}`, H = +key, k = h / H, W = Math.min(0.44, H * 0.46), at = (z, x = 0) => frame(step(p, [n, z], [u, x]), u, UP, [k, k, 1]);
    put(B, slab('hellwin' + key, arch(W + 0.13, H + 0.08), 0.13, 0.04), at(0), (x, y, z) => (z > 0.08 ? c2 : c1)); put(G, slab('hellfire' + key, arch(W, H - 0.05), 0.135, 0.004), at(0), (x, y) => { const t = (y + H) / (2 * H); return hot[t < 0.25 ? 0 : t < 0.5 ? 1 : t < 0.8 ? 2 : 3]; });
    const bar = (x0, y0, x1, y1, d) => { const L = Math.hypot(x1 - x0, y1 - y0); put(B, slab('hellbar', [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], 1, 0.08), at(0.13).multiply(new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, 0)).multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(y1 - y0, x1 - x0))).multiply(new THREE.Matrix4().makeScale(L, d, 0.045)), c1); };
    bar(0, -H + 0.02, 0, H - 0.12, 0.07); for (const s of [-1, 1]) bar(s * W * 0.55, -H + 0.02, s * W * 0.55, H - W * 1.2, 0.05); bar(-W, -H * 0.1, W, -H * 0.1, 0.06); put(B, slab('hellsill' + key, [[-W - 0.2, -H - 0.1], [W + 0.2, -H - 0.1], [W + 0.16, -H + 0.04], [-W - 0.16, -H + 0.04]], 0.2, 0.03), at(0), c3); }
  for (const { p, out, R, run } of edgeSpots(runs, { every: 1.9, jitter: 0, chance: 1, ends: 0.3, max: 70 })) { if (run.drop < 0.3) continue; const q = step(p, [out, -0.12]); q[1] = run.top - 0.02; put(B, spike(), standing(q, UP, [0.32, 0.42, 0.32], 0.4), (x, y) => (y > 0.55 ? c3 : c2)); }
  return [batchMesh(B), lampMesh(G, batchMesh)].filter(Boolean);
}
export default {
  id: 'hellIron', label: 'Hell: iron city', words: { cover: 'Tiles', earth: 'Iron' }, design: { cover: TILE, earth: { v1: IRON, v2: IRON } },
  shape: { overhang: OVER, capT: 0.36, capR: 0.2, capBevel: 0.09, bodyR: 0.16, bodyBevel: 0.09 }, lipShade: 0.7, sideTop: 1.12, sideBottom: 0.82, blades: false, curved: {},
  cover: { paint: flatPaint(TILE), patch: 7, tint: { warm: [1.06, 1, 0.96], cool: [0.9, 0.9, 1], soft: [0.2, 0.8] }, material: { paint: overlay('hellfloor', floor, 8, TILE, 'ground', 0.9), finish: infernal({ warm: 0.7, hot: false }) } },
  sides: { tint: { warm: [1.1, 1, 0.96], cool: [0.88, 0.92, 1.02], freq: [1 / 6, 1 / 3, 1 / 6] }, glow: '#1d1826', material: { finish: infernal({ warm: 0.5, wet: 0.1, hot: false }) } },
  vary: { label: 'Walls',
    v2: { label: 'Chains', sides: wallFor('v2', IRON, overlay('hellplates', plates, 8, IRON, 'wall')), ...onLand(chains) },
    v1: { label: 'Windows', sides: wallFor('v1', IRON, overlay('hellplates', plates, 8, IRON, 'wall')), ...onLand(windows) } },
};
