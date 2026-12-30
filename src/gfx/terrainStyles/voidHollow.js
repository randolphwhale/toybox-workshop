// Void, hollow: smooth land that nothingness has eaten from within. Mint ground, clean and whole on top, over walls full of round hollows that open into each other and into the dark.
// Bubbles: round hollows, large and small. Vaults: tall ones, side by side like windows.
import { plain, quiet, grain, inside } from './voidKit.js';

const TOP = '#a9efd0', SIDE = '#4fb8ae';
// The hollows are real balls taken out of the land: the line of sight goes on through each one it meets until it strikes what is left. (Every ball keeps to its own cell of a grid; two grids overlap.)
const EATEN = (tall) => inside('Eaten' + tall, /* glsl */`
vec3 tbSlip(vec3 q, float k){ q.y += tbH(vec3(floor(q.x), k, floor(q.z)) + 0.5); return q; } // no two columns level, or the hollows would stand in rows
vec4 tbBall3(vec3 q, float k){ vec3 i = floor(q); float h = tbH(i + k); vec3 j = fract(h * vec3(17.3, 71.9, 131.3)); float r = h < ${tall ? '0.1 ? 0.0 : 0.33 + 0.14' : '0.24 ? 0.0 : 0.27 + 0.2'} * j.x; return vec4(i + 0.5 + (0.485 - r) * (2.0 * fract(j * 9.7) - 1.0), r); }
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ if (abs(n.y) > 0.9) return lit; const vec3 S = ${tall ? 'vec3(1.45, 3.4, 1.45)' : 'vec3(1.7)'}, Z = ${tall ? 'vec3(0.8, 1.9, 0.8)' : 'vec3(0.8)'};
  float t = 0.004, edge = 9.0, L = dot(lit, vec3(0.3, 0.59, 0.11)) / max(0.03, dot(c, vec3(0.3, 0.59, 0.11))); vec3 m = n; int deep = 0;
  for (int k = 0; k < 5; k++) { vec3 x = p + r * t; if (k > 0 && -dot(n, r) * t > 0.4) break; // deeper than this, a hollow is closed at the back
    vec3 u = tbSlip(x / S, 1.5), v = tbSlip(x / Z + 7.3, 4.5); vec4 A = tbBall3(u, 1.5), B = tbBall3(v, 4.5); vec3 oa = u - A.xyz, ob = v - B.xyz; float a = length(oa) - A.w, b = length(ob) - B.w;
    if (k == 0) { float ea = abs(a) * S.x / max(0.05, length(cross(n, normalize(oa / S)))), eb = abs(b) * Z.x / max(0.05, length(cross(n, normalize(ob / Z)))); edge = min(A.w > 0.0 && length(cross(n, normalize(oa / S))) > 0.35 ? ea : 9.0, B.w > 0.0 && length(cross(n, normalize(ob / Z))) > 0.35 ? eb : 9.0); }
    if (A.w == 0.0) a = 1.0; if (B.w == 0.0) b = 1.0; if (a >= 0.0 && b >= 0.0) break;
    bool big = a < 0.0; vec3 s = big ? S : Z, o = big ? oa : ob, d = r / s; float R = big ? A.w : B.w, dd = dot(d, d), od = dot(o, d), z = (-od + sqrt(max(0.0, od * od - dd * (dot(o, o) - R * R)))) / dd; t += z + 0.004; m = -normalize((o + d * z) / s); deep++; }
  float lip = 1.0 - smoothstep(0.02, 0.045 + px, edge); if (deep == 0) return mix(lit, lit * 1.22 + 0.02, lip * min(1.0, 0.06 / px));
  float up = 0.5 + 0.5 * m.y, g = exp(-t * 1.9); vec3 dark = vec3(0.055, 0.03, 0.17); return mix(dark, c * (0.24 + 0.66 * up) * mix(0.75, 1.0, min(L, 1.0)), g); }`);
// The top is whole; faint rings show where a hollow lies under it
const RINGS = { key: 'voidRings', glsl: /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ if (abs(n.y) < 0.9) return c; float w = fwidth(p.x) + fwidth(p.z), k = 0.0, u = 0.0; vec2 q = p.xz / 2.8, i = floor(q); float h = tbH(vec3(i, 6.0)); if (h > 0.5) { h = (h - 0.5) * 2.0; float r = 0.10 + 0.28 * h * h; vec2 o = i + 0.5 + (0.46 - r) * (2.0 * vec2(fract(h * 71.3), fract(h * 37.9)) - 1.0); float d = (length(q - o) - r) * 2.8; k = 1.0 - smoothstep(-w, w * 0.5, d); u = 1.0 - smoothstep(0.02, 0.035 + w, abs(d)); }
  c = mix(c, c * vec3(0.86, 0.95, 0.97), k); return mix(c, c * 1.12, u * min(1.0, 0.08 / w)); }` };
export default {
  id: 'voidHollow', label: 'Void: Hollow', words: { cover: 'Skin', earth: 'Hollows' },
  design: { cover: TOP, earth: { v1: SIDE, v2: SIDE } },
  shape: { overhang: 0.2, capT: 0.44, capR: 0.5, capBevel: 0.2, bodyR: 0.4, bodyBevel: 0.13 },
  lipShade: 0.6, sideTop: 1.1, sideBottom: 0.78,
  cover: { paint: quiet(TOP, ['#bff7df', '#94e2c2'], '38'), patch: 8, tint: { warm: [1.05, 1.0, 0.95], cool: [0.87, 0.97, 1.03], soft: [0.2, 0.8] }, glow: 0x0c2018, material: { paint: RINGS } },
  sides: { tint: { warm: [1.08, 1.02, 0.95], cool: [0.84, 0.94, 1.06], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: 0x0c2624, grain, material: {},
    v1: { paint: quiet(SIDE, ['#5fc8bb', '#40a59f'], '34'), plain: () => plain(SIDE), material: { finish: EATEN(1) } }, v2: { paint: quiet('#f2f6f5', ['#ffffff', '#d8e6e4'], '34'), layers: [[999, 0, SIDE]], material: { finish: EATEN(0) } } },
  vary: { label: 'Hollows', v2: { label: 'Bubbles' }, v1: { label: 'Vaults' } },
};
