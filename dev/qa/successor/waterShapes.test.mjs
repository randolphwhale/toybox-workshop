// Water in all the shapes of land, and waters that touch drawn as one. (w: "a liquid like water has all the shapes terrain does, and can be 'merged' or not merged with it")
// Headless, with the real World. Run: node dev/qa/successor/waterShapes.test.mjs
import * as THREE from 'three';
const { registry } = await import('../../../src/registry.js');
const { kit } = await import('../../../src/gfx/meshkit.js');
const { World } = await import('../../../src/play/World.js');
let pass = 0, fail = 0; const f2 = (v) => (+v).toFixed(2), V = (x, y, z) => new THREE.Vector3(x, y, z);
const ok = (c, m, x = '') => { if (c) pass++; else fail++; if (!c || process.env.ALL) console.log(`  ${c ? 'PASS' : 'FAIL'} ${m}${x !== '' ? `  (${x})` : ''}`); };
const quiet = (fn) => { const { warn, log } = console; console.warn = console.log = () => {}; try { return fn(); } finally { Object.assign(console, { warn, log }); } };
const KEYS = ['jump', 'crouch', 'action', 'respawn', 'attack', 'spin', 'run', 'aim', 'cast', 'swap', 'drop', 'whistle', 'tiptoe'];
let id = 0; const P = (type, pos, scale = [1, 1, 1], props = {}, yaw = 0) => ({ id: 'p' + id++, type, pos, rot: 0, yaw, scale, props });
function level(parts) {
  const w = quiet(() => new World({ version: 1, name: 'shapes', settings: { killY: -900 }, parts: [P('start', [0, 40, 90]), P('block', [0, 38, 90], [4, 1, 4]), ...parts] }, { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), dom: null, registry, kit, sfx: { play() {}, setListener() {} }, particles: { burst() {} } }));
  const i = { move: { x: 0, z: 0 }, moveTap: { x: 0, z: 0 }, spellSel: -1, spellCycle: 0, poll() {}, dispose() {}, clearEdges() { for (const k of KEYS) i[k].pressed = i[k].released = false; } }; for (const k of KEYS) i[k] = { pressed: false, held: false, released: false }; w.input = i; w.ctx.input = i;
  const W = w.ctx.water, s = { w, i, p: w.player, W }; s.run = (n, fn) => { for (let f = 0; f < n; f++) { if (fn?.(f) === false) return f; w.camera.yaw = s.yaw || 0; quiet(() => { w.update(1 / 60); W.frameUpdate(1 / 60); }); } return n; };
  s.sets = () => (W.meet?.shown || []).map((q) => q.items.map((x) => x.part.id).sort().join('+')).sort(); s.run(3); return s;
}
const meshOf = (q) => { const m = q.drawn.group.children.at(-1); m.updateWorldMatrix(true, false); return m; };
const watertight = (g) => { const E = new Map(), ix = g.index.array; for (let k = 0; k < ix.length; k += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const u = ix[k + a], v = ix[k + b], n = u < v ? u * 1e6 + v : v * 1e6 + u; E.set(n, (E.get(n) || 0) + 1); } return [...E.values()].every((n) => n % 2 === 0); };

// (the sharp crest of a slope is rounded off by more than a flat top is)
// ---- 1. what is seen is what one swims in: at any size, turned, stretched, with any setting
const KINDS = [['water_slope', [1, 1, 1], {}], ['water_slope', [0.5, 2, 1.5], { curve: 100 }], ['water_hill', [1, 1, 1], {}], ['water_hill', [0.6, 1.5, 0.9], { dome: 100 }], ['water_ring', [1, 1, 1], {}], ['water_ring', [1.5, 2, 1], { band: 3, round: 100 }], ['water_river', [1, 1, 1], {}], ['water_river', [1.5, 1.5, 1.5], { rise: 5, preset: 'zigzag', turns: 2 }], ['water_river', [1, 1, 1], { preset: 'ring', span: 14, width: 3 }], ['water_river', [1, 1, 1], { preset: 'custom', pts: [[0, 0, 0], [8, 1, 3], [12, 3, 12]], width: 3, depth: 2 }]];
for (const [type, scale, props] of KINDS) for (const yaw of [0, 37]) {
  const s = level([P(type, [3, 2, -4], scale, props, yaw)]), q = s.W.meet.shown[0], b = s.W.bodies[0], name = `${type} ${JSON.stringify(props)} at ${yaw} degrees`; if (!q) { ok(false, `${name}: it is drawn`); continue; }
  const m = meshOf(q), c = b.colliders[0], g = m.geometry, pos = g.attributes.position; let far = 0, sum = 0; const v = V(0, 0, 0); for (let k = 0; k < pos.count; k += 3) { v.fromBufferAttribute(pos, k).applyMatrix4(m.matrixWorld); const d = Math.abs(c.sdf(v.x, v.y, v.z)); far = Math.max(far, d); sum += d * 3; }
  ok(watertight(g), `${name}: it has no holes`); ok(far < 0.45 && sum / pos.count < 0.1, `${name}: its skin lies where its hitbox ends`, `at most ${f2(far)} m apart, ${f2(sum / pos.count)} on average`);
  const box = new THREE.Box3().setFromBufferAttribute(pos).applyMatrix4(m.matrixWorld); ok(Math.abs(box.max.y - c.maxY) < (type === 'water_slope' ? 0.45 : 0.35), `${name}: it is as high as its hitbox`, `${f2(box.max.y)} and ${f2(c.maxY)}`);
  ok(g.index.count / 3 < 16000, `${name}: it is cheap enough`, g.index.count / 3);
}
// ---- 2. who is drawn with whom
const two = (a, b) => level([a, b]), sets = (s) => s.sets().filter((q) => q.includes('+')).length;
{
  const B = (x, h, more) => P('water_block', [x, 0, 0], [1, h, 1], more);
  ok(sets(two(B(0, 3), B(4, 2))) === 1, 'two blocks of unequal height that touch are one'); ok(sets(two(B(0, 3), B(4.3, 2))) === 0, 'with a gap between them they are not');
  ok(two(B(0, 3), B(4, 3)).sets().length === 0, 'two of one height keep the cheaper drawing they had, which joins them already');
  ok(sets(two(B(0, 3), B(4, 2, { join: 'off' }))) === 0, 'Separate keeps one apart'); ok(sets(two(B(0, 3), B(4, 2, { $look: { palette: { water: '#ff66aa' } } }))) === 0, 'another colour is not joined');
  ok(sets(two(B(0, 3), P('water_ball', [0, 2, 0]))) === 1, 'a ball in a block'); ok(sets(two(B(0, 3), P('water_ball', [0, 2, 0], [1, 1, 1], { $motion: { kind: 'bob', amp: 1, period: 4 } }))) === 0, 'a ball that moves is drawn by itself');
  ok(sets(two(B(0, 3), P('water_slope', [0, 0, 6]))) === 1, 'a slope that leads up to a block'); ok(sets(two(P('water_lake', [0, 0, 0]), P('water_river', [0, 0, 10]))) === 1, 'a river that runs into a lake'); ok(sets(two(B(0, 3), P('water_pipe', [0, 0, 4]))) === 1, 'a tube that starts in a block');
  ok(sets(two(P('water_ring', [0, 0, 0]), B(0, 1))) === 0, 'what stands in the hole of a ring does not touch it'); ok(sets(two(P('water_pipe', [0, 0, 0], [1, 1, 1], { rise: 8, span: 16 }), B(0, 1))) === 0, 'what stands under an arch does not touch it');
  const s = level([B(0, 3), B(4, 2), P('water_hill', [10, 0, 0], [0.7, 1, 0.7])]); ok(s.sets().length === 1 && s.sets()[0].split('+').length === 3, 'three in a row are one', s.sets().join()); const g = meshOf(s.W.meet.shown[0]).geometry; ok(watertight(g), 'and it has no holes');
  // no wall is left where they meet
  const q = meshOf(two(B(0, 3), B(4, 2)).W.meet.shown[0]), pos = q.geometry.attributes.position, v = V(0, 0, 0); let walls = 0; for (let k = 0; k < pos.count; k++) { v.fromBufferAttribute(pos, k).applyMatrix4(q.matrixWorld); if (Math.abs(v.x - 2) < 0.3 && v.y > 0.4 && v.y < 1.6 && Math.abs(v.z) < 1.5) walls++; } ok(!walls, 'there is no wall inside where they meet', walls);
}
// ---- 3. a level that moves: drawn apart on its way, together again at rest
{
  const a = P('water_block', [0, 0, 0], [1, 3, 1], { name: 'a' }), b = P('water_block', [4, 0, 0], [1, 2, 1]), s = level([a, b]); ok(sets(s) === 1, 'they start as one'); const A = s.W.bodies.find((q) => q.part === a || q.part.id === a.id); A.setLevelRel(-0.5, 0.5); s.run(6); ok(sets(s) === 0, 'while one drains, each is drawn by itself'); ok(A.object3D.children.some((o) => o.name === 'waterBody' && o.visible), 'with its own model'); s.run(60); ok(sets(s) === 1, 'at rest they are one again');
  const q = meshOf(s.W.meet.shown[0]); const box = new THREE.Box3().setFromBufferAttribute(q.geometry.attributes.position).applyMatrix4(q.matrixWorld); ok(Math.abs(box.max.y - 2.5) < 0.05, 'at its new height', f2(box.max.y));
  A.drain(0.2); s.run(60); ok(sets(s) === 0 && s.W.bodies.every((w) => !w.object3D.userData.water.together), 'an empty one is gone from it');
  const h = level([P('water_hill', [0, 0, 0], [1, 2, 1])]), H = h.W.bodies[0]; H.setLevelRel(-3, 1); h.run(30); const m = meshOf(h.W.meet.shown[0]), bb = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrixWorld); ok(Math.abs(bb.max.y - H.worldSurface()) < 0.3, 'a hill sinks with its level', `${f2(bb.max.y)} and ${f2(H.worldSurface())}`);
}
// ---- 4. swimming from one into the next, and with the current
const swim = (s, at) => { for (let k = 0; k < 5; k++) { s.p.teleport(at.clone().add(V(0, -0.9, 0))); s.p.vel.set(0, 0, 0); s.run(2); } s.run(20); };
{
  const row = [P('water_block', [0, 0, 0], [2, 4, 2]), P('water_slope', [0, 0, 8], [1, 4 / 3, 1]), P('water_ring', [0, 0, -11], [1, 2, 1], { band: 5 })], s = level(row); ok(s.sets().length === 1 && s.sets()[0].split('+').length === 3, 'a ring, a block and a slope are one', s.sets().join());
  swim(s, V(0, 1.5, 2)); s.i.move.z = 1; const z0 = s.p.pos.z; s.run(200, () => s.p.state === 'swim'); const went = Math.abs(s.p.pos.z - z0); ok(s.p.state === 'swim' && went > 4, 'he swims on from one into the next without a stop', `${f2(went)} m, ${s.p.state}`);
}
{
  const s = level([P('water_river', [0, 0, 0], [1, 1, 1], { width: 4, depth: 3, span: 30, flowAlong: 4, preset: 'scurve' })]), c = s.W.bodies[0].colliders[0], form = c.flags.form; swim(s, V(4.4, 1.5, -11.5)); let off = 0; const z = s.p.pos.z; s.run(300, () => { off = Math.max(off, form.plan(s.p.pos.x, s.p.pos.z)); return s.p.state === 'swim' && Math.abs(s.p.pos.z) < 13.5; }); ok(off < 0.3 && Math.abs(s.p.pos.z - z) > 8, "a river's current carries him round its bends", `${f2(s.p.pos.z - z)} m on, at most ${f2(off)} m outside`);
}
{ // at the top of a slope he floats where its surface is
  const s = level([P('block', [0, -1, 0], [10, 1, 10]), P('water_slope', [0, 0, 0], [1, 2, 1])]); swim(s, V(0, 2.9, 0)); s.run(90); const y = s.W.bodies[0].colliders[0].worldTop(s.p.pos.x, s.p.pos.z); ok(s.p.state === 'swim' && Math.abs(s.p.pos.y + 1 - y) < 0.7, 'on a slope he floats at its surface', `chest ${f2(s.p.pos.y + 1)}, surface ${f2(y)}`);
}
for (const [direction, n] of [['right', 'sideways'], ['up', 'upside down']]) for (const [type, scale, props, at] of [['water_hill', [1, 2, 1], { dome: 100 }, V(0, 2.5, 0)], ['water_ring', [1, 2, 1], { band: 5, round: 100 }, V(5.5, 2, 0)], ['water_slope', [1, 2, 1], {}, V(0, 1.6, 0)], ['water_river', [1, 1, 1], { width: 5, depth: 4, span: 20, preset: 'straight', flowAlong: 0 }, V(0, 2, 0)]]) {
  const s = level([P('gravity_field', [0, -12, 0], [4, 3, 4], { direction }), P(type, [0, 0, 0], scale, props)]); for (let k = 0; k < 6; k++) { s.p.teleport(at); s.p.vel.set(0, 0, 0); s.run(2); } s.run(30); const on = s.p.state === 'swim'; s.i.move.z = 1; let out = s.run(240, () => s.p.state === 'swim'); ok(on && out === 240, `${type} ${n}: he swims in it and stays in`, `${s.p.state} after ${out} frames`);
}
console.log(`\n[waterShapes] ${fail ? 'FAIL' : 'PASS'}: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
