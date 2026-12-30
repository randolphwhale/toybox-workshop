// Haunting grounds, Draped Stone: pale stone that water has worn until it lies over the land like a heavy cloth that somebody put there to cover something.
// Long folds: it falls nearly to the ground. Swags: it is caught up at even places and hangs in curves between them, over the dark stone below.
import { rng, canvas, softField, soften } from '../terrainPaint.js';
import { terrainMaterial } from '../terrainMaterial.js';
import { Shapes, groundMaterial, edges, smooth } from './bogKit.js';
import { landEdges } from './hauntKit.js';
import { hash, soft, picture, rgb, blend, TAU } from './desertKit.js';

const PALE = '#d6cac4', STONE = '#75697a', grey = (k) => [k, k, k];
const TINT = { warm: [1.05, 1.02, 0.97], cool: [0.88, 0.92, 1.0], soft: [0.2, 0.8] };

function linen() { const a = soft(9, 9, 141), b = soft(26, 40, 142), c = soft(150, 150, 143), base = rgb(PALE), hi = rgb('#ddd3cc'), lo = rgb('#cdc0bd'); return picture(512, 512, (u, v) => { const k = 0.55 * a(u, v) + 0.45 * b(u, v); return blend(k > 0.5 ? hi : lo, base, 1 - Math.abs(k - 0.5) * 1.5).map((x) => x * (0.985 + 0.03 * c(u, v))); }); }
function layer() { return canvas(256, 256, (g, S) => { g.fillStyle = '#f2f0f4'; g.fillRect(0, 0, S, S); softField(g, S, 151, 28, 16, 50, ['#ffffff', '#cfc8d4'], '55'); soften(g, S, S, 1.6); }); }
function bands(plain = false) { return canvas(plain ? 8 : 512, 1024, (g, S, H) => { const R = rng(153), tones = ['#75697a', '#6c6172', '#7e7283', '#695e6f'], L = []; let y = 0, last = -1; while (y < H) { const h = 34 + R() * 56; let c; do { c = (R() * 4) | 0; } while (c === last); last = c; L.push([y, tones[c], R() * 6]); y += h; } const k = H / y; for (const [y0, c, p] of L) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= S; x += 8) g.lineTo(x, y0 * k + (plain ? 0 : Math.sin(x / S * TAU + p) * 5 + Math.sin(x / S * TAU * 3 + p * 2) * 2.5)); g.lineTo(S, H); g.fill(); } if (!plain) soften(g, S, H, 2); }); }
function cut() { return canvas(512, 512, (g, S) => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); softField(g, S, 157, 80, 24, 70, ['#98949c', '#6a666e'], '44'); soften(g, S, S, 1.6); }); }

// Soft creases in the cover: ridges of a slow noise, lit from one side as if they stood up. They stay where they are, and no two are alike
const CREASE = { key: 'hauntCrease', glsl: /* glsl */`
vec3 askew(vec3 p){ return vec3(0.80 * p.x - 0.36 * p.y - 0.48 * p.z, 0.80 * p.y - 0.60 * p.z, 0.60 * p.x + 0.48 * p.y + 0.64 * p.z); } // the noise is built on a square grid: turned out of line with the land it never shows
float creaseH(vec3 p){ p = askew(p); vec3 q = p + 1.8 * vec3(tbN(p * 0.33 + 3.0), 0.5, tbN(p * 0.33 + 17.0)); float a = 1.0 - abs(2.0 * tbN(q * vec3(0.30, 0.30, 0.62)) - 1.0), b = 1.0 - abs(2.0 * tbN(askew(q.zxy) * vec3(0.85, 0.6, 0.55) + 29.0) - 1.0); return a * a * a * a * 0.62 + b * b * b * 0.24; }
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float up = smoothstep(0.55, 0.9, abs(n.y)), h = creaseH(p), d = h - creaseH(p + vec3(0.16, 0.0, 0.11)); vec3 lit = c * (1.0 + clamp(d * 1.25, -0.24, 0.13)); lit = mix(lit, lit * vec3(0.84, 0.80, 0.94), 0.6 * (1.0 - smoothstep(0.02, 0.3, h)) ); return mix(c, lit, 0.35 + 0.65 * up); }` };
const cloth = groundMaterial((shift) => { const m = terrainMaterial({ color: '#d6cac4', shift, ...TINT, freq: [1 / 6, 1 / 6, 1 / 6], paint: CREASE, shade: [1.05, 1.05, 0.72] }); m.emissive.set('#1d191e'); return m; });

// The part that hangs. Each edge is walked from end to end; at every step stands one cut through the cloth, from inside the lip down to the hem and back up
// behind. Where two edges meet round a corner both have the same fold and the same length, so they close.
function hang(list, K, swags) {
  const S = new Shapes(), O = K.overhang, total = list.reduce((n, e) => n + e.end - e.start, 0), wide = Math.min(1.5, Math.max(1, total / 95));
  for (const e of list) {
    let full = e.drop; const t = e.top - e.lip, cols = [], F = 0.56 * wide, G = 2.5, near = (s) => Math.min(e.turns[0] ? s - e.start : 9, e.turns[1] ? e.end - s : 9);
    if (!swags) { // folds of uneven width: a deep valley, a round crest
      for (let i = Math.floor(e.start / F) - 1; i * F < e.end; i++) { const R = rng(hash(e.line % 9973, 5, i)), R1 = rng(hash(e.line % 9973, 5, i + 1)), a = (i + 0.3 * (R() - 0.5)) * F, b = (i + 1 + 0.3 * (R1() - 0.5)) * F, high = 0.6 + 0.6 * R(); for (const [f, v] of [[0, 0], [0.22, 0.62], [0.48, 1], [0.76, 0.66]]) cols.push([a + (b - a) * f, v * high]); }
    } else for (let i = Math.floor(e.start / 0.16); i * 0.16 < e.end; i++) cols.push([i * 0.16, 0]);
    const list1 = cols.filter(([s]) => s > e.start + 0.05 && s < e.end - 0.05); list1.unshift([e.start, 0.55]); list1.push([e.end, 0.55]);
    const rings = [], shade = [];
    for (const [s, v0] of list1) { if (e.dropAt) full = Math.max(0.05, e.dropAt(s)); const corner = swags ? Math.min(full * 0.34, 0.5) : Math.min(full * 0.74, 1.9), c = smooth(near(s) / 0.8), v = v0 * c + 0.55 * (1 - c); let L, row;
      if (!swags) { const slow = 0.5 + 0.3 * Math.sin(s * 0.62 + e.line % 7) + 0.2 * Math.sin(s * 1.7 + 1); L = Math.min(1.35 + 1.5 * slow, full * (0.66 + 0.28 * slow)) * c + corner * (1 - c); L *= 0.93 + 0.07 * v;
        row = [0, 0.12, 0.35, 0.65, 0.92, 1].map((f, i) => { const amp = [0.02, 0.07, 0.13, 0.17, 0.19, 0.17][i]; return [t * 0.5 + (L + t * 0.5) * f, (i ? -0.115 + 0.05 * (1 - f) : -0.05) + amp * v, (0.56 + 0.56 * v) * (1.03 - 0.08 * f)]; });
      } else { const q = s / G - Math.floor(s / G), x = 2 * q - 1, sag = 1 - x * x, knot = Math.abs(x) ** 6; L = (0.16 + Math.min(full * 0.6, 0.85) * sag) * c + corner * (1 - c); if (L > full * 0.85) L = full * 0.85;
        // curved folds: ridges that follow the sag, gathered close together where it is caught up
        row = [0, 0.16, 0.32, 0.48, 0.64, 0.82, 1].map((f, i) => { const ridge = [0, 1, 0.1, 1, 0.1, 1, 0.4][i], amp = 0.05 + 0.05 * sag; return [t * 0.5 + (L + t * 0.5) * f, (i ? -0.1 : -0.05) + amp * ridge * (i ? 1 : 0) + 0.09 * f * sag + 0.1 * knot * (i ? 1 : 0), 0.64 + 0.48 * ridge]; }); }
      const y1 = e.top - row[row.length - 1][0]; rings.push([...row.map(([d, o]) => e.rim(s, o, e.top - d)), e.rim(s, -O - 0.05, y1 + 0.03), e.rim(s, -O - 0.05, e.top - t * 0.5)]); shade.push([...row.map((r) => grey(r[2])), grey(0.5), grey(0.6)]); }
    const first = S.nor.length / 3, m = rings[0].length; S.add(rings, shade); const last = first + (rings.length - 1) * m; for (let i = 0; i < m; i++) for (let k = 0; k < 3; k++) { S.nor[(first + i) * 3 + k] = S.nor[(first + m + i) * 3 + k]; S.nor[(last + i) * 3 + k] = S.nor[(last - m + i) * 3 + k]; } } // the closed ends don't catch the light: the next edge carries on there
  return S;
}

export default {
  id: 'hauntDrape', label: 'Haunting: Draped Stone', words: { cover: 'Pale stone', earth: 'Dark stone' }, vary: { label: 'Folds', v2: { label: 'Long folds' }, v1: { label: 'Swags' } },
  design: { cover: PALE, earth: { v1: STONE, v2: STONE } }, shape: { capT: 0.4, capR: 0.42, capBevel: 0.19, bodyR: 0.24, bodyBevel: 0.12 },
  lipShade: 0.7, sideTop: 1.05, sideBottom: 0.82,
  cover: { paint: linen, patch: 6, tint: TINT, glow: 0x1d191e, material: { paint: CREASE, shade: [1.05, 1.05, 0.72] } },
  sides: { tint: { warm: [1.06, 1.0, 0.98], cool: [0.88, 0.93, 1.0], freq: [1 / 7, 1 / 3, 1 / 7] }, glow: 0x1a171c, grain: cut, material: { shade: [1, 0.95, 0.85] },
    v1: { paint: () => bands(), plain: () => bands(true) },
    v2: { paint: layer, layers: [[1.25, 0, '#75697a'], [0.7, 0.1, '#837788'], [1.5, 0.03, '#6c6172'], [0.85, 0.12, '#7d7182'], [1.3, 0.05, '#706575']] } },
  landDress: ({ edges: list, K, seed, shift, mode }) => hang(landEdges(list, K, seed), K, mode === 'v1').mesh(cloth(shift.cover), 'folds'),
  dress: ({ runs, K, seed, shift, mode }) => hang(edges(runs, K, seed, 0.35), K, mode === 'v1').mesh(cloth(shift.cover), 'folds'),
};
