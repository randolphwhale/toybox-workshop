// Haunting grounds, Pale Lawn: long silver grass that nobody cuts any more. It lies combed in slow whorls, every tuft bows the same way, and at the edges
// it hangs down in locks. The soil under it is a dusky blue-violet. Settled: soft, heavy layers. Burrows: something has been digging.
import * as THREE from 'three';
import { rng, canvas, canvasTexture, softField, soften } from '../terrainPaint.js';
import { terrainMaterial } from '../terrainMaterial.js';
import { Shapes, groundMaterial, edges, smooth } from './bogKit.js';
import { soft, TAU } from './desertKit.js';
import { wallSpots } from './desertKit.js';
import { combed, landEdges, landSpots, rimAlong } from './hauntKit.js';

const PALE = '#a9c6b4', SOIL = '#746a7c', TILE = 9;
const TINT = { warm: [1.1, 1.06, 0.98], cool: [0.8, 0.92, 1.0], soft: [0.2, 0.8] };

function lawn() {
  const a = soft(3, 3, 61), b = soft(5, 5, 62), flow = (x, y) => TAU * (a(x, y) * 1.15 + b(x, y) * 0.4), light = ['#cfdfc9', '#bfd5c0', '#dbe6d0'], mid = ['#a6c5b3', '#9dbfb0', '#b0cbb8'], deep = ['#7fa8a2', '#8ab0a8'];
  const css = (hex, o) => hex + Math.round(o * 255).toString(16).padStart(2, '0'), pick = (l, R) => l[(R() * l.length) | 0];
  const cv = combed(1024, { n: 15000, len: [34, 92], wide: [2, 4.6], base: PALE, flow, seed: 63, step: 7, tone: (k, R) => { const q = R(); return css(pick(q < 0.24 ? deep : q < 0.72 ? mid : light, R), 0.5 + 0.3 * R()); } });
  if (cv) soften(cv.getContext('2d'), 1024, 1024, 0.7); return cv;
}
function layer() { return canvas(256, 256, (g, S) => { g.fillStyle = '#f4f2f6'; g.fillRect(0, 0, S, S); softField(g, S, 71, 26, 20, 56, ['#ffffff', '#d2cbdc'], '50'); soften(g, S, S, 2); }); }
function dug(plain = false) { // the bank: broad quiet bands, their borders uneven
  return canvas(plain ? 8 : 512, 1024, (g, S, H) => { const R = rng(73), tones = ['#746a7c', '#6b6173', '#7e7386', '#665c6f', '#796e81'], bands = []; let y = 0, last = -1; while (y < H) { const h = 44 + R() * 60; let c; do { c = (R() * tones.length) | 0; } while (c === last); last = c; bands.push([y, tones[c], R() * 6, R() * 6]); y += h; } const k = H / y; g.fillStyle = tones[0]; g.fillRect(0, 0, S, H);
    for (const [y0, c, p, q] of bands) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= S; x += 8) g.lineTo(x, y0 * k + (plain ? 0 : Math.sin(x / S * TAU + p) * 6 + Math.sin(x / S * TAU * 3 + q) * 3)); g.lineTo(S, H); g.closePath(); g.fill(); }
    if (!plain) soften(g, S, H, 2.4); });
}
function crumb() { return canvas(512, 512, (g, S) => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); softField(g, S, 77, 80, 26, 80, ['#98949e', '#69656f', '#8c8892'], '40'); softField(g, S, 78, 90, 8, 18, ['#9c98a4', '#625e6a'], '44'); soften(g, S, S, 1.5); }); }

const grass = groundMaterial((shift) => { const m = terrainMaterial({ color: '#b4cdbb', shift, warm: TINT.warm, cool: TINT.cool, freq: [1 / 5, 1, 1 / 5], blades: true, shade: [0.9, 0.86, 0.8] }); m.emissive.set('#141c1a'); return m; });
// the same strands on what hangs down: 1.2 m wide, and they run with the lock
function strands() { return canvas(256, 256, (g, S) => { const R = rng(67), tones = ['#cfdfc9', '#a6c5b3', '#8ab0a8', '#bfd5c0', '#9dbfb0', '#7fa8a2']; g.fillStyle = PALE; g.fillRect(0, 0, S, S); g.lineCap = 'round'; for (let i = 0; i < 420; i++) { const x = R() * S, y = R() * S, l = 40 + 90 * R(), q = (R() - 0.5) * 14; g.strokeStyle = tones[(R() * 6) | 0] + 'b0'; g.lineWidth = 2 + 3.4 * R(); for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + q, y + oy + l / 2, x + ox, y + oy + l); g.stroke(); } } soften(g, S, S, 0.6); }); }
const hair = groundMaterial((shift) => { const m = terrainMaterial({ map: canvasTexture(strands()), rotate: false, shift, ...TINT, freq: [1 / 5, 1, 1 / 5], shade: [0.9, 0.86, 0.8] }); m.emissive.set('#141c1a'); return m; });
const earth = groundMaterial((shift) => { const m = terrainMaterial({ color: SOIL, shift, shade: [1, 0.95, 0.8] }); m.emissive.set('#1c181f'); return m; });
const grey = (k) => [k, k, k];

// Locks of long grass hanging from under the round of the edge. They all sweep the same way along the wall, longer and shorter in slow waves. Two rows, the
// back one darker, so that they close up like hair instead of standing side by side like teeth
function locks(list, K, material) {
  const S = new Shapes(), uv = [], total = list.reduce((n, e) => n + e.end - e.start, 0), cell = Math.max(0.19, total / 300);
  for (const e of list) for (const back of [1, 0]) rimAlong(e, cell * (back ? 1.35 : 1), 3 + back, (s, R) => { const wave = 0.5 + 0.32 * Math.sin(s * 0.83 + e.line % 7) + 0.18 * Math.sin(s * 2.1 + 1), t = e.top - e.lip, L = Math.min(e.drop * 0.7, (0.07 + 0.72 * wave * wave) * (0.5 + 0.75 * R()) + (back ? 0.12 : 0.03)), w = (0.1 + 0.07 * R()) * (cell / 0.17) ** 0.8 * (back ? 1.3 : 1), sweep = (0.05 + 0.42 * L) * (0.6 + 0.7 * R()), k = (back ? 0.72 : 0.93) + 0.12 * R(), h0 = t * 0.5, first = S.nor.length, o0 = back ? -0.075 : 0;
    // [down from the top, out from the lip's edge, half width, thickness, brightness]
    const row = [[h0, -0.03, 0.8, 0.02, 0.98], [t * 0.78, 0.0, 1, 0.032, 0.95], [t + L * 0.3, -0.02, 0.85, 0.034, 0.88], [t + L * 0.68, -0.055, 0.52, 0.028, 0.86]];
    const rings = row.map(([d, o, f, h]) => { const x = s + sweep * smooth((d - h0) / (t + L - h0)), m = f * w; return [e.rim(x - m, o + o0 - 0.035, e.top - d), e.rim(x, o + o0 + h, e.top - d), e.rim(x + m, o + o0 - 0.035, e.top - d)]; });
    rings.push([e.rim(s + sweep * 1.08, -0.08 + o0, e.lip - L)]); S.add(rings, [...row.map((q) => grey(q[4] * k)), grey(0.95 * k)]);
    const v0 = R(); row.forEach(([d, , f]) => { for (const q of [-1, 0, 1]) uv.push(s / 1.2 + q * f * w / 1.2, v0 - d / 1.2); }); uv.push(s / 1.2, v0 - (t + L) / 1.2);
    const a = e.rim(s, 0, 0), b = e.rim(s, 1, 0), out = [b[0] - a[0], 0.35, b[2] - a[2]]; for (let i = first; i < S.nor.length; i += 3) { const v = [0, 1, 2].map((q) => S.nor[i + q] * 0.3 + out[q]), l = Math.hypot(...v); for (let q = 0; q < 3; q++) S.nor[i + q] = v[q] / l; } }); // lit as one curtain
  const m = S.mesh(material, 'grass-locks'); if (m) m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return m;
}
// A tuft of tall blades, bowed over. On level ground all of them bow the same way
const BOW = 0.7;
function tuft(B, { p, n, R }) {
  const S = new Shapes(), count = 3 + (R() * 3 | 0), big = 0.8 + 0.5 * R(); for (let i = 0; i < count; i++) { const a = R() * TAU, o = 0.03 + 0.07 * R(); S.leaf([Math.cos(a) * o, 0, Math.sin(a) * o], BOW + (R() - 0.5) * 0.9, (0.34 + 0.26 * R()) * big, 0.075 + 0.03 * R(), 0.75 + 0.5 * R(), grey(0.96), grey(1.42)); }
  const up = Math.abs(n[1]) > 0.9, u = up ? [1, 0, 0] : [n[1], -n[0], 0].map((v, _, q) => v / (Math.hypot(q[0], q[1]) || 1)), s = Math.hypot(...u) > 0.5 ? u : [1, 0, 0], t = [s[1] * n[2] - s[2] * n[1], s[2] * n[0] - s[0] * n[2], s[0] * n[1] - s[1] * n[0]], first = B.pos.length / 3;
  for (let i = 0; i < S.pos.length; i += 3) for (let k = 0; k < 3; k++) { B.pos.push(p[k] + s[k] * S.pos[i] + n[k] * S.pos[i + 1] + t[k] * S.pos[i + 2]); B.nor.push(0.35 * (s[k] * S.nor[i] + n[k] * S.nor[i + 1] + t[k] * S.nor[i + 2]) + 0.65 * n[k]); }
  B.col.push(...S.col); for (const i of S.idx) B.idx.push(first + i);
}
// Burrows: a round mouth with a worn, heaped rim, dark inside, and the soil that was thrown out below it
function burrows(find, material) { // find: wallSpots() or landSpots() for this land
  const S = new Shapes(), N = 20, had = [], pair = (q) => { const twin = had.some((o) => o.a === q.a && o.sg === q.sg && Math.abs(o.at - q.at) < 0.1 && Math.abs(o.s - q.s) < 3.6 && Math.abs(o.y - q.y) < 1.3); if (!twin) had.push(q); return twin; }; // two side by side at one height would look like a pair of eyes
  for (const { p, u, n, r, R } of find({ cell: [2.9, 2.2], chance: 0.6, r: [0.4, 0.7], top: 0.85, foot: 0.2, max: 20, skip: pair })) { const k = r / 1.5, turn = R() * TAU, at = (x, y, o) => p.map((c, i) => c + u[i] * x + n[i] * o + (i === 1 ? y : 0)), wob = (a) => 1 + 0.05 * Math.sin(a * 2 + turn) + 0.025 * Math.sin(a * 3 + turn * 2);
    // [reach, how far it stands out, brightness]: a heap that swells softly out of the wall, a worn lip, then the dark
    const prof = [[1.5, -0.06, 0.92], [1.42, 0.0, 0.95], [1.26, 0.07, 1.03], [1.08, 0.125, 1.12], [0.95, 0.135, 1.1], [0.87, 0.1, 0.7], [0.82, 0.02, 0.26], [0.55, 0.014, 0.1]];
    S.add([...prof.map(([q, o]) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, foot = Math.max(0, -Math.sin(a)), far = q > 1 ? foot * (q - 1) * 0.9 : 0; return at(Math.cos(a) * q * k * wob(a), Math.sin(a) * (q + far) * k * 0.88 * wob(a), o * (0.75 + 0.75 * foot) * (0.6 + r)); })), [at(0, 0, 0.012)]], [...prof.map((q) => grey(q[2])), grey(0.07)]); }
  return S.mesh(material, 'burrows');
}

export default {
  id: 'hauntLawn', label: 'Haunting: Pale Lawn', words: { cover: 'Grass', earth: 'Soil' }, vary: { label: 'Soil', v2: { label: 'Settled' }, v1: { label: 'Burrows' } },
  design: { cover: PALE, earth: { v1: SOIL, v2: SOIL } }, shape: { texM: TILE, capR: 0.42, capBevel: 0.19, bodyR: 0.22, bodyBevel: 0.13 },
  lipShade: 0.62, sideTop: 1.05, sideBottom: 0.8,
  cover: { paint: lawn, patch: 5, tint: TINT, material: { sheen: 0.5 } },
  sides: { tint: { warm: [1.08, 1.0, 1.0], cool: [0.86, 0.92, 1.0], freq: [1 / 7, 1 / 3, 1 / 7] }, glow: 0x1c181f, grain: crumb, material: { shade: [1, 0.95, 0.8] },
    v1: { paint: () => dug(), plain: () => dug(true) },
    v2: { paint: layer, layers: [[1.35, 0, '#746a7c'], [1.0, 0.13, '#857a8c'], [1.6, 0.03, '#6a6073'], [1.15, 0.15, '#7d7284'], [1.45, 0.06, '#706678']] } },
  blades: { density: 0.17, max: 330, margin: 0.4, draw: tuft, material: ({ shift }) => grass(shift) },
  landDress: ({ edges: list, K, seed, shift, mode }) => [locks(landEdges(list, K, seed), K, hair(shift.cover)), mode === 'v1' && burrows((o) => landSpots(list, K, o), earth(shift.earth))].filter(Boolean),
  dress: ({ runs, blocks, K, seed, shift, mode }) => { const list = edges(runs, K, seed, 0.2); return [locks(list, K, hair(shift.cover)), mode === 'v1' && burrows((o) => wallSpots(blocks, o), earth(shift.earth))].filter(Boolean); },
};
