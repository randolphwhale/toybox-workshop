// Kart parts to find (src/parts/kartPart.js), and giving them by a rule, in a shop or out of a box, on the real World.
import { engine, silence, log } from '../lib.mjs';
const s0 = silence(); await engine();
const { mkWorld, P, flat, registry } = await import('../../A/movement.lib.mjs');
const { settingsOf } = await import('../../../src/game/forPlay.js'), { groupOf } = await import('../../../src/play/deathRule.js'), { fitsInside } = await import('../../../src/parts/insideRules.js');
const V = await import('../../../src/logic/vocab.js'), { kit } = await import('../../../src/gfx/meshkit.js'), { KINDS, BODIES, idsOf, partName } = await import('../../../src/game/kartParts.js'), { resolveStock, grant } = await import('../../../src/systems/shop.js');
s0.restore(); let bad = 0, n = 0; const ok = (yes, what) => { n++; if (!yes) { bad++; log('FAIL ' + what); } };
const errs = [], real = console.error; console.error = (...a) => errs.push(a.map((x) => x?.message || String(x)).join(' '));
const sea = { name: 'Sea', colours: { shell: '#1155aa', trim: '#ffffff', accent: '#00ccaa', seat: '#223344' } }, karts = { palettes: { sea } };
const world = (parts = [], rules = [], k = karts) => { const s = mkWorld([...flat(), ...parts], [0, 0.05, 0], 0, { settings: { karts: k }, ext: { rules } }); s.settle(5); const c = s.w.ctx, said = []; c.game.toast = (t) => said.push(t); return { s, c, w: s.w, G: c.kartShed, said, go(x) { s.p.teleport([x, 0.05, 0]); s.settle(5); } }; };
const item = (gives, x = 6, props = {}) => P('kart_part', [x, 0, 0], { props: { gives, ...props } }), def = registry.getDef('kart_part');

const every = [...Object.keys(BODIES).map((b) => 'body:' + b), ...Object.keys(KINDS).flatMap((k) => idsOf(k, karts).map((id) => `${k}:${id}`))];
for (const gives of every) { const m = def.buildMesh({ type: 'kart_part', props: { gives, colours: gives === 'paint:sea' ? sea.colours : null } }, kit); let draws = 0; m.traverse((o) => { if (o.isMesh) draws++; }); ok(draws > 1 && draws <= 13 && m.getObjectByName('spin') && m.getObjectByName('halo'), `${gives} has a glowing model that is cheap to draw (${draws})`); }
{ const a = world(every.map((g, i) => item(g, 6 + i * 4))); every.forEach((g, i) => { ok(!a.G.owns(g), g + ' is not his yet'); a.go(6 + i * 4); ok(a.G.owns(g), 'touching it unlocks ' + g); ok(a.said.at(-1)?.startsWith(partName(g, karts) + ': unlocked'), 'and it says so: ' + a.said.at(-1)); });
  ok(a.c.save?.data ? a.c.save.data.karts.own['wheels:slicks'] : true, 'it is saved'); }
{ const a = world([item('wheels:slicks')]); a.G.give('wheels:slicks'); a.go(6); ok(/already/.test(a.said.at(-1)), 'a second one says he has it'); }
{ const a = world([item('paint:gone')]); a.go(6); ok(!a.G.owns('paint:gone') && /no longer/.test(a.said.at(-1)), 'a palette the maker took away gives nothing'); }
{ const a = world([item('paint:sea', 6, { colours: { ...sea.colours, shell: '#000000' } })]), e = a.w.entities.find((x) => x.part?.type === 'kart_part'); ok(e.part.props.colours.shell === '#1155aa', 'a tin shows the colours the palette has now'); }
ok(groupOf(def) === 'owned', 'found parts follow the collectibles when he dies'); ok(fitsInside(def), 'a crate may hold one');

const on = (then) => [{ id: 'r1', enabled: true, when: { on: 'levelStart' }, if: [], then }];
{ const a = world([], on([{ do: 'giveKartPart', value: 'nitro:shield' }, { do: 'giveKartPart', value: 'body:lassmobile' }, { do: 'giveKartPart', value: 'paint:sea' }])); a.s.settle(3); ok(a.G.owns('nitro:shield') && a.G.owns('body:lassmobile') && a.G.owns('paint:sea'), 'a rule gives parts, karts and palettes');
  const b = world([], on([{ do: 'takeKartPart', value: 'nitro:shield' }]), { owns: ['nitro:shield'] }); b.s.settle(3); ok(!b.G.owns('nitro:shield'), 'a rule takes one away'); }
for (const x of ['giveKartPart', 'takeKartPart']) ok(V.ALL_ACTIONS.includes(x) && /Slicks/.test(V.describeAction({ do: x, value: 'wheels:slicks' })), 'it reads as a sentence: ' + V.describeAction({ do: x, value: 'wheels:slicks' }));
{ const a = world(), st = resolveStock(a.c, 'kart:wheels:slicks:25, kart:body:ladmobile, kart:paint:sea:9, kart:wheels:nope:3'); ok(st.length === 3 && st[0].price === 25 && st[0].label === 'Slicks' && st[2].label === 'Sea', 'kart parts in a shop');
  ok(grant(a.c, null, st[0]) === '' && a.G.owns('wheels:slicks') && !!grant(a.c, null, st[0]), 'bought once, never twice'); }
{ const s = settingsOf({ settings: { karts: { owns: ['horn:duck'] } }, parts: [] }, { karts: { owns: ['wheels:slicks'], byUse: true, palettes: { sea } } }); ok(s.karts.owns.length === 2 && s.karts.byUse && s.karts.palettes.sea, 'what the whole game says and what the level says join'); }
console.error = real; ok(!errs.length, 'no errors: ' + errs[0]); log(`${n} checks, ${bad} failed`); process.exit(bad ? 1 : 0);
