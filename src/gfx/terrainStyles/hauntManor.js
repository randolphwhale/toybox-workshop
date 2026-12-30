// Haunting grounds, Old Manor: a big house that has stood empty. A wine-red carpet, worn pale where people used to walk, hangs over the edges with a gold cord
// and a fringe. Panelled: painted joinery, a field here and there out of true or gone. Papered: faded wallpaper between skirting and rail, coming away.
import * as THREE from 'three';
import { rng, canvas, canvasTexture, softField, soften } from '../terrainPaint.js';
import { terrainMaterial } from '../terrainMaterial.js';
import { Shapes, groundMaterial, edges } from './bogKit.js';
import { sweep } from './edges.js';
import { stamp } from './forestKit.js';
import { flatPaint, overlay, wallFor, TAU } from './desertKit.js';
import { landEdges, rimAlong, straights, walls, Boards } from './hauntKit.js';

const WINE = '#96495a', PAINT = '#7d9a94', PAPER = '#d3bf95', grey = (k) => [k, k, k];

// a sprig: a stem with pairs of leaves, l long, standing on 0, 0
function sprig(g, l, fill, leaves = 4) { g.fillStyle = fill; g.strokeStyle = fill; g.lineWidth = l * 0.045; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * 0.86); g.stroke();
  const leaf = (y, a, r) => { g.save(); g.translate(0, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 0.42, -r * 0.25, r * 0.32, -r * 0.8, 0, -r); g.bezierCurveTo(-r * 0.32, -r * 0.8, -r * 0.42, -r * 0.25, 0, 0); g.fill(); g.restore(); };
  for (let i = 0; i < leaves; i++) { const y = -l * (0.12 + 0.66 * i / leaves), r = l * (0.36 - 0.045 * i); leaf(y, 0.95, r); leaf(y, -0.95, r); } leaf(-l * 0.76, 0, l * 0.3); }
function carpet() { // 5 m: an ogee lattice with a sprig in every field, tone on tone
  return canvas(1024, 1024, (g, S) => { g.fillStyle = WINE; g.fillRect(0, 0, S, S); const n = 4, w = S / n, h = S / n;
    const ogee = (x, y, k) => { g.beginPath(); g.moveTo(x, y - h * k); g.bezierCurveTo(x + w * 0.06 * k, y - h * 0.45 * k, x + w * 0.5 * k, y - h * 0.42 * k, x + w * 0.5 * k, y); g.bezierCurveTo(x + w * 0.5 * k, y + h * 0.42 * k, x + w * 0.06 * k, y + h * 0.45 * k, x, y + h * k); g.bezierCurveTo(x - w * 0.06 * k, y + h * 0.45 * k, x - w * 0.5 * k, y + h * 0.42 * k, x - w * 0.5 * k, y); g.bezierCurveTo(x - w * 0.5 * k, y - h * 0.42 * k, x - w * 0.06 * k, y - h * 0.45 * k, x, y - h * k); g.closePath(); };
    for (let i = -1; i <= n; i++) for (let j = -1; j <= 2 * n; j++) { const x = (i + (j & 1 ? 0.5 : 0)) * w + w / 2, y = j * h; ogee(x, y, 1); if (j & 1) { g.fillStyle = '#8b4153'; g.fill(); } g.strokeStyle = '#aa6a69'; g.lineWidth = 8; g.stroke(); ogee(x, y, 0.86); g.strokeStyle = '#a05664'; g.lineWidth = 4; g.stroke(); g.save(); g.translate(x, y + h * 0.36); sprig(g, h * 0.78, '#a55c68'); g.restore(); }
    soften(g, S, S, 1.4); });
}
// Worn: broad paths where the pile is gone and only the pale weave is left, never the same twice
const RUG = overlay('hauntCarpet', carpet, 5, WINE, 'ground', 0.98), WORN = { key: 'hauntWorn' + RUG.key, uniforms: RUG.uniforms, glsl: RUG.glsl.replace('return colour * c / tbBase; }', /* glsl */`
  float k = 0.7 * tbN(p * 0.3 + 5.0) + 0.24 * tbN(p * 0.95 + 11.0) + 0.06 * tbN(p * 5.0), t = smoothstep(0.5, 0.74, k), nap = 0.93 + 0.14 * tbN(p * vec3(3.0, 3.0, 9.0));
  vec3 g = colour * c / tbBase; return mix(g, mix(g, vec3(0.50, 0.235, 0.235), 0.6), t) * nap; }`) };

function paper() { // 4 m: broad stripes, a sprig up each second one
  return canvas(1024, 1024, (g, S) => { g.fillStyle = PAPER; g.fillRect(0, 0, S, S); const n = 5, w = S / n;
    for (let i = 0; i < n; i++) { g.fillStyle = '#c6af84'; g.fillRect(i * w, 0, w * 0.46, S); g.fillStyle = '#b59a72'; g.fillRect(i * w - 3, 0, 5, S); g.fillRect(i * w + w * 0.46 - 2, 0, 5, S); for (let j = 0; j < 4; j++) stamp(g, S, S, i * w + w * 0.73, (j + (i & 1 ? 0.5 : 0) + 0.45) * S / 4, 130, 0, (g) => sprig(g, 150, '#ab8d72', 3)); }
    softField(g, S, 107, 20, 60, 150, ['#e2d2ab', '#b89f78'], '38'); soften(g, S, S, 1); });
}
const AGED = overlay('hauntPaper', paper, 4, PAPER, 'wall'), STAIN = (o) => ({ ...o, key: 'hauntAged' + o.key, glsl: o.glsl.replace('return colour * c / tbBase; }', /* glsl */`
  vec3 q = p * vec3(0.55, 0.22, 0.55); float k = 0.7 * tbN(q + 4.0) + 0.3 * tbN(q * 2.7 + 8.0), t = smoothstep(0.56, 0.6, k), rim = t * (1.0 - smoothstep(0.6, 0.66, k)); vec3 made = colour * c / tbBase; return made * mix(vec3(1.0), vec3(0.86, 0.78, 0.68), t * 0.75) * (1.0 - 0.16 * rim); }`) }); // old damp, with a tide mark
const PAPERED = { ...wallFor('v1', PAPER, STAIN(AGED)), crisp: { paint: STAIN(AGED.round(16)) } };

function wood() { return canvas(256, 512, (g, S, H) => { const R = rng(111); g.fillStyle = '#f1f0ee'; g.fillRect(0, 0, S, H); g.lineCap = 'round'; for (let i = 0; i < 150; i++) { const l = 80 + 220 * R(), q = (R() - 0.5) * 16; stamp(g, S, H, R() * S, R() * H, l, 0, (g) => { g.strokeStyle = R() < 0.6 ? 'rgba(120,112,104,0.16)' : 'rgba(255,255,255,0.4)'; g.lineWidth = 1.5 + 3 * R(); g.beginPath(); g.moveTo(0, -l / 2); g.quadraticCurveTo(q, 0, 0, l / 2); g.stroke(); }); } soften(g, S, H, 0.8); }); }
const tint = { warm: [1.05, 1.02, 0.97], cool: [0.9, 0.93, 0.97], freq: [1 / 5, 1 / 3, 1 / 5] };
const joinery = groundMaterial((shift) => { const m = terrainMaterial({ map: canvasTexture(wood()), color: PAINT, rotate: false, shift, ...tint, shade: [0.95, 0.92, 0.92] }); m.emissive.set('#1b2523'); return m; });
let trimMat = null; const trim = () => { if (!trimMat) { trimMat = terrainMaterial({ map: canvasTexture(wood()), color: '#8a6a5c', rotate: false, ...tint, shade: [0.95, 0.92, 0.92] }); trimMat.emissive.set('#241a16'); } return trimMat; };
let goldMat = null; const gold = () => { if (!goldMat) { goldMat = terrainMaterial({ color: '#d0a659', warm: [1.06, 1.02, 0.94], cool: [0.9, 0.9, 0.92], freq: [1 / 4, 1 / 4, 1 / 4], shade: [0.8, 0.9, 1] }); goldMat.emissive.set('#33230c'); } return goldMat; };

// A twisted cord along the edge and a fringe under it, a few threads short in places
function fringe(list, K) {
  const S = new Shapes(), total = list.reduce((n, e) => n + e.end - e.start, 0), cell = Math.max(0.16, total / 380);
  for (const e of list) { const y = e.lip + 0.045, steps = [], add = (a, b, most) => { const n = Math.max(1, Math.ceil((b - a) / most)); for (let i = 0; i < n; i++) steps.push(a + (b - a) * i / n); }; add(e.start, e.a, 0.12); add(e.a, e.b, 6); add(e.b, e.end, 0.12); steps.push(e.end);
    S.add(steps.map((s) => Array.from({ length: 5 }, (_, i) => { const q = i / 5 * TAU; return e.rim(s, -0.02 + Math.cos(q) * 0.05, y + Math.sin(q) * 0.05); })), steps.map(() => grey(1.1)));
    rimAlong(e, cell, 17, (s, R) => { const thin = Math.sin(s * 0.9 + e.line % 5) * Math.cos(s * 0.37 + 2); if (thin > 0.82 && R() < 0.75) return; const L = Math.min(e.drop * 0.5, 0.25 + 0.06 * R()), w = cell * 0.42, sway = (R() - 0.5) * 0.05, row = [[0, 0.55, 0.035, 0.86], [0.1, 0.5, 0.032, 0.78], [L, 1.05, 0.036, 1.12]];
      S.add(row.map(([d, f, h]) => Array.from({ length: 3 }, (_, i) => { const q = (i / 3 + 0.25) * TAU; return e.rim(s + sway * d / L + Math.cos(q) * w * f, -0.045 + Math.sin(q) * h, y - 0.02 - d); })), row.map((q) => grey(q[3] * (0.94 + 0.12 * R())))); }); }
  return S.mesh(gold(), 'fringe');
}
// Panelling: skirting, rails and stiles, with raised fields between them. The bays are shared out evenly over each wall
function panels(list, material) {
  const B = new Boards(1.6), D = 0.05;
  for (const w of list) { const W = w.s1 - w.s0, H = w.y1 - w.y0; if (W < 0.5 || H < 0.4) continue; const e = 0.02, s0 = w.s0 - e, s1 = w.s1 + e, skirt = w.foot && H > 1.15 ? 0.3 : 0.12, y0 = w.y0 + skirt, top = Math.min(0.16, H * 0.16), y1 = w.y1 - top;
    if (w.foot && H > 1.15) { B.add(w, [s0 - 0.05, s1 + 0.05, w.y0 - 0.04, w.y0 + skirt - 0.05], [-0.2, D + 0.07], 0.03, 0.94, { grain: 'x', off: w.line % 7 / 7 }); B.add(w, [s0 - 0.02, s1 + 0.02, w.y0 + skirt - 0.07, w.y0 + skirt + 0.02], [-0.2, D + 0.035], 0.03, 1.04, { grain: 'x' }); } else B.add(w, [s0, s1, w.y0 - (w.foot ? 0.04 : 0), y0], [-0.2, D], 0.018, 0.96, { grain: 'x' });
    B.add(w, [s0, s1, y1, w.y1 + (w.lip ? 0.1 : 0.012)], [-0.2, D], 0.018, 1, { grain: 'x', off: 0.3 });
    const h = y1 - y0, rows = h > 2.5 ? [0.85, ...Array(Math.max(1, Math.round((h - 0.85) / 1.9))).fill(0)] : [0], rest = (h - (rows[0] || 0)) / rows.filter((r) => !r).length, n = Math.max(1, Math.round(W / 1.35)), bay = W / n, st = Math.min(0.17, bay * 0.2); let y = y0;
    for (let i = 0; i <= n; i++) { const m = w.s0 + i * bay, a = i === 0 ? s0 : m - st / 2, b = i === n ? s1 : m + st / 2; B.add(w, [a, i === 0 ? s0 + st * 0.8 : i === n ? s1 : b, y0 - 0.02, y1 + 0.02].map((v, k) => (i === n && k === 0 ? s1 - st * 0.8 : v)), [-0.2, D - 0.004], 0.018, 0.98 + 0.04 * (i & 1), { off: i * 0.31 }); }
    rows.forEach((r, j) => { const tall = r || rest, a = y, b = y + tall; y = b; if (j < rows.length - 1) B.add(w, [s0, s1, b - 0.08, b + 0.08], [-0.2, D], 0.018, 1, { grain: 'x', off: j * 0.4 });
      for (let i = 0; i < n; i++) { const R = rng((w.line * 31 + i * 7 + j * 101) | 0), q = R(), m = [w.s0 + i * bay + st / 2 + 0.07 + (i ? 0 : st * 0.3), w.s0 + (i + 1) * bay - st / 2 - 0.07 - (i === n - 1 ? st * 0.3 : 0), a + (j ? 0.08 : 0) + 0.07, b - (j < rows.length - 1 ? 0.08 : 0) - 0.07]; if (m[1] - m[0] < 0.25 || m[3] - m[2] < 0.2) continue;
        if (q < 0.045 && n > 2) { B.add(w, m.map((v, k) => v + (k & 1 ? 0.05 : -0.05)), [-0.2, 0.004], 0.002, 0.14); continue; } // gone: only the dark behind it
        B.add(w, m, [-0.2, D + 0.012], Math.min(0.085, (m[1] - m[0]) * 0.18, (m[3] - m[2]) * 0.2), 0.97 + 0.08 * R(), { turn: q > 0.95 && tall < (m[1] - m[0]) * 2.2 ? (R() < 0.5 ? -1 : 1) * 0.045 : 0, off: R() }); } }); }
  return B.mesh(material, 'panelling');
}
// Papered walls: skirting, a rail under the ceiling, and strips of paper that have let go at the top and rolled forward
const PLASTER = [0.45, 0.36, 0.32], BACK = [1.02, 0.94, 0.8], FRONT = [0.83, 0.71, 0.5];
let peelMat = null; const peeled = () => { if (!peelMat) { peelMat = terrainMaterial({ color: '#d9c9a6', amp: 0.4, warm: [1.04, 1.01, 0.96], cool: [0.92, 0.94, 0.98], shade: [1, 1, 1] }); peelMat.emissive.set('#241f16'); } return peelMat; };
function papered(list) {
  const B = new Boards(1.6), S = new Shapes(); let left = 26;
  for (const w of list) { const W = w.s1 - w.s0, H = w.y1 - w.y0; if (W < 0.5 || H < 0.5) continue; const s0 = w.s0 - 0.015, s1 = w.s1 + 0.015, tall = H > 1.3;
    if (w.foot) { const k = tall ? 0.34 : 0.18; B.add(w, [s0 - 0.05, s1 + 0.05, w.y0 - 0.04, w.y0 + k - 0.08], [-0.2, 0.07], 0.025, 0.95, { grain: 'x', off: w.line % 5 / 5 }); B.add(w, [s0 - 0.02, s1 + 0.02, w.y0 + k - 0.1, w.y0 + k], [-0.2, 0.045], 0.03, 1.08, { grain: 'x' }); }
    const rail = w.head && tall ? w.y1 - 0.12 : null; if (rail) B.add(w, [s0 - 0.02, s1 + 0.02, rail - 0.05, rail + (w.lip ? 0.26 : 0.132)], [-0.2, 0.055], 0.03, 1.02, { grain: 'x', off: 0.4 });
    if (!rail || H < 1.7) continue;
    const every = 1.6, hi = rail - 0.05; for (let i = Math.floor(w.s0 / every); i * every < w.s1; i++) { const R = rng((w.line * 17 + i * 131) | 0), m = (i + 0.3 + 0.4 * R()) * every; if (R() > 0.42 || m < w.s0 + 0.5 || m > w.s1 - 0.5 || left-- < 1) continue; const half = 0.24 + 0.2 * R(), L = Math.min(H - 0.8, 0.45 + 0.95 * R()), lean = (R() - 0.5) * 0.3;
      // the bare plaster it has left behind, with a torn foot
      const N = 7, edge = (x) => hi - L - 0.05 * Math.sin(x * 9 + i) - 0.04 * Math.sin(x * 23 + i * 2), P = (o, g) => [...Array.from({ length: N + 1 }, (_, k) => { const x = (k / N * 2 - 1) * (half + g); return w.pt(m + x + lean * 0.3, o, edge(x) - g); }), w.pt(m + half + g, o, hi + 0.03), w.pt(m - half - g, o, hi + 0.03)]; S.add([P(-0.15, 0.012), P(0.006, 0.012), P(0.012, 0)], [PLASTER.map((v) => v * 0.8), PLASTER.map((v) => v * 0.8), PLASTER]);
      // the strip itself: hangs from the torn foot, its loose end rolled forward and down
      const T = 9, foot = hi - L, r = 0.09 + 0.03 * R(), long = L * 0.62, rows = []; for (let k = 0; k <= T; k++) { const t = k / T, q = t < 0.55 ? 0 : (t - 0.55) / 0.45 * 4.4; const y = t < 0.22 ? foot + 0.1 * Math.sin(t / 0.22 * Math.PI) : foot - (Math.min(t, 0.55) - 0.22) * long * 1.6, o = t < 0.22 ? 0.03 + 0.1 * (t / 0.22) : 0.13 + 0.05 * t; rows.push(q ? [o + r - Math.cos(q) * r * (1 - 0.35 * q / 4.4), y - Math.sin(q) * r * (1 - 0.35 * q / 4.4)] : [o, y]); }
      const ring = rows.map(([o, y], k) => { const [a, b] = [rows[Math.max(0, k - 1)], rows[Math.min(T, k + 1)]], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, no = [-d[1] / l * 0.012, d[0] / l * 0.012], f = half * (1 - 0.12 * k / T), x = m + lean * (0.3 + k / T * 0.4); return [w.pt(x - f, o, y), w.pt(x + f, o, y), w.pt(x + f, o + no[0], y + no[1]), w.pt(x - f, o + no[0], y + no[1])]; });
      S.add(ring, ring.map((_, k) => { const s = 0.92 + 0.12 * Math.sin(k); return [FRONT, FRONT, BACK, BACK].map((c) => c.map((v) => v * s)); })); } }
  return [B.mesh(trim(), 'skirting'), S.mesh(peeled(), 'peeling')].filter(Boolean);
}

// Slopes, rings, paths and drawn land: the cord and fringe, and a skirting that follows the wall round every bend
function skirted(list, K, seed, material) {
  const B = { pos: [], nor: [], col: [], idx: [] }, o = K.overhang; for (const e of list) sweep(B, e, [[-o - 0.2, -0.04], [-o - 0.2, 0.3], [-o + 0.035, 0.3], [-o + 0.06, 0.26], [-o + 0.09, 0.22], [-o + 0.09, -0.04]], [1, 1, 1], { foot: true });
  const out = [fringe(landEdges(list, K, seed), K)]; if (B.idx.length) { const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', B.pos], ['normal', B.nor], ['color', B.col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: B.pos.length / 3 }, (_, i) => [(B.pos[i * 3] + B.pos[i * 3 + 2]) / 1.6, B.pos[i * 3 + 1] / 1.6]).flat(), 2)); g.setIndex(B.idx); const m = new THREE.Mesh(g, material); m.name = 'skirting'; m.castShadow = m.receiveShadow = true; out.push(m); }
  return out.filter(Boolean);
}

export default {
  id: 'hauntManor', label: 'Haunting: Old Manor', words: { cover: 'Carpet', earth: 'Walls' },
  design: { cover: WINE, earth: { v1: PAPER, v2: PAINT } }, shape: { overhang: 0.17, capT: 0.36, capR: 0.34, capBevel: 0.16, bodyR: 0.12, bodyBevel: 0.09 },
  lipShade: 0.68, sideTop: 1.04, sideBottom: 0.85,
  cover: { paint: flatPaint(WINE), patch: 6, tint: { warm: [1.06, 1.02, 0.98], cool: [0.9, 0.92, 1.0], soft: [0.2, 0.8] }, glow: 0x160a0d, material: { paint: WORN, shade: [0.9, 1, 0.95] } },
  sides: { tint, glow: 0x1b2523, grain: () => canvas(256, 256, (g, S) => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); softField(g, S, 117, 30, 20, 50, ['#8e8b86', '#73716e'], '40'); soften(g, S, S, 2); }), material: { shade: [0.95, 0.92, 0.92] },
    v1: { paint: () => canvas(8, 8, (g) => { g.fillStyle = PAPER; g.fillRect(0, 0, 8, 8); }), plain: () => canvas(8, 8, (g) => { g.fillStyle = PAPER; g.fillRect(0, 0, 8, 8); }) }, v2: { paint: wood, layers: [[40, 0, '#5d7672']], crisp: null } },
  vary: { label: 'Walls',
    v2: { label: 'Panelled', landDress: ({ edges: list, K, seed, shift }) => [panels(straights(list, K), joinery(shift.earth)), ...skirted(list, K, seed, joinery(shift.earth))].filter(Boolean), dress: ({ runs, blocks, K, seed, shift }) => [panels(walls(blocks, K.capT), joinery(shift.earth)), fringe(edges(runs, K, seed, 0.35), K)].filter(Boolean) },
    v1: { label: 'Papered', sides: { ...PAPERED, glow: 0x2a2418 }, landDress: ({ edges: list, K, seed }) => [...papered(straights(list, K)), ...skirted(list, K, seed, trim())], dress: ({ runs, blocks, K, seed }) => [...papered(walls(blocks, K.capT)), fringe(edges(runs, K, seed, 0.35), K)].filter(Boolean) } },
};
