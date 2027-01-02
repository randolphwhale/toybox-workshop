// The model of several pieces of land joined into one planet (terrain/planetJoins.js): one skin all round, in the one ground they are all made
// of. Each piece keeps its own surface as far as it has it to itself. Round the places where two of them meet, a new skin is drawn over the
// joined shape (play/joinedShape.js) and sewn to what is left of them.
//
//   joinedPlanet(set, model) -> Group in the lead's own units    model(part): the piece by itself, in its own units
import * as THREE from 'three';
import { PULL } from '../play/pull.js';
import { geometry, scaleOf, wholeSkin } from './planetMesh.js';

const V = THREE.Vector3, MOST = 45000;
const mixed = (a, b, t) => { const v = {}; for (const k in a) if (b[k] && k !== 'rim') v[k] = a[k].map((x, i) => x + (b[k][i] - x) * t); return v; };
// A polygon cut down to where f is at least 0. f: one value for every corner. It is cut exactly where f is 0, not only where a straight guess puts it: both sides of the cut then end on one line.
// of(corner): f measured at its place. Such a corner, and one that lay there already, is marked as lying on the rim
const _v = new THREE.Vector3();
function cutOn(poly, f, of) { const at = poly.map(f); poly = poly.map((q, i) => Math.abs(at[i]) < 2e-3 && !q.rim ? { ...q, rim: [1] } : q); if (at.every((x) => x >= 0)) return poly; const out = [];
  poly.forEach((a, i) => { const j = (i + 1) % poly.length; let b = poly[j], p = at[i], q = at[j]; if (p >= 0) out.push(a); if (p >= 0 === q >= 0) return; if (p < 0) { [a, b] = [b, a]; [p, q] = [q, p]; }
    let lo = 0, hi = 1, t = p / (p - q); for (let k = 0; k < 4; k++) { _v.set(a.position[0] + (b.position[0] - a.position[0]) * t, a.position[1] + (b.position[1] - a.position[1]) * t, a.position[2] + (b.position[2] - a.position[2]) * t); const g = of(_v); if (Math.abs(g) < 1e-3) break; if (g > 0) { lo = t; p = g; } else { hi = t; q = g; } t = lo + (hi - lo) * Math.max(0.1, Math.min(0.9, p / (p - q))); }
    const c = mixed(a, b, t); c.rim = [1]; out.push(c); }); return out.length > 2 ? out : []; }

// Every triangle of a piece, in metres and in the frame of the joined planet
function triangles(root, part, place) {
  root.updateMatrixWorld(true); const home = new THREE.Matrix4().makeRotationY(place.turn).setPosition(...place.pos).multiply(new THREE.Matrix4().makeScale(...scaleOf(part))).multiply(root.matrixWorld.clone().invert()), v = new V(), out = [];
  root.traverse((o) => { if (!o.isMesh || o.name === 'grass-blades') return; const { position: P, normal: N } = o.geometry.attributes, I = o.geometry.index, M = home.clone().multiply(o.matrixWorld), T = new THREE.Matrix3().getNormalMatrix(M), q = [];
    for (let i = 0; i < P.count; i++) q.push({ position: v.fromBufferAttribute(P, i).applyMatrix4(M).toArray(), normal: v.fromBufferAttribute(N, i).applyMatrix3(T).normalize().toArray() });
    for (let i = 0, n = I ? I.count : P.count; i + 2 < n; i += 3) out.push([0, 1, 2].map((k) => q[I ? I.getX(i + k) : i + k])); });
  return out;
}

// The joined skin: a net over the cells of a grid that the surface goes through, drawn onto the surface itself
// whole: {h, lift}: all of the surface instead, in cells of h, and so far above it (the picture of a pull, gfx/fieldLook.js)
export function skin(J, whole = null) {
  const [W, , D] = J.size, [X, Z] = J.at, small = J.r, h0 = whole?.h || Math.min(0.3 * small, 0.36 * Math.sqrt(small)), lift = whole?.lift || 0, p = new V();
  for (let h = J.members.length > 24 ? h0 * 1.35 : h0; ; h *= 1.4) {
    const pad = 2 * h + Math.max(0, lift), lo = [X - W / 2 - pad, J.low - pad, Z - D / 2 - pad], top = [X + W / 2 + pad, J.size[1] + pad, Z + D / 2 + pad]; let big = 1; while (big * h < 2 * J.members.reduce((m, x) => Math.max(m, x.edge), 0)) big *= 2;
    const cells = []; let full = false;
    const walk = (i, j, k, n) => { if (full) return; const e = n * h * 0.5 * Math.sqrt(3); p.set(lo[0] + (i + n / 2) * h, lo[1] + (j + n / 2) * h, lo[2] + (k + n / 2) * h);
      if (!whole && J.near(p) > 4 * e) return; if (n > 1 && Math.abs(J.sum(p) - lift) > 1.7 * e) return; // (none of it here)
      if (n === 1) { cells.push(i, j, k); if (cells.length > MOST * 3) full = true; return; } const m = n / 2; for (let q = 0; q < 8; q++) walk(i + (q & 1) * m, j + (q >> 1 & 1) * m, k + (q >> 2) * m, m); };
    for (let k = 0; lo[2] + k * h < top[2]; k += big) for (let j = 0; lo[1] + j * h < top[1]; j += big) for (let i = 0; lo[0] + i * h < top[0]; i += big) walk(i, j, k, big);
    if (full) continue;
    const key = (i, j, k) => (i * 16384 + j) * 16384 + k, values = new Map(), at = (i, j, k) => { const q = key(i, j, k); let g = values.get(q); if (g === undefined) values.set(q, g = J.sum(p.set(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h)) - lift || 1e-9); return g; };
    const known = new Set(); for (let c = 0; c < cells.length; c += 3) known.add(key(cells[c], cells[c + 1], cells[c + 2])); // (and those next door that the surface goes on into: in a tight corner it may be closer than it seemed)
    const spots = new Map(), points = [], n = new V(), v = new V(), tris = [];
    for (let c = 0; c < cells.length; c += 3) { const i = cells[c], j = cells[c + 1], k = cells[c + 2], g = []; for (let q = 0; q < 8; q++) g.push(at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))); if (g.every((x) => x > 0) || g.every((x) => x < 0)) continue;
      for (const s of [1, 2, 4]) for (const on of [0, s]) { let more = 0; for (let q = 0; q < 8; q++) if ((q & s) === on && g[q] > 0) more++; if (!more || more === 4) continue; const w = on ? 1 : -1, x = i + (s === 1 ? w : 0), y = j + (s === 2 ? w : 0), z = k + (s === 4 ? w : 0), id = key(x, y, z); if (known.has(id)) continue; known.add(id); if (whole || J.near(p.set(lo[0] + (x + 0.5) * h, lo[1] + (y + 0.5) * h, lo[2] + (z + 0.5) * h)) <= 2 * h * Math.sqrt(3)) cells.push(x, y, z); }
      v.set(0, 0, 0); let count = 0; for (let a = 0; a < 8; a++) for (const s of [1, 2, 4]) { if (a & s) continue; const b = a | s; if (g[a] > 0 === g[b] > 0) continue; const t = g[a] / (g[a] - g[b]); v.x += (a & 1) + (s === 1 ? t : 0); v.y += (a >> 1 & 1) + (s === 2 ? t : 0); v.z += (a >> 2) + (s === 4 ? t : 0); count++; }
      v.multiplyScalar(1 / count); v.set(lo[0] + (i + v.x) * h, lo[1] + (j + v.y) * h, lo[2] + (k + v.z) * h); let gap = J.gap(v, n) - lift; for (let r = 0; r < 3 && Math.abs(gap) > 1e-3; r++) { v.addScaledVector(n, -Math.max(-h / 2, Math.min(h / 2, gap))); gap = J.sum(v) - lift; } J.gap(v, n);
      spots.set(key(i, j, k), points.length); points.push({ position: v.toArray(), normal: n.toArray(), near: [J.near(v)] }); }
    // four cells round every edge of the grid that goes through the surface
    const far = (a, b) => { const P = points[a].position, Q = points[b].position; return (P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2 + (P[2] - Q[2]) ** 2; };
    for (let c = 0; c < cells.length; c += 3) { const o = [cells[c], cells[c + 1], cells[c + 2]];
      for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, d = (a + 2) % 3, e = [...o]; e[a]++; const g = at(...o) > 0; if (g === at(...e) > 0) continue; const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, t]) => { const r = [...o]; r[b] -= s; r[d] -= t; return spots.get(key(...r)); }); if (q.some((x) => x === undefined)) continue;
        if (g) q.reverse(); if (far(q[0], q[2]) <= far(q[1], q[3])) tris.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); else tris.push([q[0], q[1], q[3]], [q[1], q[2], q[3]]); } }
    return tris.map((t) => t.map((i) => points[i]));
  }
}

// Where a piece has the surface to itself. Long triangles are divided where that ends, by a rule that looks only at the two ends of an edge, so that no gaps open.
// No edge is left longer than its ends are from there, more or less, so that nothing small can stand unseen in the middle of a triangle
// halves: the middles of edges found so far, which the triangle on the other side uses too
function ownPart(J, me, tri, emit, halves) {
  const v = new V(), G = [], alone = (q) => { if (q.alone) return q.alone[0]; v.fromArray(q.position); let g = J.near(v, true); if (J.met.owner !== me) g = -Math.max(0.02, Math.abs(g)); q.alone = [g, J.met.round]; return g; };
  const dist = (a, b) => Math.hypot(a.position[0] - b.position[0], a.position[1] - b.position[1], a.position[2] - b.position[2]), half = (a, b) => { let l = halves.get(a)?.get(b) || halves.get(b)?.get(a); if (l) return l; l = middle(a, b); let of = halves.get(a); if (!of) halves.set(a, of = new Map()); of.set(b, l); return l; }, middle = (a, b) => { const m = mixed(a, b, 0.5); delete m.alone; if (m.normal) { const l = Math.hypot(...m.normal) || 1; m.normal = m.normal.map((x) => x / l); } return m; };
  const edge = (a, b) => { const l = dist(a, b); if (l < 0.45 * J.r) return null; const m = half(a, b), g = alone(m), A = alone(a), B = alone(b); const turns = g > 0 !== A > 0 || g > 0 !== B > 0; return (turns || (g > 0 ? Math.min(g, A, B) < l * 1.1 : Math.max(g, A, B) > -l * 1.1)) && l > 0.6 * m.alone[1] ? m : null; };
  const cut = (a, b, c, deep) => { alone(a); alone(b); alone(c); const x = deep < 12 && edge(a, b), y = deep < 12 && edge(b, c), z = deep < 12 && edge(c, a), d = deep + 1;
    if (x && y && z) { cut(a, x, z, d); cut(x, b, y, d); cut(z, y, c, d); cut(x, y, z, d); } else if (x && y) { cut(x, b, y, d); cut(a, x, y, d); cut(a, y, c, d); } else if (y && z) { cut(y, c, z, d); cut(b, y, z, d); cut(b, z, a, d); } else if (z && x) { cut(z, a, x, d); cut(c, z, x, d); cut(c, x, b, d); }
    else if (x) { cut(a, x, c, d); cut(x, b, c, d); } else if (y) { cut(b, y, a, d); cut(y, c, a, d); } else if (z) { cut(c, z, b, d); cut(z, a, b, d); }
    else { const poly = cutOn([a, b, c], (q) => q.alone[0], (at) => { const g = J.near(at, true); return J.met.owner === me ? g : -1; }); for (let i = 2; i < poly.length; i++) emit([poly[0], poly[i - 1], poly[i]]); } };
  cut(...tri, 0);
}

// Sews the new skin to a piece's own surface. Both end on the same line, but each has its corners in other places along it, and the sky or the
// ground below would show through between them as a row of dots. So each gets the corners of the other as well: then there is nothing between them.
// own, skin: triangles. Changes both lists
const cross3 = (a, b, c) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], u = c[0] - a[0], v = c[1] - a[1], w = c[2] - a[2]; return [y * w - z * v, z * u - x * w, x * v - y * u]; };
const spotKey = (p) => Math.round(p[0] * 2e4) + ',' + Math.round(p[1] * 2e4) + ',' + Math.round(p[2] * 2e4);
function rims(tris, all = true) { const edges = new Map(); tris.forEach((t, n) => { if (!all && !!t[0].rim + !!t[1].rim + !!t[2].rim < 2) return; const k = t.map((q) => spotKey(q.position)); for (let i = 0; i < 3; i++) { const a = k[i], b = k[(i + 1) % 3]; if (a === b) continue; const back = edges.get(b + '|' + a); if (back?.length) { back.pop(); continue; } const e = a + '|' + b; let l = edges.get(e); if (!l) edges.set(e, l = []); l.push({ n, i, a: t[i], b: t[(i + 1) % 3], ka: a, kb: b }); } }); return [...edges.values()].flat(); }
function seam(own, skin) {
  const S = 0.5, f = (v) => Math.floor(v / S), key = (x, y, z) => ((x + 4096) * 8192 + y + 4096) * 8192 + z + 4096, NEAR = 0.12, SNAP = 0.045, d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
  const open = (tris) => rims(tris, false).filter((e) => e.a.rim && e.b.rim), corners = (es) => { const m = new Map(); for (const e of es) { m.set(e.ka, e.a.position); m.set(e.kb, e.b.position); } return m; };
  // corners that all but coincide become one
  const mine = corners(open(own)), grid = new Map(); if (!mine.size) return; for (const p of mine.values()) { const k = key(...p.map(f)); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(p); }
  const moved = new Map(); for (const [k, p] of corners(open(skin))) { let best = null, far = SNAP ** 2; const c = p.map(f); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const q of grid.get(key(c[0] + x, c[1] + y, c[2] + z)) || []) { const d = d2(p, q); if (d < far) { far = d; best = q; } } if (best) moved.set(k, best); }
  for (const t of skin) for (let i = 0; i < 3; i++) if (t[i].rim) { const to = moved.get(spotKey(t[i].position)); if (to) t[i] = { ...t[i], position: to }; }
  const thin = (t) => { const k = t.map((q) => spotKey(q.position)); return k[0] === k[1] || k[1] === k[2] || k[2] === k[0]; }, tidy = (tris) => { let n = 0; for (const t of tris) if (!thin(t)) tris[n++] = t; tris.length = n; }; tidy(skin);
  // every corner goes into the nearest edge of the other side
  const give = (tris, edges, points) => { const cells = new Map(), into = new Map(), ends = new Set(edges.flatMap((e) => [e.ka, e.kb]));
    for (const e of edges) { const P = e.a.position, Q = e.b.position, lo = [0, 1, 2].map((k) => f(Math.min(P[k], Q[k]) - NEAR)), hi = [0, 1, 2].map((k) => f(Math.max(P[k], Q[k]) + NEAR)); for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = key(x, y, z); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(e); } }
    for (const [k, p] of points) { if (ends.has(k)) continue; let best = null, far = NEAR ** 2, at = 0; for (const e of cells.get(key(...p.map(f))) || []) { const P = e.a.position, Q = e.b.position, l = d2(P, Q), t = ((p[0] - P[0]) * (Q[0] - P[0]) + (p[1] - P[1]) * (Q[1] - P[1]) + (p[2] - P[2]) * (Q[2] - P[2])) / l; const c = Math.max(0.001, Math.min(0.999, t)), d = d2(p, P.map((x, i) => x + (Q[i] - x) * c)); if (d < far) { far = d; best = e; at = c; } } if (best) { let l = into.get(best.n); if (!l) into.set(best.n, l = []); l.push({ i: best.i, t: at, p }); } }
    for (const [n, list] of into) { const t = tris[n], ring = []; for (let i = 0; i < 3; i++) { ring.push(t[i]); for (const q of list.filter((q) => q.i === i).sort((a, b) => a.t - b.t)) { const c = mixed(t[i], t[(i + 1) % 3], q.t); c.position = q.p; c.rim = [1]; ring.push(c); } }
      // (from the corner over against it; if there are new ones on more than one side ear by ear, across the shortest way first, and no ear that is flat)
      const [A, B, C] = t.map((q) => q.position), face = cross3(A, B, C), made = [], sides = new Set(list.map((q) => q.i)); if (sides.size === 1) { const o = ring.indexOf(t[([...sides][0] + 2) % 3]); for (let k = 2; k < ring.length; k++) made.push([ring[o], ring[(o + k - 1) % ring.length], ring[(o + k) % ring.length]]); tris[n] = made.pop(); tris.push(...made); continue; }
      while (ring.length > 3) { let best = 0, least = Infinity; for (let i = 0; i < ring.length; i++) { const a = ring[(i + ring.length - 1) % ring.length].position, b = ring[i].position, c = ring[(i + 1) % ring.length].position, x = cross3(a, b, c), area = (x[0] * face[0] + x[1] * face[1] + x[2] * face[2]) / (Math.hypot(...face) || 1), long = d2(a, c), q = long + (area < 0.12 * (d2(a, b) + d2(b, c)) ? 1e6 - area * 1e3 : 0); if (q < least) { least = q; best = i; } } made.push([ring[(best + ring.length - 1) % ring.length], ring[best], ring[(best + 1) % ring.length]]); ring.splice(best, 1); }
      tris[n] = ring; tris.push(...made); } };
  const A = open(own), B = open(skin), a = corners(A), b = corners(B); give(skin, B, a); give(own, A, b);
  // what is still open is a sliver: it is filled
  const left = rims([...own, ...skin], false).filter((e) => e.a.rim && e.b.rim), from = new Map(); for (const e of left) { let l = from.get(e.ka); if (!l) from.set(e.ka, l = []); l.push(e); }
  for (const e of left) { if (e.used) continue; const loop = [e]; e.used = true; for (let c = e; loop.length < 40 && c.kb !== e.ka;) { c = (from.get(c.kb) || []).find((q) => !q.used); if (!c) break; c.used = true; loop.push(c); } if (loop.at(-1).kb !== e.ka || loop.length < 3) continue; for (let i = 2; i < loop.length; i++) skin.push([loop[0].a, loop[i].a, loop[i - 1].a]); }
}

// The editor and play, and every new try at a level, ask for the same planets: each is made once, for as long as its shape is kept
const made = new WeakMap(), NO_LOOKS = new Set([...PULL, 'planetJoin', 'gravityUncoupled', '$motion', '$group', '$lock', '$layer', '$pid', '$tags', '$order']);
export function joinedPlanet(set, model) {
  const key = JSON.stringify([set.lead.id, set.members.map((p) => [p.type, p.scale, Object.entries(p.props || {}).filter(([k]) => !NO_LOOKS.has(k))])]); let of = made.get(set.shape); if (!of) made.set(set.shape, of = new Map());
  let one = of.get(key); if (!one) { if (of.size > 3) of.delete(of.keys().next().value); of.set(key, one = build(set, model)); }
  const copy = one.clone(); copy.traverse((o) => { if (!o.isMesh) return; const g = o.geometry, mine = o.geometry = new THREE.BufferGeometry(); mine.index = g.index; Object.assign(mine.attributes, g.attributes); mine.groups = g.groups; mine.boundingBox = g.boundingBox?.clone() ?? null; mine.boundingSphere = g.boundingSphere?.clone() ?? null; mine.userData = { ...g.userData }; mine.drawRange = { ...g.drawRange }; if (g.isInstancedBufferGeometry) { mine.isInstancedBufferGeometry = true; mine.instanceCount = g.instanceCount; } }); return copy; // (the same corners, but boxes of its own: the editor empties them)
}
function build(set, model) {
  const J = set.shape, own = [], news = [], L = set.lead;
  // (a hill that has settled on another piece has nothing to itself: the new skin goes over all of it)
  set.members.forEach((part, i) => { if (J.members[i].bare) return; const halves = new Map(); for (const t of triangles(model(part), part, set.places[i])) ownPart(J, i, t, (q) => own.push(q), halves); });
  for (const t of skin(J)) { if (t.every((q) => q.near[0] > 0)) continue; const p = cutOn(t, (q) => -q.near[0], (at) => -J.near(at)); for (let i = 2; i < p.length; i++) news.push([p[0], p[i - 1], p[i]]); }
  seam(own, news); for (const t of news) own.push(t); const { pos, nor, idx } = sewn(own), root = new THREE.Group();
  root.add(wholeSkin(geometry(pos, nor, new Float32Array(pos.length / 3 * 2), idx), { id: L.id, props: { ...L.props, grass: set.earth ? [] : undefined } }, scaleOf(L))); root.userData.joinedPlanet = true; return root;
}
// Corners that are the same are kept once
function sewn(tris) { const pos = [], nor = [], idx = [], ids = new Map(), spots = new Map();
  for (const t of tris) { const i = t.map((q) => { const s = spotKey(q.position); let at = spots.get(s); if (!at) spots.set(s, at = q.position); const k = s + ',' + q.normal.map((x) => Math.round(x * 50)).join(); let n = ids.get(k); if (n === undefined) { ids.set(k, n = pos.length / 3); pos.push(...at); nor.push(...q.normal); } return n; }), k = t.map((q) => spotKey(q.position)); if (k[0] !== k[1] && k[1] !== k[2] && k[2] !== k[0]) idx.push(...i); } return { pos, nor, idx }; }
