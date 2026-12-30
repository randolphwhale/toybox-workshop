// Shared by the lab designs: marks worked out in metres (crisp at any distance, never repeating), light that comes from the ground itself, and
// clean mouldings that run round every open edge, corners included.
import * as THREE from 'three';
import { terrainMaterial } from '../terrainMaterial.js';
import { shared } from '../materials.js';
import { batchMesh, colour, flatPaint, newBatch, picture, put, rgb, slab, soft, frame } from './desertKit.js';
export { newBatch, put, slab, frame, colour, flatPaint };
// A plain colour, all but even: a made surface has no blotches
export const even = (hex) => () => { const n = soft(9, 9, 6), c = rgb(hex); return picture(128, 128, (u, v) => c.map((x) => Math.min(255, x * (1 + (n(u, v) - 0.5) * 0.03)))); };

const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
export const V = (hex, k = 1) => `vec3(${lin(hex).map((x) => (x * k).toFixed(4)).join()})`;
const TOOLS = /* glsl */`
uniform float tbTime; float tbGlow = 0.0; // tbGlow: how much of its own light a place gives, 0..1 (LIT below reads it)
float tbPx(vec3 p){ return 0.6 * length(fwidth(p)); } // metres to a pixel
float tbRect(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float tbOct(vec2 p, vec2 b, float c){ vec2 q = abs(p) - b; return max(max(q.x, q.y), (q.x + q.y + c) * 0.7071); } // a rectangle with its corners cut off
float tbIn(float d, float w){ return 1.0 - smoothstep(-w, w, d); }
float tbLine(float d, float h, float w){ return (1.0 - smoothstep(max(0.0, h - w), h + w, abs(d))) * min(1.0, 2.0 * h / w); }
vec2 tbFace(vec3 p, vec3 n){ vec3 a = abs(n); return a.y >= max(a.x, a.z) - 0.02 ? p.xz : a.x > a.z ? p.zy : p.xy; }
float tbR(vec2 i){ return tbH(vec3(i, 7.0)); }
// Distance to the nearest edge of a six-sided cell (x) and the cell's own number (yz). s: from side to side, in metres
vec3 tbHex(vec2 p, float s){ vec2 r = vec2(1.0, 1.7320508) * s, h = r * 0.5, a = mod(p, r) - h, b = mod(p - h, r) - h, g = dot(a, a) < dot(b, b) ? a : b; vec2 q = abs(g); return vec3(h.x - max(dot(q, vec2(0.5, 0.8660254)), q.x), floor((p - g) / h + 0.5)); }
// The same for ground that bends: cells that fill space, cut by the surface, so there is no seam anywhere
vec4 tbCell(vec3 p, vec3 n, float s){ vec3 q = p / s, a = floor(q + 0.5), b = floor(q) + 0.5, da = q - a, db = q - b; bool k = dot(da, da) < dot(db, db); vec3 c = k ? a : b, d = k ? da : db; float e = 9.0;
  for (int i = 0; i < 3; i++) { vec3 u = vec3(i == 0, i == 1, i == 2); float m = sqrt(max(0.06, 1.0 - n[i] * n[i])); e = min(e, (0.5 - abs(d[i])) / m); }
  for (int i = 0; i < 4; i++) { vec3 u = normalize(vec3(i == 1 ? -1.0 : 1.0, i == 2 ? -1.0 : 1.0, i == 3 ? -1.0 : 1.0)); float t = dot(n, u), m = sqrt(max(0.06, 1.0 - t * t)); e = min(e, (0.4330127 - abs(dot(d, u))) / m); }
  return vec4(e * s, c * 2.0); }
`;
// draw: glsl body with p (metres), n, w (a pixel), returning the finished colour; base: the plain colour underneath, whose broad tint is kept
export const paint = (key, base, body, before = '') => ({ key: 'lab' + key, uniforms: { tbTime: shared.time }, glsl: TOOLS + before + `vec3 tbDraw(vec3 p, vec3 n, float w){ ${body} }\nvec3 tbPaint(vec3 p, vec3 n, vec3 c){ return tbDraw(p, n, tbPx(p)) * c / ${V(base)}; }` });
// The same for the cover, whose rim is one plain colour (with its own share of light): the marks belong on the flat top and fade out round the edge
export const paintTop = (key, base, rim, body, { before = '', light = 0 } = {}) => ({ key: 'lab' + key, uniforms: { tbTime: shared.time }, glsl: TOOLS + before + `vec3 tbDraw(vec3 p, vec3 n, float w){ ${body} }
vec3 tbPaint(vec3 p, vec3 n, vec3 c){
#ifdef TB_TRI
  return tbDraw(p, n, tbPx(p)) * c / ${V(base)};
#else
  float k = smoothstep(0.62, 0.86, abs(n.y)); vec3 o = tbDraw(p, vec3(0.0, 1.0, 0.0), tbPx(p)); tbGlow = mix(${light.toFixed(2)}, tbGlow, k); return mix(${V(rim)}, o, k) * c / ${V(base)};
#endif
}` });
// A clean surface: cool in the shade, a soft light along the edge that faces away, and its own light where the paint says so
const LITE = /* glsl */`vec3 tbShine(vec3 lit, vec3 c, float facing, float glow, float gloss){ float f = 1.0 - facing; f *= f; float k = dot(lit, vec3(0.3, 0.59, 0.11)) / max(0.03, dot(c, vec3(0.3, 0.59, 0.11)));
  lit *= mix(vec3(0.92, 1.0, 1.14), vec3(1.0), smoothstep(0.35, 0.95, k)); lit += vec3(0.62, 0.8, 1.0) * f * f * gloss * min(1.0, k); return mix(lit, c * 1.08 + 0.02, glow); }\n`;
export const LIT = (gloss = 0.22, least = 0) => ({ key: `labLit${gloss},${least}`, glsl: LITE + `vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ return tbShine(lit, c, facing, max(tbGlow, ${least.toFixed(2)}), ${gloss.toFixed(2)}); }` });
const PLAIN = (glow, gloss) => ({ key: `labPlain${glow},${gloss}`, glsl: LITE + `vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ return tbShine(lit, c, facing, ${glow.toFixed(2)}, ${gloss.toFixed(2)}); }` });
const mats = {}, mat = (glow, gloss) => (mats[glow + ',' + gloss] ||= terrainMaterial({ amp: 0, finish: PLAIN(glow, gloss) }));
// The two kinds of small parts: solid ones and ones that shine
export const solids = (B) => batchMesh(B, mat(0, 0.2)), lights = (B) => batchMesh(B, mat(0.92, 0));
export const glass = (B) => batchMesh(B, mat(0.5, 0.5));
export const all = (...m) => m.filter(Boolean); // what dress() hands back: an empty batch makes no mesh

// walls that look the same whatever `sides` says; crisp: the painting for round land
export const wall = (hex, p, crisp = null, more = {}) => ({ glow: '#000000', grain: flatPaint('#808080'), ...more, material: { finish: LIT(), shade: [1, 0.95, 0.85], ...more.material, paint: p }, ...(crisp ? { crisp: { paint: crisp }, curved: { paint: crisp } } : {}),
  v1: { paint: even(hex), plain: even(hex) }, v2: { paint: even(hex), plain: even(hex), layers: [[400, 0, '#ffffff']] } });

// ---- mouldings ----
// Follows every open edge of the cover, corners and all, at `down` metres under its lip (or up from the top: from = 'top'; or up from the foot: 'foot').
// profile: [[out, up], ...], a convex outline in metres, anticlockwise with out to the right; out is measured from the wall (from the lip's outer edge with from: 'top').
// over: the lip's overhang. soft: a round moulding. least: no wall lower than this
export function mould(B, runs, tint, profile, { from = 'lip', down = 0, over = 0.16, soft = false, least = 0.5, cut = false, kinds = ['free'] } = {}) {
  const n = profile.length, mid = [0, 1].map((i) => profile.reduce((s, p) => s + p[i], 0) / n), T = cut ? Math.SQRT2 - 1 : 0;
  for (const q of runs) { if (q.face !== 'top' || !kinds.includes(q.kind) || (from !== 'top' && q.drop < least)) continue;
    const k = q.out[0] ? 2 : 0, a = 2 - k, o = q.out[a], [r0, r1] = q.round, back = from === 'top' ? 0 : over, path = [];
    const y = from === 'top' ? q.top : from === 'foot' ? q.lip - q.drop : q.lip - down;
    // a stop on the way: centre, radius, the way out from it (its length stretches at a cut corner), and the way the surface faces there
    const stop = (at, r, d, nn) => path.push({ c: at, r, d, nn }), vec = (oo, al) => { const v = [0, 0]; v[a / 2] = oo; v[k / 2] = al; return v; };
    const spot = (al, r) => { const v = [0, 0]; v[a / 2] = q.from[a] - o * r; v[k / 2] = al; return v; };
    const end = (al, r, sg, first) => { if (!r) return stop(spot(al, 0), 0, vec(o, 0), vec(o, 0)); const c = spot(al - sg * r, r), list = [], h = Math.SQRT1_2;
      if (cut) list.push([vec(o, sg * T), vec(o, 0)], [vec(o, sg * T), vec(o * h, sg * h)], [vec(o * h, sg * h), vec(o * h, sg * h)]);
      else for (let i = 0; i <= 3; i++) { const t = i / 3 * 0.79; list.push([vec(o * Math.cos(t), sg * Math.sin(t)), vec(o * Math.cos(t), sg * Math.sin(t))]); }
      for (const [d, nn] of first ? list.reverse() : list) stop(c, r, d, nn); };
    end(q.from[k], r0, -1, true); end(q.to[k], r1, 1, false);
    const at = (s, [out, up]) => { const r = Math.max(0.005, s.r - back + out), x = s.c, off = s.r ? r : out - back; return [x[0] + s.d[0] * off, y + up, x[1] + s.d[1] * off]; };
    const flip = (o > 0) !== (a === 0); // which way round the triangles go
    const add = (pts, nors) => { const f = B.pos.length / 3; pts.forEach((p, i) => { B.pos.push(...p); B.nor.push(...nors[i]); B.col.push(...tint); }); for (let i = 1; i < pts.length - 1; i++) B.idx.push(f, f + (flip ? i + 1 : i), f + (flip ? i : i + 1)); };
    for (let i = 0; i < n; i++) { const p = profile[i], p1 = profile[(i + 1) % n], du = p1[0] - p[0], dv = p1[1] - p[1], l = Math.hypot(du, dv), hard = [dv / l, -du / l], way = (z) => { if (!soft) return hard; const e = [z[0] - mid[0], z[1] - mid[1]], m = Math.hypot(...e); return e.map((v) => v / m); }, nor = (s, w) => [s.nn[0] * w[0], w[1], s.nn[1] * w[0]];
      for (let j = 0; j < path.length - 1; j++) { const s = path[j], e = path[j + 1]; if (s.d === e.d || (s.c[0] === e.c[0] && s.c[1] === e.c[1] && Math.hypot(s.d[0] - e.d[0], s.d[1] - e.d[1]) < 1e-6)) continue; const w0 = way(p), w1 = way(p1); add([at(s, p), at(s, p1), at(e, p1), at(e, p)], [nor(s, w0), nor(s, w1), nor(e, w1), nor(e, w0)]); } }
    for (const [s, sg] of [[path[0], -1], [path[path.length - 1], 1]]) { const v = [0, 0, 0]; v[k] = sg; const pts = profile.map((p) => at(s, p)); add(sg < 0 ? pts.reverse() : pts, pts.map(() => v)); }
  }
}
export const bar = (o0, o1, u0, u1, b = 0.03) => [[o0, u0], [o1 - b, u0], [o1, u0 + b], [o1, u1 - b], [o1 - b, u1], [o0, u1]];
export const pipe = (o, u, r, n = 8) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n * Math.PI * 2; return [o + r * Math.cos(t), u + r * Math.sin(t)]; });

// ---- uprights ----
// Even places along every open edge, evenly shared out from corner to corner: [{ p (on the wall, at the height of the lip's underside), out, u (along), high (to the foot) }]
export function posts(runs, { every, over = 0.16, ends = 0.5, least = 0.9, max = 200 }) {
  const list = runs.filter((r) => r.face === 'top' && r.kind === 'free' && r.drop >= least), out = [], long = (r) => { const k = r.out[0] ? 2 : 0; return r.to[k] - r.from[k] - ends * 2 - (r.round[0] + r.round[1]) * 0.5; }; every *= Math.max(1, list.reduce((s, r) => s + Math.max(0, long(r)), 0) / every / max);
  for (const r of list) { const L = long(r); if (L < -0.2) continue; const k = r.out[0] ? 2 : 0, n = Math.max(1, Math.round(L / every)), lo = r.from[k] + ends + r.round[0] * 0.5;
    for (let i = 0; i < n; i++) { const p = [...r.from]; p[k] = lo + L * (i + 0.5) / n; p[2 - k] -= r.out[2 - k] * over; p[1] = r.lip; out.push({ p, out: r.out, u: [r.out[2], 0, -r.out[0]], high: r.drop }); } }
  return out;
}
// A bevelled block against a wall: x along it, y up, z out of it. w, h = its size; depth, and how far its front narrows (taper) at the top
const cube = () => { const w = 0.5, b = 0.06, g = new THREE.BufferGeometry(), pos = [], idx = [], ring = (s, z) => [[-s, -w], [s, -w], [s, w], [-s, w]].map(([x, y]) => [x, y, z]);
  const quad = (a, c, d, e) => { const f = pos.length / 3; pos.push(...a, ...c, ...d, ...e); idx.push(f, f + 1, f + 2, f, f + 2, f + 3); }, A = ring(w, 0), M = ring(w, 1 - b * 2), F = ring(w - b * 2, 1); F.forEach((p) => { p[1] *= 1; });
  for (const [P, Q] of [[A, M], [M, F]]) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(P[i], P[j], Q[j], Q[i]); } quad(...F); quad(A[3], A[2], A[1], A[0]); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
let one = null;
export function block(B, s, x, y, w, h, depth, tint, sink = 0.05) { one ||= cube(); const p = s.p.map((v, i) => v + s.u[i] * x + (i === 1 ? y : 0) - s.out[i] * sink); put(B, one, frame(p, s.u, [0, 1, 0], [w, h, depth + sink]), tint); }
