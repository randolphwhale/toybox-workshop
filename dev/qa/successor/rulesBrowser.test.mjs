// Rules where one entry of the list stands for several (logic/vocab.js SHOWN_AS), and the questions with a list, in the real editor.
//   npx vite build --outDir /tmp/qa/dist && node dev/qa/successor/rulesBrowser.test.mjs [--dist DIR] [--shots DIR]
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { openApp, DIST, opt, sleep, finish, log } from '../lib.mjs';

const shots = opt('shots', null); if (shots) mkdirSync(shots, { recursive: true });
const { pg, errors, close } = await openApp(opt('dist', DIST), { width: 1280, height: 900 });
const offenders = []; let n = 0;
const test = async (name, fn) => { n++; try { await fn(); log('  PASS', name); } catch (e) { offenders.push(`${name}: ${String(e.message).slice(0, 200)}`); log('  FAIL', name, e.message); } };
const shot = (name) => shots && pg.screenshot({ path: `${shots}/${name}.png` }), ev = (f, a) => pg.evaluate(f, a);
const until = async (f, a, ms = 30000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(150)) if (await ev(f, a)) return; throw new Error('waited for ' + f); };
const level = (settings, parts = []) => ({ version: 1, name: 'Rules', settings: { sky: 'day', ...settings }, ext: {}, parts: [['start', [0, 0, 4]], ['block', [0, -1, 0], {}, [16, 1, 16]], ...parts].map(([type, pos, props = {}, scale = [1, 1, 1]], i) => ({ id: 'p' + i, type, pos, rot: 0, yaw: 0, scale, props })) });
const load = async (...a) => { await ev((x) => { if (app.mode === 'play') app.exitPlay(); app.store.load(x); app.editor.clearSelection(); }, level(...a)); await sleep(500); };
const key = async (k) => { await pg.keyboard.press(k); await sleep(350); }, play = async () => { await ev(() => app.enterPlay()); await until(() => app.mode === 'play' && !!app.world?.ctx.player); await sleep(1200); };
const pick = async (id) => { await ev((i) => app.editor.setSelection([i]), id); await sleep(500); }, props = (id) => ev((i) => app.store.getLevel().parts.find((p) => p.id === i).props, id);

const rule = () => ev(() => app.store.getLevel().ext.rules?.list?.[0] || app.store.getLevel().ext.rules?.[0]);
const chip = async (sel, text) => { assert(await ev(([s, t]) => { const c = [...document.querySelectorAll(s)].find((x) => x.textContent.trim() === t); c?.click(); return !!c; }, [sel, text]), `no chip "${text}" in ${await ev(() => document.querySelector('.tbr-card')?.innerText)}`); await sleep(300); };
const options = () => ev(() => [...document.querySelectorAll('.tbr-pop .tbr-opt > span')].map((x) => x.textContent)), choose = async (text) => { await chip('.tbr-pop .tbr-opt > span', text); };
const open = async (r, parts, settings = {}) => { await ev(([x, rules]) => { x.ext.rules = rules; app.store.load(x); app.editor.ui.openPanel('rules'); }, [level(settings, parts), [{ id: 'r1', name: 'R', color: '#f80', once: true, ...r }]]); await sleep(700); };

try {
  await test('collects all, this many, any: one entry, and the old rule reads as it did', async () => {
    await open({ when: { on: 'collectedN', group: 'Coins', n: 2 }, then: [{ do: 'win' }] }, [['coin', [2, 0, 0], { $group: 'Coins' }], ['coin', [4, 0, 0], { $group: 'Coins' }]]);
    await shot('collects'); await chip('.tbr-card .tbr-chip', 'this many:'); assert.deepEqual(await options(), ['all', 'this many:', 'any']); await choose('all'); let r = await rule(); assert.equal(r.when.on, 'collectedAll'); assert.equal(r.when.group, 'Coins'); assert.equal(r.when.n, undefined);
    await chip('.tbr-card .tbr-chip', 'all'); await choose('this many:'); assert.deepEqual((await rule()).when, { on: 'collectedN', n: 3, group: 'Coins' });
    await ev(() => document.querySelector('.tbr-card .tbr-chip.verb').click()); await sleep(300); const l = await options(); await shot('list'); assert.equal(l.filter((x) => /collects/.test(x)).length, 1, l.filter((x) => /collects/.test(x)).join()); assert.equal(l.filter((x) => /are defeated/.test(x)).length, 1); assert.equal(l.filter((x) => /goal.*(reached|completed)/i.test(x)).length, 1, l.join('|')); await pg.keyboard.press('Escape');
  });
  await test('a goal is reached: of this level or one for several places', async () => {
    await open({ when: { on: 'objectiveDone' }, then: [{ do: 'win' }] }, [], { objectives: [{ type: 'collect', tag: 'coin', count: 2 }, { type: 'defeat', count: 1, label: 'Beat the boss' }], goals: { shells: { type: 'collect', tag: 'coin', count: 9, name: 'All shells' } } });
    await chip('.tbr-card .tbr-chip', 'any goal of the level'); await shot('goals'); assert.deepEqual(await options(), ['any goal of the level', 'all goals of the level', 'Collect 2 coins', 'Beat the boss', 'All shells']);
    await choose('All shells'); assert.deepEqual((await rule()).when, { on: 'goalDone', group: 'shells' }); await chip('.tbr-card .tbr-chip', 'All shells'); await choose('Beat the boss'); assert.deepEqual((await rule()).when, { on: 'objectiveDone', id: 'Beat the boss' });
    await chip('.tbr-card .tbr-chip', 'Beat the boss'); await choose('Collect 2 coins'); assert.deepEqual((await rule()).when, { on: 'objectiveDone', id: '0' }); await chip('.tbr-card .tbr-chip', 'Collect 2 coins'); await choose('all goals of the level'); assert.equal((await rule()).when.id, 'all');
  });
  await test('change the time: one entry, which change is a choice', async () => {
    await open({ when: { on: 'levelStart' }, then: [{ do: 'calendarAdvance', value: 24, delay: 2 }] });
    await chip('.tbr-card .tbr-chip', 'move on by'); await shot('time'); assert.equal((await options()).length, 9); await choose('set the season to'); let a = (await rule()).then[0]; assert.deepEqual(a, { do: 'calendarSeason', value: 'auto', delay: 2 });
    await ev(() => document.querySelector('.tbr-card .tbr-line.then .tbr-chip.verb').click()); await sleep(300); assert.equal((await options()).filter((x) => x === 'change the time').length, 1); await pg.keyboard.press('Escape');
  });
  await test('questions: a list for powers, abilities, weather, moves and the party', async () => {
    await open({ when: { on: 'levelStart' }, if: [{ power: 'wings' }, { ability: 'dash', has: true }, { weather: 'rain', is: true }, { move: 'dive', is: true }, { party: 'ada', is: true }, { power: 'my_old_one' }], then: [{ do: 'win' }] }, [['party_member', [3, 0, 0], { name: 'Ada' }]]);
    await shot('asks'); const t = await ev(() => document.querySelector('.tbr-card').innerText.replace(/\s+/g, ' ')); for (const w of ['Wings', 'Comet Dash', 'rainy', 'dive', 'Ada', 'my_old_one']) assert(t.includes(w), w + ' in ' + t);
    for (const [c, more] of [['Wings', 'Zoom Boots'], ['Comet Dash', 'Wisp Cape'], ['rainy', 'snowy'], ['dive', 'ground pound']]) { await chip('.tbr-card .tbr-chip', c); assert((await options()).includes(more), more); await pg.keyboard.press('Escape'); await sleep(150); }
    await chip('.tbr-card .tbr-chip', 'rainy'); await choose('snowy'); assert.equal((await rule()).if[2].weather, 'snow');
  });
} finally { await close(); }
finish({ name: 'rulesBrowser', status: offenders.length || errors.length ? 'FAIL' : 'PASS', summary: `${n} checks`, metrics: { checks: n }, offenders: [...offenders, ...errors.slice(0, 5)] });
