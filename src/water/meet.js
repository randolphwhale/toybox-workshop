// Waters that touch, drawn as one (as land does, terrain/joins.js), and water of any shape drawn by what stands round it.
//
//   meetWaters({ list, all }) -> { update(dt, now), part(id), dispose() }      play (index.js) and the editor (EditorScene.js) each hand over their own
//     list() -> [itemOf(part, def, model, { at: { pos, turn, scale }, fill, on, owner })]   every water there is now, the same objects each time; model: its own
//     all() -> Collider[]         what may lie round it
//   def.meets(part) -> { shape (shapes.js; null: never), own: always drawn here, look: { tones, swell, thick }, key: what must be equal to join, apart, flow, along }
//   Only the picture changes: every water keeps its own hitbox, swim style, current, level and rules.
// Waters are drawn as one when they touch and look the same: same colour, same surface, "Touching water: Join". Pools side by side with one surface and one floor are left
// as they are, for those join by themselves (bed.js). Water on its way to another level, or that moves, is drawn by itself; where it has come to rest, it joins again.
import * as THREE from 'three';
import { fieldMesh } from './field.js';
import { volumesOf } from './shapes.js';
import { bedMap, solidsAround, span } from './bed.js';
import { bodyMaterials, setBed, rideBed, waterMesh } from './look.js';

const TOUCH = 0.03, near = (a, b, m = TOUCH) => a[0] < b[3] + m && b[0] < a[3] + m && a[1] < b[4] + m && b[1] < a[4] + m && a[2] < b[5] + m && b[2] < a[5] + m;
const around = (vs) => vs.reduce((o, { box: b }) => [0, 1, 2].map((k) => Math.min(o[k], b[k])).concat([3, 4, 5].map((k) => Math.max(o[k], b[k]))), [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]);

// do two bodies touch? Looked for in the room that the boxes round them share
function touch(A, B) {
  if (!near(A.box, B.box)) return false;
  for (const a of A.vols) for (const b of B.vols) { if (!near(a.box, b.box)) continue;
    const lo = [0, 1, 2].map((k) => Math.max(a.box[k], b.box[k]) - TOUCH), hi = [3, 4, 5].map((k) => Math.min(a.box[k], b.box[k]) + TOUCH), n = lo.map((v, k) => Math.max(1, Math.min(14, Math.ceil((hi[k] - v) / 0.3))));
    for (let i = 0; i <= n[0]; i++) for (let k = 0; k <= n[2]; k++) { const x = lo[0] + (hi[0] - lo[0]) * i / n[0], z = lo[2] + (hi[2] - lo[2]) * k / n[2]; if (a.plan(x, z) > TOUCH + 1e-3 || b.plan(x, z) > TOUCH + 1e-3) continue;
      const most = Math.min(a.top(x, z), b.top(x, z)), least = Math.max(a.low(x, z), b.low(x, z)); if (most - least > -TOUCH) return true; } }
  return false;
}
const even = (a, b) => a.shape.kind === 'outline' && b.shape.kind === 'outline' && Math.abs(a.box[1] - b.box[1]) < 0.02 && Math.abs(a.box[4] - b.box[4]) < 0.02;

// one picture for these waters: { group, mats, inner }, standing at the first one's place
export function drawWaters(items, all) {
  const lead = items[0], { pos, turn } = lead.at, c = Math.cos(turn), s = Math.sin(turn), world = (x, z) => [pos[0] + x * c + z * s, pos[2] - x * s + z * c];
  // told in the lead's own frame, so that its faces follow the grid
  const vols = items.flatMap((i) => { const dx = i.at.pos[0] - pos[0], dz = i.at.pos[2] - pos[2], f = i.flow || [0, 0]; return volumesOf(i.shape, { pos: [dx * c - dz * s, i.at.pos[1] - pos[1], dx * s + dz * c], turn: i.at.turn - turn, scale: i.at.scale, fill: i.fill, flow: [f[0] * c - f[1] * s, f[0] * s + f[1] * c], along: i.along }); });
  const W = all ? items.flatMap((i) => i.vols) : vols, B = around(W), wide = { x0: B[0], z0: B[2], w: B[3] - B[0], d: B[5] - B[2] }, solids = all ? solidsAround(all, { ...wide, top: B[4], low: B[1] - 0.3 }) : [];
  let solid = null; if (solids.length) { const R = 4, grid = new Map(), put = (k, v) => { if (!grid.has(k)) grid.set(k, []); grid.get(k).push(v); }; for (const q of solids) for (let i = Math.floor(Math.max(q.minX, B[0] - R) / R); i <= Math.floor(Math.min(q.maxX, B[3] + R) / R); i++) for (let k = Math.floor(Math.max(q.minZ, B[2] - R) / R); k <= Math.floor(Math.min(q.maxZ, B[5] + R) / R); k++) put(i + ',' + k, q);
    const none = []; solid = (x, z) => { const [X, Z] = world(x, z), list = grid.get(Math.floor(X / R) + ',' + Math.floor(Z / R)); if (!list) return none; let out = none; for (const q of list) { const t = span(q, X, Z); if (t) { if (out === none) out = []; out.push([t[0] - pos[1], t[1] - pos[1]]); } } return out; }; }
  const { geometry } = fieldMesh(vols, { solid }), run = geometry.getAttribute('aRun'); if (run) for (let n = 0; n < run.count; n++) { const a = run.getX(n), b = run.getY(n); run.setXY(n, a * c + b * s, -a * s + b * c); }
  geometry.computeBoundingSphere(); const M = bodyMaterials(run ? 'stream' : 'field', { tones: lead.look.tones, swell: lead.look.swell, thick: Math.min(...items.map((i) => i.look.thick)) }), group = new THREE.Group(), inner = waterMesh(geometry, M.back), front = waterMesh(geometry, M.front); group.name = 'waterBody'; group.add(inner, front);
  if (all) {
    const at = (x, z) => { let best = null, out = Infinity; for (const v of W) { if (x < v.box[0] - 1 || x > v.box[3] + 1 || z < v.box[2] - 1 || z > v.box[5] + 1) continue; const p = v.plan(x, z), t = v.top(x, z); if (best && (p > 0 ? p >= out : out <= 0 && t <= best.top)) continue; best = { top: t, low: v.low(x, z) }; out = p; } if (best && out <= 0) for (const v of W) if (!(x < v.box[0] || x > v.box[3] || z < v.box[2] || z > v.box[5]) && v.plan(x, z) <= 0) best.low = Math.min(best.low, v.low(x, z)); return { top: best ? best.top : B[4], low: best ? best.low : B[1], in: out <= 0 }; };
    let X = NaN, Z = NaN, was; const say = (x, z) => { if (x !== X || z !== Z) { was = at(x, z); X = x; Z = z; } return was; }, mine = new Set(items.map((i) => i.owner)), pools = lead.apart ? [] : [...all].filter((q) => q.flags?.water && !mine.has(q.owner) && !q.owner?.part?.props?.$motion && q.owner?.part?.props?.join !== 'off' && q.flags.waterMode !== 'blob' && q.maxX > B[0] - 1 && q.minX < B[3] + 1 && q.maxZ > B[2] - 1 && q.minZ < B[5] + 1);
    setBed(M.front, bedMap({ ...wide, top: (x, z) => say(x, z).top, bottom: (x, z) => say(x, z).low, inside: (x, z) => say(x, z).in, solids, pools, texels: 160 }));
  }
  const here = { x: pos[0], y: pos[1], z: pos[2], yaw: turn }; rideBed(M.front, here, here); return { group, mats: [M.front], inner, dispose() { geometry.dispose(); setBed(M.front, null); M.front.dispose(); M.back.dispose(); M.front.userData.exit?.dispose(); group.removeFromParent(); } };
}

export function meetWaters({ list, all }) {
  const shown = new Map(), still = 0.15; let count = -1, dirty = true; // shown: signature -> { items, drawn }
  // has it changed since it was last looked at?
  const moved = (i) => { const a = i.at, v = [i.on ? 1 : 0, i.fill, a.pos[0], a.pos[1], a.pos[2], a.turn, a.scale[0], a.scale[1], a.scale[2]], w = i.seen; let out = !w; if (w) for (let k = 0; k < 9; k++) if (Math.abs(v[k] - w[k]) > 1e-4) { out = true; break; } if (out) i.seen = v; return out; };
  const put = (s) => { const q = s.drawn, lead = s.items[0], k = lead.at.scale; for (const i of s.items) { const w = i.model.userData.water, was = i.model.children.filter((o) => o.visible && o.name !== 'joinedWater'); s.kept.set(i, { model: i.model, mats: w.mats, inner: w.inner, was }); for (const o of was) { o.visible = false; o.userData.inJoin = true; } if (w.inner) w.inner.visible = false; w.mats = q.mats; w.inner = q.inner; w.together = s; }
    q.group.name = 'joinedWater'; q.group.scale.set(1 / k[0], 1 / k[1], 1 / k[2]); s.fill = lead.fill; q.group.traverse((o) => { o.raycast = () => {}; o.userData.partId = lead.part.id; if (o.geometry) o.geometry.boundingBox = new THREE.Box3(); }); lead.model.add(q.group); lead.model.updateMatrixWorld(true); }; // (an empty box: in the editor the lead still measures as itself)
  const drop = (sig) => { const s = shown.get(sig); if (!s) return; shown.delete(sig); s.drawn.dispose(); for (const k of s.kept.values()) { const w = k.model.userData.water; if (w?.together !== s) continue; for (const o of k.was) { o.visible = true; delete o.userData.inJoin; } w.mats = k.mats; w.inner = k.inner; delete w.together; } };
  function solve(items, solids) {
    dirty = false; const live = items.filter((i) => i.on && i.shape && !(i.busy > 0)); for (const i of live) { i.vols = volumesOf(i.shape, { ...i.at, fill: i.fill }); i.box = around(i.vols); }
    const up = live.map((_, n) => n), root = (n) => { while (up[n] !== n) n = up[n] = up[up[n]]; return n; }, order = live.map((_, n) => n).sort((a, b) => live[a].box[0] - live[b].box[0]), links = [];
    for (let a = 0; a < order.length; a++) for (let b = a + 1; b < order.length; b++) { const A = live[order[a]], B = live[order[b]]; if (B.box[0] > A.box[3] + TOUCH) break; if (A.key !== B.key || A.apart || B.apart || !touch(A, B)) continue; const x = root(order[a]), y = root(order[b]); up[Math.max(x, y)] = Math.min(x, y); links.push([order[a], order[b]]); }
    const sets = new Map(); live.forEach((i, n) => { const r = root(n); if (!sets.has(r)) sets.set(r, { items: [], own: false }); const s = sets.get(r); s.items.push(i); if (i.own) s.own = true; }); for (const [a, b] of links) if (!even(live[a], live[b])) sets.get(root(a)).own = true;
    const land = (set) => { const b = around(set.map((i) => i)); return solidsAround(solids, { x0: b[0], z0: b[2], w: b[3] - b[0], d: b[5] - b[2], top: b[4], low: b[1] - 0.3 }).map((q) => [q.minX, q.minY, q.minZ, q.maxX, q.maxY, q.maxZ].map((v) => v.toFixed(2))).join(); };
    const want = new Map(); for (const s of sets.values()) if (s.own) want.set(s.items.map((i) => i.id + i.seen.map((v) => v.toFixed(3)) + i.key + i.sig).join('|') + land(s.items), s.items);
    for (const [sig, s] of [...shown]) { if (s.items.length === 1 && s.items[0].busy > 0 && s.items[0].on) continue; if (want.has(sig) && want.get(sig).every((i) => i.model.userData.water?.together === s)) want.delete(sig); else drop(sig); }
    for (const [sig, set] of want) { try { for (const [old, q] of [...shown]) if (q.items.some((i) => set.some((j) => j.id === i.id))) drop(old); const s = { items: set, kept: new Map(), drawn: drawWaters(set, solids) }; shown.set(sig, s); put(s); } catch (e) { console.error('[water] waters that touch', e); } }
  }
  const api = {
    get shown() { return [...shown.values()]; },
    // one that changes is drawn by itself meanwhile
    part(id) { for (const [sig, s] of [...shown]) if (s.items.length > 1 && s.items.some((i) => i.id === id)) drop(sig); dirty = true; },
    update(dt, now = false) {
      const items = list(); if (items.length !== count) { count = items.length; dirty = true; for (const [sig, s] of [...shown]) if (s.items.some((i) => !items.includes(i))) drop(sig); }
      for (const i of items) { const first = !i.seen; if (moved(i)) { if (!first && !now) { i.busy = still; api.part(i.id); for (const s of shown.values()) if (s.items[0] === i) s.drawn.group.scale.y = Math.max(1e-3, i.fill / s.fill) / i.at.scale[1]; } dirty = true; } else if (i.busy > 0 && (i.busy -= dt) <= 0) dirty = true; }
      if (dirty) solve(items, all());
    },
    dispose() { for (const sig of [...shown.keys()]) drop(sig); },
  };
  return api;
}
// what the def says of its water (def.meets), as an item for the lists above
export function itemOf(part, def, model, more) { const m = def.meets(part); return { id: part.id, part, def, model, on: true, fill: 1, sig: JSON.stringify(part.props || {}), ...m, ...more }; }
