// Shared by the hell designs: parts of a painting that glow by themselves, glowing little models, and places along the edges.
import * as THREE from 'three';
import { terrainMaterial } from '../terrainMaterial.js';
import { mix } from './desertKit.js';
export * from './desertKit.js';

// The painting says what burns: `test` is glsl worked out from the painted colour `c` (0..1), before a maker's colour changes it.
const HOT = '#ifndef TB_HOT\n#define TB_HOT\nfloat tbHot = 0.0;\n#endif\n'; // once per shader: small plants take the finish without the painting
export function burning(paint, test) {
  const wrap = (q) => ({ ...q, key: q.key + 'hot' + test, glsl: HOT + q.glsl.replace('#define tbPaint(P, N, C) tbLay(P, N, C, vMapUv)', `vec3 hellHot(vec3 c){ tbHot = clamp(${test}, 0.0, 1.0); return c; }\n#define tbPaint(P, N, C) hellHot(tbLay(P, N, C, vMapUv))`) });
  return { ...wrap(paint), ...(paint.round ? { round: (band) => wrap(paint.round(band)) } : {}) };
}
// Marks worked out in the shader: glsl declares vec3 hellMark(p, n, c) and may set tbHot
export const marks = (key, glsl) => ({ key, glsl: HOT + glsl + '\n#define tbPaint(P, N, C) hellMark(P, N, C)' });
// The sky's blue shade on red rock turns it grey. This keeps shaded ground warm, lets what burns shine, and gives wet things a soft edge light.
export const infernal = ({ warm = 0.8, glow = 1.15, wet = 0, hot = true }) => ({ key: ['hell', warm, glow, wet, hot].join('_'), glsl: HOT + /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 colour, float facing){ vec3 w = vec3(0.2126, 0.7152, 0.0722); float k = dot(lit, w) / max(dot(colour, w), 0.02), dim = 1.0 - smoothstep(0.35, 1.0, k), f = 1.0 - facing;
  lit *= mix(vec3(1.0), vec3(1.24, 1.0, 0.92), ${warm.toFixed(2)} * dim); lit += vec3(1.0, 0.72, 0.74) * ${wet.toFixed(2)} * f * f * min(1.0, k);
  return ${hot ? `mix(lit, colour * ${glow.toFixed(2)}, tbHot)` : 'lit'}; }` });
let shine = null; // models that give their own light
export const glowing = () => { if (!shine) { shine = terrainMaterial({ amp: 0, shade: [0.75, 0.9, 1], finish: { key: 'hellShine', glsl: 'vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 colour, float facing){ return colour * (0.95 + 0.25 * facing) + lit * 0.08; }' } }); } return shine; };
export const lampMesh = (B, make) => { const m = make(B, glowing()); if (m) { m.castShadow = false; m.receiveShadow = false; } return m; };
// The level direction along a wall that looks towards `out`, so that along x up = out
export const beside = (out) => [out[2], 0, -out[0]];
export const step = (p, ...moves) => moves.reduce((q, [d, k]) => q.map((x, i) => x + d[i] * k), p);
export const UP = [0, 1, 0];
export const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
export const ramp = (list, t) => { const x = Math.min(0.9999, Math.max(0, t)) * (list.length - 1), i = Math.floor(x); return list[i].map((v, k) => mix(v, list[i + 1][k], x - i)); };
export { THREE };
