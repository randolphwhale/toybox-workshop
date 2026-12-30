// Lab, biodome: where the lab grows its own ground. A soft lawn of a plant nobody has named yet, in white trays with a rounded rim.
//   gel       it stands in clear jelly, and its pale roots hang down through it
//   terrarium it stands behind glass on layers of coloured sand and pebbles, in a white frame
import { V, wall, LIT,  mould, bar, all, solids, lights, newBatch, colour, posts, block, put } from './labKit.js';
import { overlay, picture, soft, cells, rgb, blend, smooth, standing, template, turned, tube } from './desertKit.js';
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { grassTop } from './meadow.js';

const LAWN = '#3cd3b4', PLUM = '#c08af0', GEL = '#a6ecd2', SAND = '#f3dcc0', OVER = 0.2, WHITE = '#f3f7fb';
const lawn = (o) => () => grassTop({ n: 20000, w: [1.1, 1.9], l: [6, 12], a: 0.24, light: 0.16, spread: 2.2, blur: 0.5, ...o });
// Roots: each winds down from the edge above, throws off thinner ones, and ends in a fine tip with a bead or two. 8 m to a repeat, both ways
function roots() {
  return canvas(1024, 1024, (g, S) => {
    g.fillStyle = GEL; g.fillRect(0, 0, S, S); softField(g, S, 5, 40, 60, 150, ['#c8f7e4', '#83dcc2', '#9be8d6'], '50'); const R = rng(17); g.lineCap = 'round';
    const segs = [], beads = [], grow = (x, y, a, w, len, deep) => { const turn = (R() - 0.5) * 0.02; for (let i = 0; i < len; i++) { const x0 = x, y0 = y; a += (R() - 0.5) * 0.34 + turn + (Math.PI / 2 - a) * 0.05; x += Math.cos(a) * 9; y += Math.sin(a) * 9; const t = w * (1 - i / len * 0.75); segs.push([x0, y0, x, y, t]); if (deep < 2 && i > 3 && R() < 0.13) grow(x, y, a + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.5), t * 0.62, len * (0.3 + R() * 0.25), deep + 1); } if (R() < 0.6) beads.push([x, y, 5 + R() * 5]); };
    for (let i = 0; i < 13; i++) grow((i + 0.2 + 0.6 * R()) * S / 13, R() * S, Math.PI / 2 + (R() - 0.5) * 0.5, 7 + R() * 6, 40 + R() * 45, 0);
    const every = (x, y, m, f) => { for (let ox = -2; ox <= 2; ox++) for (let oy = -2; oy <= 1; oy++) if (x + ox * S > -m && x + ox * S < S + m && y + oy * S > -m && y + oy * S < S + m) f(ox * S, oy * S); };
    for (const [style, k, dx, dy] of [['rgba(70,170,150,0.45)', 1.5, 3, 4], ['#fff6dc', 1, 0, 0], ['rgba(255,255,255,0.9)', 0.35, -1.5, -1]]) { g.strokeStyle = style; for (const [a, b, c, d, w] of segs) every(a, b, 30, (ox, oy) => { g.lineWidth = Math.max(1.2, w * k); g.beginPath(); g.moveTo(a + ox + dx, b + oy + dy); g.lineTo(c + ox + dx, d + oy + dy); g.stroke(); }); }
    for (const [x, y, r] of beads) every(x, y, 20, (ox, oy) => { g.fillStyle = '#ff9fd0'; g.beginPath(); g.arc(x + ox, y + oy, r * 1.25, 0, 7); g.fill(); g.fillStyle = '#ffe0f0'; g.beginPath(); g.arc(x + ox - r * 0.35, y + oy - r * 0.35, r * 0.42, 0, 7); g.fill(); });
    const bub = rng(23); for (let i = 0; i < 34; i++) { const x = bub() * S, y = bub() * S, r = 4 + bub() * bub() * 15; every(x, y, 30, (ox, oy) => { g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2.4; g.beginPath(); g.arc(x + ox, y + oy, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(x + ox - r * 0.35, y + oy - r * 0.35, r * 0.2, 0, 7); g.fill(); }); }
    soften(g, S, S, 0.7);
  });
}
// Layers of sand poured one on another, wavy as they settled; every third one is pebbles
function layers() {
  const hues = ['#f3dcc0', '#f29bb4', '#fff4e4', '#5cc7c4', '#8f83c9', '#f7c873', '#eaf4f2', '#ef8f86'].map(rgb), tall = [0.9, 0.55, 0.7, 1.15, 0.5, 0.95, 0.65, 0.8, 1.05, 0.75], sum = tall.reduce((a, b) => a + b), wave = soft(9, 1, 31), wave2 = soft(26, 1, 32), grain = soft(330, 330, 33), stones = cells(30, 30, 34, 0.75, 0.05), R = rng(35), tone = Array.from({ length: 900 }, () => R());
  const tops = []; let y = 0; for (const t of tall) { tops.push(y / sum); y += t; }
  return picture(1024, 1024, (u, v) => { const off = (k) => (wave(u, 0) * (k % 2 ? 1 : -1) + wave2(u + k * 0.13, 0) * 0.4) * 0.028, V1 = v, n = tall.length; let i = n - 1; for (let k = 0; k < n; k++) if (V1 >= tops[k] + off(k)) i = k; if (V1 < tops[0] + off(0)) i = n - 1;
    const up = V1 - (tops[i] + off(i)), depth = up < 0 ? up + 1 : up; let c = hues[i % hues.length]; if (i % 3 === 0) { const s = stones(u, v), base = blend(c, [90, 80, 110], 0.4), t = tone[s.id]; c = blend(base, t < 0.4 ? blend(c, [255, 255, 255], 0.45) : t < 0.7 ? c : blend(c, [130, 110, 150], 0.28), smooth(0.03, 0.12, s.edge)); if (s.x + s.y < -0.12) c = blend(c, [255, 255, 255], 0.22 * smooth(0.05, 0.2, s.edge)); }
    c = blend(c, [120, 90, 120], 0.22 * smooth(0.012, 0.0, depth)); const k = 1 + (grain(u, v) - 0.5) * (i % 3 ? 0.13 : 0.05); return c.map((x) => Math.min(255, x * k)); });
}
// light that slants across the glass in front
const GLASS = (p) => ({ ...p, key: p.key + 'glass', glsl: p.glsl.replace('return colour * c / tbBase;', 'float up = smoothstep(0.75, 0.95, abs(n.y)), sl = (p.x + p.z) * 0.8 + p.y, sg = fract(sl / 6.5), sw = fwidth(sl) / 6.5; c = mix(c, vec3(1.0), (1.0 - up) * (0.26 * (smoothstep(0.24 - sw, 0.24, sg) - smoothstep(0.31, 0.31 + sw, sg)) + 0.2 * (smoothstep(0.335 - sw, 0.335, sg) - smoothstep(0.352, 0.352 + sw, sg))) * step(sw, 0.2)); return colour * c / tbBase;') });
const painted = (key, make, hex) => { const o = overlay(key, make, 8, hex, 'wall'); return [GLASS(o), o.round(4), o.round(16)]; };
// roots end at a corner and others begin: drawn on round it they would smear
const cornered = ([p, ...round]) => [{ ...p, key: p.key + 'cut', glsl: p.glsl.replace('vec2(p.x + p.z, -p.y)', 'vec2(abs(n.x) > abs(n.z) ? p.z + 3.7 : p.x, -p.y)') }, ...round];
const gel = cornered(painted('labRoots', roots, GEL)), sand = painted('labSand', layers, SAND);
const clear = (glow) => ({ ...LIT(0.45), key: 'labClear' + glow, glsl: 'float tbGlow = 0.0;\n' + LIT(0.45, glow).glsl });
// The tray: a white rim that stands a little over the lawn, all round
const rim = (S, runs) => { mould(S, runs, colour(WHITE), [[0.05, -0.36], [0.09, -0.3], [0.09, 0.05], [0.04, 0.1], [-0.12, 0.1], [-0.17, 0.05], [-0.17, -0.36]], { from: 'top', kinds: ['free', 'low'] }); };
function tray(q) { const S = newBatch(), L = newBatch(); rim(S, q.runs); mould(L, q.runs, colour('#e6a8ff'), bar(-0.04, 0.07, -0.16, -0.04, 0.02), { over: OVER }); mould(S, q.runs, colour(WHITE), bar(-0.06, 0.13, 0, 0.26, 0.05), { over: OVER, from: 'foot', least: 1.1 }); return all(solids(S), lights(L)); }
function framed(q) { const S = newBatch(); rim(S, q.runs); mould(S, q.runs, colour('#dbe5ee'), bar(-0.06, 0.09, -0.2, 0, 0.03), { over: OVER }); mould(S, q.runs, colour(WHITE), bar(-0.06, 0.13, 0, 0.3, 0.05), { over: OVER, from: 'foot', least: 1.1 }); for (const s of posts(q.runs, { every: 3, over: OVER, ends: 0.55, least: 0.9 })) block(S, s, 0, -s.high / 2, 0.2, s.high - 0.1, 0.1, colour(WHITE)); return solids(S); }
// What grows there: a stalk that curls over at the top like a fern, and round beads on stems
const curl = () => template('labCurl', () => { const pts = []; for (let i = 0; i <= 5; i++) pts.push([0.02 * i, i * 0.11, 0]); for (let i = 1; i <= 9; i++) { const t = i / 9 * 5.2, r = 0.14 * (1 - i / 9 * 0.62); pts.push([0.1 + 0.14 - Math.cos(t) * r, 0.55 + Math.sin(t) * r, 0]); } return tube(pts, (t) => 0.042 * (1 - 0.45 * t), { seg: 6 }); });
const stem = () => template('labStem', () => tube([[0, -0.04, 0], [0.01, 0.4, 0], [0.05, 0.8, 0], [0.12, 1, 0]], () => 0.05, { seg: 5 })), bead = () => template('labBead', () => turned([[0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7], [0, 1]], 8));
const sprouts = (leaf, ball) => (B, { p, n, R }) => { const many = 1 + (R() * 3 | 0), a0 = R() * 6.28, fern = R() < 0.55; for (let i = 0; i < many; i++) { const a = a0 + i * 2.3, s = (1.15 + 0.7 * R()) * (i ? 0.75 : 1), m = standing(p, n, s, a), c = colour(leaf); if (fern) put(B, curl(), m, (x, y) => (y > 0.48 ? colour(ball) : c)); else { const h = 0.3 + 0.2 * R(); put(B, stem(), standing(p, n, [s * 0.7, h, s * 0.7], a, i ? -0.35 : 0), c); const top = standing(p, n, [s * 0.7, h, s * 0.7], a, i ? -0.35 : 0).elements, q = [0, 1, 2].map((k) => top[k] * 0.12 + top[4 + k] + top[12 + k]); put(B, bead(), standing(q, n, 0.1 * s), colour(ball)); } } };
let small = null; const smallMat = () => (small ||= solids({ pos: [0, 0, 0], nor: [0, 1, 0], col: [1, 1, 1], idx: [0, 0, 0] }).material);
export default {
  id: 'labGrow', label: 'Lab: biodome', words: { cover: 'Lawn', earth: 'Bed' }, design: { cover: LAWN, earth: { v1: SAND, v2: GEL } },
  shape: { overhang: OVER, capT: 0.42, capR: 0.4, capBevel: 0.12, bodyR: 0.4, bodyBevel: 0.09 }, lipShade: 0.7, sideTop: 1.03, sideBottom: 0.86, curved: {},
  cover: { patch: 4, tint: { warm: [1.3, 1.08, 0.94], cool: [0.74, 0.93, 1.06], soft: [0.2, 0.8] }, material: { shade: [0.95, 0.85, 0.8] } },
  sides: { tint: { warm: [1.02, 1.01, 0.99], cool: [0.95, 0.98, 1.01], freq: [1 / 7, 1 / 4, 1 / 7] } },
  vary: { label: 'Bed',
    v2: { label: 'Root gel', cover: { paint: lawn({ base: LAWN, warm: '#74ecc0', cool: '#16a5b8' }) }, sides: wall(GEL, gel[0], gel[1], { material: { finish: clear(0.35) } }), dress: tray, blades: { density: 0.13, max: 260, margin: 0.55, least: 1.6, draw: sprouts('#17a596', '#ff9fd8'), material: smallMat } },
    v1: { label: 'Terrarium', design: { cover: PLUM, earth: { v1: SAND, v2: SAND } }, cover: { paint: lawn({ base: PLUM, warm: '#e5a0f2', cool: '#8a5fe0' }) }, sides: wall(SAND, sand[0], sand[2], { material: { finish: clear(0.12) } }), dress: framed, blades: { density: 0.13, max: 260, margin: 0.55, least: 1.6, draw: sprouts('#7d4ec4', '#7df0d0'), material: smallMat } } },
};
