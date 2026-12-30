// Void, starlit: smooth pale ground with star maps drawn on it, over walls that open onto the night. The stars are really in there: nearer ones slide past farther ones.
// Deep: blue-black, still, full of stars. Nebula: terraces, each holding a cloud of rose or teal light.
import { plain, quiet, grain, inside, STARS } from './voidKit.js';

const TOP = '#b7b2f2', DEEP = '#2b2a78', ROSE = '#8a3f96', TEAL = '#2c5f9e', PLUM = '#4a3096';
// Star maps: dots standing about two metres apart, some of them joined by a fine line. Bare stretches lie between one map and the next
const MAP = { key: 'voidMap', glsl: /* glsl */`
vec2 tbDot(vec2 i){ return i + 0.2 + 0.6 * vec2(tbH(vec3(i, 3.0)), tbH(vec3(i, 21.0))); }
float tbLine(vec2 q, vec2 a, vec2 b){ vec2 d = b - a; float l = length(d); d /= l; float t = clamp(dot(q - a, d), 0.13, l - 0.13); return length(q - a - d * t); }
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ if (abs(n.y) < 0.9) return c; vec2 q = p.xz / 2.1, g = floor(q); float w = fwidth(q.x) + fwidth(q.y), dots = 9.0, line = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 i = g + vec2(x, y), a = tbDot(i); float on = smoothstep(0.42, 0.5, tbN(vec3(i * 0.23, 4.0))); if (on < 0.5) continue; float s = tbH(vec3(i, 8.0));
    vec2 e = q - a; e = abs(e); float star = s > 0.62 ? (pow(e.x, 0.6) + pow(e.y, 0.6) < pow(0.085, 0.6) ? 0.0 : length(e) - 0.034) : length(e) - 0.022 - 0.018 * s; dots = min(dots, star);
    float k = tbH(vec3(i, 13.0)); vec2 j = k < 0.36 ? vec2(1.0, 0.0) : k < 0.72 ? vec2(0.0, 1.0) : k < 0.86 ? vec2(1.0, 1.0) : vec2(0.0); if (dot(j, j) > 0.0 && tbN(vec3((i + j) * 0.23, 4.0)) > 0.46) line = min(line, tbLine(q, a, tbDot(i + j))); }
  c = mix(c, vec3(0.93, 0.92, 1.0), 0.42 * (1.0 - smoothstep(0.003, 0.010 + w * 0.5, line)) * min(1.0, 0.02 / w)); return mix(c, vec3(1.0), (1.0 - smoothstep(0.0, 0.006 + w * 0.6, dots)) * min(1.0, 0.05 / w)); }` };
const SKY = (cloud, share) => inside('Sky' + cloud, STARS + /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ vec3 a = p + r * 1.2, b = p + r * 3.6; float m = tbN(a * vec3(0.42, 0.6, 0.42) + 5.0), o = tbN(b * vec3(0.3, 0.45, 0.3) + 17.0), k = smoothstep(0.3, 0.8, 0.55 * m + 0.45 * o);
  vec3 q = c * (0.34 + ${cloud} * k + ${cloud} * 0.9 * smoothstep(0.55, 0.9, m * 0.5 + tbN(a * 1.1) * 0.5)); q = mix(q, lit, 0.16) + c * 0.55 * pow(1.0 - f, 4.0);
  return tbDusk(q) + vec3(0.92, 0.94, 1.0) * min(1.3, tbStars(p, r, 0.85, ${share}, px)); }`);

export default {
  id: 'voidStars', label: 'Void: Starlit', words: { cover: 'Star Map', earth: 'Night' },
  design: { cover: TOP, earth: { v1: DEEP, v2: PLUM } },
  shape: { overhang: 0.14, capT: 0.34, capR: 0.42, capBevel: 0.15, bodyR: 0.3, bodyBevel: 0.09 },
  lipShade: 0.62, sideTop: 1, sideBottom: 0.9,
  cover: { paint: quiet(TOP, ['#c6c2fa', '#a6a0e6'], '34'), patch: 7, tint: { warm: [1.05, 1.01, 1.03], cool: [0.9, 0.93, 1.01], soft: [0.2, 0.8] }, glow: 0x14122c, material: { paint: MAP } },
  sides: { tint: { warm: [1.0, 1.0, 1.0], cool: [1.0, 1.0, 1.0], freq: [1 / 7, 1 / 5, 1 / 7] }, glow: 0x000000, grain, material: {},
    v1: { paint: () => plain(DEEP), plain: () => plain(DEEP), material: { finish: SKY('0.75', '0.34') } },
    v2: { paint: () => plain('#ffffff'), layers: [[2.1, 0, PLUM], [1.6, 0.14, ROSE], [2.4, 0.04, TEAL], [1.8, 0.18, PLUM]], material: { finish: SKY('1.15', '0.2') } } },
  blades: false, vary: { label: 'Night', v1: { label: 'Deep' }, v2: { label: 'Nebula' } },
};
