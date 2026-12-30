// Cave, gold mine: trodden rust-red earth over blue-green rock, hewn with a pick into big flat faces.
// Its two sides: Gold (a seam of gold winds through every wall, with nuggets standing out of it) and Gems (cut stones of every colour, still in the rock).
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { relief, spot } from './relief.js';
import * as C from './caveKit.js';
const { lin, TAU, mix } = C;

const DIRT = '#c9794a', ROCK = '#5f9fa8';
const dirt = () => canvas(512, 512, (g, S) => { g.fillStyle = DIRT; g.fillRect(0, 0, S, S); softField(g, S, 71, 56, 30, 90, ['#d98a58', '#b5663c', '#cf8450'], '50'); const R = rng(73); // trodden: flat scuffs, a few set stones, crumbs
  for (let i = 0; i < 120; i++) { const x = R() * S, y = R() * S, r = 10 + R() * 22, k = 0.4 + 0.4 * R(), a = R() * 3.14; C.wrapped(S, S, x, y, 40, (X, Y) => { g.fillStyle = R() < 0.5 ? 'rgba(238,166,112,0.17)' : 'rgba(146,74,44,0.13)'; g.beginPath(); g.ellipse(X, Y, r, r * k, a, 0, TAU); g.fill(); }); } soften(g, S, S, 2);
  for (let i = 0; i < 74; i++) { const x = R() * S, y = R() * S, r = 3 + R() * R() * 9, k = 0.65 + 0.3 * R(), a = R() * 3.14; C.wrapped(S, S, x, y, 16, (X, Y) => { g.fillStyle = 'rgba(112,52,34,0.34)'; g.beginPath(); g.ellipse(X + 1.2, Y + 2, r * 1.05, r * k * 1.05, a, 0, TAU); g.fill(); g.fillStyle = i % 3 ? '#dc9668' : '#c98f78'; g.beginPath(); g.ellipse(X, Y, r, r * k, a, 0, TAU); g.fill(); }); } soften(g, S, S, 0.8); });
// Hewn faces: a coarse net whose points lie at uneven depths, every triangle one even tone
const hewn = relief({ along: 1.0, up: 0.95, reach: 0.62, mean: 0.15, depth: (t, h) => { const i = Math.round(t / 0.5), j = Math.round(h / 0.475); return [0.3 * spot(i, j * 3 + 7), 1.06 - 0.12 * spot(i, j * 3 + 8)]; } });
// The seam: the same curve here and in the shader, so that the nuggets sit in the gold. s = x + z runs on round a corner
const GAP = 2.7, seam = (s, k) => (k + 0.42) * GAP + 0.42 * Math.sin(s * 0.55 + k * 2.1) + 0.2 * Math.sin(s * 1.37 + k);
const SEAM = { key: 'goldSeam', glsl: /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float up = smoothstep(0.75, 0.9, abs(n.y)), s = p.x + p.z, d = 9.0; float k0 = floor(p.y / ${GAP}); for (int i = -1; i <= 1; i++) { float k = k0 + float(i); d = min(d, abs(p.y - ((k + 0.42) * ${GAP} + 0.42 * sin(s * 0.55 + k * 2.1) + 0.2 * sin(s * 1.37 + k)))); }
  float w = 0.10 + 0.13 * tbN(p * 1.3 + 8.0) + 0.05 * tbN(p * 5.0), e = fwidth(d) + 0.01, on = (1.0 - smoothstep(w - e, w + e, d)) * (1.0 - up); c *= 1.0 - 0.34 * (1.0 - smoothstep(w, w + 0.13, d)) * (1.0 - up); vec3 g = mix(vec3(0.98, 0.56, 0.06), vec3(1.0, 0.80, 0.24), smoothstep(0.35, 0.6, tbN(p * 3.1 + 30.0))); return mix(c, g, on); }` };
const SEAMLIT = { key: 'goldLit', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float gold = smoothstep(0.15, 0.45, c.r - c.b), f = 1.0 - facing; return max(lit, c * gold * 0.55) + vec3(1.0, 0.82, 0.4) * gold * f * f * 0.3 + vec3(0.5, 0.7, 0.8) * (1.0 - gold) * f * f * 0.08 * min(1.0, dot(lit, vec3(1.5))); }` };
const GOLD = [lin('#ffc62e'), lin('#ffd95e'), lin('#f7a91c')], STONES = [lin('#ff4668'), lin('#2fd67a'), lin('#4a9bff'), lin('#ffb52a'), lin('#c86bff')], SOCKET = lin('#3f6f7c');
const lumpOf = (K, put, R, r, hue) => { const n = 7, w = Array.from({ length: n }, () => 0.82 + 0.34 * R()); K.lump(put, (a) => r * w[Math.round(a / TAU * n) % n], [[0.8, -0.1], [1, r * 0.12], [0.8, r * 0.52]], r * 0.68, (k, i) => hue.map((v) => v * (k < 1 ? 0.8 : i & 1 ? 1.08 : 0.94)), n); };
const facets = (m) => { if (!m) return m; const ud = m.geometry.userData; m.geometry = m.geometry.toNonIndexed(); m.geometry.computeVertexNormals(); m.geometry.setIndex([...Array(m.geometry.attributes.position.count).keys()]); m.geometry.userData = ud; return m; };
function dress(q) {
  const K = new C.Kit(), S = new C.Solid(); const all = C.faces(q, 0), some = C.wallShare(all, 2.4, 130);
  for (const w of all) { const high = w.y1 - w.y0; if (high < 0.5) continue; const at = w.at;
    if (q.mode === 'v2') for (let i = Math.floor(w.a / 0.8); i * 0.8 < w.b; i++) for (let k = Math.floor(w.y0 / GAP) - 1; (k - 0.3) * GAP < w.y1 + (w.climb || 0); k++) { const R = C.chance(i, k, w.plane, w.k * 2 + w.sg), s = (i + 0.15 + 0.7 * R()) * 0.8, o = at(s, 0, 0), y = seam(o[0] + o[2], k) - o[1] + 0.08 * (R() - 0.5), r = 0.1 + 0.13 * R() * R() + 0.03; if (R() > 0.66 * some || s < w.a + 0.35 || s > w.b - 0.35 || y < w.low(s) + r || !w.fits(s, 0.3) || y > w.y1 - r) continue; lumpOf(K, C.stand(at(s, y, -0.09), w.out(s), R() * TAU), R, r, GOLD[R() * 3 | 0]); }
    else for (let i = Math.floor(w.a / 1.25); i * 1.25 < w.b; i++) for (let k = Math.floor(w.y0 / 1.3); k * 1.3 < w.y1; k++) { const R = C.chance(i, k, w.plane, w.k * 2 + w.sg, 3), s = (i + 0.2 + 0.6 * R()) * 1.25, y = (k + 0.2 + 0.6 * R()) * 1.3, r = 0.13 + 0.14 * R(); if (R() > 0.6 * some || s < w.a + 0.4 || s > w.b - 0.4 || y < w.low(s) + r + 0.05 || !w.fits(s, 0.4) || y > w.y1 - r - 0.08) continue;
      const hue = STONES[R() * 5 | 0], two = R() < 0.4; lumpOf(K, C.stand(at(s, y, -0.17), w.out(s), R() * TAU), R, r * 1.5, SOCKET); const cut = (u, v, z) => { const o = w.out(s), t = C.alongOf(w, s), k = 0.3 * (R() - 0.5), d = [o[0] + t[0] * k, 0.25 * R(), o[2] + t[2] * k]; C.gem(S, at(s + u, y + v, -0.1), d, z, 0.13 + z * 0.75, hue, { sink: 0.02, tip: 0.42, flat: 0.56, turn: R() * 6 }); }; cut(0, 0, r); if (two) cut(r * 1.25, -r * 0.7, r * 0.6); } }
  return [facets(K.mesh(C.jewelMaterial(), 'nuggets')), S.mesh(C.jewelMaterial(), 'gems')].filter(Boolean);
}
const PEB = [lin('#7fb4ba'), lin('#4f8790'), lin('#a77f6c')];
const stones = (K, put, R) => C.pebbles(K, put, R, PEB, 1.2), nugget = (K, put, R) => lumpOf(K, put, R, 0.1 + 0.05 * R(), GOLD[0]);
const chip = (K, put, R) => { const hue = STONES[R() * 5 | 0], r = 0.085 + 0.03 * R(), ring = (f, y) => Array.from({ length: 6 }, (_, i) => put(Math.cos(i / 6 * TAU) * r * f, y, Math.sin(i / 6 * TAU) * r * f)); K.loft([ring(0.8, -0.03), ring(1, r * 0.7), ring(0.6, r * 1.25)], [put(0, -0.03, 0), put(0, r * 1.25, 0)], (k, i) => hue.map((v) => v * (k > 1 ? 1.2 : i & 1 ? 1 : 0.8))); };

export default {
  id: 'caveMine', label: 'Cave: Gold Mine', words: { cover: 'Dirt', earth: 'Rock' },
  design: { cover: DIRT, earth: { v1: ROCK, v2: ROCK } },
  shape: { overhang: 0.13, capT: 0.4, capR: 0.34, capBevel: 0.14, bodyR: 0.3, bodyBevel: 0.12 },
  lipShade: 0.64, sideTop: 1.06, sideBottom: 0.82,
  cover: { paint: dirt, patch: 5, tint: { warm: [1.1, 1.05, 0.98], cool: [0.88, 0.86, 0.92], soft: [0.2, 0.8] }, glow: 0x1c0c06, material: { shade: [0.75, 0.95, 1.05] }, ...relief({ along: 0.4, up: 0.5, reach: 0.45, mean: 0.05, depth: (t) => 0.1 * spot(Math.round(t / 0.4), 81) }) },
  sides: { tint: { warm: [1.1, 1.02, 0.96], cool: [0.84, 0.96, 1.06], freq: [1 / 5, 1 / 3, 1 / 5] }, glow: 0x102428, grain: () => C.greyCut(75), material: { flat: true, shade: [1.1, 0.95, 0.85] }, curved: { flat: false },
    v2: { paint: () => C.stoneTile('#f1f4f4', '#ffffff', '#d3dde0', 77, { pits: 12 }), layers: [[400, 0, ROCK]], material: { paint: SEAM, finish: SEAMLIT } }, v1: { paint: () => C.stoneTile(ROCK, '#70afb7', '#518e98', 79, { pits: 12 }), plain: () => C.flat(ROCK) }, ...hewn },
  blades: C.litter([[3, stones], [1, nugget]], { density: 0.07, max: 130 }),
  vary: { label: 'Treasure', v2: { label: 'Gold' }, v1: { label: 'Gems', blades: C.litter([[3, stones], [1.3, chip]], { density: 0.07, max: 130 }) } },
  dress, landDress: dress,
};
