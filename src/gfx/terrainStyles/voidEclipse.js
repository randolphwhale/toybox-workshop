// Void, eclipse: ground as dark as the space round it, with light coming from behind: every edge burns in one bright, clean line, so it is plain where the land ends.
// Ledges: gold light, and a line of it under every step of the wall. Falling light: pale blue light that runs over the edge and down, thinning out as it falls.
import { plain, quiet, grain, inside, EDGE } from './voidKit.js';
import { Shapes, edges } from './bogKit.js';
import { terrainMaterial } from '../terrainMaterial.js';

const TOP = '#625db0', SIDE = '#211f45';
const GOLD = 'vec3(1.0, 0.76, 0.34)', BLUE = 'vec3(0.62, 0.90, 1.0)';
// A few flecks of the same light lie in the ground, so that it reads as a surface and not as a hole
const FLECKS = (light, key) => ({ key: 'voidFlecks' + key, glsl: /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ if (abs(n.y) < 0.9) return c; vec2 q = p.xz / 0.62, i = floor(q); float h = tbH(vec3(i, 5.0)), w = fwidth(q.x) + fwidth(q.y), on = step(0.8, h) * smoothstep(0.35, 0.65, tbN(vec3(p.xz * 0.22, 3.0))); h = (h - 0.8) * 5.0; vec2 d = q - i - 0.2 - 0.6 * fract(h * vec2(17.3, 71.9)); float r = 0.022 + 0.035 * fract(h * 7.7);
  return mix(c, ${light}, on * 0.75 * (1.0 - smoothstep(r - w * 0.4, r + w * 0.4, length(d))) * min(1.0, 0.09 / w)); }` });
const RIM = (light, key) => inside('Rim' + key, EDGE + /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ float k = smoothstep(3.6, 5.0, tbBend(p, n)) * step(-0.2, n.y); return mix(lit, ${light}, k); }`);
// Round land has no edges: there the light stands round its outline, as it does round a real eclipse
const CORONA = (light, key) => inside('Corona' + key, EDGE + /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ return mix(lit, ${light}, max(smoothstep(3.6, 5.0, tbBend(p, n)), 0.9 * smoothstep(0.74, 0.92, 1.0 - f) * (1.0 - smoothstep(0.95, 0.995, max(abs(n.x), max(abs(n.y), abs(n.z))))))) /* not on a flat face seen from low down */; }`);
const LEVELS = inside('Levels', /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ if (abs(n.y) > 0.62) return lit; float y = p.y / 1.4, i = floor(y + 0.5), d = abs(y - i - 0.3 * (tbH(vec3(i, 4.0, 6.0)) - 0.5)) * 1.4 / max(0.4, length(n.xz)), w = max(0.03, px * 0.6); return mix(lit, ${GOLD} * 0.95, (1.0 - smoothstep(w * 0.7, w, d)) * min(1.0, 0.05 / px)); }`);
const LEDGE = inside('Ledge', EDGE + /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ float k = smoothstep(5.0, 8.0, tbBend(p, n)) * step(0.2, abs(n.y)); return mix(lit, ${GOLD} * 0.95, k); }`);
const FALL = (round) => inside('Fall' + round, /* glsl */`
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ if (abs(n.y) > 0.8) return lit; float x = ${round ? 'atan(p.x, p.z) * 9.07183' : '(p.x + p.z) / 0.34'}, i = floor(x), h = tbH(vec3(${round ? 'mod(i, 57.0)' : 'i'}, 2.0, 7.0)), g = 0.0;
  if (h > 0.35) { float s = 3.0 + 5.0 * fract(h * 17.0), y = p.y / s + h * 9.0, v = fract(y), w = 0.012 + 0.03 * fract(h * 41.0), l = max(w, px * 0.7), d = abs(x - i - 0.5 - 0.3 * (fract(h * 91.0) - 0.5)) * ${round ? 'length(p.xz) / 9.07183' : '0.34 / max(0.35, max(abs(n.x), abs(n.z)))'}; float fall = pow(v, 1.6) * (1.0 - smoothstep(0.97, 1.0, v)); g = fall * ((1.0 - smoothstep(l * 0.4, l, d)) * w / l + 0.16 * exp(-d * d / 0.008)); }
  return lit + ${BLUE} * g; }`);
// The line itself stands a few centimetres proud along every free edge, so the far side of the land shows too, seen across the dark ground
const kept = {}, wire = (light, key) => (kept[key] ||= Object.assign(terrainMaterial({ finish: { key: 'voidWire' + key, glsl: `vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f){ return ${light}; }` } }), { name: 'eclipse-line' }));
const line = (light, key) => ({ runs, K, seed }) => {
  const S = new Shapes(), W = 0.055, N = 6;
  for (const e of edges(runs, K, seed, 0)) { const at = [], arc = (a, b) => { for (let i = 0; i <= 4; i++) at.push(a + (b - a) * i / 4); }, lo = e.turns[0] ? e.a : e.start, hi = e.turns[1] ? e.b : e.end; if (e.turns[0]) arc(e.start, lo); else at.push(lo); if (e.turns[1]) arc(hi, e.end); else at.push(hi);
    const pts = at.filter((x, i) => !i || x - at[i - 1] > 1e-4); if (pts.length < 2) continue;
    const rings = pts.map((s) => Array.from({ length: N }, (_, i) => { const t = i / N * 6.2832; return e.rim(s, -0.085 + Math.cos(t) * W, e.top - 0.012 + Math.sin(t) * W); })); S.add(rings, rings.map(() => [1, 1, 1])); }
  const m = S.mesh(wire(light, key), 'eclipse-line'); if (m) m.castShadow = m.receiveShadow = false; return m;
};
// the same line along the open edges of slopes, rings, paths and land joined at an angle
const landLine = (light, key) => ({ edges: list }) => {
  const S = new Shapes(), W = 0.055, N = 6;
  for (const e of list) { const pts = e.points.filter((q) => q.drop > 0.02); if (pts.length < 2 || pts.length < e.points.length * 0.5) continue;
    const rings = pts.map(({ p, out }) => Array.from({ length: N }, (_, i) => { const t = i / N * 6.2832, o = -0.085 + Math.cos(t) * W; return [p[0] + out[0] * o, p[1] - 0.012 + Math.sin(t) * W, p[2] + out[2] * o]; })); S.add(rings, rings.map(() => [1, 1, 1])); }
  const m = S.mesh(wire(light, key), 'eclipse-line'); if (m) m.castShadow = m.receiveShadow = false; return m;
};
export default {
  id: 'voidEclipse', label: 'Void: Eclipse', words: { cover: 'Dusk', earth: 'Dark' },
  design: { cover: TOP, earth: { v1: SIDE, v2: SIDE } },
  shape: { overhang: 0.16, capT: 0.36, capR: 0.4, capBevel: 0.12, bodyR: 0.3, bodyBevel: 0.09 },
  lipShade: 0.7, sideTop: 1.2, sideBottom: 0.6,
  cover: { paint: quiet(TOP, ['#6f6abf', '#56519f'], '3c'), patch: 8, tint: { warm: [1.1, 1.0, 1.04], cool: [0.85, 0.95, 1.05], soft: [0.2, 0.8] }, glow: 0x16143a },
  sides: { tint: { warm: [1.1, 1.0, 1.05], cool: [0.85, 0.95, 1.05], freq: [1 / 7, 1 / 5, 1 / 7] }, glow: 0x08071a, grain, material: {},
    v1: { paint: quiet(SIDE, ['#2b2858', '#191737'], '40'), plain: () => plain(SIDE) }, v2: { paint: quiet('#f0f0f6', ['#ffffff', '#d2d2e0'], '40'), layers: [[1.5, 0, SIDE], [1.1, 0.16, SIDE], [1.9, 0.06, SIDE], [1.3, 0.2, SIDE]] } },
  vary: { label: 'Light',
    v2: { label: 'Ledges', dress: line(GOLD, 'Gold'), landDress: landLine(GOLD, 'Gold'), cover: { material: { finish: RIM(GOLD, 'Gold'), paint: FLECKS(GOLD, 'Gold') } }, sides: { material: { finish: LEDGE }, curved: { finish: LEVELS }, crisp: { finish: LEVELS } }, curved: { finish: CORONA(GOLD, 'Gold') } },
    v1: { label: 'Falling', dress: line(BLUE, 'Blue'), landDress: landLine(BLUE, 'Blue'), cover: { material: { finish: RIM(BLUE, 'Blue'), paint: FLECKS(BLUE, 'Blue') } }, sides: { material: { finish: FALL(0) }, curved: { finish: FALL(1) }, crisp: { finish: FALL(1) } }, curved: { finish: CORONA(BLUE, 'Blue') } } },
};
