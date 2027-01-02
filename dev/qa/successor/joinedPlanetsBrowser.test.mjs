// Joined planets in the real editor: made into planets with the switch they become one; the pull changes for all of them in one undo step; switched off, a
// piece is by itself again; a click meets the filled corner; "Uncouple gravity fields" gives one Gravity Shape.   node joinedPlanetsBrowser.test.mjs
import { ensureDist, openApp, sleep } from '../lib.mjs';
const A = await openApp(ensureDist(), { width: 1280, height: 720 }), { pg, errors } = A; let bad = 0;
const ok = (good, name, note = '') => { if (!good) bad++; console.log(good ? '  ok  ' : '  FAIL', name, note); };
const until = async (fn, arg, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(150)) if (await pg.evaluate(fn, arg)) return true; return false; };
const joined = (n) => until((k) => (app.editor.scene3d.joined?.size || 0) === k && !app.editor.scene3d.joinDirty, n), props = (id) => pg.evaluate((i) => structuredClone(app.editor.store.get(i).props), id), select = async (...ids) => { await pg.evaluate((x) => app.editor.setSelection(x), ids); await sleep(500); };
const press = (k) => pg.evaluate((q) => { const b = document.querySelector(`[data-tb="prop:${q}"] button.tb-toggle`); b?.click(); return !!b; }, k);
await pg.evaluate(() => { const p = (id, type, pos, scale) => ({ id, type, pos, scale, props: {}, yaw: 0, rot: 0 }); app.editor.store.load({ version: 1, name: 'J', settings: { killY: -60 }, parts: [p('st', 'start', [0, 40, 0], [1, 1, 1]), p('a', 'terrain_block', [0, 0, 0], [2, 4, 2]), p('b', 'terrain_block', [0, 4, 0], [1, 6, 1])] }); });
await sleep(800); await select('a', 'b'); await pg.evaluate(() => { for (const h of document.querySelectorAll('.tb-xsec-h')) if (!h.parentElement.classList.contains('open')) h.click(); }); await sleep(300);
ok(await press('planet') && await joined(2) && (await props('a')).planetJoin === true, 'two pieces that touch, made into planets, are one');
const hit = await pg.evaluate(() => { const ed = app.editor, rc = ed.raycaster, T = rc.ray.origin.constructor; rc.set(new T(4.3, 20, 0), new T(0, -1, 0)); rc.near = 0; rc.far = Infinity; return rc.intersectObjects(ed.scene3d.cullForRay(rc.ray, ed.surfacePickables(null)), true)[0]?.point.y; });
ok(hit > 4.4 && hit < 6.5, 'a click between them meets the filled corner', `${hit?.toFixed(2)} m, and the piece below ends at 4`);
await select('a'); await pg.evaluate(() => { const i = document.querySelector('[data-tb="prop:reach"] input[type=number]') || document.querySelector('[data-tb="prop:reach"] input'); i.focus(); i.value = '17'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); }); await sleep(500);
ok((await props('a')).reach === 17 && (await props('b')).reach === 17, 'its pull is changed on all of it'); await pg.evaluate(() => app.editor.undo()); await sleep(300); ok((await props('a')).reach === undefined && (await props('b')).reach === undefined, 'and comes back in one step');
ok(await press('planetJoin') && await joined(0), 'switched off, each is a planet of its own'); await pg.evaluate(() => app.editor.undo()); ok(await joined(2), 'and one again after undo');
await pg.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent === 'Uncouple gravity fields')?.click()); await sleep(900);
const f = await pg.evaluate(() => app.editor.store.parts.filter((p) => p.type === 'gravity_shape').map((p) => p.props)); ok(f.length === 1 && f[0].shape === 'joined' && f[0].pieces.length === 2 && (await props('b')).gravityUncoupled, 'uncoupled, they give one Gravity Shape');
ok(!errors.length, 'no errors', errors.join('; ')); await A.close(); console.log(bad ? `${bad} failed` : 'all ok'); process.exit(bad ? 1 : 0);
