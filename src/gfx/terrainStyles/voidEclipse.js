// Void, eclipse: ground as dark as the space round it, with light coming from behind: every edge burns in one bright, clean line, so it is plain where the land ends.
// Ledges: gold light, and a line of it under every step of the wall. Falling light: pale blue light that runs over the edge and down, thinning out as it falls.
import { plain, quiet, grain, inside, EDGE } from './voidKit.js';

const TOP = '#4a4686', SIDE = '#211f45';
const GOLD = 'vec3(1.0, 0.76, 0.34)', BLUE = 'vec3(0.62, 0.90, 1.0)';
// A few flecks of the same light lie in the ground, so that it reads as a surface and not as a hole
const FLECKS = (light, key) => ({ key: 'voidFlecks' + key, glsl: /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ if (abs(n.y) < 0.9) return c; vec2 q = p.xz / 0.62, i = floor(q); float h = tbH(vec3(i, 5.0)), w = fwidth(q.x) + fwidth(q.y), on = step(0.8, h) * smoothstep(0.35, 0.65, tbN(vec3(p.xz * 0.22, 3.0))); h = (h - 0.8) * 5.0; vec2 d = q - i - 0.2 - 0.6 * fract(h * vec2(17.3, 71.9)); float r = 0.022 + 0.035 * fract(h * 7.7);
  return mix(c, ${light}, on * 0.75 * (1.0 - smoothstep(r - w * 0.4, r + w * 0.4, length(d))) * min(1.0, 0.09 / w)); }` });
const RIM = (light, key) => inside('Rim' + key, EDGE + /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ float k = tbRim(n, 0.05, 0.16) * (n.y > -0.2 ? 1.0 : 0.0); return mix(lit, ${light}, k); }`);
// Round land has no edges: there the light stands round its outline, as it does round a real eclipse
const CORONA = (light, key) => inside('Corona' + key, /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ return mix(lit, ${light}, 0.9 * smoothstep(0.74, 0.92, 1.0 - f) * (1.0 - smoothstep(0.95, 0.995, max(abs(n.x), max(abs(n.y), abs(n.z)))))) /* not on a flat face seen from low down */; }`);
const LEVELS = inside('Levels', /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ if (abs(n.y) > 0.9) return lit; float y = p.y / 1.4, i = floor(y + 0.5), d = abs(y - i - 0.3 * (tbH(vec3(i, 4.0, 6.0)) - 0.5)) * 1.4 / max(0.4, length(n.xz)), w = max(0.03, px * 0.6); return mix(lit, ${GOLD} * 0.95, (1.0 - smoothstep(w * 0.7, w, d)) * min(1.0, 0.05 / px)); }`);
const LEDGE = inside('Ledge', EDGE + /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ float k = n.y < -0.25 && n.y > -0.97 ? 1.0 : 0.0; return mix(lit, ${GOLD} * 0.95, k); }`);
const FALL = (round) => inside('Fall' + round, /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ if (abs(n.y) > 0.8) return lit; float x = ${round ? 'atan(p.x, p.z) * 9.07183' : '(p.x + p.z) / 0.34'}, i = floor(x), h = tbH(vec3(${round ? 'mod(i, 57.0)' : 'i'}, 2.0, 7.0)), g = 0.0;
  if (h > 0.35) { float s = 3.0 + 5.0 * fract(h * 17.0), y = p.y / s + h * 9.0, v = fract(y), w = 0.012 + 0.03 * fract(h * 41.0), l = max(w, px * 0.7), d = abs(x - i - 0.5 - 0.3 * (fract(h * 91.0) - 0.5)) * ${round ? 'length(p.xz) / 9.07183' : '0.34 / max(0.35, max(abs(n.x), abs(n.z)))'}; float fall = pow(v, 1.6) * (1.0 - smoothstep(0.97, 1.0, v)); g = fall * ((1.0 - smoothstep(l * 0.4, l, d)) * w / l + 0.16 * exp(-d * d / 0.008)); }
  return lit + ${BLUE} * g; }`);
export default {
  id: 'voidEclipse', label: 'Void: Eclipse', words: { cover: 'Dusk', earth: 'Dark' },
  design: { cover: TOP, earth: { v1: SIDE, v2: SIDE } },
  shape: { overhang: 0.18, capT: 0.36, capR: 0.4, capBevel: 0.1, bodyR: 0.3, bodyBevel: 0.09 },
  lipShade: 0.7, sideTop: 1.2, sideBottom: 0.6,
  cover: { paint: quiet(TOP, ['#565296', '#3e3a74'], '3c'), patch: 8, tint: { warm: [1.1, 1.0, 1.04], cool: [0.85, 0.95, 1.05], soft: [0.2, 0.8] }, glow: 0x0c0b1e },
  sides: { tint: { warm: [1.1, 1.0, 1.05], cool: [0.85, 0.95, 1.05], freq: [1 / 7, 1 / 5, 1 / 7] }, glow: 0x08071a, grain, material: {},
    v1: { paint: quiet(SIDE, ['#2b2858', '#191737'], '40'), plain: () => plain(SIDE) }, v2: { paint: quiet('#f0f0f6', ['#ffffff', '#d2d2e0'], '40'), layers: [[1.5, 0, SIDE], [1.1, 0.16, SIDE], [1.9, 0.06, SIDE], [1.3, 0.2, SIDE]] } },
  vary: { label: 'Light',
    v2: { label: 'Ledges', cover: { material: { finish: RIM(GOLD, 'Gold'), paint: FLECKS(GOLD, 'Gold') } }, sides: { material: { finish: LEDGE }, curved: { finish: LEVELS }, crisp: { finish: LEVELS } }, curved: { finish: CORONA(GOLD, 'Gold') } },
    v1: { label: 'Falling', cover: { material: { finish: RIM(BLUE, 'Blue'), paint: FLECKS(BLUE, 'Blue') } }, sides: { material: { finish: FALL(0) }, curved: { finish: FALL(1) }, crisp: { finish: FALL(1) } }, curved: { finish: CORONA(BLUE, 'Blue') } } },
};
