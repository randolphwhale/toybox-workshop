// The open edges of land as lines, for a style's small models: a moulding that runs round every corner, columns or tassels at even distances.
//   edgesOf(runs, blocks) -> edges      from the `runs` that dress() gets (blocks). landDress() gets such `edges` ready made, for every other shape of land.
//     edge = { points: [{ p: [x, y, z] (on the outer edge, at the top), out: [x, 0, z], s (metres along), lip (height of the cover's underside),
//              drop (metres of open wall below that), deep (how far in there is land to hide things in), over (where Pipes have hollowed it out: a test of whether one opens the wall there), bend (part of a corner) }], closed, long }
//   sweep(B, edge, profile, tint)   a moulding: profile = [[out, up], ...], closed, metres from the edge's own line at the height of the lip's underside, clockwise as
//                                   seen with `out` to the right. foot: heights are measured from the foot of the wall instead. B: a batch (desertKit.js newBatch). Corners are mitred, open ends are shut.
//   places(edge, every, opts)       evenly spaced spots on each side between two corners: [{ p, out, along, lip, drop, w (metres between two), i, n, low, room (the lip's lowest place within w, and the open wall below that), tilt (how steeply it climbs) }]
const round3 = (v) => Math.round(v * 1000) / 1000, key = (p) => p.map(round3).join();

function finish(points, closed) {
  let s = 0; points.forEach((q, i) => { if (i) s += Math.hypot(q.p[0] - points[i - 1].p[0], q.p[1] - points[i - 1].p[1], q.p[2] - points[i - 1].p[2]); q.s = s; });
  return { points, closed, long: s };
}
export function edgesOf(runs, blocks = []) {
  const solid = (x, y, z) => blocks.some((b) => x > b.lo[0] && x < b.hi[0] && y > b.lo[1] && y < b.hi[1] && z > b.lo[2] && z < b.hi[2]);
  const list = runs.filter((r) => r.face === 'top' && r.kind === 'free').map((r) => {
    // seen from above, walk with the open side on the left hand: out = (dz, -dx)
    const dx = Math.sign(r.to[0] - r.from[0]), dz = Math.sign(r.to[2] - r.from[2]), on = r.out[0] * dz - r.out[2] * dx > 0; return on ? { r, a: r.from, b: r.to, ra: r.round[0], rb: r.round[1] } : { r, a: r.to, b: r.from, ra: r.round[1], rb: r.round[0] }; });
  const starts = new Map(); for (const e of list) starts.set(key(e.a), e); const ends = new Set(list.map((e) => key(e.b))), left = new Set(list), out = [];
  const follow = (first) => { const chain = []; let e = first; while (e && left.has(e)) { left.delete(e); chain.push(e); e = starts.get(key(e.b)); } return { chain, closed: e === first && chain.length > 2 }; };
  const all = [...list.filter((e) => !ends.has(key(e.a))), ...list]; for (const first of all) { if (!left.has(first)) continue; const { chain, closed } = follow(first), points = [];
    chain.forEach((e, i) => { const next = chain[i + 1] || (closed ? chain[0] : null), prev = chain[i - 1] || (closed ? chain[chain.length - 1] : null), dir = (q) => { const l = Math.hypot(q.b[0] - q.a[0], q.b[2] - q.a[2]) || 1; return [(q.b[0] - q.a[0]) / l, 0, (q.b[2] - q.a[2]) / l]; }, d = dir(e), len = Math.hypot(e.b[0] - e.a[0], e.b[2] - e.a[2]);
      const turns = (q) => q && Math.abs(dir(q)[0] * d[0] + dir(q)[2] * d[2]) < 0.5, r0 = turns(prev) ? Math.min(e.ra, len * 0.45) : 0, r1 = turns(next) ? Math.min(e.rb, len * 0.45) : 0, put = (p, o, bend) => points.push({ p, out: o, lip: e.r.lip, drop: e.r.drop, bend });
      put([e.a[0] + d[0] * r0, e.a[1], e.a[2] + d[2] * r0], e.r.out, false); put([e.b[0] - d[0] * r1, e.b[1], e.b[2] - d[2] * r1], e.r.out, false);
      if (turns(next)) { const o = next.r.out, f = dir(next), steps = 4, sharp = r1 < 0.02; for (let k = 1; k < (sharp ? 2 : steps); k++) { const t = (sharp ? 0.5 : k / steps) * Math.PI / 2, c = Math.cos(t), z = Math.sin(t), cx = e.b[0] - d[0] * r1 + f[0] * r1, cz = e.b[2] - d[2] * r1 + f[2] * r1; // the corner's own middle
        put([cx - f[0] * r1 * c + d[0] * r1 * z, e.b[1], cz - f[2] * r1 * c + d[2] * r1 * z], [e.r.out[0] * c + o[0] * z, 0, e.r.out[2] * c + o[2] * z], true); } } });
    if (closed) points.push({ ...points[0] });
    // an end that runs into other land goes on in there; one that ends in the open, or at a wall of cover, stops short of it
    else for (const [e, w, f] of [[chain[0], points[0], -1], [chain[chain.length - 1], points[points.length - 1], 1]]) { const l = Math.hypot(e.b[0] - e.a[0], e.b[2] - e.a[2]) || 1, d = [(e.b[0] - e.a[0]) / l * f, (e.b[2] - e.a[2]) / l * f], [ox, , oz] = e.r.out, into = solid(w.p[0] + d[0] * 0.3 - ox * 0.3, e.r.top - 0.02, w.p[2] + d[1] * 0.3 - oz * 0.3) || solid(w.p[0] + d[0] * 0.3 - ox * 0.3, e.r.top + 0.1, w.p[2] + d[1] * 0.3 - oz * 0.3), by = into ? 0.35 : -Math.min(0.24, l / 4); w.p = [w.p[0] + d[0] * by, w.p[1], w.p[2] + d[1] * by]; }
    for (const q of points) { let d = 0; while (d < 1 && solid(q.p[0] - q.out[0] * (d * 2 + 0.4), q.lip - 0.02, q.p[2] - q.out[2] * (d * 2 + 0.4))) d += 0.1; q.deep = d + 0.05; }
    out.push(finish(points.filter((q, i) => !i || key(q.p) !== key(points[i - 1].p) || q.drop !== points[i - 1].drop), closed)); }
  return out;
}
// for gfx/landBuilder.js: from its own rims. each place: { x, y, z, nx, nz, lip, drop, deep } or null where there is no lip
export function edgesFrom(rims) {
  const out = []; for (const rim of rims) { const n = rim.length, gap = rim.findIndex((q) => !q), closed = gap < 0; let run = [];
    const end = () => { if (run.length > 1) { const e = finish(run, closed); if (e.long > 0.3) { mark(e); out.push(e); } } run = []; };
    for (let k = 0; k <= n; k++) { if (!closed && k === n) break; const q = rim[(k + gap + 1 + n) % n]; if (!q) { end(); continue; } const v = { p: [q.x, q.y, q.z], out: [q.nx, 0, q.nz], lip: q.lip, drop: q.drop, deep: q.deep, over: q.over }, last = run[run.length - 1]; if (last && Math.hypot(last.p[0] - v.p[0], last.p[2] - v.p[2]) < 1e-3 && last.out[0] * v.out[0] + last.out[2] * v.out[2] > 0.999) continue; run.push(v); } end(); }
  return out;
}
const mark = (e) => { const P = e.points; P.forEach((q, i) => { const turn = (o) => (o ? Math.acos(Math.min(1, Math.max(-1, q.out[0] * o.out[0] + q.out[2] * o.out[2]))) / Math.max(0.01, Math.abs(q.s - o.s)) : 0), a = turn(P[i - 1]), b = turn(P[i + 1]); q.bend = Math.min(a || b, b || a) > 0.9 && (a > 0.9 || i === 0) && (b > 0.9 || i === P.length - 1); }); };

export function sweep(B, edge, profile, tint, { from = 0, to = edge.long, foot = false } = {}) {
  const P = edge.points.filter((q) => q.s >= from - 1e-6 && q.s <= to + 1e-6), n = P.length, m = profile.length; if (n < 2 || edge.long < 0.05 || P.every((q) => q.drop < 0.25)) return; // (squeezed where the wall runs out)
  const seg = profile.map((a, i) => { const b = profile[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); // the way out of each face of the moulding
  const soft = (i, j) => seg[i][0] * seg[j][0] + seg[i][1] * seg[j][1] > 0.6, normal = (i, j) => { if (!soft(i, j)) return seg[i]; const x = seg[i][0] + seg[j][0], y = seg[i][1] + seg[j][1], l = Math.hypot(x, y); return [x / l, y / l]; };
  const dirs = P.map((q, i) => { const a = P[i - 1] || (edge.closed ? P[n - 2] : null), b = P[i + 1] || (edge.closed ? P[1] : null), d = (u, v) => { const x = v.p[0] - u.p[0], z = v.p[2] - u.p[2], l = Math.hypot(x, z); return l > 1e-4 ? [x / l, z / l] : null; }, e = a && d(a, q), f = b && d(q, b), o = [e, f].filter(Boolean).map(([x, z]) => [z, -x]); if (!o.length) return [q.out[0], q.out[2], 1]; const x = o.reduce((t, v) => t + v[0], 0), z = o.reduce((t, v) => t + v[1], 0), l = Math.hypot(x, z) || 1, k = o.length > 1 ? (x * o[0][0] + z * o[0][1]) / l : 1; return [x / l, z / l, 1 / Math.max(0.5, k)]; });
  const at = (i, [o, u]) => { const q = P[i], [x, z, k] = dirs[i]; o = Math.max(o, -(q.deep ?? 9)); return [q.p[0] + x * o * k, foot ? q.lip + u - q.drop : q.lip + (u < 0 ? u * Math.min(1, Math.max(0.04, q.drop / 0.5)) : u), q.p[2] + z * o * k]; }, vert = (p, nn) => { const c = typeof tint === 'function' ? tint(p) : tint; B.pos.push(...p); B.nor.push(...nn); B.col.push(...c); return B.pos.length / 3 - 1; };
  for (let j = 0; j < m; j++) { const a = profile[j], b = profile[(j + 1) % m], na = normal(j, (j + m - 1) % m), nb = normal(j, (j + 1) % m); let was = null;
    for (let i = 0; i < n; i++) { const [x, z] = dirs[i], now = [vert(at(i, a), [x * na[0], na[1], z * na[0]]), vert(at(i, b), [x * nb[0], nb[1], z * nb[0]])]; if (was) B.idx.push(was[0], now[0], now[1], was[0], now[1], was[1]); was = now; } }
  if (!edge.closed || n < edge.points.length) for (const e of [0, n - 1]) { const [x, z] = dirs[e], k = e ? 1 : -1, nn = [-z * k, 0, x * k], ids = profile.map((v) => vert(at(e, v), nn)); for (let j = 1; j < m - 1; j++) if (e) B.idx.push(ids[0], ids[j + 1], ids[j]); else B.idx.push(ids[0], ids[j], ids[j + 1]); }
}
// opts: margin (metres kept clear at a corner or an end), least (no side shorter than this), max (most spots on the whole edge), corners (a spot in the middle of every corner too)
export function places(edge, every, { margin = 0.3, least = 0.6, max = 160, corners = false } = {}) {
  const out = [], P = edge.points; every = Math.max(every, edge.long / max); const at = (s) => { let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], t = Math.min(1, Math.max(0, (s - a.s) / Math.max(1e-6, b.s - a.s))), mix = (u, v) => u + (v - u) * t, o = [mix(a.out[0], b.out[0]), 0, mix(a.out[2], b.out[2])], l = Math.hypot(...o) || 1; o[0] /= l; o[2] /= l; return { p: a.p.map((v, k) => mix(v, b.p[k])), out: o, along: [-o[2], 0, o[0]], lip: mix(a.lip, b.lip), deep: Math.min(a.deep ?? 9, b.deep ?? 9), drop: Math.min(a.drop, b.drop) === 0 ? 0 : mix(a.drop, b.drop), s }; };
  let from = 0; const cuts = []; for (let i = 1; i < P.length; i++) { const bend = P[i].bend || P[i - 1].bend, sharp = P[i].s - P[i - 1].s < 1e-3; if (bend || sharp) { if (P[i - 1].s > from) cuts.push([from, P[i - 1].s]); from = P[i].s; } } if (edge.long > from) cuts.push([from, edge.long]);
  const whole = edge.closed && cuts.length === 1 && cuts[0][1] - cuts[0][0] > edge.long - 0.01;
  for (const [a, b] of cuts) { const L = b - a - (whole ? 0 : 2 * margin); if (b - a < least) continue; const n = Math.max(1, Math.round(Math.max(0, L) / every)); for (let i = 0; i < n; i++) out.push({ ...at(whole ? a + (i + 0.5) / n * L : a + margin + (n === 1 ? L / 2 : (i + 0.5) / n * L)), w: L / n, i, n }); }
  for (const q of out) { const a = at(Math.max(0, q.s - q.w / 2 + 0.01)), b = at(Math.min(edge.long, q.s + q.w / 2 - 0.01)); q.low = Math.min(a.lip, b.lip, q.lip); q.tilt = Math.abs(a.lip - b.lip) / Math.max(0.1, b.s - a.s); q.room = q.low - Math.max(a.lip - a.drop, b.lip - b.drop, q.lip - q.drop); }
  const open = P.find((q) => q.over)?.over; if (open) for (let i = out.length - 1; i >= 0; i--) { const q = out[i], n = Math.max(2, Math.ceil(q.w / 0.4)); if (Array.from({ length: n + 1 }, (_, k) => (k / n - 0.5) * q.w).some((d) => open({ x: q.p[0] + q.along[0] * d - q.out[0] * 0.2, z: q.p[2] + q.along[2] * d - q.out[2] * 0.2, nx: q.out[0], nz: q.out[2] }))) out.splice(i, 1); } // (nothing stands in front of a way through)
  if (corners) for (let i = 1; i < P.length; i++) if (P[i].bend && !P[i - 1].bend) { let j = i; while (P[j + 1]?.bend) j++; out.push({ ...at((P[i].s + P[j].s) / 2), corner: true, w: 0, i: 0, n: 1 }); }
  return out;
}
