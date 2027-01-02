// The Garage piece (src/parts/kartGarage.js) on the real World: drive in, the door shuts, the menu opens, and he comes out facing forwards.
import { engine, makeWorld, stubInput, setInput, silence, log } from '../lib.mjs';
const s0 = silence(), { registry } = await engine(); await registry.ensureAll();
const { findsHere } = await import('../../../src/game/kartParts.js'), { kit } = await import('../../../src/gfx/meshkit.js');
const { sortPieces } = await import('../../../src/systems/pieceEra.js');
s0.restore(); let bad = 0, n = 0; const ok = (yes, what) => { n++; if (!yes) { bad++; log('FAIL ' + what); } };
let id = 0; const P = (type, pos, o = {}) => ({ id: o.id || 'p' + id++, type, pos, rot: 0, yaw: o.yaw || 0, scale: [1, 1, 1], props: o.props || {} }), ground = () => P('terrain_block', [0, -2, 0]);
const mk = async (parts, start, karts) => { const g = ground(); g.scale = [300, 2, 300]; const w = await makeWorld({ version: 1, settings: { karts }, parts: [P('start', start), g, ...parts] }); setInput(w, stubInput()); for (let i = 0; i < 5; i++) w.update(1 / 60); return { w }; };
const errs = [], real = console.error; console.error = (...a) => errs.push(a.map((x) => x?.message || String(x)).join(' '));
// a garage at z 14 whose door looks back to him (yaw 180), or turned by more
async function yard({ karts, rides = ['ladmobile'], props = {}, extra = [], yaw = 180 } = {}) {
  const s = await mk([P('kart_garage', [0, 0, 14], { yaw, props }), ...rides.map((id, i) => P(id, [i * 4, 0.1, 0], { id: 'r' + i })), ...extra], [-4, 0.05, 0], karts);
  const c = s.w.ctx, G = c.kartShed, said = [], open = []; c.game.toast = (t) => said.push(t); const find = (t) => s.w.entities.find((e) => e.part?.type === t);
  G.open = (o) => { open.push(o); c.paused = true; return { close() {} }; };
  const shut = () => { c.paused = false; open.at(-1).onClose(); };
  return { s, c, G, said, open, shut, g: find('kart_garage'), ride: (i = 0) => s.w.entities.find((e) => e.part?.id === 'r' + i || e.id === 'r' + i), p: c.player, steps: (k, f) => { for (let i = 0; i < k; i++) { f?.(); s.w.update(1 / 60); } } };
}
const into = (a, kart, z = 14) => { a.p.mount(kart); a.steps(2); kart.respawnAt(kart.pos.clone().set(0, 0.15, z - 4), 0); kart.speed = 8; for (let i = 0; i < 120 && a.g.phase === 'idle'; i++) { kart.speed = 8; a.steps(1); } };
{ const a = await yard(), k = a.ride(); into(a, k); ok(a.g.phase === 'close' && k.kb.frozen, 'driving in starts it, and the kart waits: ' + a.g.phase); a.steps(60); ok(a.open.length === 1 && a.g.k === 1 && Math.abs(Math.abs(k.kb.yaw) - Math.PI) < 0.05 && a.open[0].kart === k && !a.open[0].all, 'the door is down and the menu is open for this kart');
  ok(Math.hypot(k.pos.x, k.pos.z - 12.95) < 0.1, 'by the door, on the turntable'); ok(a.g.handle(0).enabled, 'the door is solid while it is down');
  a.shut(); a.steps(70); ok(a.g.phase === 'idle' && !k.kb.frozen && a.g.k < 0.01, 'then the door is up and he can drive'); ok(Math.abs(Math.abs(k.kb.yaw) - Math.PI) < 0.05, 'facing the door: ' + k.kb.yaw.toFixed(2)); ok(!a.g.handle(0).enabled, 'the door lets him out');
  a.steps(60); ok(a.open.length === 1, 'it does not start again while he is inside'); for (let i = 0; i < 90; i++) { k.speed = 8; a.steps(1); } ok(k.pos.z < 9, 'he drives out: ' + k.pos.z.toFixed(1));
  into(a, k); a.steps(60); ok(a.open.length === 2, 'and may come back'); }
{ const a = await yard({ props: { karts: 'any' } }), k = a.ride(); into(a, k); a.steps(60); ok(a.open[0]?.all === true, 'any unlocked kart, when the maker says so'); }
const walk = (a) => { a.p.pos.set(0, 0.15, 14); a.steps(70); };
{ const a = await yard(); walk(a); ok(!a.open.length && /Drive a kart/.test(a.said[0]) && a.said.length === 1, 'on foot he is told to drive in, once: ' + a.said); }
{ const a = await yard({ props: { karts: 'any' } }); walk(a); ok(!a.open.length && /unlocked/.test(a.said[0]), 'nothing unlocked yet: ' + a.said); }
{ const a = await yard({ props: { karts: 'any' }, karts: { owns: ['body:lassmobile'] } }); walk(a); ok(a.open[0]?.all && !a.open[0].kart, 'on foot, for the karts he has unlocked'); a.shut(); a.steps(70); ok(a.g.phase === 'idle' && a.g.k < 0.01, 'and it lets him go'); }
{ const a = await yard({ rides: ['travel_zoomstrut'] }), k = a.ride(); a.p.mount(k); a.steps(2); k.pos.set(0, 0.15, 14); a.p.pos.copy(k.pos); a.steps(70); ok(!a.open.length, 'a ride has nothing to change'); }
{ const a = await yard(), k = a.ride(); a.G.racing = () => true; into(a, k); a.steps(70); ok(!a.open.length && !a.said.length && !k.kb.frozen, 'never in a race'); }
{ const a = await yard(), k = a.ride(); into(a, k); a.steps(5); k.respawnAt(k.pos.clone().set(0, 0.2, 0), 0); a.steps(5); ok(a.g.phase === 'idle' && !k.kb.frozen, 'taken away in the middle, he is free'); }
{ const a = await yard({ yaw: 0 }); a.p.pos.set(0, 8, 14); a.steps(90); ok(a.p.grounded && Math.abs(a.p.pos.y - 6.4) < 0.4, 'he can stand on its roof: ' + a.p.pos.y.toFixed(2)); }
// from the pause menu: only where the maker says so, and never in a race (w, 2 January 2027)
for (const on of [false, true]) { const s = await mk([P('kart_part', [30, 0, 0]), P('ladmobile', [0, 0.1, 4])], [0, 0.05, 0], ...(on ? [{ anywhere: true }] : [])); const G = s.w.ctx.kartShed; ok(!G.mayOpen(), 'on foot and no kart unlocked: nothing to show'); s.w.ctx.player.mount(s.w.entities.find((e) => e.part?.type === 'ladmobile'));
  ok(G.mayOpen() === on, on ? 'switched on: from the pause menu' : 'parts but no garage: still not from the pause menu'); if (on) { G.racing = () => true; ok(!G.mayOpen(), 'not in a race'); } }
ok(findsHere({ parts: [{ type: 'shop_stall', props: { stock: 'heart:4, kart:wheels:slicks:25' } }] }) && findsHere({ ext: { rules: [{ then: [{ do: 'giveKartPart' }] }] } }) && !findsHere({ parts: [{ type: 'coin' }] }), 'parts in a shop or a rule count');
{ const l = (props) => sortPieces({ settings: { pieces: { v: 12, from: 'successor' } }, parts: [{ type: 'garage_bay', props }] }).parts[0]; ok(l({ spin: true }).type === 'kart_garage' && l({ floor: false }).type === 'garage_bay', 'the legacy garage becomes this one, the boat dock stays'); }
{ let draws = 0; registry.getDef('kart_garage').buildMesh({ type: 'kart_garage', props: {} }, kit).traverse((o) => { if (o.isMesh) draws++; }); ok(draws <= 12, 'draw calls: ' + draws); }
console.error = real; ok(!errs.length, 'no errors: ' + errs[0]); log(`${n} checks, ${bad} failed`); process.exit(bad ? 1 : 0);
