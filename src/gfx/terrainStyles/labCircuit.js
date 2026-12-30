// Lab, circuit: as if the hero had shrunk to walk on a circuit board. Traces turn at sharp angles from pad to pad and never cross.
//   board   green board with gold traces; gold contacts in a row under the edge, and the layers it is pressed from down the walls
//   chip    a black chip the size of a house: a dark violet top with glowing traces, and a row of bright legs down every side
import { V, paint, wall, LIT, even, mould, bar, all, solids, lights, newBatch, colour, posts, block, put } from './labKit.js';
import { overlay, standing, template, turned } from './desertKit.js';
import { canvas, rng } from '../terrainPaint.js';
import { ALONG } from './iceKit.js';

const BOARD = '#1f9a63', CORE = '#d2e8bd', CHIP = '#4a4380', BODY = '#6660a3', OVER = 0.24;
// Traces are laid on a grid of cells, one to a cell, in runs of up to six side by side. The picture repeats after 12 m and joins up at its borders
function traces({ base, light, dark, line, pad, seed, mask = false }) {
  return canvas(1536, 1536, (g, S) => {
    const N = 64, C = S / N, R = rng(seed), used = new Uint8Array(N * N), at = (x, y) => ((x % N) + N) % N + N * (((y % N) + N) % N), D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    g.fillStyle = base; g.fillRect(0, 0, S, S); const paths = [], chips = [];
    const every = (f) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.save(); g.translate(ox, oy); f(); g.restore(); } };
    const free = (x, y, d) => !used[at(x, y)] && (d % 2 === 0 || !(used[at(x - D[d][0], y)] && used[at(x, y - D[d][1])]));
    // places for parts, with a row of pads on two sides: the bundles start there
    for (let t = 0; t < 400 && chips.length < 7; t++) { const x = (R() * N) | 0, y = (R() * N) | 0, w = 6 + ((R() * 4) | 0), h = 5 + ((R() * 3) | 0); let ok = true; for (let i = -4; i < w + 4 && ok; i++) for (let j = -4; j < h + 4; j++) if (used[at(x + i, y + j)]) { ok = false; break; } if (!ok) continue; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) used[at(x + i, y + j)] = 1; chips.push([x, y, w, h]); }
    const walk = (x, y, d, len) => { const p = [[x, y]]; used[at(x, y)] = 1; let bias = R() < 0.5 ? 1 : 7; for (let i = 0; i < len; i++) { if (R() < 0.12) { d = (d + bias) % 8; bias = 8 - bias; } let ok = free(x + D[d][0], y + D[d][1], d); if (!ok) for (const t of [1, 7]) { const e = (d + t) % 8; if (free(x + D[e][0], y + D[e][1], e)) { d = e; ok = true; break; } } if (!ok) break; x += D[d][0]; y += D[d][1]; used[at(x, y)] = 1; p.push([x, y]); } if (p.length > 3) paths.push(p); };
    for (const [x, y, w, h] of chips) for (let i = 1; i < w - 1; i++) { walk(x + i, y - 1, 6, 8 + R() * 26); walk(x + i, y + h, 2, 8 + R() * 26); }
    for (let t = 0; t < 900 && paths.length < 175; t++) { const x = (R() * N) | 0, y = (R() * N) | 0; if (!used[at(x, y)]) walk(x, y, ((R() * 4) | 0) * 2, 5 + R() * 20); }
    const mid = (v) => (v + 0.5) * C; g.lineCap = g.lineJoin = 'round';
    const draw = (style, wide, dy = 0) => { g.strokeStyle = style; g.lineWidth = wide; every(() => { for (const p of paths) { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](mid(x), mid(y) + dy)); g.stroke(); } }); };
    draw(dark, C * 0.62); draw(light, C * 0.44, -1); draw(line, C * 0.34);
    every(() => { for (const p of paths) for (const [x, y] of [p[0], p[p.length - 1]]) { g.fillStyle = dark; g.beginPath(); g.arc(mid(x), mid(y), C * 0.55, 0, 7); g.fill(); g.fillStyle = pad; g.beginPath(); g.arc(mid(x), mid(y), C * 0.44, 0, 7); g.fill(); g.fillStyle = dark; g.beginPath(); g.arc(mid(x), mid(y), C * 0.17, 0, 7); g.fill(); }
      for (const [x, y, w, h] of chips) { g.fillStyle = dark; g.fillRect(x * C + 3, y * C + 3, w * C - 6, h * C - 6); g.strokeStyle = light; g.lineWidth = 5; g.strokeRect(x * C + 12, y * C + 12, w * C - 24, h * C - 24); g.fillStyle = light; g.beginPath(); g.arc(x * C + C, y * C + C, C * 0.28, 0, 7); g.fill(); } });
  });
}
// on the rim the marks end sooner than on rough ground
const flat = (o) => ({ ...o, key: o.key + 'flat', glsl: o.glsl.replace('smoothstep(0.45, 0.85, a.y)', 'smoothstep(0.72, 0.92, a.y)') });
const green = () => traces({ base: BOARD, light: '#36b87a', dark: '#14754b', line: '#f2c14e', pad: '#ffd978', seed: 11 }), violet = () => traces({ base: CHIP, light: '#665ea0', dark: '#2f2960', line: '#46e6f0', pad: '#a6fbff', seed: 29 });
// On the dark board everything drawn in the bright colour shines
const BARE = { key: 'labBare', glsl: LIT(0.25).glsl.replace('max(tbGlow, 0.00)', '0.6 * smoothstep(0.12, 0.45, c.r - c.b)').replace(/^/, 'float tbGlow = 0.0;\n') }; // (the gold holds a little light, or the board is dull at night)
const NEON = { key: 'labNeon', glsl: LIT(0.3).glsl.replace('max(tbGlow, 0.00)', 'smoothstep(0.12, 0.45, c.g - c.r)').replace(/^/, 'float tbGlow = 0.0;\n') };
const laminate = paint('circuitEdge', CORE, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#c4dcae')}; float x = tbAlong(p, n); vec2 q = vec2(x, p.y) / 0.25, i = floor(q), f = abs(q - i - 0.5); float over = mod(i.x + i.y, 2.0), near = 1.0 - smoothstep(0.02, 0.09, w); vec3 o = ${V('#d2e8bd')};
  o *= 1.0 + near * (0.07 * (over - 0.5) - 0.07 * smoothstep(0.36, 0.5, over > 0.5 ? f.x : f.y)); return o; `, ALONG);
const resin = paint('circuitChip', BODY, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#544e8c')}; vec3 o = ${V(BODY)} * (0.94 + 0.12 * tbN(p * 0.8)); return o; `, ALONG);
// The same with the models painted on, for land that has none in front of its walls (hills, rings, blocks that a hill leans on): the board's
// layers, and the chip's legs with a light over them
const layered = paint('circuitLayers', CORE, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#c4dcae')}; float y = p.y / 1.3 - 0.35, r = floor(y), h = (y - r - 0.5) * 1.3, x = tbAlong(p, n) / 0.62, f = (x - floor(x) - 0.5) * 0.62, even = mod(r, 2.0); vec3 o = ${V(CORE)};
  if (even > 0.5) { o = mix(o, ${V('#b98a2c')}, tbIn(tbRect(vec2(f, h + 0.03), vec2(0.18, 0.4), 0.05), w)); o = mix(o, ${V('#f2c14e')}, tbIn(tbRect(vec2(f, h), vec2(0.18, 0.4), 0.05), w)); }
  return mix(o, (h > 0.0) == (even > 0.5) ? ${V('#2aa86c')} : ${V('#e08a4e')}, tbIn(0.55 - abs(h), w)); `, ALONG);
const legged = paint('circuitLegs', BODY, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#544e8c')}; float x = tbAlong(p, n), f = x - floor(x) - 0.5, y = p.y / 3.0, r = floor(y), h = (y - r) * 3.0; vec3 o = ${V(BODY)} * (0.94 + 0.12 * tbN(p * 0.8));
  float d = min(tbRect(vec2(f, h - 1.75), vec2(0.24, 0.42), 0.05), tbRect(vec2(f, h - 0.85), vec2(0.12, 0.7), 0.05)); o *= 1.0 - 0.3 * tbIn(d - 0.06, 0.05 + w); o = mix(o, ${V('#dfe6f3')} * (0.86 + 0.14 * smoothstep(0.2, -0.2, f)), tbIn(d, w));
  float l = tbLine(h - 2.55, 0.05, w); tbGlow = 0.9 * l; return mix(o, ${V('#46e6f0')}, l); `, ALONG);
const GOLD = '#f2c14e', STEEL = '#c9d3e6';
function rims(q) { const S = newBatch(); mould(S, q.runs, colour(GOLD), bar(-0.06, 0.05, -0.16, 0, 0.02), { over: OVER });
  for (const s of posts(q.runs, { every: 0.62, over: OVER, ends: 0.3, least: 0.7, max: 320 })) block(S, s, 0, -0.16 - Math.min(0.72, s.high * 0.4) / 2, 0.36, Math.min(0.72, s.high * 0.4), 0.09, colour(GOLD));
  const deepest = Math.min(60, Math.max(0, ...q.runs.filter((r) => r.face === 'top' && r.kind === 'free').map((r) => r.drop))); for (let k = 0, y = 1.5; y < deepest - 0.45; k++, y += 1.3) mould(S, q.runs, colour(k % 2 ? '#e08a4e' : '#2aa86c'), bar(-0.06, 0.06, -0.15, 0.15, 0.03), { over: OVER, down: y, least: y + 0.45 }); return solids(S); }
// Legs: out of the body near the top, broad at the shoulder and slim below, with a flat foot on the ground. Not under a ledge that hangs in the air
function legs(q) {
  const S = newBatch(), L = newBatch(); mould(S, q.runs, colour('#7d76bd'), bar(-0.06, 0.07, -0.26, 0, 0.03), { over: OVER });
  mould(L, q.runs, colour('#46e6f0'), bar(-0.02, 0.09, -0.17, -0.09, 0.015), { over: OVER });
  for (const s of posts(q.runs, { every: 1, over: OVER, ends: 0.5, least: 0.75, max: 260 })) { const top = 0.46, h = s.high - top; const w = Math.min(0.9, h * 0.45); block(S, s, 0, -top + 0.02, 0.46, 0.14, 0.26, colour('#eef3fb')); block(S, s, 0, -top - w / 2, 0.46, w, 0.11, colour('#dfe6f3'), -0.15); block(S, s, 0, -top - w - (h - w) / 2, 0.24, h - w, 0.11, colour(STEEL), -0.15); block(S, s, 0, 0.05 - s.high, 0.24, 0.1, 0.36, colour('#eef3fb'), -0.15); }
  return all(solids(S), lights(L));
}
// Small parts soldered here and there: a banded resistor, a round can, a little lamp
const can = () => template('labCan', () => turned([[0, 0], [1, 0, 1], [1, 0.9], [0.86, 1, 1], [0, 1]], 10)), lamp = () => template('labLamp', () => turned([[0, 0], [1.25, 0, 1], [1.25, 0.16, 1], [1, 0.16, 1], [1, 0.62], [0.7, 0.9], [0, 1]], 10)), pill = () => template('labPill', () => turned([[0, -0.5], [0.8, -0.5], [1, -0.4], [1, -0.28], [0.8, -0.2], [0.8, 0.2], [1, 0.28], [1, 0.4], [0.8, 0.5], [0, 0.5]], 8));
const parts = (cans, lamps) => (B, { p, n, R }) => { const t = R(), turn = Math.floor(R() * 4) * Math.PI / 2, on = (g, m, c) => put(B, g, m, c);
  if (t < 0.36) { const m = standing(p.map((v, i) => v + n[i] * 0.17), n, 1, turn).multiply(standing([0, 0, 0], [1, 0, 0], [0.12, 0.52, 0.12])); on(pill(), m, (x, y) => (y > -0.33 && y < -0.22 ? colour('#e2574c') : y > -0.05 && y < 0.06 ? colour('#7a4fd0') : y > 0.18 && y < 0.3 ? colour('#ffd24a') : colour('#ead9b4'))); for (const s of [-1, 1]) on(can(), standing(p.map((v, i) => v), n, 1, turn).multiply(standing([s * 0.32, -0.03, 0], [0, 1, 0], [0.035, 0.22, 0.035])), colour(STEEL)); }
  else if (t < 0.68) { const h = 0.3 + 0.2 * R(); on(can(), standing(p, n, [0.17, h, 0.17], turn), (x, y) => (y > 0.95 ? colour('#d9e2ef') : colour(cans[t < 0.5 ? 0 : 1]))); }
  else on(lamp(), standing(p, n, [0.12, 0.34, 0.12], turn), (x, y) => (y < 0.18 ? colour('#e9eef6') : colour(lamps[t < 0.84 ? 0 : 1]))); };
let small = null; const smallMat = () => (small ||= solids({ pos: [0, 0, 0], nor: [0, 1, 0], col: [1, 1, 1], idx: [0, 0, 0] }).material);
const standingParts = (cans, lamps) => ({ density: 0.035, max: 140, margin: 0.8, least: 2.4, draw: parts(cans, lamps), material: smallMat });
export default {
  id: 'labCircuit', label: 'Lab: circuit', words: { cover: 'Board', earth: 'Edge' }, design: { cover: BOARD, earth: { v1: BODY, v2: CORE } },
  shape: { overhang: OVER, capT: 0.32, capR: 0.26, capBevel: 0.09, bodyR: 0.26, bodyBevel: 0.09 }, lipShade: 0.8, sideTop: 1.05, sideBottom: 0.82,
  cover: { patch: 8, tint: { warm: [1.05, 1.03, 0.97], cool: [0.9, 0.96, 1], soft: [0.2, 0.8] } }, curved: {},
  sides: { tint: { warm: [1.03, 1.02, 0.98], cool: [0.92, 0.96, 1], freq: [1 / 7, 1 / 4, 1 / 7] } },
  vary: { label: 'Part',
    v2: { label: 'Board', cover: { paint: even(BOARD), material: { finish: BARE, shade: [1, 0.9, 0.85], paint: flat(overlay('labGreen', green, 12, BOARD, 'ground', 1.06)) } }, dress: rims, blades: standingParts(['#4f7de8', '#e8795a'], ['#ff5a6e', '#ffd24a']),
      sides: wall(CORE, laminate, layered) },
    v1: { label: 'Chip', design: { cover: CHIP, earth: { v1: BODY, v2: BODY } }, cover: { paint: even(CHIP), material: { finish: NEON, shade: [0.95, 0.95, 0.8], paint: flat(overlay('labViolet', violet, 12, CHIP, 'ground', 1.15)) } }, dress: legs, blades: standingParts(['#5d6fe0', '#8d63d8'], ['#ff6fc0', '#7dffb0']), sides: wall(BODY, resin, legged) } },
};
