// The successor's water: the same bodies as parts/water.js (levels, currents, rules, swimming), drawn by src/water/look.js. Each is a piece of its own
// beside the legacy one, which keeps its look (systems/pieceEra.js).
import * as THREE from 'three';
import waterDefs, { tubeSpec } from './water.js';
import { scaleOf } from '../gfx/partkit.js';
import { waterSolid } from '../water/solid.js';
import { polyContains, rectPts, circlePts, seaSurface, liquidOf } from '../water/render.js';
import { bodyMaterials, setBed, rideBed, waterMesh, TONES, tonesOf } from '../water/look.js';
import { bedMap, solidsAround } from '../water/bed.js';
import { lakePoints } from '../water/presets.js';
import { LIQUID_DRAG } from '../water/index.js';
import { WaterBody } from '../water/body.js';
import { GROUND_SETTINGS } from '../play/groundShapes.js';
import { drawWaters } from '../water/meet.js';
import { RIVER_PRESETS, groundWater, landWater, riverOf } from '../water/shapes.js';

const OLD = Object.fromEntries(waterDefs.map((d) => [d.id, d])), P = (part) => part?.props || {};
const SWELL = { calm: 0.012, ripple: 0.03, choppy: 0.09 };
const swellOf = (part) => SWELL[P(part).surface] ?? SWELL.ripple;
const flowOf = (part) => { const f = +P(part).flow || 0, y = ((+part.yaw || 0) * Math.PI) / 180; return [Math.sin(y) * f, Math.cos(y) * f]; };
const group = (kit) => (kit?.group ? kit.group() : new THREE.Group());
// Its colour is one of the piece's own colours, in Appearance (`tint`, the legacy pieces' setting, still counts where a level has one)
const PLAIN = '#3fb8ff', hex = (n) => '#' + n.toString(16).padStart(6, '0'), own = (part) => P(part).$look?.palette?.water || (String(P(part).tint || PLAIN).toLowerCase() !== PLAIN ? P(part).tint : null);
const tones = (part) => (own(part) ? tonesOf(own(part)) : TONES.water), plain = (part) => (P(part).liquid || 'water') === 'water';
const COLOUR = [{ key: 'water', label: 'Water', design: (part) => hex(plain(part) ? TONES.water[1] : liquidOf(P(part).liquid).tint) }];
const MEET = { key: 'join', label: 'Touching water', options: [['on', 'Join'], ['off', 'Separate']], tip: 'Join: waters that touch and look the same are drawn as one, whatever their shapes. Separate: this water keeps its own edges. Only the look changes: levels, currents and swimming stay as they are. Water on its way to another level is drawn by itself until it has come to rest.' };
const JOINS = { type: 'select', hidden: true, options: ['on', 'off'], default: 'on' };
// what water/meet.js needs to know of a piece
const meets = (shape, thick, own = false, extra = null) => (part) => { const t = tones(part); return { shape: plain(part) ? shape(part) : null, own, apart: P(part).join === 'off', look: { tones: t, swell: swellOf(part), thick: thick(part) }, key: t.join() + swellOf(part), flow: flowOf(part), ...extra?.(part) }; };
const tag = (part, g, o) => { const t = tones(part); g.userData.water = { fresh: true, ...o, tint: t[1], deep: t[2] }; return g; };

function pool(part, kit, pts, full) {
  const g = group(kit), [sx, sy, sz] = scaleOf(part).map(Math.abs), W = waterSolid(pts, { sx, sz, height: full * sy }), xs = pts.map((p) => p[0] * sx), zs = pts.map((p) => p[1] * sz);
  const M = bodyMaterials('solid', { tones: tones(part), swell: swellOf(part), flow: flowOf(part), thick: Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs), full * sy * 2) }), body = new THREE.Group(); body.name = 'waterBody'; body.scale.y = full;
  const inner = waterMesh(W.geometry, M.back); body.add(inner, waterMesh(W.geometry, M.front)); g.add(body); return tag(part, g, { sides: [body], mats: [M.front], inner });
}

// the bed map of a body in play, worked out once everything stands in the world, and again when the water has moved to a new level
export function watchBed(body, outline) {
  const mats = body.object3D?.userData?.water?.mats; if (!mats) return;
  let at = NaN, wait = 0, from = null; const spot = () => ({ x: body.pos.x, y: body.pos.y, z: body.pos.z, yaw: body.yaw }), rides = !!P(body.part).$motion;
  const tick = body.tick?.bind(body);
  body.tick = (dt, ctx) => {
    tick?.(dt, ctx); const y = body.worldSurface(), now = spot(); wait -= dt;
    if (from && (now.x !== from.x || now.y !== from.y || now.z !== from.z || now.yaw !== from.yaw)) { for (const m of mats) rideBed(m, from, now); if (rides) return; }
    if (outline === null) { from ||= now; return; } // a ball or tube has no map, only its pattern to take along
    if (from && rides) return; // water that travels knows its own edges, not the land it passes
    if (y === at || (wait > 0 && at === at)) return; const all = ctx.world?.collision?.all || ctx.world?.all; if (!all) return;
    at = y; wait = 0.2; from = now; const b = bedOf(body, outline, rides ? [] : all, y); for (const m of mats) { setBed(m, b); rideBed(m, now, now); }
  };
}
export function bedOf(body, outline, all, top) {
  const { x, y, z } = body.pos, sx = Math.abs(body.scale.x), sz = Math.abs(body.scale.z), c = Math.cos(body.yaw), s = Math.sin(body.yaw);
  if (!outline) { // a sea: as far as there is land
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const q of all) if (q.solid && q.minY < top && q.maxY > top - 12 && q.maxX - q.minX < 1500) { x0 = Math.min(x0, q.minX); x1 = Math.max(x1, q.maxX); z0 = Math.min(z0, q.minZ); z1 = Math.max(z1, q.maxZ); }
    if (!(x1 > x0)) return null; const box = { x0: x0 - 9, z0: z0 - 9, w: x1 - x0 + 18, d: z1 - z0 + 18, top, low: top - 12 };
    const m = bedMap({ ...box, bottom: top - 7, inside: () => true, solids: solidsAround(all, box), under: [...all].filter((q) => q.flags?.water && q.owner !== body && q.flags.waterMode !== 'blob'), texels: 384, finest: 0.15 }); return m;
  }
  const pts = outline.map(([a, b]) => [a * sx, b * sz]), W = pts.map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]), xs = W.map((p) => p[0]), zs = W.map((p) => p[1]);
  const box = { x0: Math.min(...xs), z0: Math.min(...zs), top, low: y - 0.05 }; box.w = Math.max(...xs) - box.x0; box.d = Math.max(...zs) - box.z0;
  const pools = [...all].filter((q) => q.flags?.water && q.owner !== body && q.flags.waterMode !== 'blob' && q.maxX > box.x0 - 1 && q.minX < box.x0 + box.w + 1 && q.maxZ > box.z0 - 1 && q.minZ < box.z0 + box.d + 1);
  return bedMap({ ...box, bottom: y, inside: (px, pz) => polyContains(W, px, pz), solids: solidsAround(all, box), pools, texels: 224 });
}

// goo, lava and the other liquids keep the look they had until they get a new one of their own
const make = (from, id, label, water, outline, meeting) => { const old = OLD[from], buildMesh = (part, kit) => (plain(part) ? water(part, kit) : old.buildMesh(own(part) ? { ...part, props: { ...part.props, tint: own(part) } } : part, kit)); return { ...old, id, label, buildMesh, noBatch: true, palette: COLOUR, ...(meeting ? { meets: meeting, appearanceOptions: [MEET] } : null), props: { ...old.props, tint: { ...old.props.tint, hidden: true }, ...(meeting ? { join: JOINS } : null) },
  // in the editor there is no body in play: the scene hands over the model and all that stands around it
  ...(outline === null ? null : { lieOn: (model, owner, all) => { const mats = model.userData.water?.mats || [], pts = outline?.(owner.part), high = id === 'water_ocean' ? 0 : id === 'water_lake' ? 2 : 1, b = bedOf(owner, pts, all, owner.pos.y + high * Math.abs(owner.scale.y)); for (const m of mats) setBed(m, b); } }), create: (part, ctx) => { const b = old.create(part, ctx); watchBed(b, outline && outline(part)); return b; } }; };

const outlined = (pts, size) => meets((part) => ({ kind: 'outline', outline: pts(part), size }), (part) => { const s = scaleOf(part).map(Math.abs); return Math.min(size[0] * s[0], size[2] * s[2], size[1] * s[1] * 2); });

// ---- the shapes that only land had: the Slope, the Hill, the Ring, and a River along a line
function shape(id, label, description, { shapeOf, size, props = {}, along = () => 0, ...more }) {
  const B = OLD.water, thick = (part) => { const q = shapeOf(part), s = scaleOf(part).map(Math.abs); return Math.min((q.width || q.band || q.size[0]) * s[0], q.size[2] * s[2], (q.depth || q.size[1]) * s[1] * 2); }, meeting = meets(shapeOf, thick, true, (part) => ({ along: along(part) }));
  const { flow, ...rest } = B.props, full = (part) => shapeOf(part).size[1], mode = (part) => (P(part).swim === 'free' ? 'blob' : 'pool');
  return { id, category: 'water', label, description, size, scaleMode: 'xyz', scaleLimits: B.scaleLimits, noBatch: true, palette: COLOUR, appearanceOptions: [MEET], meets: meeting,
    props: { ...props, ...(more.noFlow ? null : { flow }), ...rest, liquid: { ...B.props.liquid, options: ['water'], hidden: true }, tint: { ...rest.tint, hidden: true }, join: JOINS },
    // its own model is what it looks like in the air by itself: in a level, water/meet.js draws it by what stands round it
    buildMesh: (part, kit) => { const g = group(kit), s = scaleOf(part).map(Math.abs), h = full(part), d = drawWaters([{ ...meeting(part), at: { pos: [0, 0, 0], turn: 0, scale: [s[0], s[1], s[2]] }, fill: 1 }], null), body = new THREE.Group(); d.group.scale.set(1 / s[0], 1 / (s[1] * h), 1 / s[2]); body.add(d.group); body.scale.y = h; g.add(body); return tag(part, g, { sides: [body], mats: d.mats, inner: d.inner }); },
    colliders: (part) => { const f = +P(part).flow || 0, u = +P(part).flowUp || 0; return [groundWater(shapeOf(part), part ? scaleOf(part) : [1, 1, 1], { solid: false, water: true, waterMode: mode(part), shape3: 'form', liquid: 'water', drag: LIQUID_DRAG.water, ...(f || u ? { current: [0, u, f] } : null) }, along(part))]; },
    create: (part, ctx) => { const b = new WaterBody(part, ctx, { kind: 'form', mode: mode(part), levelKind: 'height', full: full(part) }); watchBed(b, null); return b; }, ...more };
}
const G = GROUND_SETTINGS, RIVER = { type: 'number' };
const shaped = [
  shape('water_slope', 'Water Slope', 'Water that stands at a slant, rising toward the back: gentle, steep, straight or curved. Swim up it, or give it a current and be carried down.', { size: [8, 3, 8], shapeOf: landWater('slope', [8, 3, 8]), props: { ...G.slope }, tags: ['ramp', 'slide', 'incline'] }),
  shape('water_hill', 'Water Hill', 'A mound of water: soft, or as round as a dome. Stretch it wide, long or tall.', { size: [12, 3, 12], shapeOf: landWater('hill', [12, 3, 12]), props: { ...G.hill }, tags: ['mound', 'dome', 'round'] }),
  shape('water_ring', 'Water Ring', 'Water round a hole, like a moat: flat on top, or as round as a donut. Stretch it wide, long or tall.', { size: [16, 2, 16], shapeOf: landWater('ring', [16, 2, 16]), measures: { also: ['band'] }, props: { ...G.ring, band: { ...G.ring.band, label: 'Water width (m)', tip: 'How wide the water is, from the hole to the outer edge. It stays the same when you change the other sizes.' }, round: { ...G.ring.round } }, tags: ['donut', 'moat', 'torus', 'hole', 'round'] }),
  shape('water_river', 'River', 'Water along a line: a winding river, a canal, a moat or a slide down a hill. Draw your own line with the water brush. Its current follows the bends.', {
    size: riverOf({}).size, shapeOf: (part) => riverOf(P(part)), sizeFor: (part) => riverOf(P(part)).size, scaleMode: 'uniform', noFlow: true, along: (part) => +P(part).flowAlong || 0, tags: ['stream', 'canal', 'moat', 'path', 'slide'],
    measures: (part) => (P(part).preset === 'custom' && P(part).pts?.length ? { x: 'width', y: 'depth' } : { x: 'width', y: 'depth', z: 'span', also: ['rise'] }),
    props: {
      preset: { type: 'select', label: 'Path', options: RIVER_PRESETS, default: 'scurve', tip: 'The line it follows ("custom" uses the points drawn with the water brush)' },
      width: { ...RIVER, label: 'Width (m)', default: 4, min: 0.5, max: 200, step: 0.5, tip: 'How wide the river is' }, depth: { ...RIVER, label: 'Depth (m)', default: 1.5, min: 0.1, max: 100, step: 0.1, tip: 'How deep the river is' },
      span: { ...RIVER, label: 'Length (m)', default: 16, min: 2, max: 400, step: 1, tip: 'How far the river reaches' }, rise: { ...RIVER, label: 'Rise (m)', default: 0, min: -100, max: 100, step: 0.5, tip: 'How much higher its far end lies' },
      turns: { ...RIVER, label: 'Turns', default: 1, min: 0.25, max: 40, step: 0.25, tip: 'S-curve: side-to-side waves. Zigzag: corners.', showIf: (part) => ['scurve', 'zigzag'].includes(P(part).preset ?? 'scurve') },
      flowAlong: { ...RIVER, label: 'Flow along', default: 2, min: -20, max: 20, step: 0.5, tip: 'Carries swimmers along the river (m/s); negative flows the other way' } } }),
];

export default [
  make('water', 'water_block', 'Water', (part, kit) => { return pool(part, kit, rectPts(2, 2), 1); }, () => rectPts(2, 2), outlined(() => rectPts(2, 2), [4, 1, 4])),
  make('water_round', 'water_pond', 'Round Pool', (part, kit) => { return pool(part, kit, circlePts(2, 64), 1); }, () => circlePts(2, 64), outlined(() => circlePts(2, 64), [4, 1, 4])),
  make('water_poly', 'water_lake', 'Lake', (part, kit) => { const pts = lakePoints(P(part)); return pool(part, kit, pts, 2); }, (part) => lakePoints(P(part)), outlined((part) => lakePoints(P(part)), [8, 2, 8])),
  make('water_sea', 'water_ocean', 'Sea', (part, kit) => { const g = OLD.water_sea.buildMesh(part, kit), was = g.userData.water.surfaces[0], top = waterMesh(seaSurface(), bodyMaterials('sea', { tones: tones(part), swell: swellOf(part), flow: flowOf(part) }).front); top.name = 'seaSurface'; top.frustumCulled = false; top.raycast = () => {}; g.remove(was); g.add(top); return tag(part, g, { surfaces: [top], mats: [top.material] }); }, () => undefined),
  make('water_blob', 'water_ball', 'Water Ball', (part, kit) => { const g = OLD.water_blob.buildMesh(part, kit), fill = g.userData.water.fills[0], s = scaleOf(part); return skin(part, g, fill, 4 * Math.min(...s)); }, null, meets((part) => (P(part).shape === 'pill' ? { kind: 'pill', r: 2, line: [-2, -1, 0, 1, 2].map((x) => ({ x, y: 2, z: 0 })), mid: [0, 2, 0] } : { kind: 'ball', r: 2 }), (part) => 4 * Math.min(...scaleOf(part)))),
  make('water_tube', 'water_pipe', 'Water Tube', (part, kit) => { const g = OLD.water_tube.buildMesh(part, kit), fill = g.userData.water.fills[0]; return skin(part, g, fill, 2 * (+P(part).radius || 1.6) * scaleOf(part)[0]); }, null, meets((part) => { const T = tubeSpec(part), m = T.curve.getPointAt(0.5); return { kind: 'tube', r: T.r, curve: T.curve, mid: [m.x, m.y, m.z] }; }, (part) => 2 * (+P(part).radius || 1.6) * scaleOf(part)[0], false, (part) => ({ flow: null, along: +P(part).flowAlong || 0 }))),
  ...shaped,
];
function skin(part, g, fill, thick) {
  const geo = fill.children[0].geometry, wob = 0.05 * (P(part).wobble ?? 0.4) / 0.4, o = { tones: tones(part), swell: wob, thick }; fill.clear();
  const { front, back } = bodyMaterials('skin', o); const inner = waterMesh(geo, back); fill.add(inner, waterMesh(geo, front));
  return tag(part, g, { ...g.userData.water, mats: [front], inner });
}
