// A palette made in one level is a paint in every level of its game, and the garage in the pause menu can be switched on for a whole game.
import { giveGame, gameSettings, settingsOf } from '../../../src/game/forPlay.js'; import { minifyLevel } from '../../../src/core/LevelStore.js';
let n = 0, bad = 0; const ok = (c, what) => { n++; if (!c) { bad++; console.log('FAIL ' + what); } };
const pal = { name: 'Sea', colours: { shell: '#112233', trim: '#223344', accent: '#334455', seat: '#445566' } }, a = { name: 'A', settings: { karts: { palettes: { sea: pal }, owns: ['wheels:slicks'] } }, parts: [] }, b = { name: 'B', settings: {}, parts: [] };
for (const stored of [a, { min: minifyLevel(a) }]) { const game = { options: {}, levels: { a: stored, b } }, s = settingsOf(giveGame(structuredClone(b), game)); ok(s.karts?.palettes?.sea?.name === 'Sea', 'the palette reaches the other level'); ok(!s.karts.owns, 'what level A hands out stays there'); }
ok(gameSettings({ options: { karts: { anywhere: true } }, levels: {} }).karts.anywhere, 'the whole game allows the garage'); ok(!settingsOf({ settings: { karts: { anywhere: false } } }, { karts: { anywhere: true } }).karts.anywhere, 'one level can say no'); ok(!gameSettings({ options: {}, levels: { b } })?.karts, 'nothing said, nothing stored');
console.log(`${n} checks, ${bad} failed`); process.exit(bad ? 1 : 0);
