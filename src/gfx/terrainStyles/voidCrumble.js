// Void, crumbling: land that is coming apart into cubes. Cream-gold square plates over plum-coloured blocks, some already slipped back into the dark, and a few that have drifted off.
// Cubes: square blocks, each at its own depth. Slices: long flat slabs, pushed in and out as if the land had slipped sideways.
import { plain, quiet, grain, inside } from './voidKit.js';
import { Shapes, lin, edges, along, groundMaterial } from './bogKit.js';
import { terrainMaterial } from '../terrainMaterial.js';

const TOP = '#fbedc8', SIDE = '#c78fd6';
// The land is really made of blocks: the line of sight goes on past every one that is missing until it strikes one that is left. What is gone, and how much of it, is the same from every side.
const GONE = (key, size) => inside('Gone' + key, /* glsl */`
vec3 tbMain(vec3 n){ vec3 a = abs(n); return sign(n) * (a.x > a.z && a.x > a.y ? vec3(1.0, 0.0, 0.0) : a.z > a.y ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0)); }
bool tbGone(vec3 i){ float m = tbN(i * ${key === 'Cubes' ? '0.47' : 'vec3(0.55, 0.31, 0.55)'} + 3.0); return tbH(i + 0.5) < 0.98 * smoothstep(0.34, 0.60, m); }
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ if (abs(n.y) > 0.9) return lit; const vec3 S = ${size}; vec3 q = p / S, d = r / S, i = floor(q + d * 0.004), i0 = i, g = sign(d), k = 1.0 / max(abs(d), vec3(1e-4)), u = (g * (i - q) + 0.5 + 0.5 * g) * k, m = vec3(0.0); float t = 0.0, L = clamp(dot(lit, vec3(0.3, 0.59, 0.11)) / max(0.03, dot(c, vec3(0.3, 0.59, 0.11))), 0.35, 1.2); bool hit = false;
  for (int s = 0; s < 8; s++) { if (!tbGone(i) || dot(i0 - i, tbMain(n)) > ${key === 'Cubes' ? '1.5' : '0.5'}) { hit = true; break; } m = step(u.xyz, u.yzx) * step(u.xyz, u.zxy); if (dot(m, m) > 1.5) m = m.x > 0.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0); t = dot(u, m); u += m * k; i += m * g; }
  vec3 x = (q + d * t - i) * S, o = S - x, w = min(x, o); float tone = 0.88 + 0.22 * tbH(i + 9.0); vec3 deep = vec3(0.075, 0.02, 0.17);
  if (t == 0.0) { vec3 a = step(0.8, abs(n)) * 9.0; vec3 y = o + a, z = x + a; float hi = min(y.x, min(y.y, y.z)), lo = min(z.x, min(z.y, z.z)), fine = min(1.0, 0.045 / px); return lit * tone * (1.0 + 0.12 * fine * (1.0 - smoothstep(0.025, 0.035 + px, hi))) * (1.0 - 0.13 * fine * (1.0 - smoothstep(0.02, 0.03 + px, lo))); }
  if (!hit) return deep; float up = m.y > 0.5 ? (g.y < 0.0 ? 1.45 : 0.5) : m.x > 0.5 ? 0.95 : 0.78; w += m * 9.0; float e = min(w.x, min(w.y, w.z)); vec3 b = c * tone * up * L * (1.0 + 0.30 * (1.0 - smoothstep(0.02, 0.035 + px, e)) * min(1.0, 0.05 / px)); return mix(deep, b, exp(-t * 1.15)); }`);
const CUBES = GONE('Cubes', 'vec3(0.8)'), SLICES = GONE('Slices', 'vec3(1.4, 0.36, 1.4)');
// Square plates of three sizes, laid without a gap: each its own shade, one edge lit and one in shade
const PLATES = { key: 'voidPlates', glsl: /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ vec3 a = abs(n); if (a.y < 0.75) return c; vec2 q = p.xz / 0.72, i = floor(q), b = floor(q / 4.0), e = floor(q / 2.0); float s = 1.0; if (tbH(vec3(b, 9.0)) < 0.55) { s = 4.0; i = b; } else if (tbH(vec3(e, 7.0)) < 0.75) { s = 2.0; i = e; }
  vec2 f = (q - i * s) * 0.72; float l = s * 0.72, w = max(fwidth(p.x), fwidth(p.z)), up = min(1.0, 0.045 / w); c *= 0.93 + 0.13 * tbH(vec3(i, 4.0 + s)); float lo = min(f.x, f.y), hi = min(l - f.x, l - f.y);
  c = mix(c, min(c * 1.08, vec3(1.0)), up * (1.0 - smoothstep(0.03, 0.036 + w, lo))); return mix(c, c * vec3(0.90, 0.84, 0.88), up * (1.0 - smoothstep(0.03, 0.036 + w, hi))); }` };
const dust = groundMaterial((shift) => { const m = terrainMaterial({ color: '#dcb0e6', shift, flat: true, shade: [1, 1, 1] }); m.emissive.set('#2a0c34'); return m; });
// Cubes that have come loose: they hang beside the lower half of a wall, small ones farther out
function drifting({ runs, K, seed, shift }) {
  const S = new Shapes(), box = ([x, y, z], r, t, k) => { const c = Math.cos(t) * r, s = Math.sin(t) * r, sq = (h) => [[c, s], [-s, c], [-c, -s], [s, -c]].map(([a, b]) => [x + a, y + h, z + b]), one = [k, k, k]; S.add([sq(-r * 0.707), sq(r * 0.707)], [one, one]); };
  for (const e of edges(runs, K, seed, 1.6)) along(e, 1.7, 0.3, 11, (s, R) => { if (R() < 0.45) return; const y = e.lip - e.drop * (0.35 + 0.5 * R()), r = 0.1 + 0.13 * R(), t = Math.round(R() * 2) * 0.12 + 0.785; box(e.pt(s, 0.26 + r, y), r, t, 1.15); if (R() < 0.6) box(e.pt(s + 0.3 + 0.2 * R(), 0.42 + r, y - 0.35 - 0.2 * R()), r * 0.5, t, 1.3); });
  return S.mesh(dust(shift?.earth), 'void-cubes');
}
export default {
  id: 'voidCrumble', label: 'Void: Crumbling', words: { cover: 'Plates', earth: 'Blocks' },
  design: { cover: TOP, earth: { v1: SIDE, v2: SIDE } },
  shape: { overhang: 0.14, capT: 0.4, capR: 0.1, capBevel: 0.055, bodyR: 0.1, bodyBevel: 0.05 },
  lipShade: 0.6, sideTop: 1.12, sideBottom: 0.6,
  cover: { paint: quiet(TOP, ['#fff6dc', '#f0dcaa'], '38'), patch: 6, tint: { warm: [1.03, 1.01, 0.98], cool: [0.97, 0.93, 0.98], soft: [0.2, 0.8] }, material: { paint: PLATES } },
  sides: { tint: { warm: [1.08, 0.98, 1.02], cool: [0.86, 0.92, 1.08], freq: [1 / 6, 1 / 4, 1 / 6] }, glow: 0x1c0a26, grain, material: { paint: PLATES },
    v1: { paint: quiet(SIDE, ['#d3a0e0', '#b97fca'], '34'), plain: () => plain(SIDE), material: { finish: SLICES } }, v2: { paint: quiet('#f2eef4', ['#ffffff', '#dccfe2'], '40'), layers: [[999, 0, SIDE]], material: { finish: CUBES } } },
  dress: drifting, vary: { label: 'Breaks into', v2: { label: 'Cubes' }, v1: { label: 'Slices' } },
};
