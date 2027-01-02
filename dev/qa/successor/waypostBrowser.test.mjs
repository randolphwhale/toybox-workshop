// The looks of a Waypost in the real editor and game: choosing one, its colours, the clothes of the one behind the counter, and the gargoyle
// that carries the hero off: within a level, skipped, and to another level. The rules of travelling: map.test.mjs.
//   npx vite build --outDir /tmp/qa/dist && node dev/qa/successor/waypostBrowser.test.mjs [--dist DIR] [--shots DIR]
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { openApp, DIST, opt, sleep, finish, log } from '../lib.mjs';

const shots = opt('shots', null); if (shots) mkdirSync(shots, { recursive: true });
const { pg, errors, close } = await openApp(opt('dist', DIST), { width: 1280, height: 800 });
const offenders = []; let n = 0, k = 0;
const test = async (name, fn) => { n++; try { await fn(); log('  PASS', name); } catch (e) { offenders.push(`${name}: ${String(e.message).slice(0, 200)}`); log('  FAIL', name, e.message); await shot('fail-' + n); } };
const shot = (name) => shots && pg.screenshot({ path: `${shots}/${name}.png` }), ev = (f, a) => pg.evaluate(f, a);
const until = async (f, a, ms = 25000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(120)) if (await ev(f, a)) return; throw new Error('waited for ' + f); };
const P = (type, pos, props = {}, scale = [1, 1, 1]) => ({ id: 'p' + k++, type, pos, rot: 0, yaw: 0, scale, props }), level = (...parts) => ({ version: 1, name: 'Ways', settings: { sky: 'day' }, ext: {}, parts: [P('start', [0, 0, 1.9]), P('terrain_block', [0, -1, -12], {}, [14, 1, 24]), ...parts] });
const find = (name) => ev((x) => { for (const e of app.world.entities) if (e.isWaypost) e.activate(); const M = app.world.ctx.map; return !!M.travel(M.posts().find((q) => q.label === x)); }, name), ready = () => until(() => app.mode === 'play' && !!app.world?.ctx.player);
const colours = () => ev(() => [...document.querySelectorAll('.tb-paints .tb-paint span')].map((s) => s.textContent));

try {
  await test('the editor: four looks, their own colours, and the clothes of the one at the counter', async () => {
    const l = level(P('waypost', [0, 0, 0], { name: 'Mill' })), id = l.parts[2].id; await ev(([l, id]) => { app.store.load(l); app.editor.setSelection([id]); }, [l, id]); await sleep(900);
    const choose = async (w) => { assert(await ev((w) => { const b = [...document.querySelectorAll('.tb-wordtoggle button')].find((x) => x.textContent === w); b?.click(); return !!b; }, w), w); await sleep(700); }, clothes = () => ev(() => !!document.querySelector('[data-open=member-clothes]'));
    const open = () => ev(() => { if (!document.querySelector('.tb-paints')) [...document.querySelectorAll('.tb-props .tb-xsec-t')].find((e) => /^Appearance/.test(e.textContent))?.click(); });
    await sleep(1500); await open(); await until(() => document.querySelectorAll('.tb-wordtoggle button').length >= 4); await until(() => document.querySelectorAll('.tb-paints > *').length > 0); assert.deepEqual(await colours(), ['Light', 'Boards', 'Wood', 'Stone']); assert(!await clothes());
    await choose('Globe'); assert.deepEqual(await colours(), ['Light', 'Wood', 'Sea', 'Land']); await shot('globe'); await choose('Gargoyle'); assert.deepEqual(await colours(), ['Light', 'Stone', 'Beast']); await shot('gargoyle');
    await choose('Map stand'); assert.deepEqual(await colours(), ['Light', 'Wood', 'Sea', 'Land']); assert(await clothes(), 'their clothes'); assert.match(await ev(() => document.querySelector('.tb-props').innerText + [...document.querySelectorAll('.tb-props option')].map((o) => o.textContent).join()), /Plum curls[^]*Bald, grey beard/, 'an NPC to choose'); await shot('kiosk');
    await ev(() => document.querySelector('[data-open=member-clothes]').click()); await until(() => !!document.querySelector('.we-root')); await sleep(1200); await shot('clothes'); await pg.keyboard.press('Escape'); await sleep(400);
    await ev((id) => { const p = app.store.getLevel().parts.find((x) => x.id === id); app.editor.ui && (p.props.staffed = false); app.store.load(app.store.getLevel()); app.editor.setSelection([id]); }, id); await sleep(700); assert(!await clothes(), 'nobody there, no clothes');
  });
  const two = () => level(P('waypost', [0, 0, 0], { name: 'Ruin', look: 'gargoyle' }), P('waypost', [0, 0, -18], { name: 'Mill' }));
  await test('the gargoyle carries him to the other Waypost and comes home', async () => {
    await ev((l) => { app.store.load(l); app.enterPlay(); }, two()); await ready(); await sleep(1500); assert(await find('Mill')); await until(() => app.world.player.mounted?.riderPose === 'hang'); await sleep(500); await shot('carried'); const hearts = await ev(() => { const g = app.world.game, h = g.hearts; app.world.player.hurt?.(1, {}); return [h, g.hearts]; }); assert.equal(hearts[0], hearts[1], 'nothing hurts him on the way');
    await until(() => !app.world.player.mounted && Math.abs(app.world.player.pos.z + 16.2) < 0.6); assert(await ev(() => app.world.player.pos.y < 1)); await shot('landed'); await ev(() => { const e = app.world.entities.find((e) => e.look === 'gargoyle'); if (e.home) e.home.t = Math.max(e.home.t, -0.3); }); await until(() => app.world.entities.find((e) => e.look === 'gargoyle').home === null); assert(await ev(() => app.world.entities.find((e) => e.look === 'gargoyle').beast.visible));
  });
  await test('it also brings him to its own pillar, and the jump key skips the flight', async () => {
    assert(await find('Ruin')); await until(() => !app.world.player.mounted && Math.abs(app.world.player.pos.z - 1.8) < 0.6); await sleep(600); assert(await find('Mill')); await sleep(900); const t = Date.now(); for (let i = 0; i < 12 && await ev(() => app.world.player.pos.z > -10 || !!app.world.player.mounted); i++) { await pg.keyboard.press('Space', { delay: 250 }); await sleep(150); }
    await until(() => !app.world.player.mounted && app.world.player.pos.z < -10); log('   skipped in', Date.now() - t, 'ms'); await ev(() => app.exitPlay()); await sleep(500);
  });
  await test('to another level of the game: out of this one, and down out of the sky in the next', async () => {
    const a = level(P('waypost', [0, 0, 0], { name: 'Ruin', look: 'gargoyle' })), b = level(P('waypost', [5, 0, -9], { name: 'Harbour', look: 'globe' })), id = b.parts[2].id; a.name = 'One'; b.name = 'Two';
    await ev(([a, b]) => app.playGame({ format: 'toybox-game', title: 'Two', levels: { l1: { name: 'One', level: a }, l2: { name: 'Two', level: b } }, worlds: [{ id: 'w1', name: 'World', levels: ['l1', 'l2'] }], saveSlots: 1 }, { skipTitle: true, from: 'l1', unlockAll: true }), [a, b]); await ready(); await until(() => app.world.entities.some((e) => e.look === 'gargoyle')); await sleep(1500);
    await ev((id) => { app.world.ctx.save.data.map = { ...app.world.ctx.save.data.map, l2: { p: [id] } }; }, id); assert(await find('Harbour')); await until(() => app.world?.entities.some((e) => e.label === 'Harbour') && !!app.world.ctx.player, null, 40000); await until(() => app.world.player.mounted?.isFlight); await sleep(500); await shot('next-level');
    await until(() => !app.world.player.mounted); const at = await ev(() => app.world.player.pos.toArray()); assert(Math.hypot(at[0] - 5, at[2] + 7.2) < 0.8 && at[1] < 1, 'at the Harbour: ' + at);
  });
} finally { await close(); }
finish({ name: 'waypostBrowser', status: offenders.length || errors.length ? 'FAIL' : 'PASS', summary: `${n} checks`, metrics: { checks: n }, offenders: [...offenders, ...errors.slice(0, 5)] });
