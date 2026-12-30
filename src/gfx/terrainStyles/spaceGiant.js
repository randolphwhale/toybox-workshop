// Space, striped giant: the bands of a great planet of wind, cream, tangerine and teal, flowing right through the land.
//   Storms  round storms turn among the bands, the bands bending round them
//   Belts   every band a round roll of its own colour, one on top of the other
import { flatPaint } from './desertKit.js';
import { paint, PX, shadeTint, SPOTS, TURNS, walls } from './spaceKit.js';
import { relief } from './relief.js';

const TOP = '#ffe9c4', SIDE = '#f6b777';
const FLOW = (id, storms, top) => paint('Giant' + id, SPOTS + /* glsl */`
vec3 tbHue(float v, float e){ float t = tbN(vec3(v * 1.25, 3.0, 9.0)) * 0.7 + tbN(vec3(v * 3.1 + 40.0, 5.0, 1.0)) * 0.3; e = 0.02 + e;
  vec3 k = mix(vec3(0.17, 0.60, 0.60), vec3(0.78, 0.25, 0.11), smoothstep(0.27 - e, 0.27 + e, t)); k = mix(k, vec3(0.98, 0.48, 0.17), smoothstep(0.38 - e, 0.38 + e, t)); k = mix(k, vec3(1.0, 0.82, 0.55), smoothstep(0.47 - e, 0.47 + e, t)); k = mix(k, vec3(1.0, 0.93, 0.80), smoothstep(0.58 - e, 0.58 + e, t)); return mix(k, vec3(0.94, 0.62, 0.36), smoothstep(0.69 - e, 0.69 + e, t)); }
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX} float v = dot(p, vec3(0.16, 0.62, 0.30)) + 1.5 * tbN(p * vec3(0.13, 0.2, 0.13) + 4.0) + 0.16 * tbN(p * vec3(0.7, 0.9, 0.7) + 2.0) + 0.05 * tbN(p * 2.6);
${storms ? `  const vec3 oval = vec3(0.62, 1.0, 0.75); vec4 s = tbSpot(p * oval, normalize(n / oval), 3.6, 6.0, ${TURNS[0]}, 0.75); float in1 = 0.0; if (s.x < 1.4) { v += 0.55 * (1.0 - smoothstep(0.7, 1.4, s.x)) * s.y; in1 = 1.0 - smoothstep(0.97, 1.0 + 1.5 * px / max(s.z, 0.01), s.x); }` : ''}
  vec3 k = tbHue(v, px * 0.9);
${storms ? `  if (in1 > 0.0) { float w = sin(tbTurnOf * 2.0 + 7.5 * sqrt(s.x) + s.w * 6.0), z = 3.0 * px + 0.12; vec3 o = mix(vec3(0.88, 0.27, 0.12), vec3(1.0, 0.56, 0.27), smoothstep(-z, z, w)); o = mix(o, vec3(1.0, 0.80, 0.52), smoothstep(0.24, 0.12, s.x)); o = mix(o, vec3(1.0, 0.92, 0.78), smoothstep(0.80, 0.86, s.x)); k = mix(k, o, in1); }` : ''}
  ${top ? 'k = mix(k, vec3(1.0, 0.86, 0.64), 0.35); ' : ''}return c * k / ${top ? 'vec3(1.0, 0.815, 0.552)' : 'vec3(0.922, 0.474, 0.184)'}; }`);
// Each belt swells out in a round roll. The paint draws a belt's colour from the same heights
const HIGH = 0.95, rolls = relief({ joined: true, along: 1.1, up: 0.135, reach: 0.7, mean: 0.12, depth: (t, h) => { const y = (h + 0.08) / HIGH, f = y - Math.floor(y), s = Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)); return [0.02 + 0.27 * (1 - s), 0.74 + 0.34 * s]; } });
const ROLLS = paint('GiantRolls', /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX} float h = (p.y + 0.08) / ${HIGH.toFixed(3)}, i = floor(h), a = tbH(vec3(i, 3.0, 7.0)), m = mod(i, 4.0);
  vec3 k = m < 0.5 ? vec3(1.0, 0.89, 0.70) : m < 1.5 ? vec3(0.98, 0.50, 0.19) : m < 2.5 ? vec3(1.0, 0.78, 0.46) : mix(vec3(0.24, 0.66, 0.64), vec3(0.80, 0.27, 0.13), step(0.5, a));
  float v = p.y * 2.2 + 1.1 * tbN(p * vec3(0.55, 0.9, 0.55) + i * 3.0) + 0.3 * tbN(p * 1.9), t = tbN(vec3(v * 1.6, i, 4.0)); k *= mix(vec3(0.93, 0.88, 0.85), vec3(1.05, 1.09, 1.12), smoothstep(0.42, 0.58, t));
  return c * k / vec3(0.922, 0.474, 0.184); }`);
export default {
  id: 'spaceGiant', label: 'Space: striped giant', words: { cover: 'Bands', earth: 'Bands' }, design: { cover: TOP, earth: { v1: SIDE, v2: SIDE } },
  shape: { overhang: 0.14, capT: 0.5, capR: 0.6, capBevel: 0.24, bodyR: 0.5, bodyBevel: 0.22 }, lipShade: 0.78, sideTop: 1.06, sideBottom: 0.88, curved: {},
  cover: { paint: flatPaint(TOP), patch: 8, tint: { warm: [1.02, 1, 0.97], cool: [0.98, 0.98, 1.0], soft: [0.2, 0.8] }, material: { finish: shadeTint('Giant', [1.2, 0.95, 0.8]) } },
  sides: { tint: { warm: [1.02, 1, 0.98], cool: [0.98, 0.98, 1.01], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: '#3a2412', crisp: {}, material: { finish: shadeTint('Giant', [1.2, 0.95, 0.8]) } },
  vary: { label: 'Weather',
    v2: { label: 'Storms', cover: { material: { paint: FLOW('ST', true, true) } }, sides: walls('v2', SIDE, FLOW('SS', true, false)), dress: () => null },
    v1: { label: 'Belts', cover: { material: { paint: FLOW('RT', false, true) } }, sides: walls('v1', SIDE, ROLLS, rolls), dress: () => null } },
};
