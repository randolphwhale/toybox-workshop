// Lad's footsteps, jump and landing: the right sound for what is under him, once each, and none of the old ones.
//   node dev/qa/successor/ladSounds.test.mjs
import assert from 'node:assert/strict';
import { engine, makeWorld, stubInput, setInput } from '../lib.mjs';
import { underfoot } from '../../../src/play/player/underfoot.js';
import { GROUNDS, isRecordedFx } from '../../../src/audio/recorded.js';
import { R } from '../../../src/audio/sfxLib.js';
const { registry } = await engine(); await registry.ensureAll();
let failed = 0; const test = async (name, fn) => { try { const r = await fn(); console.log('PASS', name, r || ''); } catch (e) { failed++; console.log('FAIL', name, '-', e.message.slice(0, 900)); } };
const part = (id, type, pos, scale = [1, 1, 1], props = {}) => ({ id, type, pos, props, scale, yaw: 0, rot: 0 });

// He runs, stops, jumps and lands on one big piece. -> the sounds he made
async function heard(type, props, more = []) {
  const size = registry.getDef(type).size, w = await makeWorld({ name: 'sounds', version: 1, settings: { killY: -40 }, parts: [part('start', 'start', [0, 0.05, 0]), part('t', type, [0, -size[1], 8], [12 / size[0], 1, 40 / size[2]], props), ...more] }, { quiet: true });
  const p = w.player, I = stubInput(), out = []; setInput(w, I); let go = true; p._wish = () => (go ? { x: 0, z: 1, mag: 1 } : { x: 0, z: 0, mag: 0 });
  const run = (n) => { for (let i = 0; i < n; i++) w.update(1 / 60); }; p.teleport({ x: 0, y: 0.1, z: -4 }); go = false; run(40); w.ctx.audio.play = (name) => out.push(name);
  go = true; run(90); go = false; run(40); const steps = out.splice(0); p._doJump ? p._doJump(p._t) : p._audio('jump'); p.vel.y = 12; p.grounded = false; run(150); return { steps, jump: out };
}
await test('every sound he can ask for exists, as a recording with a formula to stand in', () => { for (const n of ['hop', 'coin', ...GROUNDS.flatMap((g) => ['step_' + g, 'land_' + g])]) assert.ok(isRecordedFx(n) && R[n], n); });
await test('every solid piece has a ground under his feet', () => {
  let n = 0; for (const def of registry.allDefs()) { const p = { ctx: { registry }, body: { groundCollider: { flags: {}, owner: { def, part: part('x', def.id, [0, 0, 0]) } } } }, g = underfoot(p); n++; assert.ok(GROUNDS.includes(g) || g === 'ice', `${def.id} says ${g}`); } return n; });
for (const [type, kind, props] of [['terrain_block', 'grass'], ['terrain_block', 'earth', { grass: [] }], ['brick_block', 'stone'], ['make_plank', 'wood'], ['elem_metal_plate', 'metal'], ['snow_block', 'snow'], ['ice_floor', null]])
  await test(`${type} ${props ? 'without grass ' : ''}sounds like ${kind || 'nothing, as he glides'}`, async () => {
    const { steps, jump } = await heard(type, props), his = (l) => l.filter((x) => /^(step|land|hop|jump)/.test(x));
    if (kind) { assert.ok(steps.length >= 4, steps.join() || 'no steps'); assert.deepEqual([...new Set(his(steps))], ['step_' + kind]); } else assert.deepEqual(steps.filter((x) => x.startsWith('step')), []);
    const land = his(jump).filter((x) => x.startsWith('land')); assert.deepEqual(land, ['land_' + (kind || 'stone')]); assert.ok(!jump.includes('jump'));
    return `${steps.length} steps, then ${his(jump).join(' ')}`; });
await test('in shallow water only the water is heard', async () => {
  const { steps, jump } = await heard('terrain_block', undefined, [part('w', 'water_block', [0, 0, 8], [3, 0.35, 10])]);
  for (const l of [steps, jump]) { assert.ok(l.some((x) => /^(water_step|splash)$/.test(x)), l.join()); assert.deepEqual(l.filter((x) => /^(step|land)/.test(x)), []); } return [...steps, '/', ...jump].join(' '); });
process.exit(failed ? 1 : 0);
