// Playing on an Auto-Run path (vw_run): he runs along the line by himself, and the player steers, jumps, slides and spins.
// The view stays the ordinary 3D one (so gravity's own camera goes on working); this keeps its yaw behind him.
//   createRunPlay(V, ctx, BP) -> { hold, ways, track(p, fresh, dt), wish(p, w, move), constrain(p), moves(local...), camera(p, dt), lookBy(q, old), ... }
//
// hold = { path, s: metres along, side: metres to the right of the line, F: the way he runs and U: his up (both in the world), v: his speed,
//          t: seconds he has run without dying, ... }
// The way he runs is a direction in the world, not a place on the line: when gravity turns it is carried over with his up, so a wall ahead
// that becomes the floor sends him up it, a flip leaves him running the same way along the ceiling, and a planet is run round. Wherever the
// ground lies along the line again, the line leads him.
import * as THREE from 'three';
import { RUN_OFF } from '../../play/player/moveset.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), TAU = Math.PI * 2, wrap = (a) => a - TAU * Math.round(a / TAU);
const Y = new THREE.Vector3(0, 1, 0), ID = new THREE.Quaternion();
const GRIP = 60, AIR = 42;      // m/s2: how fast he takes up a push to the side, on the ground and in the air
const PICKUP = 16;              // m/s2: how fast he gets up to speed
const SLIDE = 0.5;              // s: the shortest slide, however short the tap
const DROP = 17;                // m/s: crouch in the air
const AHEAD = 1.5;              // s before a fork that its arrows show
const JUMPED = 6;               // m moved in one substep that mean he was carried, not run
const KEEP = 3.2;              // m in front of him that are always drawn; nearer to the camera a piece fades out of the way
const LET = new Set(['hurt', 'bonk', 'pound', 'poundLand', 'slopeslide', 'getup', 'dead']); // what has him runs its course

export function createRunPlay(V, ctx, BP) {
  const R = { hold: null, ways: null, slowed: 1, said: null }, last = new THREE.Vector3(), q = {}, c = {};
  let known = false, base = 0, hint = 0, gone = null;
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _h = new THREE.Vector3(), _r = new THREE.Vector3(), _q = new THREE.Quaternion(), _w = new THREE.Vector3();
  const f0 = new THREE.Vector3(), r0 = new THREE.Vector3(); // ahead and right in his own frame
  const half = (path) => path.width / 2;
  const headingAt = (h) => h.path.band.heading(h.s);

  // ---------------------------------------------------------------- on or off
  // his feet are on (or just over) this path's ground at s; where it has none there, near the height of the line itself
  const near = (path, s, y) => { const d = BP.under(path, s, y); return d < 30 ? d < 3 : Math.abs(y - path.pos.y) < 5; };
  const begin = (path, s, p) => {
    const a = path.band.heading(s), F = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), U = Y.clone().applyQuaternion(p.gravityFrame?.q || ID);
    const h = { path, s, side: 0, F, U, turn: 0, again: true, v: 0, vx: 0, set: 0, free: true, t: 0, far: 0, x: 0, px: 0, tapX: 0, tapT: 9, lane: 0, u: 0, sg: 1, wall: false, anchor: 0, slide: 0, drop: false, over: 0, bring: 0, dt: 1 / 60, orbit: false, lost: 0 };
    if (F.addScaledVector(U, -F.dot(U)).length() < 0.3) F.copy(U.y > 0 ? Y : Y).addScaledVector(U, -U.y); F.normalize();
    return h;
  };
  const laneNear = (path, u) => clamp(Math.round(u / (path.width / path.lanes) + (path.lanes - 1) / 2), 0, path.lanes - 1);
  const laneAt = (path, i) => (i - (path.lanes - 1) / 2) * (path.width / path.lanes);
  const settle = (h, p) => { const n = h.path.band.nearest(p.pos.x, p.pos.z, h.s, 4); h.s = n.s; h.side = n.side; h.u = n.side; h.lane = laneNear(h.path, n.side); };

  const busy = (p) => p.dead || p.mounted || ctx.world?.pipes?.ride || ctx.worldRef?.pipes?.ride || ctx.battle?.active || ctx.worldRef?.borrow?.host;
  R.drop = () => { R.hold = null; R.ways = null; };
  // fresh: he has just been put here (start, checkpoint), so anywhere along a path will do. Otherwise he comes in by its start, or lands
  // back on the ground of the one he was thrown from.
  R.track = (p, fresh, dt) => {
    const carried = !known || last.distanceToSquared(p.pos) > JUMPED * JUMPED; known = true; last.copy(p.pos);
    if (!V.runs.length) return null;
    if (R.hold && (!R.hold.path.enabled || p.mounted)) R.drop();
    if (fresh) { R.drop(); gone = null; }
    if (busy(p) || (p.held && !fresh)) return R.hold;
    if (fresh || (carried && !R.hold) || (carried && R.hold)) {
      const was = R.hold; let best = null, d = Infinity;
      for (const path of V.runs) if (path.enabled) for (const n of path.band.strands(p.pos.x, p.pos.z, half(path) + 0.6)) {
        if (!path.band.closed && (n.s < -0.5 || n.s > path.band.length - 0.5)) continue;
        const v = BP.under(path, n.s, p.pos.y), m = (v < 30 ? v : Math.abs(p.pos.y - path.pos.y) < 5 ? 3 : 40) + Math.abs(n.side) * 0.2; if (m < d && m < 12) { d = m; best = { path, s: n.s }; }
      }
      if (best) { const h = R.hold = begin(best.path, Math.max(0, best.s), p); settle(h, p); if (was && !fresh) { h.t = was.t; h.v = was.v; } else { p.yaw = localYaw(h, p); if ('facing' in p) p.facing = p.yaw; } h.cut = true; }
      else if (was) R.drop();
      if (R.hold) return R.hold;
    }
    const h = R.hold; if (h) { follow(h, p, dt); return R.hold; }
    for (const path of V.runs) if (path.enabled) {
      const band = path.band, n = band.nearest(p.pos.x, p.pos.z), a = band.heading(n.s), go = p.vel.x * Math.sin(a) + p.vel.z * Math.cos(a);
      if (Math.abs(n.side) > half(path) + 0.4 || p.gravityFrame?.orbit) continue;
      const back = gone?.path === path && p.grounded && n.s > -0.5 && BP.under(path, n.s, p.pos.y) < 0.6 && n.s < band.length - 2;
      if (!back && !(!band.closed && n.s > 0 && n.s < 3 && go > 0.3 && near(path, n.s, p.pos.y))) continue;
      const nh = R.hold = begin(path, n.s, p); nh.s = n.s; settle(nh, p); nh.v = Math.max(0, go); if (gone?.path === path) nh.t = gone.t; nh.first = true; gone = null; return nh;
    }
    return null;
  };
  function follow(h, p, dt) {
    const { path } = h, band = path.band, was = h.s, n = band.nearest(p.pos.x, p.pos.z, h.s, 3 + h.v * 0.1);
    h.s = n.s; h.side = n.side; h.dt = dt; h.tapT += dt; if (h.bring > 0) h.bring -= dt;
    if (!p.held && !ctx.paused && !ctx.cutscene) { h.t += dt; h.far += Math.max(0, band.delta(was, h.s)); }
    const flat = h.U.y > 0.9 && !h.orbit;
    // stood for a while on something far below or beside its ground: it has lost him, and he can walk
    const off = flat && p.grounded && ((Math.abs(n.side) > half(path) + 5) || (BP.under(path, h.s, p.pos.y) < 30 ? p.pos.y < topAt(path, h.s, p.pos.y) - 4 : p.pos.y < path.pos.y - 25));
    h.lost = off ? h.lost + dt : 0; if (h.lost > 0.25) { gone = { path, t: h.t }; R.drop(); return; }
    // ---- forks, and the end of the line
    const links = linksOf(path); let ahead = null;
    for (const k of links) { const d = band.delta(h.s, k.s); if (d > 0 && d < Math.max(5, h.v * AHEAD) && (!ahead || d < ahead.d)) ahead = { d, s: k.s }; }
    const group = ahead && options(h, ahead.s); R.ways = group && path.choose && group.length > 1 ? sides(h, group) : null;
    for (const k of links) if (band.delta(was, k.s) >= 0 && band.delta(k.s, h.s) > 0 && Math.abs(band.delta(was, h.s)) < 4) { take(h, pick(h, options(h, k.s)), p); return; }
    if (!band.closed && h.s > band.length - 0.05) { const g = options(h, band.length), to = g && pick(h, g); if (to && to.path !== path) take(h, to, p); else { gone = null; R.drop(); } }
  }
  const topAt = (path, s, y) => { let b = null; for (const f of BP.landsOf(path)) { const t = f(s); if (t != null && (b == null || Math.abs(t - y) < Math.abs(b - y))) b = t; } return b ?? path.pos.y; };

  // ---------------------------------------------------------------- where one path leads into others
  // Another path that starts on this one (or where it ends) is a way he can take there; this one ending on the middle of another joins it.
  const linked = new Map();
  function linksOf(path) {
    let L = linked.get(path); if (L) return L; linked.set(path, L = []);
    const A = path.band, reach = Math.max(2.5, half(path));
    const level = (B, sB, s) => { const ya = topAt(path, s, B.pos.y), yb = topAt(B, sB, ya); return Math.abs(ya - yb) < 3; };
    for (const B of V.runs) if (B !== path) {
      if (!B.band.closed) { const o = B.band.pos(0, 0, {}), n = A.nearest(o.x, o.z), s = clamp(n.s, 0, A.length); if (n.dist < reach && Math.abs(n.s - s) < reach && s > 1 && level(B, 0, s)) add(s, B, 0); }
    }
    if (!A.closed && !L.some((k) => k.s > A.length - 3)) for (const B of V.runs) if (B !== path) {
      const o = A.pos(A.length, 0, {}), n = B.band.nearest(o.x, o.z); if (n.dist < reach && n.s > 0.5 && (B.band.closed || n.s < B.band.length - 1) && level(B, n.s, A.length)) add(A.length, B, n.s);
    }
    function add(s, to, at) { const by = wrap(to.band.heading(at) - A.heading(s)); if (Math.abs(by) < 2) L.push({ s: s > A.length - 3 && !A.closed ? A.length : s, to, at, by }); }
    return L;
  }
  function options(h, s) {
    const { path } = h, band = path.band, out = [];
    for (const k of linksOf(path)) if (k.to.enabled && Math.abs(band.delta(k.s, s)) < 2) out.push({ path: k.to, s: k.at, by: k.by });
    if (!out.length) return null;
    if (band.closed || s < band.length - 2) out.push({ path, s, by: 0, on: true });
    return out.sort((a, b) => b.by - a.by); // left to right: turning left is a growing heading
  }
  const straightest = (g) => g.reduce((a, b) => (Math.abs(b.by) < Math.abs(a.by) - 1e-3 ? b : a));
  const sides = (h, g) => { const m = straightest(g), i = g.indexOf(m), left = i > 0, right = i < g.length - 1, up = h.sg < 0; return { left: up ? right : left, right: up ? left : right }; };
  // the side he holds, or pressed a moment ago, or has already moved over to. Asking for neither: straight on
  function pick(h, g) {
    const m = straightest(g); if (g.length < 2 || !h.path.choose) return m;
    const want = (Math.abs(h.x) > 0.3 ? Math.sign(h.x) : h.tapT < 0.6 ? h.tapX : Math.abs(h.u) > half(h.path) * 0.45 ? Math.sign(h.u) : 0) * h.sg; if (!want) return m;
    return g[clamp(g.indexOf(m) + want, 0, g.length - 1)];
  }
  function take(h, to, p) {
    if (to.path === h.path) return;
    h.path = to.path; h.s = to.s; h.far = 0; h.again = true; h.bring = 1.2; const n = to.path.band.nearest(p.pos.x, p.pos.z, to.s, 6); h.s = Math.max(n.s, 0); h.side = n.side; h.u = n.side * h.sg; h.lane = laneNear(h.path, h.u); R.taken = (R.taken || 0) + 1;
  }

  // ---------------------------------------------------------------- which way, and how fast
  // Carry the way he runs over to the up he has now, then let the line lead it
  function aim(h, qn, dt, orbit) {
    const up = _b.copy(Y).applyQuaternion(qn), d = h.U.dot(up);
    if (d < 0.99999) {
      if (d > -0.95) h.F.applyQuaternion(_q.setFromUnitVectors(h.U, up)); // a full flip: he goes on the same way
      h.U.copy(up); h.again = true;
    }
    h.F.addScaledVector(up, -h.F.dot(up)); const a = headingAt(h); _h.set(Math.sin(a), 0, Math.cos(a));
    const lies = _h.dot(up), far = Math.abs(lies);
    if (h.F.lengthSq() < 0.01) h.F.copy(_h).addScaledVector(up, -lies); h.F.normalize();
    if (far < 0.6) {
      _h.addScaledVector(up, -lies).normalize(); if (orbit && h.F.dot(_h) < 0) _h.negate(); // the far side of a planet is run the other way
      let e = h.turn; if (h.again || orbit) e = Math.atan2(_a.crossVectors(_h, h.F).dot(up), _h.dot(h.F));
      e *= Math.exp(-dt / (orbit ? 0.5 : 0.14)); if (Math.abs(e) < 1e-4) e = 0; h.turn = e; h.again = false;
      h.F.copy(_h); if (e) h.F.applyQuaternion(_q.setFromAxisAngle(up, e));
    } else h.again = true;
    h.orbit = !!orbit;
  }
  // side to side: metres to his right of the middle, on the ground, a ceiling (where right is the other way) or a wall
  function across(h, pos) {
    _r.crossVectors(h.F, h.U); const a = headingAt(h), sx = -Math.cos(a), sz = Math.sin(a), k = _r.x * sx + _r.z * sz;
    if (h.orbit) { h.u = 0; h.wall = false; return; }
    if (Math.abs(_r.y) > 0.6) { const v = pos.dot(_r); if (!h.wall) { h.wall = true; h.anchor = v - h.u; } h.u = v - h.anchor; return; }
    h.wall = false; const sg = k < 0 ? -1 : 1; if (sg !== h.sg) { h.sg = sg; h.lane = h.path.lanes - 1 - h.lane; } h.u = h.side * sg;
  }
  R.target = (h) => { // how fast he should be going
    const P = h.path; let v = P.speed;
    if (P.faster === 'path') v += (P.top - P.speed) * clamp(h.path.band.closed ? h.far / P.band.length : h.s / P.band.length, 0, 1);
    else if (P.faster === 'time') { const d = P.top - P.speed; v += Math.sign(d) * Math.min(Math.abs(d), h.t * P.gain); }
    return clamp((R.said ?? v) * R.slowed, 1, 40);
  };
  const live = (p) => { const h = R.hold; return h && !p.dead && !p.held && !p.mounted && !ctx.cutscene ? h : null; };
  const framed = (h, p) => { const inv = p.gravityFrame?.inv || ID; f0.copy(h.F).applyQuaternion(inv).setY(0).normalize(); r0.set(-f0.z, 0, f0.x); };
  function localYaw(h, p) { framed(h, p); return Math.atan2(f0.x, f0.z); }

  // what his body is asked to do: run ahead, leaning the way he is steered (called in his own frame, before he moves)
  R.wish = (p, w, move) => {
    const h = live(p); if (!h) return w;
    const g = p.gravityFrame; aim(h, g?.q || ID, h.done === ctx.tick ? 0 : h.dt, g?.orbit); h.done = ctx.tick; framed(h, p);
    h.x = ctx.paused ? 0 : clamp(+move.x || 0, -1, 1); const k = p.stateClass === 'swim' ? h.x : clamp((h.vx || 0) / Math.max(6, h.v), -0.8, 0.8);
    w.x = f0.x + r0.x * k; w.z = f0.z + r0.z * k; const l = Math.hypot(w.x, w.z); w.x /= l; w.z /= l; w.mag = 1; return w;
  };
  // and what his feet do: exactly the speed of the path, and exactly as far to the side as he is steered (his own frame, just before the sweep)
  R.constrain = (p) => {
    const h = live(p); if (!h || ctx.paused) return; const { path } = h, dt = h.dt, v = p.vel, st = p.state, cls = p.stateClass;
    if (p.stunned || LET.has(st) || (cls !== 'ground' && cls !== 'air') || (st === 'launched' && p.controlLock > 0)) { h.vx = 0; h.free = true; if (st === 'hurt' || st === 'bonk' || p.stunned) h.v = 0; return; }
    framed(h, p); _w.copy(p.pos); if (p.gravityFrame) _w.applyQuaternion(p.gravityFrame.q); across(h, _w);
    let fs = v.x * f0.x + v.z * f0.z;
    // ran into something: what stopped him last step stands square across his way
    h.sprung = Math.max(0, (h.sprung || 0) - dt); const stopped = !h.free && !h.sprung && h.set > 4.5 && p.wallT < 0.02 && fs < h.set * 0.4 && p.wallN.x * f0.x + p.wallN.z * f0.z < -0.65;
    if (stopped && p.wallC?.owner?.runInto?.(p)) { h.sprung = 0.3; return; } // a spring: up he goes, and on
    if (stopped) { crash(h, p); return; }
    if (h.free) { h.free = false; h.v = clamp(fs, 0, R.target(h)); h.over = Math.max(0, fs - R.target(h)); h.vx = v.x * r0.x + v.z * r0.z; }
    else if (fs > h.set + 1.5) h.over = Math.max(h.over, fs - h.v); // something pushed him on
    else if (h.set > 1 && fs < h.set * 0.5) { h.v = Math.max(1.2, fs); h.over = 0; }
    const to = R.target(h); h.v = h.v < to ? Math.min(to, h.v + PICKUP * dt) : Math.max(to, h.v - PICKUP * dt); h.over = Math.max(0, h.over - 9 * dt);
    // ---- to the side
    const lim = Math.max(0.2, half(path) - (p.radius || 0.4)), quick = Math.max(7, h.v * 0.62), take = (p.grounded ? GRIP : AIR) * dt; let to2 = h.x * quick;
    if (path.lanes > 1 && !h.orbit) {
      const goal = laneAt(path, h.lane), most = Math.max(9, (path.width / path.lanes) / 0.17); h.vx = clamp((goal - h.u) * 13, -most, most);
    } else {
      if ((path.keep || h.bring > 0) && !h.orbit) { const out = Math.abs(h.u) - lim; if (out > 0) { const by = -Math.sign(h.u) * Math.min(9, out * 9); to2 = to2 * by > 0 ? Math.sign(by) * Math.max(Math.abs(by), Math.abs(to2)) : by; } else if (path.keep && to2 * h.u > 0) to2 = Math.sign(to2) * Math.min(Math.abs(to2), -out * 14); }
      h.vx += clamp(to2 - h.vx, -take, take);
    }
    h.set = h.v + h.over; v.x = f0.x * h.set + r0.x * h.vx; v.z = f0.z * h.set + r0.z * h.vx; p.airBase.set(0, 0, 0);
    // ---- crouch in the air: straight down, and into a slide
    if (h.drop) { if (p.grounded || cls !== 'air') h.drop = false; else v.y = Math.min(v.y, -DROP); }
  };
  function crash(h, p) {
    h.set = 0; h.v = 0; h.over = 0; h.vx = 0; h.slide = 0; h.free = true; R.crashes = (R.crashes || 0) + 1;
    if (h.path.crash === 'die') { p.kill('crash'); return; }
    if (h.path.crash === 'hurt' && p.hurt(1, { from: p.pos.clone().add(f0), reason: 'crash' })) return;
    if (p.dead) return; p._bonk(-h.set);
  }
  // keys, before anything reads them (world phase): lanes go one press at a time, and a tapped crouch still slides a good way
  R.keys = (p, dt) => {
    const h = live(p), inp = ctx.input; if (!h || !inp || ctx.paused) { if (h) h.px = 0; return; }
    const x = +inp.move?.x || 0, tap = +inp.moveTap?.x || 0, was = h.px || 0; h.px = Math.abs(x) > 0.5 ? Math.sign(x) : 0;
    const go = tap ? Math.sign(tap) : h.px && h.px !== was ? h.px : 0; if (go) { h.tapX = go; h.tapT = 0; if (h.path.lanes > 1) h.lane = clamp(h.lane + go, 0, h.path.lanes - 1); }
    const k = inp.crouch; if (!k) return;
    if (k.pressed && !LET.has(p.state)) { if (p.grounded) h.slide = SLIDE; else if (p.stateClass === 'air' && !p.moveEnabled('groundPound')) { h.drop = true; h.slide = SLIDE; } }
    if (h.slide > 0) { if (inp.jump?.pressed) h.slide = 0; else if (p.grounded) h.slide -= dt; if (h.slide > 0 && p.grounded) k.held = true; }
  };

  // ---------------------------------------------------------------- what he may do, and his numbers
  R.moves = (moves, chains, sizes) => {
    const own = R.hold?.path.part?.props; if (!own) return;
    for (const k in own.$moves) if (typeof own.$moves[k] === 'boolean') moves[k] ??= own.$moves[k];
    for (const k in own.$chains) if (typeof own.$chains[k] === 'boolean') chains[k] ??= own.$chains[k];
    for (const k in own.$jumps) sizes[k] ??= own.$jumps[k];
    for (const k of RUN_OFF) moves[k] ??= false;
  };
  R.tune = (t) => {
    base ||= t.runSpeed || 8.5; const h = R.hold; if (!h) return;
    R.slowed = clamp((t.runSpeed || base) / base, 0.4, 2); // a powerup or a spell that makes him faster or slower
    t.runSpeed = t.sprintSpeed = Math.max(1, h.v); t.skidEntrySpeed = 1e3; t.crouchSlideDecel = 0; t.turnRate = Math.max(t.turnRate || 0, 16);
  };

  // ---------------------------------------------------------------- the camera: behind him, looking a little into the coming bend
  const rigOf = () => ctx.camera?.rig || null;
  R.camera = (p, dt) => {
    const rig = rigOf(), h = R.hold; if (!rig?.pushHint) return;
    if (!h) { if (hint) { rig.popHint(hint, 0.7); hint = 0; } return; }
    if (p.dead) return;
    const { path } = h, yaw = localYaw(h, p), up = h.U.y; let lead = 0;
    if (!h.orbit && !h.wall && Math.abs(up) > 0.7) lead = wrap(path.band.mean(path.band.closed ? h.s + h.v * 0.4 : Math.min(path.band.length, h.s + h.v * 0.4), 2.5) - headingAt(h)) * (up < 0 ? -1 : 1);
    const spec = { yaw: yaw + clamp(lead, -0.6, 0.6), pitch: path.look, dist: path.dist, fov: 60 + clamp((h.v + h.over - 9) * 0.9, 0, 12) };
    if (!hint) { hint = rig.pushHint({ mode: 'behind', priority: 15, blend: h.cut ? 0 : 0.7, allowManual: 'none', source: 'run', yaw: spec.yaw * 180 / Math.PI, pitch: spec.pitch * 180 / Math.PI, dist: spec.dist, fov: spec.fov }); }
    else rig.updateHint(hint, { ...spec, yaw: spec.yaw * 180 / Math.PI, pitch: spec.pitch * 180 / Math.PI });
    if (h.cut) { h.cut = false; rig.yaw = rig.inputYaw = wrap(spec.yaw); rig.pitch = spec.pitch; }
    R.dist = path.dist; rig.frontClear = h.U.y > 0.97 && !h.orbit ? KEEP : 0; if (rig.frontClear) rig.frontFloor = floor(h, p, path.dist);
  };
  // A tree or a wall that the camera is about to go through is taken out of the picture. The ground behind him never is, uphill or down
  const floor = (h, p, back) => {
    const { path } = h, band = path.band; let y = p.pos.y;
    for (const d of [0.35, 0.7, 1.05]) {
      const s = band.wrap(h.s - back * d); let t = BP.under(path, s, p.pos.y) < 9 ? topAt(path, s, p.pos.y) : null; // (a tree on the path counts as land too: the one nearest his feet is the ground)
      if (t == null) t = ctx.world?.groundAt?.(p.pos.x - h.F.x * back * d, p.pos.z - h.F.z * back * d, p.pos.y + 2, 4)?.y;
      if (Number.isFinite(t) && t - p.pos.y < back) y = Math.max(y, t);
    }
    return y;
  };
  // Gravity has turned a long way: how far the camera's own yaw has to turn, so that it is behind him in the new frame as it was in the old
  R.lookBy = (qn, qo, orbit) => {
    const h = R.hold; if (!h) return null; _a.copy(h.F).applyQuaternion(_q.copy(qo).invert()); const was = Math.atan2(_a.x, _a.z);
    aim(h, qn, 0, orbit); const n = _a.copy(h.F).applyQuaternion(_q.copy(qn).invert()); return wrap(Math.atan2(n.x, n.z) - was);
  };

  R.forget = (e) => { linked.clear(); if (R.hold?.path === e) R.drop(); if (gone?.path === e) gone = null; };
  R.state = {
    get: () => [R.hold && { ...R.hold, F: R.hold.F.clone(), U: R.hold.U.clone() }, last.clone(), known, gone && { ...gone }, R.said],
    set: (v) => { const h = v[0]; R.hold = h && { ...h, F: h.F.clone(), U: h.U.clone() }; last.copy(v[1]); known = v[2]; gone = v[3] && { ...v[3] }; R.said = v[4]; R.ways = null; },
  };
  R.dispose = () => { const rig = rigOf(); if (hint) { try { rig?.popHint(hint, 0); } catch (e) { /* the rig is gone */ } hint = 0; } };
  return R;
}
