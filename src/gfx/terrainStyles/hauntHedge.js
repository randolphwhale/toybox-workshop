// Haunting grounds, Hedge Maze: the walls are box hedge, dark and close, and the ground is a garden walk of pale cobbles in a stone kerb, with moss coming
// up between them. Clipped: still perfectly kept, in heavy tiers, with archways cut into it that lead nowhere. Overgrown: it bulges, and long shoots reach out.
import * as THREE from 'three';
import { rng, canvas, canvasTexture, softField, soften } from '../terrainPaint.js';
import { terrainMaterial } from '../terrainMaterial.js';
import { landSpots, straights } from './hauntKit.js';
import { Shapes, groundMaterial, plantMaterial, edges, along, lin, mixed } from './bogKit.js';
import { css, level, paint, stamp } from './forestKit.js';
import { cells, soft, picture, rgb, blend, smooth, flatPaint, overlay, wallSpots, TAU } from './desertKit.js';
import { relief, drift } from './relief.js';

const GRAVEL = '#c3b8b4', KERB = '#a8a0a6', BOX = '#3b7a62', grey = (k) => [k, k, k];

function gravel() { // 6 m: small round stones, close together
  const at = cells(36, 36, 81, 0.8, 0.07), tone = rng(82), T = Array.from({ length: 1296 }, () => [tone(), tone()]), a = rgb('#d2c7c1'), b = rgb('#c2b7b5'), c = rgb('#e0d7ce'), d = rgb('#b6abb0'), gap = rgb('#a2979a'), grain = soft(9, 9, 83);
  return picture(1024, 1024, (u, v) => { const q = at(u, v), [t, w] = T[q.id]; let col = blend(t < 0.42 ? a : t < 0.72 ? b : t < 0.9 ? c : d, a, w * 0.6); col = blend(col, q.x + q.y < 0 ? c : gap, 0.3 * Math.min(1, Math.abs(q.x + q.y))); col = blend(gap, col, smooth(0.02, 0.17, q.edge) * 0.72 + 0.28); return col.map((x) => Math.min(255, x * (0.98 + 0.05 * grain(u, v)))); });
}
// Moss between the cobbles, in patches that never repeat. It fills the joints first, then closes over the stones
const WALK = overlay('hauntGravel', gravel, 6, KERB, 'ground', 1.0), MOSS = { key: 'hauntMoss' + WALK.key, uniforms: WALK.uniforms, glsl: WALK.glsl.replace('return colour * c / tbBase; }', /* glsl */`
  float up = smoothstep(0.8, 0.97, abs(n.y)), k = 0.74 * tbN(vec3(0.8 * p.x - 0.6 * p.z, p.y, 0.6 * p.x + 0.8 * p.z) * 0.36 + 9.0) + 0.22 * tbN(vec3(0.6 * p.x + 0.8 * p.z, p.y, 0.6 * p.z - 0.8 * p.x) * 1.15 + 3.0) + 0.04 * tbN(p * 6.0) + 0.17 * (0.40 - dot(c, vec3(0.3, 0.59, 0.11))), m = smoothstep(0.575, 0.6, k), rim = smoothstep(0.54, 0.61, k);
  vec3 moss = mix(vec3(0.105, 0.205, 0.125), vec3(0.17, 0.29, 0.15), tbN(p * 5.0 + 21.0)) * (0.8 + 0.4 * tbN(p * 19.0));
  vec3 g = colour * c / tbBase; g *= 1.0 - 0.16 * rim * up; return mix(g, moss, m * up * 0.93); }`) };

function box() { // small oval leaves, many deep
  return canvas(512, 512, (g, S) => { const R = rng(91), N = 2600, tmp = new THREE.Color(), deep = paint('#23564a'), light = paint('#5b9a72'); g.fillStyle = '#1f4e45'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < N; i++) { const t = i / N, l = 19 + 8 * R(), w = l * 0.56; tmp.copy(deep).lerp(light, 0.1 + 0.5 * t + 0.2 * (R() - 0.4)); const line = css(tmp.clone().lerp(light, 0.35), 0.75);
      stamp(g, S, S, R() * S, R() * S, l, R() * TAU, (g) => { g.beginPath(); g.moveTo(0, -l / 2); g.quadraticCurveTo(w * 0.95, 0, 0, l / 2); g.quadraticCurveTo(-w * 0.95, 0, 0, -l / 2); g.fillStyle = css(tmp, 0.96); g.fill(); g.strokeStyle = line; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, -l * 0.3); g.lineTo(0, l * 0.4); g.stroke(); }); }
    level(g, S); soften(g, S, S, 0.6); });
}
function twigs() { return canvas(512, 512, (g, S) => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); softField(g, S, 95, 240, 8, 22, ['#a2b0a4', '#58625c', '#8e9a90'], '6a'); soften(g, S, S, 1); }); }
const tint = { warm: [1.12, 1.06, 0.94], cool: [0.82, 0.92, 1.02], freq: [1 / 5, 1 / 4, 1 / 5] };
const leafy = groundMaterial((shift) => { const m = terrainMaterial({ map: canvasTexture(box()), rotate: false, shift, ...tint, shade: [0.95, 0.9, 0.9] }); m.emissive.set('#0c1f1a'); return m; });
const single = groundMaterial((shift) => { const m = terrainMaterial({ color: '#4a8a6b', shift, ...tint, shade: [0.95, 0.9, 0.9] }); m.emissive.set('#0c1f1a'); return m; });
const onWall = (m) => { if (!m) return m; const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 4, p.getY(i) / 4); return m; }; // the wall's own painting runs on over it

// Blind archways: a clipped roll of hedge round an opening that is only dark
function arches(list, K, blocks) {
  const S = new Shapes(), N = 12;
  for (const e of list) { if (e.drop < 1.9) continue; let last = -99; along(e, 5.2, 1.15, 7, (s, R) => { if (R() < 0.18 || s - last < 2.8) return; last = s; const low = e.lip - e.drop, under = e.pt(s, -0.1, low), foot = low + (blocks.some((b) => b.faces.includes('bottom') && Math.abs(b.lo[1] - low) < 0.01 && under[0] > b.lo[0] && under[0] < b.hi[0] && under[2] > b.lo[2] && under[2] < b.hi[2]) ? K.capT : 0), H = Math.min(e.lip - foot - 0.5, 1.75 + 0.5 * R()), w = 0.56;
    const ring = (q, o) => { const W = w + q, P = [[-W, foot - 0.03]]; for (let i = 0; i <= N; i++) { const a = Math.PI * (1 - i / N); P.push([Math.cos(a) * W, foot + H - w + Math.sin(a) * W]); } P.push([W, foot - 0.03]); return P.map(([x, y]) => e.pt(s + x, o, y)); };
    const prof = [[0.27, -0.3, 0.7], [0.27, 0.06, 0.86], [0.22, 0.13, 1.08], [0.11, 0.17, 1.16], [0.02, 0.13, 0.98], [0, 0.04, 0.42], [-0.07, 0.03, 0.16], [-0.3, 0.03, 0.06]];
    S.add(prof.map(([q, o]) => ring(q, o)), prof.map((q) => grey(q[2]))); }); }
  return S;
}
// Shoots that nobody has cut: a bent stem with pairs of leaves, and now and then a pale flower at the end
function shoots(find, flowers) {
  const S = new Shapes(), spots = find({ cell: [1.7, 1.35], chance: 0.6, r: [0.4, 0.45], top: 0.4, foot: 0.15, max: 34 });
  for (const { p, u, n, R } of spots) { const L = 0.6 + 0.6 * R(), side = (R() - 0.5) * 1.1, rise = 0.55 + 0.45 * R(), at = (t) => { const o = L * t * (1 - 0.2 * t), y = L * (rise * t - 0.95 * t * t), x = L * side * t * t; return p.map((c, i) => c + n[i] * (o - 0.22) + u[i] * x + (i === 1 ? y : 0)); };
    S.tube([0, 0.3, 0.6, 1].map(at), [[0.04, grey(0.5)], [0.034, grey(0.56)], [0.026, grey(0.66)], [0, grey(0.7)]], 5);
    const count = Math.round(L / 0.062), spin = R() * TAU; for (let k = 2; k <= count; k++) { const t = k / count, c = at(t), e = at(Math.min(1.02, t + 0.05)), b = at(t - 0.05), f0 = e.map((v, i) => v - b[i]), fl = Math.hypot(...f0), f = f0.map((v) => v / fl), end = k === count, l = (0.25 + 0.08 * R()) * (1.1 - 0.35 * t), bright = 0.8 + 0.42 * t + 0.14 * R();
      const w = [f[1] * n[2] - f[2] * n[1], f[2] * n[0] - f[0] * n[2], f[0] * n[1] - f[1] * n[0]], ww = Math.hypot(...w), q = ww > 0.05 ? w.map((x) => x / ww) : u, v = [f[1] * q[2] - f[2] * q[1], f[2] * q[0] - f[0] * q[2], f[0] * q[1] - f[1] * q[0]], a = spin + k * 2.4, away = q.map((x, i) => x * Math.cos(a) + v[i] * Math.sin(a)), g = f.map((x, i) => x * (end ? 1 : 0.55) + away[i] * (end ? 0 : 0.85)), gl = Math.hypot(...g), d = g.map((x) => x / gl);
      const y0 = [f[1] * away[2] - f[2] * away[1], f[2] * away[0] - f[0] * away[2], f[0] * away[1] - f[1] * away[0]], h0 = [d[1] * y0[2] - d[2] * y0[1], d[2] * y0[0] - d[0] * y0[2], d[0] * y0[1] - d[1] * y0[0]], P = (x, y, h) => c.map((z, i) => z + d[i] * x * l + y0[i] * y * l + h0[i] * h * l), first = S.nor.length;
      S.add([[P(-0.05, 0, 0)], [P(0.28, -0.27, 0.04), P(0.28, 0, -0.05), P(0.28, 0.27, 0.04), P(0.28, 0, 0.0)], [P(0.66, -0.25, 0.02), P(0.66, 0, -0.06), P(0.66, 0.25, 0.02), P(0.66, 0, -0.02)], [P(1.05, 0, -0.1)]], [grey(bright * 0.75), grey(bright * 0.92), grey(bright * 1.05), grey(bright * 1.15)]);
      for (let i = first; i < S.nor.length; i += 3) { const m = [0, 1, 2].map((z) => S.nor[i + z] * 0.4 + away[z] * 0.35 + n[z] * 0.3 + (z === 1 ? 0.35 : 0)), s = Math.hypot(...m) || 1; for (let z = 0; z < 3; z++) S.nor[i + z] = m[z] / s; } } // lit as one leafy branch
    if (R() < 0.45) flowers.push([at(1), n, u, R]); }
  return S;
}
const PETAL = lin('#efe6e2'), INNER = lin('#d9b6b4'), HEART = lin('#a8716f');
function roses(list) { const S = new Shapes(); for (const [p, n, u, R] of list) { const r = 0.17 + 0.06 * R(), turn = R() * TAU, at = (a, q, o) => p.map((c, i) => c + u[i] * Math.cos(a) * q + (i === 1 ? Math.sin(a) * q : 0) + n[i] * o), N = 15;
  const prof = [[0.35, -0.3, INNER, 0], [0.9, -0.05, PETAL, 0.2], [1.1, 0.16, PETAL, 0.24], [0.74, 0.3, mixed(PETAL, INNER, 0.55), 0.12], [0.7, 0.42, PETAL, 0.18], [0.42, 0.46, mixed(PETAL, INNER, 0.75), 0.1], [0.36, 0.6, PETAL, 0.14], [0.14, 0.5, HEART, 0]]; // three cups of petals, each turned a little against the last
  S.add([...prof.map(([q, o, , lobe], j) => Array.from({ length: N }, (_, i) => { const a = turn + i / N * TAU; return at(a, q * r * (1 + lobe * Math.cos(i / N * TAU * 5 + (j > 5 ? 0 : j > 3 ? Math.PI : 0))), o * r); })), [at(0, 0, 0.5 * r)]], [...prof.map((q) => q[2]), HEART]); } return S; }

const wild = (find, shift) => { const f = [], S = shoots(find, f); return [S.mesh(single(shift.earth), 'shoots'), roses(f).mesh(plantMaterial(), 'pale-roses')].filter(Boolean); };
const BULGE = relief({ depth: (t, h, side) => { const k = 0.75 * drift(t * 0.62, h * 0.72, 5 + side) + 0.25 * drift(t * 1.4, h * 1.5, 9 + side), q = Math.min(1, Math.max(0, (k - 0.2) / 0.6)); return [0.62 * q, 0.62 + 0.52 * (1 - q)]; }, mean: 0.3, reach: 0.9, along: 0.5, up: 0.5 });
export default {
  id: 'hauntHedge', label: 'Haunting: Hedge Maze', words: { cover: 'Cobbles', earth: 'Hedge' },
  design: { cover: KERB, earth: { v1: BOX, v2: BOX } }, shape: { overhang: 0.14, capT: 0.32, capR: 0.2, capBevel: 0.09, bodyR: 0.22, bodyBevel: 0.13 },
  lipShade: 0.72, sideTop: 1.05, sideBottom: 0.8,
  cover: { paint: flatPaint(KERB), patch: 6, tint: { warm: [1.05, 1.01, 0.96], cool: [0.9, 0.94, 1.0], soft: [0.2, 0.8] }, material: { paint: MOSS } },
  sides: { tint, glow: 0x0c1f1a, grain: twigs, material: { shade: [0.95, 0.9, 0.9] },
    v1: { paint: box, plain: () => canvas(8, 8, (g) => { g.fillStyle = '#3b7a62'; g.fillRect(0, 0, 8, 8); }) }, v2: { paint: box, plain: () => canvas(8, 8, (g) => { g.fillStyle = '#3b7a62'; g.fillRect(0, 0, 8, 8); }), layers: [[1.9, 0, '#ffffff'], [0.34, 0.17, '#c4cfca'], [2.2, 0.02, '#fbfffc'], [0.36, 0.17, '#c4cfca']] } },
  vary: { label: 'Hedge', v2: { label: 'Clipped', landDress: ({ edges: list, K, shift }) => onWall(arches(straights(list, K).map((w) => w.edge), K, []).mesh(leafy(shift.earth), 'blind-arches')), dress: ({ runs, blocks, K, seed, shift }) => onWall(arches(edges(runs, K, seed), K, blocks).mesh(leafy(shift.earth), 'blind-arches')) },
    v1: { label: 'Overgrown', shape: { bandM: 4 }, sides: { v1: BULGE }, landDress: ({ edges: list, K, shift }) => wild((o) => landSpots(list, K, o), shift), dress: ({ blocks, shift }) => wild((o) => wallSpots(blocks, o), shift) } },
};
