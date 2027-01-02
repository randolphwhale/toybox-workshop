// The model of several pieces joined into one planet (terrain/planetJoins.js). Each piece keeps its own model as far as it has the
// surface to itself. Round the places where two of them meet, a new skin is drawn over the joined shape (play/joinedShape.js), which both
// run into. Ground that is the same grass is one lawn from one piece to the next. Anything else ends where the other piece begins.
//
//   joinedPlanet(set, model) -> Group in the lead's own units    model(part): the piece by itself, in its colours, in its own units
import * as THREE from 'three';
import { terrainGrass } from './terrainBlock.js';
import { geometry, grassSkin, scaleOf } from './planetMesh.js';

// The piece whose model is wanted: one that has settled looks as it does when it is no planet
const modelPart = (set, part) => (set.shape.members[set.members.indexOf(part)]?.bare ? { ...part, props: { ...part.props, planet: false } } : part);
const V = THREE.Vector3, LAP = 0.14, MOST = 45000; // LAP: how far a piece's own skin runs on under the new one, times the radius there
const mixed = (a, b, t) => { const v = {}; for (const k in a) v[k] = a[k].map((x, i) => x + (b[k][i] - x) * t); return v; };
// A polygon cut down to where f is at least 0. f: one value for every corner
function cutTo(poly, f) { const at = poly.map(f); if (at.every((x) => x >= 0)) return poly; const out = [];
  poly.forEach((a, i) => { const j = (i + 1) % poly.length, p = at[i], q = at[j]; if (p >= 0) out.push(a); if (p >= 0 !== q >= 0) out.push(p >= 0 ? mixed(a, poly[j], p / (p - q)) : mixed(poly[j], a, q / (q - p))); }); return out.length > 2 ? out : []; }

// Every triangle of a piece, in metres and in the frame of the joined planet: fn(corners, mesh, material)
function triangles(root, part, place, fn) {
  root.updateMatrixWorld(true); const home = new THREE.Matrix4().makeRotationY(place.turn).setPosition(...place.pos).multiply(new THREE.Matrix4().makeScale(...scaleOf(part))).multiply(root.matrixWorld.clone().invert()), v = new V(), one = new THREE.Matrix4();
  root.traverse((o) => { if (!o.isMesh || o.name === 'grass-blades' || !o.geometry?.attributes?.position) return; const g = o.geometry, I = g.index, n = I ? I.count : g.attributes.position.count, names = Object.keys(g.attributes).filter((k) => !g.attributes[k].isInstancedBufferAttribute && g.attributes[k].itemSize <= 4);
    for (let c = 0; c < (o.isInstancedMesh ? o.count : 1); c++) { const M = home.clone().multiply(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(c, one); M.multiply(one); } const N = new THREE.Matrix3().getNormalMatrix(M), flip = M.determinant() < 0, kept = [];
      const corner = (i) => { if (kept[i]) return kept[i]; const q = {}; for (const k of names) { const a = g.attributes[k]; q[k] = Array.from({ length: a.itemSize }, (_, j) => a.getComponent(i, j)); } v.fromArray(q.position).applyMatrix4(M).toArray(q.position); if (q.normal) v.fromArray(q.normal).applyMatrix3(N).normalize().toArray(q.normal); return (kept[i] = q); };
      for (const s of g.groups.length && Array.isArray(o.material) ? g.groups : [{ start: 0, count: n, materialIndex: 0 }]) { const mat = [].concat(o.material)[s.materialIndex] || [].concat(o.material)[0];
        for (let i = s.start; i + 2 < Math.min(n, s.start + s.count); i += 3) { const t = [0, flip ? 2 : 1, flip ? 1 : 2].map((k) => corner(I ? I.getX(i + k) : i + k)); fn(t, o, mat); } } } });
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
    const spots = new Map(), points = [], n = new V(), v = new V(), tris = [];
    for (let c = 0; c < cells.length; c += 3) { const i = cells[c], j = cells[c + 1], k = cells[c + 2], g = []; for (let q = 0; q < 8; q++) g.push(at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))); if (g.every((x) => x > 0) || g.every((x) => x < 0)) continue;
      v.set(0, 0, 0); let count = 0; for (let a = 0; a < 8; a++) for (const s of [1, 2, 4]) { if (a & s) continue; const b = a | s; if (g[a] > 0 === g[b] > 0) continue; const t = g[a] / (g[a] - g[b]); v.x += (a & 1) + (s === 1 ? t : 0); v.y += (a >> 1 & 1) + (s === 2 ? t : 0); v.z += (a >> 2) + (s === 4 ? t : 0); count++; }
      v.multiplyScalar(1 / count); v.set(lo[0] + (i + v.x) * h, lo[1] + (j + v.y) * h, lo[2] + (k + v.z) * h); let gap = J.gap(v, n) - lift; for (let r = 0; r < 3 && Math.abs(gap) > 1e-3; r++) { v.addScaledVector(n, -Math.max(-h / 2, Math.min(h / 2, gap))); gap = J.sum(v) - lift; } J.gap(v, n);
      spots.set(key(i, j, k), points.length); points.push({ position: v.toArray(), normal: n.toArray(), near: [J.near(v)], own: J.gaps(v) }); }
    // four cells round every edge of the grid that goes through the surface
    const far = (a, b) => { const P = points[a].position, Q = points[b].position; return (P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2 + (P[2] - Q[2]) ** 2; };
    for (let c = 0; c < cells.length; c += 3) { const o = [cells[c], cells[c + 1], cells[c + 2]];
      for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, d = (a + 2) % 3, e = [...o]; e[a]++; const g = at(...o) > 0; if (g === at(...e) > 0) continue; const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, t]) => { const r = [...o]; r[b] -= s; r[d] -= t; return spots.get(key(...r)); }); if (q.some((x) => x === undefined)) continue;
        if (g) q.reverse(); if (far(q[0], q[2]) <= far(q[1], q[3])) tris.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); else tris.push([q[0], q[1], q[3]], [q[1], q[2], q[3]]); } }
    return tris.map((t) => t.map((i) => points[i]));
  }
}

// Where a piece has the surface to itself. Long triangles are divided where that ends, by a rule that looks only at the two ends of an edge, so that no gaps open
function ownPart(J, me, tri, emit) {
  const v = new V(), G = [], alone = (q) => { if (q.alone) return q.alone[0]; v.fromArray(q.position); let g = J.near(v, true) + LAP * J.r; if (J.owner(v) !== me) g = -Math.max(0.02, Math.abs(g)); q.alone = [g]; return g; };
  const dist = (a, b) => Math.hypot(a.position[0] - b.position[0], a.position[1] - b.position[1], a.position[2] - b.position[2]), half = (a, b) => { const m = mixed({ ...a, alone: [0] }, { ...b, alone: [0] }, 0.5); delete m.alone; if (m.normal) { const l = Math.hypot(...m.normal) || 1; m.normal = m.normal.map((x) => x / l); } return m; };
  const edge = (a, b) => { const l = dist(a, b); if (l < 0.45 * J.r) return null; const m = half(a, b), g = alone(m), A = alone(a), B = alone(b); return (g > 0 !== A > 0 || g > 0 !== B > 0 || Math.min(Math.abs(g), Math.abs(A), Math.abs(B)) < l * 1.6) && (l > 0.45 * (J.round(v.fromArray(m.position)))) ? m : null; };
  const cut = (a, b, c, deep) => { alone(a); alone(b); alone(c); const x = deep < 12 && edge(a, b), y = deep < 12 && edge(b, c), z = deep < 12 && edge(c, a), d = deep + 1;
    if (x && y && z) { cut(a, x, z, d); cut(x, b, y, d); cut(z, y, c, d); cut(x, y, z, d); } else if (x && y) { cut(x, b, y, d); cut(a, x, y, d); cut(a, y, c, d); } else if (y && z) { cut(y, c, z, d); cut(b, y, z, d); cut(b, z, a, d); } else if (z && x) { cut(z, a, x, d); cut(c, z, x, d); cut(c, x, b, d); }
    else if (x) { cut(a, x, c, d); cut(x, b, c, d); } else if (y) { cut(b, y, a, d); cut(y, c, a, d); } else if (z) { cut(c, z, b, d); cut(z, a, b, d); }
    else { const long = Math.max(dist(a, b), dist(b, c), dist(c, a)); if (long > J.r && deep < 12 && a.alone[0] > 0 === b.alone[0] > 0 && a.alone[0] > 0 === c.alone[0] > 0) { const m = mixed(half(a, b), { ...c }, 1 / 3); delete m.alone; if (alone(m) > 0 !== a.alone[0] > 0 || Math.abs(m.alone[0]) < long * 0.9) { cut(a, b, m, d); cut(b, c, m, d); cut(c, a, m, d); return; } } // (something small stands in the middle of it)
      const poly = cutTo([a, b, c], (q) => q.alone[0]); const low = poly.map((q) => { const under = q.normal ? Math.min(0.04, (LAP * J.r - q.alone[0]) * 0.25) : 0; return under > 0 ? { ...q, position: q.position.map((x, i) => x - q.normal[i] * under) } : q; }); // (out of sight below the new skin)
      for (let i = 2; i < low.length; i++) emit([low[0], low[i - 1], low[i]]); } };
  cut(...tri, 0);
}

// The nearest of a piece's own triangles: the new skin takes its paint from there
function paints(list) {
  const S = 1.2, grid = new Map(), key = (x, y, z) => ((x + 512) * 1024 + y + 512) * 1024 + z + 512, f = (v) => Math.floor(v / S), T = new THREE.Triangle(), hit = new V(), n = new V(), at = new V();
  for (const t of list) { const P = t.at.map((q) => q.position), lo = [0, 1, 2].map((k) => f(Math.min(...P.map((q) => q[k])))), hi = [0, 1, 2].map((k) => f(Math.max(...P.map((q) => q[k])))); t.flat = new THREE.Triangle(...P.map((q) => new V(...q))); if (t.flat.getArea() < 1e-8) continue; t.up = t.flat.getNormal(new V()); t.seen = 0; for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = key(x, y, z); let c = grid.get(k); if (!c) grid.set(k, c = []); c.push(t); } }
  let mark = 0;
  const paint = (tri, like = null) => { mark++; at.set(0, 0, 0); n.set(0, 0, 0); for (const q of tri) { at.x += q.position[0] / 3; at.y += q.position[1] / 3; at.z += q.position[2] / 3; n.x += q.normal[0]; n.y += q.normal[1]; n.z += q.normal[2]; } n.normalize(); let best = null, far = Infinity; const c = [f(at.x), f(at.y), f(at.z)];
    for (let r = 0; r < 9 && !(best && far < ((r - 1) * S) ** 2); r++) for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) { if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) !== r) continue; for (const t of grid.get(key(c[0] + x, c[1] + y, c[2] + z)) || []) { if (t.seen === mark || like && !alike(like, t)) continue; t.seen = mark; t.flat.closestPointToPoint(at, hit); const out = (hit.x - at.x) * n.x + (hit.y - at.y) * n.y + (hit.z - at.z) * n.z, far2 = hit.distanceToSquared(at), d = (out > -0.005 && out < 0.06 ? far2 - out * out - out * 0.01 : far2) + (1 - t.up.dot(n)) * 0.06 + (t.up.dot(n) < -0.2 ? 1 : 0); /* (icing lies a little above the dough, and is what shows) */ if (d < far) { far = d; best = t; } } }
    paint.far = Math.sqrt(Math.max(0, far)); return best; }; return paint;
}
const bary = new V(), spot = new V();
function painted(q, t) { // what the corner q would look like if the triangle t went on that far
  t.flat.getBarycoord(spot.fromArray(q.position), bary); if (!Number.isFinite(bary.x)) bary.set(1, 0, 0); const w = [bary.x, bary.y, bary.z], [a, b, c] = t.at, out = { position: q.position, normal: q.normal }; // (and nothing else of q)
  for (const k in a) if (!out[k] && k !== 'alone') out[k] = a[k].map((x, i) => { const v = x * w[0] + b[k][i] * w[1] + c[k][i] * w[2]; return k === 'color' ? Math.max(Math.min(x, b[k][i], c[k][i]), Math.min(Math.max(x, b[k][i], c[k][i]), v)) : v; });
  if (out.tbN) out.tbN = a.tbN; return out;
}

export function joinedPlanet(set, model) {
  const J = set.shape, root = new THREE.Group(), scale = scaleOf(set.lead), lawns = new Map(), rest = new Map(), kinds = [];
  const into = (o, mat, tri) => { const names = Object.keys(tri[0]).filter((k) => k !== 'alone' && k !== 'near' && k !== 'own').sort(), key = mat.uuid + names.join() + o.castShadow + o.receiveShadow + o.renderOrder; let b = rest.get(key); if (!b) rest.set(key, b = { mat, like: o, names, tris: [] }); b.tris.push(tri); };
  set.members.forEach((part, i) => {
    const m = model(modelPart(set, part)), palette = part.props?.$look?.palette, grass = terrainGrass(palette), all = []; triangles(m, part, set.places[i], (at, o, mat) => all.push({ at, o, mat }));
    if (all.length && all.every((t) => t.mat === grass.wrapped() || t.mat === grass.ball())) { // one lawn with the others of its colour
      const key = palette?.grass ? JSON.stringify(palette.grass) : ''; let L = lawns.get(key); if (!L) lawns.set(key, L = { kind: kinds.length, palette, tris: [] }), kinds.push({ lawn: L, of: [] }); kinds[L.kind].of.push(i);
      for (const t of all) ownPart(J, i, t.at.map(({ position, normal }) => ({ position, normal })), (q) => L.tris.push(q));
    } else { kinds.push({ of: [i], paint: paints(all.filter((t) => t.o.name !== 'sprinkles')) }); const loose = new Map(), at = new V(); for (const t of all) { const of = t.o.userData.spots?.length; if (!of) { ownPart(J, i, t.at.map((q) => ({ ...q })), (q) => into(t.o, t.mat, q)); continue; } if (!loose.has(t.o)) loose.set(t.o, []); loose.get(t.o).push(t); }
      // sprinkles are there whole or not at all
      for (const [o, list] of loose) { const each = list.length / o.userData.spots.length; for (let a = 0; a < list.length; a += each) { const one = list.slice(a, a + each), clear = one.every((t) => t.at.every((q) => { at.fromArray(q.position); return J.near(at) > 0.02 && J.owner(at) === i; })); if (clear) for (const t of one) into(o, t.mat, t.at); } } }
  });
  const nearest = (q, k) => Math.min(...kinds[k].of.map((i) => q.own[i]));
  for (const tri of skin(J)) { if (tri.every((q) => q.near[0] > 0)) continue; const poly = cutTo(tri, (q) => -q.near[0]); if (!poly.length) continue;
    for (let k = 0; k < kinds.length; k++) { let p = poly; for (let o = 0; o < kinds.length && p.length; o++) if (o !== k) p = cutTo(p, (q) => nearest(q, o) - nearest(q, k)); if (p.length < 3) continue;
      for (let i = 2; i < p.length; i++) { const t = [p[0], p[i - 1], p[i]]; if (kinds[k].lawn) { kinds[k].lawn.tris.push(t); continue; } coat(t, kinds[k].paint, (own, c) => into(own.o, own.mat, c.map((q) => painted(q, own)))); } } }
  for (const L of lawns.values()) { const { pos, nor, idx } = sewn(L.tris); if (!idx.length) continue; root.add(grassSkin(geometry(pos, nor, new Float32Array(pos.length / 3 * 2), idx), { id: set.lead.id, props: { $look: { palette: L.palette } } }, scale)); }
  for (const { mat, like, names, tris } of rest.values()) { const g = new THREE.BufferGeometry(); g.userData = { ...like.geometry.userData, worldUV: true }; delete g.userData.shared;
    for (const k of names) { const w = tris[0][0][k].length, a = new Float32Array(tris.length * 3 * w); let i = 0; for (const t of tris) for (const q of t) { let v = q[k]; if (k === 'position') v = v.map((x, j) => x / scale[j]); else if (k === 'normal') { v = v.map((x, j) => x * scale[j]); const l = Math.hypot(...v) || 1; v = v.map((x) => x / l); } a.set(v, i); i += w; } g.setAttribute(k, new THREE.BufferAttribute(a, w)); }
    g.computeBoundingBox(); g.computeBoundingSphere(); const mesh = new THREE.Mesh(g, mat); mesh.castShadow = like.castShadow; mesh.receiveShadow = like.receiveShadow; mesh.renderOrder = like.renderOrder; root.add(mesh); }
  root.userData.joinedPlanet = true; return root;
}
// A triangle of the new skin that lies across the edge of two paints is divided, and then cut along it, so that the edge is as clean as on the piece
const hue = (t) => t.hue ||= [0, 1, 2].map((i) => (t.at[0].color ? t.at.reduce((x, q) => x + q.color[i] / 3, 0) : 0)), alike = (a, b) => a === b || a.mat === b.mat && a.o === b.o && hue(a).every((x, i) => Math.abs(x - hue(b)[i]) < 0.12);
function coat(tri, paint, emit, deep = 0) {
  const whole = paint(tri); if (!whole) return; const own = tri.map((q) => paint([q, q, q]) || whole), other = own.find((t) => !alike(whole, t)); if (!other) { emit(whole, tri); return; }
  if (!deep) emit(whole, tri.map((q) => ({ ...q, position: q.position.map((v, i) => v - 0.015 * q.normal[i]) }))); // (a lining, so that no speck of sky shows between the small ones)
  const [a, b, c] = tri; if (deep < 2) { const x = mixed(a, b, 0.5), y = mixed(b, c, 0.5), z = mixed(c, a, 0.5); for (const t of [[a, x, z], [x, b, y], [z, y, c], [x, y, z]]) coat(t, paint, emit, deep + 1); return; }
  const all = [whole]; for (const t of own) if (!all.some((x) => alike(x, t))) all.push(t);
  const far = new Map(tri.map((q) => [q, all.map((t) => { paint([q, q, q], t); return Math.min(9, paint.far); })]));
  all.forEach((t, k) => { let p = tri.map((q) => ({ ...q, far: far.get(q) })); all.forEach((_, o) => { if (o !== k && p.length) p = cutTo(p, (q) => q.far[o] - q.far[k]); }); for (let i = 2; i < p.length; i++) emit(t, [p[0], p[i - 1], p[i]]); });
}
// Corners that are the same are kept once
function sewn(tris) { const pos = [], nor = [], idx = [], ids = new Map(), r = (x) => Math.round(x * 5e3);
  for (const t of tris) { const i = t.map((q) => { const k = r(q.position[0]) + ',' + r(q.position[1]) + ',' + r(q.position[2]) + ',' + q.normal.map((x) => Math.round(x * 50)).join(); let n = ids.get(k); if (n === undefined) { ids.set(k, n = pos.length / 3); pos.push(...q.position); nor.push(...q.normal); } return n; }); if (i[0] !== i[1] && i[1] !== i[2] && i[2] !== i[0]) idx.push(...i); } return { pos, nor, idx }; }
