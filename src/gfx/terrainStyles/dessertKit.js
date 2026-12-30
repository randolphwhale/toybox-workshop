// What the dessert styles share: icing poured over an edge, marks pressed into a surface, gloss, and small sweets lying about.
// Decoration only: none of it is solid. In metres, on a lattice fixed to the land, so resizing a block leaves what is still there where it was.
import * as THREE from 'three';
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { Shapes, stand, along, edges, plantMaterial, lin } from './bogKit.js';
export { Shapes, stand, along, edges, plantMaterial, lin };

export const wrap = (S, H, draw) => { for (const ox of [-S, 0, S]) for (const oy of [-H, 0, H]) draw(ox, oy); };
export const flat = (c) => canvas(8, 8, (g, S) => { g.fillStyle = c; g.fillRect(0, 0, S, S); });
// One colour with soft uneven clouds in it
export const cloudy = (base, tones, { seed = 5, n = 40, r = [40, 110], a = '50', blur = 2 } = {}) => canvas(512, 512, (g, S) => { g.fillStyle = base; g.fillRect(0, 0, S, S); softField(g, S, seed, n, r[0], r[1], tones, a); soften(g, S, S, blur); });
export const glsl3 = (hex, k = 1) => `vec3(${lin(hex, k).map((v) => v.toFixed(4)).join()})`;
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// grid lines at the same places in every period
export const every = (period, at) => (lo, hi) => { const o = []; for (let i = Math.floor(lo / period); i * period <= hi; i++) for (const a of at) { const x = i * period + a; if (x > lo && x < hi) o.push(x); } return o; };

// Real relief for the light, without more points in the model: a paint sets tbBump from a height in metres with tbPress(h), and wears this ink
export const PRESSED = { key: 'pressed', bump: true, glsl: 'vec2 tbBump = vec2(0.0);\nvoid tbPress(float h){ tbBump = vec2(dFdx(h), dFdy(h)); }\nvec3 tbInk(vec2 p, vec3 c){ return c; }\n' };
// Where a point lies along a wall. On blocks it runs on round every corner
export const RUN = 'float tbRun(vec3 p, vec3 n){ return p.x + p.z; }\n';
// 1 where a block turns a corner: marks that run along the wall make way there, since they come back the other way on the next side
export const TURN = 'float tbTurn_(vec3 n){ return smoothstep(0.26, 0.42, min(abs(n.x), abs(n.z))); }\n';
// Land of other shapes (and blocks joined to it) has walls at any turn, round or flat. Which way a wall faces picks one of eight directions to measure
// along. (Never where its middle is: in play the pieces are merged, and `p` is then a place in the level.) tbSeam: 1 on the lines where the direction changes
export const ANY = `float tbRun(vec3 p, vec3 n){ float a = floor(atan(n.x, n.z) / 0.78539816 + 0.5) * 0.78539816; return dot(p.xz, vec2(cos(a), -sin(a))); }
float tbSeam(vec3 n){ float f = fract(atan(n.x, n.z) / 0.78539816), w = length(fwidth(n)); return w > 0.4 ? 0.0 : 1.0 - smoothstep(0.012 + w, 0.024 + 2.0 * w, abs(f - 0.5) * 0.78539816); }\n`;
// The height a layer is read at. A face cut flat, up or down, shows the layer just inside it, never the one that would begin there
// (a block's foot goes on 6 cm into the ground: that bit belongs to the layer above it)
export const LEVEL = 'float tbLevel(vec3 p, vec3 n){ float y = p.y - 0.06 * n.y * smoothstep(0.6, 0.9, abs(n.y)); return y > -0.1 && y < 0.02 ? 0.02 : y; }\n';

// 1 where the surface bends (a rounded edge), 0 on a flat face or a broad hill: a slope is not one long edge
export const EDGE = 'float tbEdge(vec3 p, vec3 n){ return smoothstep(0.3, 1.3, length(fwidth(n)) / max(1e-5, length(fwidth(p)))); }\n';
// Gloss: a soft bright line along every rounded edge that faces the sky, the same from everywhere, and a little sky at a slant
export const gloss = (key, { line = 0.35, sky = 0.25, warm = 'vec3(1.0)', tint = 'vec3(0.75, 0.90, 1.0)' } = {}) => ({ key: 'gloss' + key, glsl: EDGE + /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float k = min(1.0, dot(lit, vec3(0.3, 0.59, 0.11)) / max(0.03, dot(c, vec3(0.3, 0.59, 0.11)))), f = 1.0 - facing; f *= f;
  lit *= mix(${warm}, vec3(1.0), smoothstep(0.35, 0.95, k)); float e = smoothstep(0.38, 0.62, n.y) * smoothstep(0.93, 0.74, n.y) * tbEdge(p, n);
  return lit + vec3(1.0, 0.98, 0.95) * e * ${line.toFixed(2)} * k * k + ${tint} * f * f * ${sky.toFixed(2)} * k; }` });
// Shade that keeps its colour: food is never grey
export const warmShade = (key, tint) => ({ key: 'sweet' + key, glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ float k = dot(lit, vec3(0.3, 0.59, 0.11)) / max(0.05, dot(c, vec3(0.3, 0.59, 0.11))); return lit * mix(${tint}, vec3(1.0), smoothstep(0.4, 1.0, k)); }` });

// Icing (or cream, chocolate, syrup) poured over the edge: one unbroken skirt that carries on from the cover's own rim, hangs `base` metres below the
// lip and runs down in fat round drops. cell: metres from drop to drop; long, wide: [least, most]; thick: how far it stands off the wall.
// Other land gives its edges as lines (edges.js): the same skirt runs along those, up and down slopes and round every bend
const lineEdges = (list, seed, room) => list.filter((e) => e.long > 0.4 && !e.points.some((q) => q.over) && e.points.some((q) => q.drop >= room)).map((e, i) => {
  const P = e.points, at = (s) => { let j = 1; while (j < P.length - 1 && P[j].s < s) j++; const a = P[j - 1], b = P[j], t = (s - a.s) / Math.max(1e-6, b.s - a.s), u = Math.min(1, Math.max(0, t)), m = (x, y) => x + (y - x) * u, o = [m(a.out[0], b.out[0]), m(a.out[2], b.out[2])], l = Math.hypot(...o) || 1; return { x: a.p[0] + (b.p[0] - a.p[0]) * t, y: m(a.p[1], b.p[1]), z: a.p[2] + (b.p[2] - a.p[2]) * t, o: [o[0] / l, o[1] / l], lip: m(a.lip, b.lip), drop: m(a.drop, b.drop) }; }, T = Math.max(0.05, ...P.map((q) => q.p[1] - q.lip)); // T: how thick the cover is where it is thickest. Heights are measured from its top
  // where the cover gets thin, at the foot of a slope, so does the skirt
  let from = 0, to = e.long; if (!e.closed) { while (from < to && at(from).drop < 0.12) from += 0.04; while (to > from && at(to).drop < 0.12) to -= 0.04; }
  return { a: from, b: to, start: from, end: to, turns: [true, true], top: 0, lip: -T, drop: 9, line: seed * 31 + i * 7 + 1, knots: P.map((q) => q.s).filter((s) => s > from && s < to), room: (s) => at(s).drop,
    rim: (s, out, y) => { const q = at(s), h = q.y - q.lip, d = -y; return [q.x + q.o[0] * out, q.y - (d < T ? d * h / T : d - T + h), q.z + q.o[1] * out]; } }; });
export function poured({ runs, edges: lines, K, seed, materials }, { base = 0.1, cell = 0.95, long = [0.12, 0.6], wide = [0.13, 0.2], thick = K.overhang + 0.012, chance = 0.9, even = false, salt = 3, name = 'icing', material = materials.cover, room = 0.08 } = {}) {
  const S = new Shapes(), uv = [];
  for (const e of lines ? lineEdges(lines, seed, room) : edges(runs, K, seed, room)) {
    const t = e.top - e.lip, from = e.top - t * 0.5, B = Math.min(base, e.drop * 0.45), cols = [], tidy = Math.min(0.08, B * 0.5); let last = e.start - (e.turns[0] ? 0 : 0.08);
    cols.push([last, B]); if (e.turns[0]) cols.push([(e.start + e.a) / 2, B], [Math.max(e.a, e.start + 0.02), B]);
    const drops = [], drop = (s, R) => { const w = wide[0] + (wide[1] - wide[0]) * R(), q = R(), l = Math.min(e.drop * 0.86, B + long[0] + (long[1] - long[0]) * q * q); if (R() > chance || s - w * 1.46 < e.a - 0.01 || s + w * 1.46 > e.b + 0.01 || l - B < w * 0.6 || (drops.length && s - w * 1.45 < drops[drops.length - 1][0] + drops[drops.length - 1][1] * 1.45)) return; drops.push([s, w, l]); };
    if (even) { const n = Math.max(1, Math.floor((e.b - e.a) / cell + 0.02)); for (let i = 0; i < n; i++) drop(e.a + (i + 0.5) * (e.b - e.a) / n, rng(i * 97 + salt)); } else along(e, cell, 0.12, salt, drop);
    drops.forEach(([s, w, l], i) => { const straight = Math.max(B, l - w); // a round end, straight sides, and a soft hollow where it leaves the hem
      if (i) { const [a, b] = drops[i - 1], m = (a + b * 1.45 + s - w * 1.45) / 2; if (s - w * 1.45 - a - b * 1.45 > 0.05) cols.push([m, B - tidy]); }
      cols.push([s - w * 1.45, B], [s - w, straight + w * 0.05], [s - w * 0.84, straight + w * 0.55], [s - w * 0.45, straight + w * 0.89], [s, l], [s + w * 0.45, straight + w * 0.89], [s + w * 0.84, straight + w * 0.55], [s + w, straight + w * 0.05], [s + w * 1.45, B]); });
    const stop = e.end + (e.turns[1] ? 0 : 0.08); if (e.turns[1]) cols.push([Math.min(e.b, e.end - 0.02), B], [(e.b + e.end) / 2, B]); cols.push([stop, B]);
    if (e.knots) { cols.sort((a, b) => a[0] - b[0]); const hem = cols.slice(); for (const s of e.knots) { let j = 1; while (j < hem.length - 1 && hem[j][0] < s) j++; const [a, A] = hem[j - 1], [b, B1] = hem[j]; cols.push([s, A + (B1 - A) * Math.min(1, Math.max(0, (s - a) / Math.max(1e-6, b - a)))]); } for (const c of cols) c[1] = Math.min(c[1], Math.max(0.01, e.room(c[0]) * 0.82)); }
    const line = cols.sort((a, b) => a[0] - b[0]).filter((c, i, a) => !i || c[0] - a[i - 1][0] > 0.008 || i === a.length - 1); if (line.length > 2 && line[line.length - 1][0] - line[line.length - 2][0] <= 0.008) line.splice(line.length - 2, 1); // (two columns in one place have no light of their own)
    const edge = line.map(([s, L]) => [s, e.lip - L]);
    const off = (s, y, j) => { let m = 1; for (let i = Math.max(0, j - 5); i < Math.min(edge.length - 1, j + 5); i++) { const [a, b] = edge[i], u = edge[i + 1][0] - a, v = edge[i + 1][1] - b, k = Math.min(1, Math.max(0, ((s - a) * u + (y - b) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(s - a - u * k, y - b - v * k)); } return m; }; // distance to the hem
    const wall = -K.overhang, first = S.pos.length / 3, rows = [0.2, 0.62, 0.86, 1];
    const rings = line.map(([s, L], j) => { const low = e.lip - L, at = (y, o) => { const f = Math.max(0, from - y), p = e.rim(s, o, y), q = e.rim(s, o + 1, y); uv.push((p[0] + (q[0] - p[0]) * f) / K.texM, (p[2] + (q[2] - p[2]) * f) / K.texM); return p; };
      const ring = [at(from + 0.05, wall - 0.12), at(from + 0.02, -0.008)];
      for (const r of rows) { const y = from + (low - from) * r, d = Math.min(1, off(s, y, j) / 0.13); ring.push(at(y, r === 1 ? wall + 0.02 : wall + thick * Math.sqrt(1 - (1 - d) ** 2) * (1 + 0.14 * smooth(e.lip - B, low, y) * (L > B + 0.1 ? 1 : 0)))); }
      ring.push(at(low + 0.03, wall - 0.12)); return ring; });
    const shade = line.map(([, L]) => [0.8, 0.9, 0.9, 0.91, 0.95, 0.8, 0.7].map((c, i) => { const k = i === 4 && L > B + 0.1 ? 1.06 : c; return [k, k, k]; }));
    S.add(rings, shade);
    // the light runs on from the cover's rim into the skirt
    line.forEach(([s], j) => { const p = e.rim(s, 0, 0), q = e.rim(s, 1, 0), n = rings[0].length; for (const i of [1, 2]) { const v = (first + j * n + i) * 3; S.nor[v] = q[0] - p[0]; S.nor[v + 1] = 0; S.nor[v + 2] = q[2] - p[2]; } });
    // where two skirts meet half way round a corner, their light must agree: neither may lean along the edge there
    for (const [j, s] of [[0, line[0][0]], [rings.length - 1, line[line.length - 1][0]]]) { const p = e.rim(s - 0.01, 0, 0), q = e.rim(s + 0.01, 0, 0), l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, T = [(q[0] - p[0]) / l, (q[2] - p[2]) / l], n = rings[0].length;
      for (let i = 0; i < n; i++) { const v = (first + j * n + i) * 3, d = S.nor[v] * T[0] + S.nor[v + 2] * T[1]; S.nor[v] -= d * T[0]; S.nor[v + 2] -= d * T[1]; const m = Math.hypot(S.nor[v], S.nor[v + 1], S.nor[v + 2]) || 1; for (let k = 0; k < 3; k++) S.nor[v + k] /= m; } }
  }
  const m = S.mesh(material, name); if (m) m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return m;
}
// Things set into a surface (chips, fruit), each at its own place in space, so any face cuts through them whole and nothing repeats.
// tbSet(p, n, size, share) -> xyz: from its middle to here, along the surface, in metres; w: a number of its own, or -1 where there is none. The middle lies near enough the surface to show.
export const SET = /* glsl */`
vec4 tbSet(vec3 p, vec3 n, float size, float share){ vec3 a = abs(n), q = p; float on = a.y > max(a.x, a.z) ? p.y : a.x > a.z ? p.x : p.z, side = a.y > max(a.x, a.z) ? 1.0 : a.x > a.z ? 2.0 : 3.0; vec2 s = side < 1.5 ? p.xz : side < 2.5 ? p.zy : p.xy; s /= size;
  vec2 b = floor(s - 0.5); vec4 best = vec4(0.0, 0.0, 0.0, -1.0); float near = 9.0;
  for (int i = 0; i < 4; i++) { vec2 c = b + vec2(float(i & 1), float(i >> 1)); vec3 k = vec3(c, side + 5.0 * sign(dot(n, vec3(1.0)))); float h = tbH(k), j = tbH(k + 17.3); if (tbH(k + 41.9) > share) continue; vec2 d = (s - c - 0.5 - (vec2(h, j) - 0.5) * 0.45) * size; float l = dot(d, d); if (l < near) { near = l; best = vec4(d, 0.0, fract(h * 7.7 + j)); } }
  return best; }
`;
// A sweet for blades.draw: sprinkles, chips. Each lies flat on the ground
export function sprinkle(S, x, z, turn, len, r, col) { const c = Math.cos(turn) * len / 2, s = Math.sin(turn) * len / 2, y = r * 0.72; S.tube([[x - c * 1.25, y, z - s * 1.25], [x - c, y, z - s], [x + c, y, z + s], [x + c * 1.25, y, z + s * 1.25]], [[0, col], [r, col], [r, col], [0, col]], 6); }
