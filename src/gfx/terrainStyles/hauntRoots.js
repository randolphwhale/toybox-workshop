// Haunting grounds, Gripping Roots: whatever grew here is gone, but its roots still hold the land. They run pale under thin olive moss, come out at the edge
// and go over it. Clutched: few and thick, clasped round slate-dark earth like fingers. Curtain: many and thin, hanging down in front of it.
import { rng, canvas, softField, soften } from '../terrainPaint.js';
import { terrainMaterial } from '../terrainMaterial.js';
import { Shapes, groundMaterial, edges, along, smooth } from './bogKit.js';
import { cells, picture, rgb, blend, smooth as step, soft, TAU } from './desertKit.js';
import { landEdges, rimAlong } from './hauntKit.js';

const MOSS = '#8a8f58', EARTH = '#78828c', ROOT = '#c0b1a0', grey = (k) => [k, k, k];

function moss() { // soft cushions, one against the next
  const at = cells(22, 22, 121, 0.95, 0.09), R = rng(122), T = Array.from({ length: 484 }, () => R()), fine = soft(170, 170, 123), mid = soft(52, 52, 124), a = rgb('#8f945b'), b = rgb('#868b53'), lit = rgb('#a2a668'), dark = rgb('#727949');
  return picture(1024, 1024, (u, v) => { const wx = (mid(u, v) - 0.5) * 0.02, q = at(u + wx, v + (mid(u + 0.37, v) - 0.5) * 0.02), h = step(0.0, 0.42, q.edge); let c = blend(b, a, T[q.id]); c = blend(dark, c, 0.45 + 0.55 * h); c = blend(c, lit, Math.max(0, -(q.x + q.y)) * 0.5 * h); return c.map((x) => x * (0.94 + 0.12 * fine(u, v))); });
}
function packed(plain = false) { return canvas(plain ? 8 : 512, 1024, (g, S, H) => { const R = rng(127), tones = ['#78828c', '#6f7984', '#828c96', '#6a747f'], bands = []; let y = 0, last = -1; while (y < H) { const h = 50 + R() * 60; let c; do { c = (R() * 4) | 0; } while (c === last); last = c; bands.push([y, tones[c], R() * 6]); y += h; } const k = H / y; for (const [y0, c, p] of bands) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= S; x += 8) g.lineTo(x, y0 * k + (plain ? 0 : Math.sin(x / S * TAU + p) * 7 + Math.sin(x / S * TAU * 2 + p * 2) * 4)); g.lineTo(S, H); g.fill(); } if (!plain) soften(g, S, H, 2.5); }); }
function clods() { return canvas(256, 256, (g, S) => { g.fillStyle = '#f2f3f5'; g.fillRect(0, 0, S, S); softField(g, S, 129, 30, 16, 50, ['#ffffff', '#ccd1d8'], '55'); soften(g, S, S, 1.6); }); }
function cut() { return canvas(512, 512, (g, S) => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); softField(g, S, 131, 80, 24, 70, ['#959aa0', '#6a6e74'], '44'); soften(g, S, S, 1.6); }); }

// Roots just under the surface: they follow the middle line of a slow noise, thick here and tapering off there, so they wander and never repeat. One side of
// each catches the light and the other lies in shade
const RIDGE = /* glsl */`
// x: metres to the nearest root's middle line, with a sign (measured along the surface, so a root keeps its width wherever the noise is steep or slow); y: its half width here
vec2 rootLine(vec3 q, vec3 p, float thick){ float d = tbN(q) - 0.5; vec3 X = dFdx(p), Y = dFdy(p); float a = dot(X, X), b = dot(X, Y), c = dot(Y, Y), dx = dFdx(d), dy = dFdy(d), k = max(a * c - b * b, 1e-12), g = sqrt(max(0.0, (c * dx * dx - 2.0 * b * dx * dy + a * dy * dy) / k));
  return vec2(d / max(g, 0.11), thick * smoothstep(0.40, 0.70, tbN(q * 0.7 + 31.0))); }
vec3 rootLay(vec3 c, vec2 r, vec3 bark, float px){ float w = r.y, x = abs(r.x), s = clamp(r.x / max(w, 0.01), -1.0, 1.0), on = smoothstep(0.012, 0.03, w); c *= 1.0 - 0.36 * on * (1.0 - smoothstep(w * 0.9, w * 1.9 + px, x)); return mix(c, bark * (0.95 + 0.26 * s - 0.24 * s * s), on * (1.0 - smoothstep(w - px, w + px, x))); }
vec3 askew(vec3 p){ return vec3(0.80 * p.x - 0.36 * p.y - 0.48 * p.z, 0.80 * p.y + 0.0 * p.x - 0.60 * p.z, 0.60 * p.x + 0.48 * p.y + 0.64 * p.z); } // the noise is built on a square grid: turned out of line with the land, and each layer another way, it never shows
vec3 rootsOver(vec3 c, vec3 q, vec3 p, vec3 bark, float thick){ q = askew(q); q += 0.55 * vec3(tbN(q * 0.9 + 3.0), tbN(q * 0.9 + 13.0), tbN(q * 0.9 + 23.0)); float px = 0.5 * (length(dFdx(p)) + length(dFdy(p))) + 0.004;
  c = rootLay(c, rootLine(askew(q.zxy) * 0.6 + 47.0, p, thick * 0.7), bark * 0.93, px); return rootLay(c, rootLine(q * 0.42 + 7.0, p, thick), bark, px); }
`;
const BARK = 'vec3(0.52, 0.42, 0.33)', TOP = { key: 'hauntRootTop', glsl: RIDGE + `vec3 tbPaint(vec3 p, vec3 n, vec3 c){ return rootsOver(c, p, p, ${BARK}, 0.12); }` };
const SIDE = { key: 'hauntRootSide', glsl: RIDGE + `vec3 tbPaint(vec3 p, vec3 n, vec3 c){ vec3 r = rootsOver(c, p * vec3(1.35, 0.62, 1.35) + 5.0, p, ${BARK} * 0.62, 0.07); return mix(r, c, smoothstep(0.5, 0.8, abs(n.y))); }` };
const GRAIN = { key: 'hauntRootBark', glsl: 'vec3 tbPaint(vec3 p, vec3 n, vec3 c){ return c * (0.84 + 0.32 * tbN(p * vec3(15.0, 2.6, 15.0)) + 0.1 * (tbN(p * 2.2 + 9.0) - 0.5)); }' };
let barkMat = null; const bark = () => { if (!barkMat) { barkMat = terrainMaterial({ color: ROOT, warm: [1.06, 1.02, 0.96], cool: [0.9, 0.93, 1], freq: [1 / 4, 1 / 4, 1 / 4], paint: GRAIN, shade: [0.95, 1, 1] }); barkMat.emissive.set('#1f1b18'); } return barkMat; };

// a smooth line through points: k places between each two
function curve(P, k = 3) { const out = []; for (let i = 0; i + 1 < P.length; i++) { const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]; for (let j = 0; j < k; j++) { const t = j / k; out.push(b.map((_, x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t))); } } out.push(P[P.length - 1]); return out; }
// One root as rings across [s, out, y, radius] places given in an edge's own terms; flat on the side that lies against the land
function root(S, e, P, tone = 1, sides = 7) { const Q = curve(P), n = Q.length; S.tube(Q.map(([s, o, y]) => e.pt(s, o, y)), Q.map(([, , , r], i) => [i === n - 1 ? 0 : Math.max(0.012, r), grey(tone * (0.9 + 0.16 * Math.sin(i * 1.7)))]), sides); }
// Thick roots over the edge: out of the moss, along the ground, down over the lip, and a hand of toes that spreads and digs in
function clutch(list, blocks, K) {
  const S = new Shapes(), eps = 0.02, over = (p) => blocks.some((b) => b.faces.includes('top') && Math.abs(b.hi[1] - p[1]) < 0.02 && p[0] > b.lo[0] + 0.25 && p[0] < b.hi[0] - 0.25 && p[2] > b.lo[2] + 0.25 && p[2] < b.hi[2] - 0.25) && !blocks.some((b) => b.hi[1] > p[1] + eps && b.lo[1] < p[1] + 0.5 && p[0] > b.lo[0] - 0.25 && p[0] < b.hi[0] + 0.25 && p[2] > b.lo[2] - 0.25 && p[2] < b.hi[2] + 0.25); const on = (e, p) => (e.dropAt ? !!e.ground?.(p) : over(p)); let left = 44;
  for (const e of list) { const spots = []; along(e, 1.75, 0.42, 21, (s, R) => { if (R() < 0.62 + 0.42 * Math.sin(s * 0.55 + e.line % 7) && !spots.some(([q]) => Math.abs(q - s) < 0.8)) spots.push([s, R]); }); if (!spots.length && e.b - e.a > 1.2) spots.push([(e.a + e.b) / 2 + 0.2, rng(e.line)]); for (const [s0, R] of spots) { if (e.dropAt) e.drop = e.dropAt(s0); if (e.drop < 0.6 && e.dropAt) continue; if (left-- < 1) break; const o = K.overhang, big = Math.min(1, 0.5 + e.drop * 0.22), r = (0.13 + 0.09 * R()) * big, bend = (R() - 0.5) * 1.6, wob = R() * TAU, fall = Math.min(e.drop * (0.62 + 0.3 * R()), 2.9), deep = e.lip - fall;
    // along the ground, going back from the edge as far as there is ground
    const back = []; for (let k = 1; k <= 5; k++) { const d = k * 0.42 * (0.85 + 0.3 * R()), s = s0 + bend * (d / 2.1) ** 1.4 + 0.1 * Math.sin(wob + k * 1.4); if (!on(e, e.pt(s, -d, e.top))) break; const f = 1 - k / 5.6; back.unshift([s, -d, e.top + r * (0.5 * f - 0.14) - (k === 5 ? r * 0.8 : 0), r * (0.35 + 0.65 * f)]); }
    if (back.length) back[0] = [back[0][0], back[0][1], e.top - 0.06, r * 0.3]; else back.push(...(e.dropAt ? [[s0 - bend * 0.3, -0.5, e.top - 0.13, r * 0.3], [s0 - bend * 0.12, -0.26, e.top - 0.01, r * 0.72]] : [[s0, -0.2, e.top - 0.08, r * 0.6]]));
    const side = (R() - 0.5) * 0.7, knee = [[s0, o - 0.17, e.top + r * 0.42, r], [s0 + side * 0.04, o + r * 0.34, e.top - 0.12, r * 1.04], [s0 + side * 0.1, o + r * 0.3, e.lip - 0.02, r], [s0 + side * 0.3, r * 0.36, e.lip - 0.22 - 0.1 * fall, r * 0.95]], at = (t) => [s0 + side * (0.3 + 0.7 * t) + 0.09 * Math.sin(wob + t * 5) * t, r * 0.3, e.lip - 0.3 - (fall - 0.3) * t, r * (0.92 - 0.72 * t)];
    const wall = fall > 0.6 ? [0.35, 0.65, 0.9].map(at) : []; root(S, e, [...back, ...knee, ...wall, [s0 + side * 1.05, -0.09, deep - 0.05, 0.02]]);
    if (fall > 0.75) for (const [sg, from, reach] of [[-1, 0.22, 0.62], [1, 0.42, 0.5], ...(R() < 0.55 ? [[-1, 0.6, 0.34]] : [])]) { const a = at(from), q = reach * (0.75 + 0.5 * R()), l = (fall - 0.3) * (0.95 - from) * (0.75 + 0.3 * R()), rr = a[3] * 0.72, put = (x, t, z) => [Math.min(e.b - 0.06, Math.max(e.a + 0.06, a[0] + sg * q * x)), z, a[2] - l * t, 0]; const P = [[a[0], a[1] * 0.6, a[2] + 0.12, rr], put(0.42, 0.18, rr * 0.35), put(0.82, 0.5, rr * 0.3), put(0.95, 0.82, rr * 0.2), put(1.12, 1.05, -0.07)]; [0, 0.92, 0.72, 0.46, 0.1].forEach((f, i) => { if (i) P[i][3] = rr * f; }); root(S, e, P, 0.95, 6); }
    // one more branch on the ground
    if (back.length > 3) { const b = back[back.length - 2], sg = bend > 0 ? -1 : 1, P = [[b[0], b[1], b[2] - 0.01, b[3] * 0.7]]; for (let k = 1; k <= 3; k++) { const s = b[0] + sg * k * 0.3, d = b[1] - 0.12 - k * 0.2 * R(); if (!on(e, e.pt(s, d, e.top))) break; P.push([s, d, k === 3 ? e.top - 0.05 : e.top + 0.012, b[3] * (0.62 - 0.17 * k)]); } if (P.length > 2) { P[P.length - 1][2] = e.top - 0.06; root(S, e, P, 0.97, 6); } } } }
  return S;
}
// Thin roots hanging free under the lip, long and short in slow waves, some of them forked
function curtain(list, K) {
  const S = new Shapes(), total = list.reduce((n, e) => n + e.end - e.start, 0), cell = Math.max(0.21, total / 330);
  for (const e of list) rimAlong(e, cell, 23, (s0, R) => { const wave = 0.5 + 0.34 * Math.sin(s0 * 0.7 + e.line % 7) + 0.16 * Math.sin(s0 * 1.9 + 2), L = Math.min(e.drop * 0.86, (0.18 + 2.1 * wave * wave) * (0.35 + 0.8 * R())), r = (0.026 + 0.03 * R()) * (0.7 + 0.5 * wave) * (cell / 0.21) ** 0.4, wob = R() * TAU, a = 0.05 + 0.05 * L, o = -0.05 - 0.09 * R(), tone = 0.86 + 0.24 * R(); if (L < 0.12) return;
    const at = (t) => [s0 + a * Math.sin(wob + t * 4.2) * t + 0.12 * (wave - 0.5) * t, o + 0.04 * Math.sin(wob * 2 + t * 5) * t, e.lip + 0.08 - (L + 0.08) * t], T = L > 1 ? [0, 0.18, 0.38, 0.58, 0.78, 1] : [0, 0.3, 0.62, 1], n = T.length;
    S.tube(T.map((t) => e.rim(...at(t))), T.map((t, i) => [i === n - 1 ? 0 : r * (1.5 - 1.05 * smooth(t * 1.1)), grey(tone * (0.8 + 0.25 * t))]), 5);
    if (L > 0.8 && R() < 0.5) { const f = 0.3 + 0.25 * R(), sg = R() < 0.5 ? -1 : 1, l = L * (0.35 + 0.3 * R()), b = at(f); S.tube([b, [b[0] + sg * 0.09, b[1] + 0.03, b[2] - l * 0.4], [b[0] + sg * 0.12, b[1] + 0.02, b[2] - l]].map((q) => e.rim(...q)), [[r * 0.8, grey(tone * 0.86)], [r * 0.6, grey(tone * 0.92)], [0, grey(tone)]], 4); } });
  return S;
}

export default {
  id: 'hauntRoots', label: 'Haunting: Gripping Roots', words: { cover: 'Moss', earth: 'Earth' },
  design: { cover: MOSS, earth: { v1: EARTH, v2: EARTH } }, shape: { texM: 7, capT: 0.42, capR: 0.44, capBevel: 0.2, bodyR: 0.22, bodyBevel: 0.13 },
  lipShade: 0.62, sideTop: 1.05, sideBottom: 0.8,
  cover: { paint: moss, patch: 5, tint: { warm: [1.12, 1.04, 0.92], cool: [0.82, 0.94, 1.0], soft: [0.2, 0.8] }, glow: 0x0c0c06, material: { paint: TOP } },
  sides: { tint: { warm: [1.07, 1.02, 0.98], cool: [0.86, 0.92, 1.0], freq: [1 / 7, 1 / 3, 1 / 7] }, glow: 0x14181d, grain: cut, material: { paint: SIDE, shade: [1, 0.95, 0.85] },
    v1: { paint: () => packed(), plain: () => packed(true) },
    v2: { paint: clods, layers: [[1.45, 0, '#78828c'], [1.05, 0.12, '#87919a'], [1.7, 0.03, '#6f7984'], [1.2, 0.14, '#808a94'], [1.5, 0.05, '#747e88']] } },
  vary: { label: 'Roots',
    v2: { label: 'Clutched', landDress: ({ edges: list, K, seed }) => clutch(landEdges(list, K, seed), [], K).mesh(bark(), 'roots'), dress: ({ runs, blocks, K, seed }) => clutch(edges(runs, K, seed, 0.3), blocks, K).mesh(bark(), 'roots') },
    v1: { label: 'Curtain', landDress: ({ edges: list, K, seed }) => curtain(landEdges(list, K, seed), K).mesh(bark(), 'hanging-roots'), dress: ({ runs, K, seed }) => curtain(edges(runs, K, seed, 0.3), K).mesh(bark(), 'hanging-roots') } },
};
