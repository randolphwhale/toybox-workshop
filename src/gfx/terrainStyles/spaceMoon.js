// Space, moon: a butter-yellow storybook moon, soft dust pocked with craters over quiet lilac rock.
//   Craters  round craters with raised rims, on the ground and in the walls
//   Seas     great smooth dark plains with curling shores, over broad worn terraces
import { batchMesh, colour, edgeSpots, flatPaint, newBatch, put, standing, TAU, wallSpots } from './desertKit.js';
import { relief, drift } from './relief.js';
import { crater, paint, PX, shadeTint, SPOTS, TURNS, walls } from './spaceKit.js';

const DUST = '#f7e8b8', ROCK = '#b3a2c6', T = TURNS;
const GROUND = (id, seas) => paint('MoonGround' + id, SPOTS + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX}
  float sea = ${seas ? `tbN(p * vec3(0.17, 0.17, 0.17) + 3.0) + 0.22 * tbN(p * 0.55 + 9.0) + 0.03 * tbN(p * 2.1) - 0.54` : '-1.0'}, e = max(px * 0.17, 0.006), in1 = smoothstep(-e, e, sea);
  vec2 a = tbCrater(tbSpot(p, n, 4.6, 7.0, ${T[0]}, ${seas ? '0.55' : '0.85'}), px), b = tbCrater(tbSpot(p, n, 1.9, 3.0, ${T[1]}, 0.62), px), d = tbCrater(tbSpot(p, n, 0.8, 5.0, ${T[2]}, 0.5), px);
  b *= 1.0 - a.y * 0.6; float k = a.x * 0.24 + (b.x * 0.20 + d.x * 0.13) * (1.0 - 0.75 * in1), deep = max(a.y, 0.7 * b.y);
  c *= mix(vec3(1.0), vec3(0.93, 0.88, 0.90), deep * (1.0 - in1));
  c *= mix(vec3(1.0), vec3(0.55, 0.58, 1.06), in1); c *= 1.0 + 0.10 * smoothstep(-0.05, -e, sea) * (1.0 - in1) - 0.10 * smoothstep(0.05, e, sea) * in1; // the shore is a low bank: lit above, shaded below
  return c * (1.0 + k * vec3(0.75, 0.95, 1.15)); }`);
const WALL = (id, big) => paint('MoonWall' + id, SPOTS + /* glsl */`
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ ${PX} float up = 1.0 - smoothstep(0.7, 0.95, abs(n.y));
  vec2 a = tbCrater(tbSpot(p, n, 2.6, 2.0, ${T[3]}, ${big}), px), b = tbCrater(tbSpot(p, n, 1.05, 8.0, ${T[1]}, 0.55), px);
  float cloud = tbN(p * vec3(0.5, 0.9, 0.5) + 20.0); c *= mix(vec3(0.95, 0.93, 1.0), vec3(1.05, 1.04, 1.01), smoothstep(0.3, 0.7, cloud));
  return c * (1.0 + up * (a.x * 0.20 + b.x * (1.0 - a.y) * 0.15 - 0.07 * a.y)); }`);

// broad worn terraces: each one bulges a little over the hollow at its foot
const terraces = relief({ joined: true, along: 0.75, up: 0.17, reach: 0.7, mean: 0.2, depth: (t, h) => { const x = h / 1.35 + 0.35 * drift(t * 0.14, h * 0.1, 6), f = x - Math.floor(x), s = Math.sin(Math.PI * Math.min(1, f / 0.94)) ** 0.42; return [0.03 + 0.24 * (1 - s) + 0.1 * drift(t * 0.25, Math.floor(x) * 3.7, 9), 0.82 + 0.24 * s]; } });
function rims({ runs, blocks, shift }) {
  const B = newBatch(), out = colour(ROCK, 1.06, shift.earth), low = colour(ROCK, 0.8, shift.earth), top = colour(DUST, 1.02, shift.cover), pit = colour('#e2cfa2', 1, shift.cover), tint = (a, b) => (x, y, z) => (Math.hypot(x, z) < 0.8 ? b : a);
  for (const { p, n, R, r } of wallSpots(blocks, { cell: [2.3, 2.1], chance: 0.62, r: [0.26, 0.95], top: 0.62, foot: 0.12, max: 26 })) { const s = r / 1.3; put(B, crater(), standing(p, n, [s, Math.min(s, 0.55), s], R() * TAU), tint(out, low)); }
  for (const { p, out: o, R } of edgeSpots(runs, { every: 4.2, jitter: 0.4, chance: 0.6, ends: 1.2, kinds: ['free', 'wall'], max: 24 })) { const s = 0.34 + 0.3 * R(), q = p.map((x, i) => x - o[i] * (1.3 * s + 0.35 + 0.5 * R())); put(B, crater(), standing(q, [0, 1, 0], [s, s * 0.8, s], R() * TAU), tint(top, pit)); }
  return batchMesh(B);
}
export default {
  id: 'spaceMoon', label: 'Space: moon', words: { cover: 'Moon Dust', earth: 'Rock' }, design: { cover: DUST, earth: { v1: ROCK, v2: ROCK } },
  shape: { overhang: 0.18, capT: 0.46, capR: 0.5, capBevel: 0.21, bodyR: 0.4, bodyBevel: 0.2 }, lipShade: 0.74, sideTop: 1.06, sideBottom: 0.84, curved: {},
  cover: { paint: flatPaint(DUST), patch: 7, tint: { warm: [1.02, 1, 0.96], cool: [0.97, 0.96, 1.02], soft: [0.2, 0.8] }, material: { finish: shadeTint('Dust', [1.08, 0.95, 0.98]) } },
  sides: { tint: { warm: [1.03, 1, 0.98], cool: [0.96, 0.96, 1.02], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: '#241c38', crisp: {}, material: { finish: shadeTint('Lilac', [1.06, 0.95, 1.04]) } },
  vary: { label: 'Moon',
    v2: { label: 'Craters', cover: { material: { paint: GROUND('C', false) } }, sides: walls('v2', ROCK, WALL('C', 0.35)), dress: rims },
    v1: { label: 'Seas', cover: { material: { paint: GROUND('S', true) } }, sides: walls('v1', ROCK, WALL('S', 0.5), terraces), dress: () => null } },
};
