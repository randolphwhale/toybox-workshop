// Auto-Run paths (vw_run): Lad runs along the line by himself while the player steers, jumps and slides. At 30, 60 and 144 steps a second:
// bends, slopes, how it starts and ends, both ways of steering, sliding, crashing, springs, forks, getting faster, dying, going back in
// time, and gravity that turns over (ceiling, wall, planet). Run: node dev/qa/successor/autorun.test.mjs
import { engine, makeWorld, stubInput, setInput } from '../lib.mjs';
const { registry } = await engine(); await registry.ensureAll();
const { bandOf } = await import('../../../src/motion/Band.js');
const { poseOn } = await import('../../../src/editor/bands/keep.js');
let bad = 0; const check = (name, ok, info = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (info !== '' ? '  (' + info + ')' : '')); if (!ok) bad++; };
const part = (id, type, pos, props = {}, o = {}) => ({ id, type, pos, rot: 0, yaw: 0, scale: [1, 1, 1], props, ...o });
const run = (pts, o = {}, name = 'Run') => part('p' + name, 'vw_run', [0, 0, 0], { name, $path: { pts: pts.map(([x, z]) => [x, 0, z]) }, ...o });
const land = (r, id, s0, s1, y, o = {}) => { const b = bandOf(r), s = (s0 + s1) / 2, q = poseOn(b, { s, land: true }), rise = o.rise || 0; return part(id, 'vw_path_land', [q.pos[0], Math.min(y, y + rise) - 2, q.pos[1]], { rise, $band: { ...b.spec, s, path: r.props.name } }, { yaw: q.deg, scale: [(s1 - s0) / 8, 1, (o.wide || 6) / 4] }); };
const block = (id, x, y, z, w, h, d) => part(id, 'terrain_block', [x, y, z], {}, { scale: [w / 8, h, d / 8] });
const press = (k, b, on) => { const e = (k[b] ||= { held: false }), was = e.held; e.held = on; e.pressed = on && !was; e.released = !on && was; };
async function play(parts, secs, { hz = 60, keys, start = [1, 0, 0], each } = {}) {
  const w = await makeWorld({ version: 1, name: 't', settings: { killY: -20, timeLimit: 0 }, parts: [part('start', 'start', start, {}, { yaw: 90 }), ...parts] }), k = stubInput(); setInput(w, k); k.flipView ||= { held: false }; k.moveTap ||= { x: 0, z: 0 };
  const run = w.ctx.kits.view.run, o = { w, k, run, p: w.player, off: 0, fell: 0, crash: 0, deaths: 0 }; let was = false;
  for (let i = 0; i < secs * hz; i++) { const t = i / hz; k.move.x = k.move.z = 0; press(k, 'jump', false); press(k, 'crouch', false); keys?.(k, t, o); w.update(1 / hz); k.clearEdges?.(); if (o.p.dead && !was) o.deaths++; was = o.p.dead; if (each?.(o, t) === false) break; }
  return o;
}
const line = [[0, 0], [90, 0]], bends = [[0, 0], [20, 0], [34, -8], [40, -24], [54, -34], [80, -30]], h = (o) => o.run.hold, f = (x) => (+x).toFixed(2);

for (const hz of [30, 60, 144]) {
  { const r = run(bends, { speed: 10 }), b = bandOf(r), L = b.length; let off = 0, slow = 99, air = 0; const o = await play([r, land(r, 'a', -2, 30, 0), land(r, 'b', 30, 44, 0, { rise: 4 }), land(r, 'c', 44, 60, 4), land(r, 'd', 60, 74, 4, { rise: -4 }), land(r, 'e', 74, L + 3, 0)], 14, { hz, each: (o, t) => { const q = h(o); if (!q) return t < 1; if (t > 1.5) { off = Math.max(off, Math.abs(q.side)); slow = Math.min(slow, Math.hypot(o.p.vel.x, o.p.vel.z)); if (!o.p.grounded) air++; } } });
    check(`${hz}: he keeps to a bending line over a hill`, off < 0.1 && slow > 9.5 && !h(o), `off ${f(off)} m, slowest ${f(slow)} m/s, off the ground ${air} steps`); }
  { const r = run(line, { steer: 'lanes' }); let after = null; const o = await play([r, land(r, 'a', -2, 92, 0)], 4, { hz, keys: (k, t) => { if ((t > 1 && t < 1.15) || (t > 2 && t < 2.6)) k.move.x = t < 1.5 ? 1 : -1; }, each: (o, t) => { if (t > 1.6 && after == null) after = h(o).u; } });
    check(`${hz}: one press, one lane, however long it is held`, Math.abs(after - 2) < 0.05 && Math.abs(h(o).u) < 0.05, `${f(after)}, then ${f(h(o).u)}`); }
  { const r = run(line), o = await play([r, land(r, 'a', -2, 92, 0), block('bar', 20, 1.2, 0, 1, 1, 8)], 3.4, { hz, keys: (k, t, o) => { const s = h(o)?.s; if (s > 16.5 && s < 17.3) press(k, 'crouch', true); } }); check(`${hz}: a tap slides him under a beam, and he stands up again`, h(o).s > 24 && !o.run.crashes && o.p.state === 'run', `${f(h(o).s)} m, ${o.p.state}`); }
  { const r = run(line, { speed: 10 }); let top = 0; const o = await play([r, land(r, 'a', 0, 30, 0), block('roof', 44, 9, 0, 40, 2, 8), land(r, 'e', 58, 92, 0), part('f', 'gravity_field', [43, -1, 0], { direction: 'up' }, { scale: [2.6, 1.2, 1] })], 7.4, { hz, each: (o) => { if (h(o)?.U.y < -0.9 && o.p.grounded) top++; } }); check(`${hz}: over the ceiling and back to the floor`, top > hz && !o.deaths && h(o)?.s > 64 && h(o).U.y > 0.9 && o.p.grounded, `${(top / hz).toFixed(1)} s on it, ${f(h(o)?.s)} m`); }
}
{ // steering: his right is the player's right, on the floor and on the ceiling; the sides hold him, or do not
  const r = run(line, { speed: 10, edges: 'keep' }), roof = [r, land(r, 'a', 0, 30, 0), block('roof', 44, 9, 0, 40, 2, 12), part('f', 'gravity_field', [43, -1, 0], { direction: 'up' }, { scale: [2.6, 1.2, 1.2] })]; let z0 = 0, z1 = 0;
  await play(roof, 5, { keys: (k, t, o) => { k.move.x = 1; }, each: (o) => { const q = h(o); if (q?.s > 20 && q.s < 25) z0 = o.p.pos.z; if (q?.s > 44 && q.U.y < -0.9) z1 = o.p.pos.z; } });
  check('right goes to his right on the floor and on the ceiling, up to the edge', Math.abs(z0 - 2.6) < 0.1 && Math.abs(z1 + 2.6) < 0.1, `${f(z0)}, ${f(z1)}`);
  const wide = [r, land(r, 'a', -2, 92, 0, { wide: 20 })]; let u = 0; await play(wide, 4, { keys: (k, t) => { k.move.x = t > 1 && t < 2.5 ? 1 : t > 2.5 && t < 2.8 ? -1 : 0; }, each: (o, t) => { if (t > 2.75) { u = h(o).u; return false; } } }); check('he steers straight back in from the edge', u < 1.6, f(u));
  const open = run(line), o = await play([open, land(open, 'a', -2, 92, 0, { wide: 8 })], 6, { keys: (k, t) => { k.move.x = t > 1 && t < 2 ? 1 : 0; } }); check('open sides: he can run off, falls and starts again', o.deaths === 1 && h(o)?.s > 1);
}
for (const [crash, want] of [['hurt', (o) => o.w.game.hearts === 2 && !o.deaths], ['bump', (o) => o.w.game.hearts === 3 && !o.deaths], ['die', (o) => o.deaths === 1]]) { const r = run(line, { crash }), o = await play([r, land(r, 'a', -2, 92, 0), block('wall', 20, 0, 0, 2, 3, 2)], crash === 'die' ? 5 : 6, { keys: (k, t, o) => { if (o.run.crashes && h(o)?.u < 1.8) k.move.x = 1; } }); check(`running into a wall: ${crash}`, want(o) && (crash === 'die' || o.run.crashes === 1) && (crash === 'die' || h(o).s > 25), `${o.run.crashes}, hearts ${o.w.game.hearts}, ${f(h(o)?.s ?? -1)} m`); }
for (const type of ['spring_pad', 'trampoline']) { const r = run(line); let top = 0; const o = await play([r, land(r, 'a', -2, 92, 0), part('sp', type, [20, 0, 0])], 3, { each: (o) => { top = Math.max(top, o.p.pos.y); } }); check(`${type}: it throws him up, it is no wall`, top > 3 && !o.run.crashes, `${f(top)} m up`); }
{ // where paths part, and where they only point at each other
  const A = run([[0, 0], [30, 0]], {}, 'A'), Lf = run([[30, 0], [45, -8], [70, -8]], {}, 'L'), Rt = run([[30, 0], [45, 8], [70, 8]], {}, 'R'), far = run([[200, 0], [260, 0]], {}, 'Far');
  for (const [x, want] of [[-1, 'L'], [1, 'R']]) { let seen = ''; await play([far, A, Lf, Rt, land(A, 'g', -2, 32, 0), land(Lf, 'g1', 0, 40, 0), land(Rt, 'g2', 0, 40, 0)], 5, { keys: (k, t, o) => { if (h(o)?.s > 25 && h(o).path.name === 'A') k.move.x = x; }, each: (o) => { const n = h(o)?.path.name; if (n && n !== 'A') { seen = n; return false; } } }); check(`steered ${x < 0 ? 'left' : 'right'} where the path parts`, seen === want, seen); }
  let on = false; await play([A, far, land(A, 'g', -2, 40, 0)], 5, { each: (o) => { if (h(o)?.path.name === 'Far') on = true; } }); check('a path far ahead on the same line is not joined', !on);
}
{ // faster and faster, dying, and going back in time
  const r = run(line, { faster: 'path', top: 15 }), o = await play([r, land(r, 'a', -2, 92, 0)], 4); check('faster along the path', Math.abs(h(o).v - (9 + 6 * h(o).s / 90)) < 0.3, f(h(o).v));
  const t = run(line, { faster: 'time', gain: 1, top: 12, crash: 'die' }); let top = 0, again = 0; const w = await play([t, land(t, 'a', -2, 92, 0), block('wall', 60, 0, 0, 1, 3, 9)], 9, { each: (o) => { const v = h(o)?.v || 0; if (!o.deaths) top = Math.max(top, v); else if (!o.p.dead && !again && h(o)?.t > 0.9) again = v; } }); check('faster as long as he lives, and from the start again once he dies', Math.abs(top - 12) < 0.05 && w.deaths === 1 && again > 9 && again < 10.5, `${f(top)}, then ${f(again)}`);
  const S = w.run.state, kept = S.get(), was = [h(w).s, h(w).v, h(w).t]; for (let i = 0; i < 30; i++) w.w.update(1 / 60); const later = h(w).s; S.set(kept); check('going back in time puts back where he was, his speed and how long he has run', later > was[0] + 1 && h(w).s === was[0] && h(w).v === was[1] && h(w).t === was[2]);
}
{ // how it starts: by walking onto its beginning. And how it ends
  const r = run([[5, 0], [40, 0]]), o = await play([r, part('floor', 'terrain_block', [25, -1, 0], {}, { scale: [9, 1, 3] })], 2, { start: [0, 0, 0] }); check('beside the beginning he can still walk about', !h(o));
  o.p.pos.set(5.4, 0, 0); o.p.vel.x = 4; let s = 0; for (let i = 0; i < 300; i++) { o.k.move.x = 0; o.w.update(1 / 60); if (h(o)) s = h(o).s; } check('on it he runs off by himself, and at its end he stops', s > 33 && !h(o) && Math.hypot(o.p.vel.x, o.p.vel.z) < 0.5, `${f(s)} m`);
}
{ // up a wall that is the floor, over its top and on; and round a planet, lap after lap
  const r = run(line, { speed: 10 }); let up = 0; const o = await play([r, land(r, 'a', -2, 30, 0), block('w', 40, -2, 0, 20, 10, 10), part('f', 'gravity_field', [25, -1, 0], { direction: 'right' }, { scale: [0.85, 0.89, 1] })], 5, { each: (o) => { if (h(o)?.F.y > 0.9 && o.p.grounded) up++; } }); check('up a wall and on over its top', up > 10 && o.p.pos.y > 7.5 && !o.deaths, `${f(o.p.pos.y)} m high at ${f(o.p.pos.x)}`);
  const m = run(line); let laps = 0, old = null, off = 0; const q = await play([m, land(m, 'a', -2, 14, 0), part('moon', 'gravity_planetoid', [26, -10, 0], { reach: 6 }, { scale: [0.6, 0.6, 0.6] })], 14, { each: (o) => { if (!h(o)?.orbit) return; const a = Math.atan2(h(o).U.y, h(o).U.x); if (old != null) { let d = a - old; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; laps -= d / (2 * Math.PI); } old = a; off = Math.max(off, Math.abs(o.p.pos.z)); } }); check('round a planet, lap after lap, on one line', laps > 2 && off < 0.6 && !q.deaths, `${f(laps)} laps, ${f(off)} m aside`);
}
console.log(bad ? `${bad} failed` : 'all ok'); process.exit(bad ? 1 : 0);
