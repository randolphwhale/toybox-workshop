// Which pieces that were made into planets are one planet together (play/joinedShape.js). Pieces join when they touch, both have "Join
// touching planets" on, both are terrain of the same colour and style, and nothing in the level can move, hide or remove one of them without the others.
//
//   planetSets(parts, defOf, { skip, fate }) -> [{ lead, members: [part], shape, settings, places, rigid, sig, planet: true }]
//     lead: the lowest of them. The shape, in metres, is in its frame.    settings: the pull of the whole, which is that of the largest piece
//     places: [{ pos, turn }] of every member in that frame                sig: changes when the planet has to be made again
//   planetOn(set) -> what planetAt() says of a single planet (play/planetUp.js)
import { Vector3 as V } from 'three';
import { partYaw } from '../core/math.js';
import { joinedShape, settled } from '../play/joinedShape.js';
import { planetShape } from '../play/planetShapes.js';
import { planetOf, planetSize, turnsEnemies, uncoupled } from '../play/surfaceMoon.js';
import { PULL, planetsJoin } from '../play/pull.js';
import { planetStand } from '../play/planetUp.js';
import { grassFacesOf } from '../gfx/terrainBlock.js';
import { fatesOf } from './fates.js';
import { goesWith, rigidNames } from './stays.js';

const BALL = 'gravity_planetoid', TOUCH = 0.03, r5 = (v) => Math.round(v * 1e5) / 1e5;
// What has to be equal: grass all round or bare earth all round, and every colour and look the maker gave it. null: grass on some sides only
function styleOf(part, def) {
  const pr = part.props || {}, { passage, radius, ...seen } = (pr.$look && typeof pr.$look === 'object' ? pr.$look : {}), faces = Array.isArray(pr.grass) ? grassFacesOf(pr.grass) : null, some = def.grassFaces && faces && faces.length && faces.length < 6 && !(faces.length === 1 && faces[0] === 'top');
  return some ? null : JSON.stringify([faces && !faces.length ? 'earth ' + (pr.sides === 'v1' ? 'v1' : 'v2') : 'grass', pr.paletteWash ?? def.props?.paletteWash?.default ?? null, Object.entries(seen).sort(([a], [b]) => (a < b ? -1 : 1))]);
}
export const joinsPlanets = (part, def) => planetsJoin(def) && part?.props?.planetJoin === true && !part.props.coreOnly && (part.type === BALL || !!def?.planetKind && !!planetOf(def, part));

const OTHER = new Set([...PULL, 'planetJoin', 'gravityUncoupled', '$look', '$motion', '$group', '$hidden', '$lock', '$layer', '$pid', '$tags', '$order']); // what its shape does not depend on
const made = new WeakMap();
// A piece by itself: its shape as a planet, its shape with ordinary edges, and the room it takes up
function bodyOf(part, def) {
  const size = planetSize(def, part), key = JSON.stringify([part.type, size, Object.entries(part.props || {}).filter(([k]) => !OTHER.has(k))]); let b = made.get(part); if (b?.key === key) return b;
  const ball = part.type === BALL, own = ball ? planetShape('ball', size) : planetOf(def, part), sharp = ball ? own : def.planetShape ? def.planetShape(part, 'sharp') : planetShape(def.planetKind, size, { planet: false, edge: 0, props: part.props }) || own;
  made.set(part, b = { key, shape: own, sharp, box: { size: own.size, at: own.at || [0, 0] } }); return b;
}
// Do they meet in a face, and not only in an edge or a corner? They do if between them they fill more than half of a small ball there
function meet(a, b) {
  const J = joinedShape([a, b]), lo = [], hi = []; // the boxes, turned, where they overlap
  const span = (m) => { const c = Math.abs(Math.cos(m.turn)), s = Math.abs(Math.sin(m.turn)), [w, h, d] = m.box.size, [x, z] = m.box.at, C = Math.cos(m.turn), S = Math.sin(m.turn), X = m.pos[0] + x * C + z * S, Z = m.pos[2] - x * S + z * C, W = (c * w + s * d) / 2, D = (s * w + c * d) / 2; return [[X - W, m.pos[1], Z - D], [X + W, m.pos[1] + h, Z + D]]; };
  const A = span(a), B = span(b); for (let k = 0; k < 3; k++) { lo[k] = Math.max(A[0][k], B[0][k]) - TOUCH; hi[k] = Math.min(A[1][k], B[1][k]) + TOUCH; if (lo[k] > hi[k]) return false; }
  const p = new V(), q = new V(), r = 0.3 * Math.min(J.members[0].edge, J.members[1].edge); let queue = [[lo, hi]], tried = 0;
  const full = () => { let n = 0; for (let i = 0; i < 27; i++) { if (i === 13) continue; q.set(i % 3 - 1, Math.floor(i / 3) % 3 - 1, Math.floor(i / 9) - 1).setLength(r).add(p); if (Math.min(J.plain(0, q), J.plain(1, q)) < 0) n++; } return n / 26; };
  for (let n = 0; queue.length && n < 20000; n++) { const [l, h] = queue.shift(), e = Math.hypot(h[0] - l[0], h[1] - l[1], h[2] - l[2]) / 2; p.set((l[0] + h[0]) / 2, (l[1] + h[1]) / 2, (l[2] + h[2]) / 2);
    const g = Math.max(J.plain(0, p), J.plain(1, p)); if (g > TOUCH + e) continue; if (g <= TOUCH) { if (full() > 0.55) return true; if (++tried > 40) return false; } if (e < TOUCH) continue;
    const k = [0, 1, 2].reduce((m, i) => (h[i] - l[i] > h[m] - l[m] ? i : m), 0), mid = (l[k] + h[k]) / 2, h1 = [...h], l2 = [...l]; h1[k] = l2[k] = mid; queue.push([l, h1], [l2, h]); }
  return false;
}
// (the same two pieces are asked about again every time something in the level changes)
const MET = new Map();
function touching(a, b) { const key = JSON.stringify([a.key, b.key, b.pos.map((v, i) => r5(v - a.pos[i])), r5(a.turn), r5(b.turn)]); let yes = MET.get(key); if (yes === undefined) { if (MET.size > 4000) MET.clear(); MET.set(key, yes = meet(a, b)); } return yes; }

const KEPT = new Map(); // the shape of a set, for as long as it is asked for: the editor and play both do
export function planetSets(parts, defOf, { skip, fate } = {}) {
  const own = parts.filter((p) => joinsPlanets(p, defOf(p)) && !skip?.(p)); if (own.length < 2) return [];
  const rigid = rigidNames(parts), kinds = new Map();
  for (const p of own) { const look = p.props.$look; if (look?.invisible || look?.channel || look?.passage) continue; const go = goesWith(p, rigid, fate); if (!go) continue; const style = styleOf(p, defOf(p)); if (!style) continue; const k = JSON.stringify([go, uncoupled(p), style]); if (!kinds.has(k)) kinds.set(k, []);
    const b = bodyOf(p, defOf(p)); kinds.get(k).push({ ...b, p, pos: p.pos, turn: partYaw(p), far: Math.hypot(...b.box.size) / 2 + Math.hypot(...b.box.at) }); }
  const out = [];
  for (const [key, list] of kinds) {
    const up = list.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) { const A = list[a], B = list[b]; if (root(a) === root(b) || Math.hypot(A.pos[0] - B.pos[0], A.pos[2] - B.pos[2]) > A.far + B.far + TOUCH || A.pos[1] > B.pos[1] + B.box.size[1] + TOUCH || B.pos[1] > A.pos[1] + A.box.size[1] + TOUCH) continue;
      if (touching(A, B)) { const x = root(a), y = root(b); up[Math.max(x, y)] = Math.min(x, y); } }
    const sets = new Map(); list.forEach((m, i) => { const r = root(i); if (!sets.has(r)) sets.set(r, []); sets.get(r).push(m); });
    for (const set of sets.values()) { if (set.length < 2) continue;
      const L = set.reduce((m, x) => (x.pos[1] < m.pos[1] - 1e-6 ? x : m)), c = Math.cos(L.turn), s = Math.sin(L.turn), volume = (m) => m.box.size[0] * m.box.size[1] * m.box.size[2], most = set.reduce((m, x) => (volume(x) > volume(m) * 1.0001 ? x : m));
      const places = set.map((m) => { const x = m.pos[0] - L.pos[0], z = m.pos[2] - L.pos[2]; return { pos: [x * c - z * s, m.pos[1] - L.pos[1], x * s + z * c].map(r5), turn: r5(m.turn - L.turn) }; });
      const body = JSON.stringify(set.map((m, i) => [m.key, places[i]])); let shape = KEPT.get(body); if (!shape) { if (KEPT.size > 60) KEPT.delete(KEPT.keys().next().value); KEPT.set(body, shape = joinedShape(settled(set.map((m, i) => ({ ...m, ...places[i] }))))); }
      const settings = Object.fromEntries(PULL.map((k) => [k, most.p.props?.[k]]).filter(([, v]) => v !== undefined)); settings.enemies = turnsEnemies(most.p.props, most.p);
      out.push({ planet: true, lead: L.p, members: set.map((m) => m.p), shape, places, most: most.p, earth: JSON.parse(key)[2].startsWith('["earth'), settings, loose: uncoupled(L.p), rigid: !!JSON.parse(key)[0][0], sig: JSON.stringify(['planet', L.p.id, L.p.scale, key, set.map((m) => [m.p.id, m.p.props.$look]), body]) });
    }
  }
  return out;
}
export function planetOn(set) { const L = set.lead; return Object.assign(planetStand(set.lead, { shape: set.shape, pos: L.pos, yaw: partYaw(L) }, set.settings.reach ?? 10), { members: set.members }); }
// The other pieces of the planets that some of `chosen` are part of: they share one pull, so its settings change together
export function planetMates(chosen, parts, defOf, level) {
  if (!chosen.some((p) => joinsPlanets(p, defOf(p)))) return []; const on = new Set(chosen);
  return planetSets(parts, defOf, { fate: fatesOf(level, defOf) }).filter((s) => s.members.some((p) => on.has(p))).flatMap((s) => s.members.filter((p) => !on.has(p)));
}
