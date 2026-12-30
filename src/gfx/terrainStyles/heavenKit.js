// Shared by the heaven designs: gold and white stone, batches of models in several materials, the light on them, and paintings.
import * as THREE from 'three';
import { terrainMaterial } from '../terrainMaterial.js';
import { overlay, batchMesh, colour, put, newBatch, picture, rgb, blend, smooth, soft, cells } from './desertKit.js';
import { edgesOf } from './edges.js';

// Pale stone by day: the shaded side turns to a clear, warm colour of its own and never grey. dark, mid: what the shaded and half-lit side is multiplied by
export const radiance = (key, dark, mid) => ({ key: 'heaven' + key, glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ const vec3 L = vec3(0.3, 0.59, 0.11); float k = dot(lit, L) / max(0.05, dot(c, L));
  lit = mix(lit, c * k, 0.7); return lit * mix(mix(vec3(${dark.map((x) => x.toFixed(3)).join()}), vec3(${mid.map((x) => x.toFixed(3)).join()}), smoothstep(0.3, 0.66, k)), vec3(1.0), smoothstep(0.55, 1.0, k)); }` });
// Gold: bright where it faces up, a deep warm band where it turns level, light again underneath, as polished metal shows sky, land and ground. It stays put on the piece
const GOLD_LIGHT = { key: 'heavenGold', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ const vec3 L = vec3(0.3, 0.59, 0.11); float k = dot(lit, L) / max(0.05, dot(c, L)), u = n.y;
  vec3 g = mix(vec3(0.90, 0.60, 0.30), vec3(1.0, 0.93, 0.72), smoothstep(-0.15, 0.75, u)) + vec3(0.42, 0.36, 0.2) * smoothstep(0.5, 0.72, u) * (1.0 - smoothstep(0.72, 0.98, u)) + vec3(0.12, 0.06, 0.0) * smoothstep(-0.3, -0.9, u);
  return c * g * max(k, 0.42 * min(1.0, k * 3.0)); }` };
// Coloured glass with light behind it: hardly any shade by day, and it shines on softly when it gets dark
export const GLASS_LIGHT = { key: 'heavenGlass', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ const vec3 L = vec3(0.3, 0.59, 0.11); float k = dot(lit, L) / max(0.05, dot(c, L)); return c * (0.52 + 0.5 * min(k, 1.1)) + vec3(0.10, 0.10, 0.09) * smoothstep(0.7, 1.05, k) * n.y; }` };
// A painting for the ground that runs on from one piece to the next: laid by the place in the level (where a piece rested, if it moves), and by the piece's own
// metres where it was tilted, or on its walls
export function floorPaint(key, make, size, base) {
  const o = overlay(key, make, size, base, 'ground', 1.0), was = `vec3 q = p / ${size.toFixed(2)}`; if (!o.glsl.includes(was)) throw new Error('floorPaint: overlay() has changed');
  return { ...o, key: o.key + 'W', glsl: o.glsl.replace(was, `vec3 up = normalize(cross(dFdx(vTbW), dFdy(vTbW))), q = (abs(abs(up.y) - abs(n.y)) < 0.12 && abs(n.y) > 0.6 ? vTbW : p) / ${size.toFixed(2)}`) };
}
export const STONE_LIGHT = radiance('Stone', [1.95, 1.62, 1.58], [1.42, 1.29, 1.26]);
export const DOWN_LIGHT = radiance('Down', [1.95, 1.86, 2.1], [1.45, 1.41, 1.5]);
// the vane of a feather: u across it, v along it, 0.9 m to a repeat. A pale shaft, with soft barbs that slant away from it
let vaneMap = null; const vane = () => { if (!vaneMap && typeof document !== 'undefined') { const n = soft(1, 22, 77), n2 = soft(1, 47, 78); vaneMap = new THREE.CanvasTexture(picture(128, 256, (u, v) => { const x = Math.abs(u - 0.5) * 2, at = v - x * 0.24, b = 0.6 * n(0.5, at + (u > 0.5 ? 0.37 : 0)) + 0.4 * n2(0.5, at), k = 1 - 0.075 * smooth(0.45, 0.75, b) * smooth(0.06, 0.3, x) - 0.1 * smooth(0.12, 0.045, x) * smooth(0.0, 0.06, x); return [255 * k, 255 * (k + (1 - k) * 0.12), 255 * (k + (1 - k) * 0.4)]; })); vaneMap.wrapS = THREE.ClampToEdgeWrapping; vaneMap.wrapT = THREE.RepeatWrapping; vaneMap.colorSpace = THREE.SRGBColorSpace; vaneMap.anisotropy = 8; } return vaneMap; };
// a material for models with a picture on them, laid exactly by their uv (the ground's own way of drawing a map mixes in a second, moved copy to hide the repeat). tex: () => texture
let blank = null; export function printed(key, tex, finish) {
  if (!blank) { blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.colorSpace = THREE.SRGBColorSpace; blank.needsUpdate = true; }
  return terrainMaterial({ amp: 0, rotate: false, map: blank, finish, paint: { key: 'heavenPrint' + key, uniforms: { tbPrint: { get value() { return tex(); } } }, glsl: `uniform sampler2D tbPrint; vec3 tbPrinted(vec3 colour, vec2 uv){ return colour * texture2D(tbPrint, uv).rgb; }
#define tbPaint(P, N, C) tbPrinted(C, vMapUv) // the uv is declared further down` } });
}
const mats = {}; const materials = {
  down: () => { const m = printed('Vane', vane, DOWN_LIGHT); m.emissive.set(0x101016); return m; },
  gold: () => { const m = terrainMaterial({ amp: 0, finish: GOLD_LIGHT }); m.emissive.set(0x1c1204); return m; }, stone: () => { const m = terrainMaterial({ amp: 0, finish: STONE_LIGHT }); m.emissive.set(0x100c0c); return m; }, glass: () => { const m = terrainMaterial({ amp: 0, finish: GLASS_LIGHT }); m.emissive.set(0x181818); return m; },
};
// put() for a geometry that carries a uv of its own
export function putUv(B, geo, matrix, tint) { put(B, geo, matrix, tint); (B.uv ||= []).push(...geo.attributes.uv.array); }
export const GOLD = '#f2b632';
// models(({ gold, stone, glass, down }) => ...) -> the meshes of whatever was put into the batches
export function models(fill, more = {}) { const B = { gold: newBatch(), stone: newBatch(), glass: newBatch(), down: newBatch(), ...Object.fromEntries(Object.keys(more).map((k) => [k, newBatch()])) }; fill(B); return Object.entries(B).map(([k, b]) => { const m = batchMesh(b, more[k]?.() || (mats[k] ||= materials[k]())); if (m && b.uv) m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2)); if (m) m.name = 'heaven-' + k; return m; }).filter(Boolean); }
// more: { name: () => material } for batches of a design's own
// one function for blocks and for all other land: fill(B, edges, q)
export const along = (fill, more) => { const go = (q, edges) => models((B) => fill(B, edges, q), more); return { dress: (q) => go(q, edgesOf(q.runs, q.blocks)), landDress: (q) => go(q, q.edges) }; };
export { colour, picture, rgb, blend, smooth, soft, cells };
