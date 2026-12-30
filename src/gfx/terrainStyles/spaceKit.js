// Shared by the space designs: marks worked out in the shader from the place in the piece itself. Every round mark is a ball hidden in the ground,
// seen where the surface cuts through it, so it is a true circle on a flat face, runs on round an edge or a whole planet without a seam, and never repeats.
import * as THREE from 'three';
import { flatPaint, template, turned, TAU } from './desertKit.js';

const turnBy = (a, b) => { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(a, b, a * 0.7 + b)).elements; return `mat3(${[0, 1, 2, 4, 5, 6, 8, 9, 10].map((i) => m[i].toFixed(5)).join()})`; };
// tbSpot(p, n, size, seed, turn, share) -> vec4(r, side, radius, id): r = 0 in the middle, 1 at the border (9 = no mark here); side = 1 on the side toward the painted light,
// -1 away from it; radius in metres; id = the mark's own number, 0..1. size = metres between marks, share = how many places have one
export const SPOTS = /* glsl */`
float tbTurnOf = 0.0; // the angle round the mark tbSpot found last
vec4 tbSpot(vec3 p, vec3 n, float size, float seed, mat3 turn, float share){
  vec3 q = turn * p / size + seed, g = floor(q), f = q - g - 0.5; float id = tbH(g + 0.7); if (id > share) return vec4(9.0, 0.0, 0.0, 0.0);
  float R = 0.18 + 0.19 * tbH(g + 11.3); vec3 off = (vec3(tbH(g + 23.1), tbH(g + 37.9), tbH(g + 51.7)) - 0.5) * (0.98 - 2.6 * R), d = f - off, m = turn * n;
  float h = dot(d, m), s = R * R - h * h; if (s < 0.004) return vec4(9.0, 0.0, 0.0, 0.0); s = sqrt(s); vec3 v = d - h * m; float r = length(v);
  vec3 L = vec3(-0.55, 0.75, 0.45); L = turn * normalize(L - n * dot(L, n) + 1e-4); tbTurnOf = atan(dot(v, cross(L, m)), dot(v, L)); return vec4(r / s, dot(v / max(r, 1e-4), L), s * size, id / share); }
// one crater: x = how much lighter or darker, y = how far inside the bowl
vec2 tbCrater(vec4 s, float px){
  if (s.x > 1.5) return vec2(0.0); float e = px / max(s.z, 0.01), clear = 1.0 - smoothstep(0.25, 0.8, e);
  float bowl = 1.0 - smoothstep(0.90 - e, 0.98 + e, s.x), wall = smoothstep(0.35, 0.80, s.x) * bowl, rim = smoothstep(0.90 - e, 0.98 + e, s.x) * (1.0 - smoothstep(1.04, 1.34, s.x));
  return vec2(-0.9 * s.y * wall + (0.35 + 0.75 * s.y) * rim, bowl) * clear; }
`;
export const TURNS = [turnBy(0.5, 0.9), turnBy(1.3, 0.35), turnBy(2.2, 1.7), turnBy(0.9, 2.6)];
// The nearest two of the points scattered through the stone: vec4(distance to the border between them, id, slope across the cell, 0)
export const FACES = /* glsl */`
vec3 tbCell(vec3 i){ return vec3(tbH(i), tbH(i + 17.3), tbH(i + 41.9)); }
vec4 tbFaces(vec3 q){ vec3 g = floor(q), A = g, da = vec3(0.0), db = vec3(0.0); float a = 9.0, b = 9.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 i = g + vec3(x, y, z), d = i + 0.14 + 0.72 * tbCell(i) - q; float l = dot(d, d); if (l < a) { b = a; db = da; a = l; da = d; A = i; } else if (l < b) { b = l; db = d; } }
  vec3 h = tbCell(A + 5.0); return vec4(dot(0.5 * (da + db), normalize(db - da)), h.x, dot(da, normalize(h - 0.5)), h.y); }
`;
export const PX = 'float px = max(length(dFdx(p)), length(dFdy(p)));';
export const paint = (key, glsl) => ({ key: 'space' + key, glsl });
// Shade that keeps the colour of the ground: the sky's blue light would turn warm dust grey. rgb = what the deepest shade is multiplied by
export const shadeTint = (key, [r, g, b]) => ({ key: 'spaceShade' + key, glsl: `vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 colour, float facing){ vec3 w = vec3(0.2126, 0.7152, 0.0722); return lit * mix(vec3(${[r, g, b].map((x) => x.toFixed(3)).join()}), vec3(1.0), smoothstep(0.35, 0.95, dot(lit, w) / max(dot(colour, w), 0.02))); }` });
// one plain wall with marks in the shader; layers: the Stepped ledges, or left out for a wall without any
export const walls = (mode, hex, marks, more = {}) => ({ [mode]: { paint: flatPaint(mode === 'v1' ? hex : '#ffffff', mode === 'v1' ? 4 : 1), plain: flatPaint(mode === 'v1' ? hex : '#ffffff'), ...(mode === 'v2' ? { layers: [[400, 0, hex]] } : null), material: { paint: marks }, ...more } });
// ---- small models ----
// a crater of radius 1 with a raised rim: stands on ground or wall, y out of it
export const crater = () => template('spaceCrater', () => turned([[0, -0.12], [1.3, -0.12], [1.24, 0], [1.1, 0.10], [0.98, 0.17], [0.88, 0.165], [0.76, 0.09], [0.55, 0.035], [0.28, 0.02], [0, 0.018]], 28, { shape: (a) => 1 + 0.025 * Math.sin(a * 3 + 1) + 0.02 * Math.sin(a * 5) }));
export const ball = () => template('spaceBall', () => turned([[0, -1], [0.38, -0.92], [0.71, -0.71], [0.92, -0.38], [1, 0], [0.92, 0.38], [0.71, 0.71], [0.38, 0.92], [0, 1]], 14));
// a rounded, uneven boulder. fine: more points, for a big one
export const boulder = (i, fine) => template('spaceBoulder' + i + fine, () => turned((fine ? [[0, -1], [0.45, -0.9], [0.8, -0.6], [0.98, -0.2], [0.97, 0.2], [0.82, 0.56], [0.55, 0.82], [0.26, 0.95], [0, 0.98]] : [[0, -1], [0.7, -0.7], [1, 0], [0.8, 0.58], [0.42, 0.9], [0, 0.98]]), fine ? 20 : 11, { bend: (x, y, z) => { const a = Math.atan2(z, x), k = 1 + 0.09 * Math.sin(a * 2 + i * 2.1) + 0.06 * Math.sin(a * 3 + i) + 0.05 * Math.sin(y * 3 + a + i * 1.7); return [x * k, y * (1 + 0.12 * Math.sin(x * 2.4 + z * 1.9 + i * 2.6)), z * k]; } }));
// a lump of rock or ore with flat faces
export const lump = (i) => template('spaceLump' + i, () => { const g = new THREE.IcosahedronGeometry(1, 0), P = g.attributes.position, seen = new Map(); for (let v = 0; v < P.count; v++) { const k = [P.getX(v), P.getY(v), P.getZ(v)].map((x) => Math.round(x * 100)).join(); if (!seen.has(k)) { const n = seen.size, r = 0.8 + 0.34 * ((Math.sin((n + 1) * 12.99 * (i + 1)) * 43758.5) % 1 + 1) % 1; seen.set(k, r); } const r = seen.get(k); P.setXYZ(v, P.getX(v) * r, P.getY(v) * r * 0.85, P.getZ(v) * r); } g.computeVertexNormals(); return g; });
// a stone in a wall, standing with turn 0 (its z axis then points down the wall): paler on top and darker below, or the light from the ground would make it look lit from beneath
export const toned = (c) => (x, y, z) => { const k = 1.02 - 0.24 * Math.max(-1, Math.min(1, z)); return [c[0] * k, c[1] * k, c[2] * k]; };
export { TAU };
