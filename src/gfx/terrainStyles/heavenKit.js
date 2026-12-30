// Shared by the heaven designs: gold and white stone, batches of models in several materials, the light on them, and paintings.
import * as THREE from 'three';
import { terrainMaterial } from '../terrainMaterial.js';
import { batchMesh, colour, newBatch, picture, rgb, blend, smooth, soft, cells } from './desertKit.js';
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
const GLASS_LIGHT = { key: 'heavenGlass', glsl: /* glsl */`
vec3 tbFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float facing){ const vec3 L = vec3(0.3, 0.59, 0.11); float k = dot(lit, L) / max(0.05, dot(c, L)); return mix(lit, c * (0.55 + 0.6 * min(k, 1.2)), 0.85); }` };
export const STONE_LIGHT = radiance('Stone', [1.95, 1.62, 1.58], [1.42, 1.29, 1.26]);
const mats = {}; const materials = {
  gold: () => { const m = terrainMaterial({ amp: 0, finish: GOLD_LIGHT }); m.emissive.set(0x1c1204); return m; }, stone: () => { const m = terrainMaterial({ amp: 0, finish: STONE_LIGHT }); m.emissive.set(0x100c0c); return m; }, glass: () => { const m = terrainMaterial({ amp: 0, finish: GLASS_LIGHT }); m.emissive.set(0x181818); return m; },
};
export const GOLD = '#f2b632';
// models(({ gold, stone, glass }) => ...) -> the meshes of whatever was put into the three batches
export function models(fill) { const B = { gold: newBatch(), stone: newBatch(), glass: newBatch() }; fill(B); return Object.entries(B).map(([k, b]) => { const m = batchMesh(b, (mats[k] ||= materials[k]())); if (m) m.name = 'heaven-' + k; return m; }).filter(Boolean); }
// one function for blocks and for all other land: fill(B, edges, q)
export const along = (fill) => { const go = (q, edges) => models((B) => fill(B, edges, q)); return { dress: (q) => go(q, edgesOf(q.runs, q.blocks)), landDress: (q) => go(q, q.edges) }; };
export { colour, picture, rgb, blend, smooth, soft, cells };
