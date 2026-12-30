// Space, strange planet: a far world where nothing is the right colour. Turquoise velvet with ringed spots over raspberry rock.
//   Pods     walls full of round pores, with fat bulbs growing out of them and standing on the ground
//   Feelers  walls folded like gills; the velvet hangs over the edge in curling feelers, and more of them stand on the ground
import { batchMesh, colour, edgeSpots, flatPaint, newBatch, put, standing, TAU, tube, turned, template, wallSpots, plainMaterial } from './desertKit.js';
import { paint, PX, shadeTint, SPOTS, TURNS, walls } from './spaceKit.js';
import { relief, wander } from './relief.js';

const VELVET = '#35c9b3', ROCK = '#d8689f', POD = '#ffd25e', TIP = '#ff8f5a', STALK = '#1f9f98';
const RINGS = (id, a, b) => paint('AlienRings' + id, SPOTS + /* glsl */`
vec3 tbRing(vec4 s, vec3 c, float px){ if (s.x > 1.05) return c; float e = px / max(s.z, 0.01) + 0.03; vec3 k = c * vec3(0.55, 0.80, 0.92); vec3 o = mix(k, c * vec3(1.9, 1.17, 1.02), smoothstep(0.76 + e, 0.76 - e, s.x)); o = mix(o, ${b}, smoothstep(0.42 + e, 0.42 - e, s.x)); return mix(c, o, (1.0 - smoothstep(1.0 - e, 1.0, s.x)) * (1.0 - smoothstep(0.3, 0.9, e))); }
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX} float t = 0.6 * tbN(p * 0.5 + 2.0) + 0.4 * tbN(p * 1.9 + 7.0); c *= mix(vec3(0.82, 0.92, 0.98), vec3(1.12, 1.05, 1.0), smoothstep(0.32, 0.68, t));
  vec4 a = tbSpot(p, n, 2.7, 4.0, ${TURNS[0]}, ${a}), b = tbSpot(p, n, 1.15, 9.0, ${TURNS[2]}, 0.42); if (a.x > 1.15) c = tbRing(b, c, px); return tbRing(a, c, px); }`);
const PORES = paint('AlienPores', SPOTS + /* glsl */`
vec3 tbHole(vec4 s, vec3 c, float px){ if (s.x > 1.4) return c; float e = px / max(s.z, 0.01) + 0.02, clear = 1.0 - smoothstep(0.3, 0.9, e), in1 = 1.0 - smoothstep(0.92 - e, 0.92 + e, s.x), lip = (1.0 - smoothstep(1.02, 1.34, s.x)) * (1.0 - in1); vec3 deep = c * mix(vec3(0.38, 0.30, 0.55), vec3(0.62, 0.50, 0.72), smoothstep(0.1, -0.9, s.y) * smoothstep(0.2, 0.9, s.x)); return mix(c * (1.0 + 0.16 * lip * clear), deep, in1 * clear); }
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX} float up = abs(n.y), t = tbN(p * vec3(0.6, 1.0, 0.6) + 5.0); c *= mix(vec3(0.90, 0.84, 1.02), vec3(1.08, 1.08, 1.0), smoothstep(0.3, 0.7, t)); if (up > 0.6) return c;
  vec4 a = tbSpot(p, n, 1.7, 6.0, ${TURNS[1]}, 0.8), b = tbSpot(p, n, 0.72, 2.0, ${TURNS[3]}, 0.6); if (a.x > 1.3) c = tbHole(b, c, px); return tbHole(a, c, px); }`);
const GILLS = paint('AlienGills', /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ float t = tbN(p * vec3(0.5, 0.35, 0.5) + 5.0), h = tbN(p * vec3(0.2, 1.1, 0.2) + 11.0); return c * mix(vec3(0.86, 0.80, 1.06), vec3(1.10, 1.12, 1.0), smoothstep(0.3, 0.7, 0.5 * t + 0.5 * h)); }`);
const gills = relief({ joined: true, along: 0.155, up: 0.9, reach: 0.6, mean: 0.14, depth: (t, h) => { const x = t + 0.32 * wander(h * 0.45, 3) + 0.2 * wander(h * 0.9 + 7, 5), f = x / 0.62 - Math.floor(x / 0.62), s = Math.pow(Math.abs(Math.sin(Math.PI * f)), 0.7); return [0.02 + 0.26 * (1 - s), 0.68 + 0.42 * s]; } });

const pod = () => template('alienPod', () => turned([[0, -0.2], [0.46, -0.2], [0.5, 0.02], [0.82, 0.4], [0.94, 0.78], [0.8, 1.14], [0.48, 1.36], [0.26, 1.4], [0.16, 1.3], [0, 1.26]], 18, { shape: (a, i) => 1 + (i > 1 && i < 6 ? 0.05 * Math.cos(a * 7) : 0) }));
const podTint = (skin, tip) => (x, y) => (y > 1.2 ? tip : y < 0.24 ? skinLow : skin); let skinLow;
function pods({ runs, blocks }) {
  const B = newBatch(), skins = [POD, '#ffe08a', '#ffbe52'].map((h) => colour(h)), tip = colour('#e0508a'); skinLow = colour(STALK);
  for (const { p, u, n, R, r } of wallSpots(blocks, { cell: [2.7, 2.2], chance: 0.66, r: [0.24, 0.62], top: 0.7, foot: 0.12, max: 20 })) for (let i = 0; i < 3; i++) { const a = R() * TAU, s = r * (i ? 0.28 + 0.14 * R() : 0.5), d = i ? r * 0.72 : 0; put(B, pod(), standing(p.map((x, k) => x + (u[k] * Math.cos(a) + (k === 1 ? Math.sin(a) : 0)) * d), n, [s, s * 0.8, s], R() * TAU), podTint(skins[(R() * 3) | 0], tip)); }
  for (const { p, out, along, R } of edgeSpots(runs, { every: 3.1, jitter: 0.4, chance: 0.6, ends: 0.7, kinds: ['free', 'wall'], max: 30 })) { const at = 0.45 + 0.6 * R(), m = 2 + ((R() * 2) | 0); for (let i = 0; i < m; i++) { const s = (i ? 0.1 : 0.17) + 0.06 * R(); put(B, pod(), standing(p.map((x, k) => x - out[k] * (at + (i % 2) * 0.16) + along[k] * i * 0.3), [0, 1, 0], [s, s * 1.15, s], R() * TAU, (R() - 0.5) * 0.3), podTint(skins[(R() * 3) | 0], tip)); } }
  return batchMesh(B);
}
// a feeler hanging down in the plane y (down) and z (out), its end rolled up; length 1
const feeler = (i) => template('alienFeeler' + i, () => { const pts = [], turn = [4.6, 5.4, 3.9][i], N = 11; let x = 0, y = 0.18, a = 0; for (let k = 0; k <= N; k++) { const t = k / N; pts.push([0, y, x]); a = turn * Math.max(0, (t - 0.38) / 0.62) ** 1.25; const st = t < 0.38 ? 0.115 : 0.115 * (1 - 0.72 * (t - 0.38) / 0.62); y -= Math.cos(a) * st * 1.36; x += Math.sin(a) * st * 1.36; } return tube(pts, (t) => 0.105 * (1 - 0.55 * t), { seg: 6, up: [1, 0, 0] }); });
const antenna = (i) => template('alienAntenna' + i, () => { const pts = Array.from({ length: 5 }, (_, k) => { const t = k / 4; return [(0.32 + 0.12 * i) * t ** 2.2, t * 0.92, 0]; }); return tube(pts, (t) => 0.055 * (1 - 0.45 * t), { seg: 5, up: [0, 0, 1] }); });
const knob = () => template('alienKnob', () => turned([[0, -0.13], [0.09, -0.09], [0.13, 0], [0.09, 0.09], [0, 0.13]], 9));
function feelers({ runs, K, shift }) {
  const B = newBatch(), skin = colour(VELVET, 0.92, shift.cover), end = colour(TIP), stalk = colour(STALK, 1, shift.cover);
  for (const { p, out, R, run } of edgeSpots(runs, { every: 0.72, jitter: 0.32, chance: 0.74, ends: 0.35, kinds: ['free'], max: 90 })) { const l = Math.min(0.5 + 0.75 * R(), run.drop * 0.8); if (l < 0.35) continue; const s = 0.75 + 0.35 * R(), q = p.map((x, k) => (k === 1 ? run.lip + 0.1 : x - out[k] * 0.14)), side = [out[2], 0, -out[0]], m = standing(q, [0, 1, 0], 1); m.set(side[0] * s, 0, out[0] * s, q[0], 0, l, 0, q[1], side[2] * s, 0, out[2] * s, q[2], 0, 0, 0, 1); put(B, feeler((R() * 3) | 0), m, (x, y, z) => (y < -0.62 || z > 0.2 ? end : skin)); }
  for (const { p, out, along, R } of edgeSpots(runs, { every: 2.6, jitter: 0.42, chance: 0.6, ends: 0.7, kinds: ['free', 'wall'], max: 36 })) { const at = 0.45 + 0.8 * R(), m = 2 + ((R() * 2) | 0); for (let i = 0; i < m; i++) { const s = 0.5 + 0.3 * R(), w = (R() * 2) | 0, M = standing(p.map((x, k) => x - out[k] * at + along[k] * i * 0.16), [0, 1, 0], s, R() * TAU); put(B, antenna(w), M, stalk); put(B, knob(), M.clone().multiply(M.clone().makeTranslation(0.32 + 0.12 * w + 0.03, 0.97, 0)), end); } }
  return batchMesh(B);
}
export default {
  id: 'spaceAlien', label: 'Space: strange planet', words: { cover: 'Velvet', earth: 'Rock' }, design: { cover: VELVET, earth: { v1: ROCK, v2: ROCK } },
  shape: { overhang: 0.22, capT: 0.5, capR: 0.55, capBevel: 0.23, bodyR: 0.42, bodyBevel: 0.2 }, lipShade: 0.72, sideTop: 1.08, sideBottom: 0.84, curved: {},
  cover: { paint: flatPaint(VELVET), patch: 6, tint: { warm: [1.1, 1.02, 0.96], cool: [0.85, 0.97, 1.06], soft: [0.2, 0.8] }, glow: 0x04201c, material: { finish: shadeTint('Velvet', [0.9, 1.0, 1.1]) } },
  sides: { tint: { warm: [1.04, 1, 0.97], cool: [0.94, 0.95, 1.05], freq: [1 / 6, 1 / 4, 1 / 6] }, glow: '#300f28', crisp: {}, material: { finish: shadeTint('Berry', [1.08, 0.92, 1.1]) } },
  vary: { label: 'Growth',
    v2: { label: 'Pods', cover: { material: { paint: RINGS('P', '0.75', 'vec3(1.0, 0.66, 0.13)') } }, sides: walls('v2', ROCK, PORES), dress: pods },
    v1: { label: 'Feelers', cover: { material: { paint: RINGS('F', '0.4', 'vec3(0.98, 0.30, 0.12)') } }, sides: walls('v1', ROCK, GILLS, gills), dress: feelers } },
};
