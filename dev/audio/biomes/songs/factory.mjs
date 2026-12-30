// The night shift. Three motifs were tried: a falling pair of gears (D Bb, D A, D G), a blues crawl (G Bb C Db C), and a press that goes
// "stamp, stamp, hisss" (G . . G . . E flat------ D). The press won: it can be tapped, the machines can play it as well as the sax, and its long
// leaning note sounds different over every chord the bass walks down to.
import { song, comp, arp } from '../kit.mjs';
const s = song({ name: 'Stamp, Stamp, Hiss', bpm: 112, key: 'G minor', about: 'The night shift in a toy factory. A press goes stamp, stamp, hiss, and the saxophone makes a tune of it; at the lunch break somebody whistles it, until the steam whistle calls everyone back.' });
s.lane('tune', 'sax', { volume: 1.12, pan: 0, room: 0.16 })
  .lane('trumpet', 'trumpet', { volume: 0.98, pan: 0.15, room: 0.2 })
  .lane('brass', 'brass', { volume: 0.7, pan: -0.2, room: 0.18 })
  .lane('keys', 'epiano', { volume: 0.55, pan: -0.35, room: 0.14 })
  .lane('guitar', 'electric_guitar', { volume: 0.95, pan: 0.4, room: 0.1 })
  .lane('organ', 'organ', { volume: 0.45, pan: 0.25, room: 0.2 })
  .lane('gears', 'marimba', { volume: 0.5, pan: 0.35, room: 0.2 })
  .lane('whistle', 'whistle', { volume: 1.1, pan: -0.1, room: 0.3 })
  .lane('steam', 'calliope', { volume: 0.62, pan: 0.2, room: 0.3 })
  .lane('bass', 'electric_bass', { volume: 0.88, room: 0 })
  .lane('kit', 'club_drums', { volume: 0.68, room: 0.05 })
  .lane('pots', 'kitchen_drums', { volume: 0.5, pan: -0.3, room: 0.12 });

// ---- the floor under it all
const STAIRS = 'G1:3 .:3 G2\':2 .:2 F2:2 G2\':2 F#1:2 | F1:3 .:3 F2\':2 .:2 D2:2 C2\':2 F1:2 | E1:3 .:3 E2\':2 .:2 Bb1:2 D2\':2 E2:2 | Eb2:5 Bb1:1 Eb2\':2 D2:3 D2\':3 F#1:2';
const SCRATCH = '..o..x.,..o..x,. | ..o..x.,..o.x..,';
const press = { boom: 'x..x......x..... | x..x......x..o..', open_hat: '......x.........', snap: '....X.......X... | ....X.......X..,', hat: 'x.o.x...x.o.x.oo | x.o.x...xoo.x.o.' };

// ---- the machines start: two bars of press and bass, then the band leans in
const I = 'Gm9 | Gm9 | Gm9 | Ebmaj9:8 D7b9:8';
s.part('In', { chords: I,
  bass: 'G1:3 G1\':3 G2\':2 .:2 F2:2 G2\':2 D2:2 | G1:3 G1\':3 G2\':2 Bb1:2 C2:2 Db2\':2 D2:2 | G1:3 G1\':3 G2\':2 .:2 F2:2 G2\':2 F1:2 | Eb2:3 Eb2\':3 Eb2\':2 D2:3 D2\':3 F#1:2',
  gears: { ...arp(I, '0 2 1 3 2 4', { every: 2, low: 'G3', high: 'D5', gate: 0.6 }), v: 0.7, to: 1 },
  guitar: { ...comp(I, SCRATCH, { low: 'A3', high: 'A4', size: 3, gate: 0.4, strum: 0.06 }), v: 0.85 },
  brass: '.:16 | .:16 | .:6 (D4 F4 Bb4)?:10 | (D4 G4 Bb4)!\':3 (D4 G4 Bb4)\':5 (C4 F#4 A4)!\':3 (C4 F#4 A4)\':5',
  kit: { boom: 'x..x......x..... | x..x......x..o.. | x..x......x..... | x..x....x..x....', open_hat: '......x......... | % | % | ................', snap: '................ | ............o... | ....x.......X... | ....x.......xooX', hat: '................ | ........o.o.x.oo | x.o.x...x.o.x.oo | x.o.x.o.x.......' },
  pots: { stockpot: 'x..x............', spoons: '........o..o..o.', jar_pop: '................ | ..............x.', grater: '......o.........' } });

// ---- A: the press gets a tune, and the bass walks down the stairs under it
const A = 'Gm9 | Gm7/F | Em7b5 | Ebmaj9:8 D7b9:8 | Gm9 | Cm9:8 F13:8 | Bbmaj9:8 Ebmaj9:8 | Am7b5:8 D7b9:8';
const HOOK = "G4':3 G4':3 Eb5!:6 D5:4 | .:6 Bb4?:1 C5?:1 Db5:2 C5:2 Bb4':2 G4:2 | G4':3 G4':3 E5!:6 D5:4 | .:2 F5':2 Eb5:2 D5:2 C5:3 A4:3 F#4:2";
const HOOK2 = "G4':3 G4':3 Eb5!:3 F5:1 Eb5:2 D5:4 | .:2 G4:2 Bb4':2 C5:2 Eb5:3 D5:5 | Bb4':3 Bb4':3 G5!:6 F5:4 | Eb5:2 D5:2 C5':2 A4:2 Bb4:3 A4:3 G4:2";
const BASS2 = 'G1:3 .:3 G2\':2 .:2 F2:2 G2\':2 Bb1:2 | C2:5 G1:1 C2\':2 F1:3 F2\':3 A1:2 | Bb1:5 F1:1 Bb1\':2 Eb2:3 Eb2\':3 Bb1:2 | A1:5 Eb2:1 A1\':2 D2:3 C2\':3 F#1:2';
s.part('A', { chords: A, tune: { n: HOOK + ' | ' + HOOK2, late: 0.08 },
  bass: STAIRS + ' | ' + BASS2,
  keys: { ...comp(A, '............x-x. | x--.....x-..x-.. | ........x--..... | x-----..x--..x-- | ............x-x. | x-----..x--..x-- | x-----..x-----.. | x-----..x--..x--', { low: 'D3', high: 'F4', size: 4 }), v: 0.85 },
  guitar: { ...comp(A, SCRATCH, { low: 'A3', high: 'A4', size: 3, gate: 0.4, strum: 0.06 }), v: 0.7 },
  kit: { boom: press.boom + ' | x..x......x..... | x..x....x..x....', open_hat: '......x......... | % | % | ................', snap: '....X.......X...|....X.......X..,|....X..,....X...|....X.......X.oo', hat: 'x.o.x...x.o.x.oo | x.o.x...xoo.x.o. | x.o.x...x.o.x.oo | x.o.x.oox.o.x...' },
  pots: { spoons: '..o..o..o..o..o.', stockpot: 'x..x............', jar_pop: '................ | .............o..' } });

// ---- A2: the brass answers from the other end of the hall, and the way out turns bright
const A2 = 'Gm9 | Gm7/F | Em7b5 | Ebmaj9:8 D7b9:8', OUT = 'Cm9 | F13 | Abmaj9 | Fm7:8 Bb13:8';
const cogs = (c, v, to = v) => ({ ...arp(c, '0 2 1 3 2 4', { every: 2, low: 'G3', high: 'D5', gate: 0.6 }), v, to });
const scratch = (c, v) => ({ ...comp(c, SCRATCH, { low: 'A3', high: 'A4', size: 3, gate: 0.4, strum: 0.06 }), v });
const stabs = (c, beat, v = 0.9) => ({ ...comp(c, beat, { low: 'G3', high: 'D5', size: 4, gate: 0.55 }), v });
const keys = (c, beat, v = 0.85) => ({ ...comp(c, beat, { low: 'D3', high: 'F4', size: 4 }), v, late: 0.06 });
const beat = { boom: press.boom + ' | x..x......x..... | x..x....x..x....', open_hat: '......x......... | % | % | ................', snap: '....X.......X...|....X.......X..,|....X..,....X...|....X.......X.oo', hat: 'x.o.x...x.o.x.oo | x.o.x...xoo.x.o. | x.o.x...x.o.x.oo | x.o.x.oox.o.x...' };
const tins = { spoons: '..o..o..o..o..o.', stockpot: 'x..x............', jar_pop: '................ | .............o..' };
s.part('A2', { chords: A2, tune: { n: HOOK, late: 0.08 }, bass: STAIRS,
  brass: stabs(A2, '................ | X..x............ | ................ | X...............'),
  keys: keys(A2, '............x-x. | ........x-..x-.. | ........x--..... | x-----..x--..x--'), guitar: scratch(A2, 0.7), gears: cogs(A2, 0.6), kit: beat, pots: tins });
s.part('Out', { chords: OUT, tune: { n: ".:2 C5:2 Eb5':2 G5!:6 F5:2 Eb5:2 | D5:6 .:2 F5':2 D5:2 C5':2 A4:2 | .:2 C5:2 Eb5':2 G5!:6 F5:2 Eb5:2 | F5:3 Eb5:3 F5:2 Ab5!:3 G5:3 D5:2", late: 0.08 },
  bass: "C2:3 .:3 C3':2 .:2 Bb2:2 C3':2 G2:2 | F2:3 .:3 F2':2 .:2 Eb2:2 C2':2 A1:2 | Ab1:3 .:3 Ab2':2 .:2 G2:2 Eb2':2 Ab1:2 | F1:3 F2':3 F1:2 Bb1:3 Bb2':3 D2:2",
  brass: stabs(OUT, 'X..x............ | x..x..x---...... | X..x............ | x---....X..x....'),
  keys: keys(OUT, '........x--..... | ........x-..x-.. | ........x--..... | x-----..x--..x--'), guitar: scratch(OUT, 0.7), gears: cogs(OUT, 0.6), kit: beat, pots: tins });

// ---- B: the lift. Everything the bass walked down it now rides up, a half step at a time, and the beat halves
const B1 = 'Ebmaj9 | Edim7 | Bb6/F | D7/F#', B2 = 'Gm9 | F/A:8 Bbmaj9:8 | Cm9:8 C#dim7:8 | D7sus4:8 D7b9:8';
const belt = (c, v, to = v) => ({ ...arp(c, '0 1 2 3 2 1 4 3', { every: 2, low: 'G3', high: 'C5', gate: 0.7 }), v, to });
const pipes = (c, beat, v, to) => ({ ...comp(c, beat, { low: 'D3', high: 'F4', size: 4 }), v, to });
s.part('B1', { chords: B1, trumpet: { n: 'Bb4:6 C5:2 D5:8 | Db5:6 Bb4:2 G4:6 .:2 | Bb4:6 C5:2 F5:6 D5:2 | Eb5:6 C5:2 A4:6 .:2', v: 0.92, to: 0.98, late: 0.06 },
  keys: { n: '.:16 | .:12 [G4 Bb4 Db5 E5]:4 | .:16 | .:12 [A4 C5 D5 F#5]:4', v: 0.8 },
  organ: pipes(B1, 'x---------------', 0.7, 0.85), gears: belt(B1, 0.75),
  bass: 'Eb2:10 Bb1:2 Eb2:4 | E2:10 G2:2 E2:4 | F2:10 D2:2 F2:4 | F#2:10 D2:2 F#2:4',
  kit: { boom: 'x.........x..... | % | % | x.........x...o.', snap: '........x....... | % | % | ........x......o', hat: 'o...o...o...o... | % | % | o...o...o...o.o.' },
  pots: { spoons: '..x..o..x..o..x.', stockpot: 'x..x............', jar_pop: '......x......... | ..............o.' } });
const top = 'G4:2 Bb4:4 D5:2 F5:8 | C5:3 F5:3 C5:2 D5:3 F5:3 D5:2 | Eb5:3 G5:3 Eb5:2 E5:3 G5:3 Bb5!:2 | A5:6 G5:2 F#5:2 Eb5:2 C5:2 A4:2';
s.part('B2', { chords: B2, trumpet: { n: top, v: 0.95, to: 1.05, late: 0.06 }, organ: pipes(B2, 'x--------------- | x-------x------- | % | %', 0.85, 1), gears: belt(B2, 0.8, 1),
  bass: 'G2:8 D2:4 G2:4 | A2:8 Bb2:8 | C3:8 C#3:8 | D3:4 A2:4 D2:4 F#1:4',
  kit: { boom: 'x.........x..... | x.......x....... | x...x...x...x... | x.......x.......', snap: '........x....... | % | ....o.......o... | ....x...o.x.,oxX', hat: 'x.o.o.o.x.o.o.o. | % | x.o.x.o.x.o.x.o. | x.......o.......' },
  pots: { spoons: '..x..o..x..o..x.', stockpot: 'x..x............ | x..x....x..x....' } });

// ---- C: lunch. The machines idle, somebody whistles the press's tune; then the steam whistle blows
const C = 'Gm9 | Gm9 | Abmaj7/G | Abmaj7/G | Gbmaj9 | Gbmaj9 | Cm7b5 | F7b9';
s.part('C', { chords: C, whistle: { n: "D4':3 D4':3 Bb4:6 A4:4 | .:4 F4:2 G4':2 A4:2 G4:2 D4:4 | Eb4':3 Eb4':3 C5:6 Bb4:4 | .:4 Ab4:2 Bb4':2 C5:2 Bb4:2 G4:4 | Db4':3 Db4':3 Bb4:6 Ab4:4 | .:4 F4:2 Ab4':2 Bb4:4 F4:4 | .:16 | .:16", late: 0.12 },
  steam: ".:16 | .:16 | .:16 | .:16 | .:16 | .:16 | (Gb4 C5 Eb5)':3 (Gb4 C5 Eb5)':3 (Gb4 C5 Eb5):10 | (Gb4 A4 Eb5)':3 (Gb4 A4 Eb5)':3 (Gb4 A4 Eb5):8 .:2",
  gears: { ...arp(C, '0 2 1 . 3 . 2 1', { every: 2, low: 'F3', high: 'C5', gate: 0.7 }), v: 0.75, to: 1 },
  keys: keys(C, '................ | ................ | x--------------- | ................ | x--------------- | ................ | x--------------- | x-------x-..x-..', 0.7),
  bass: { n: ".:16 | .:12 D2':2 F#1:2 | G1:6 .:4 G2':2 Eb2:4 | G1:6 .:4 G2':2 G1:4 | Gb1:6 .:4 Gb2':2 Db2:4 | Gb1:6 .:4 Gb2':2 Bb1:4 | C2:3 C2':3 C2:4 Gb2:3 C2':3 | F1:3 F1':3 F2:2 F1:3 F2':3 A1:2", v: 0.75, to: 1 },
  brass: '.:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:8 (A3 Eb4 Gb4):3^0.8 (A3 Eb4 Gb4):3^1 (A3 Eb4 A4):2^1.1',
  kit: { boom: '................ | % | % | % | % | % | x..x............ | x..x..x.x.x.x.x.', open_hat: '......,......... | % | % | % | % | % | % | ................', snap: '................ | % | % | % | % | % | ............,.,, | ,.,.,.,.,,ooooxX', hat: '................ | % | ,...,...,...,... | % | ,.,.,.,.,.,.,.,. | % | % | o.o.o.o.o.o.o...' },
  pots: { stockpot: 'o..o............', spoons: '..........o..... | ..........o..o..', jar_pop: '................ | ......o.........', glass: '............o... | ................' } });

// ---- D: everybody back, a minor third higher and at full speed. Brass and saxophone throw the tune back and forth
const D = 'Bbm9 | Bbm7/Ab | Gm7b5 | Gbmaj9:8 F7b9:8 | Ebm9 | Ab13 | Dbmaj9:8 Gbmaj9:8 | Fm7:8 Bb13:8';
s.part('D', { chords: D,
  brass: { n: "(F4 Bb4)!':3 (F4 Bb4)':3 (Bb4 Gb5)!:6 (Ab4 F5):4 | .:16 | (G4 Bb4)!':3 (G4 Bb4)':3 (Bb4 G5)!:6 (Bb4 F5):4 | .:16 | .:14 (Db4 Gb4 Bb4)':2 | .:12 (C4 Gb4 Bb4)!':3 (C4 Gb4 Bb4)':1 | (F4 Ab4)!':3 (F4 Ab4)':3 (Ab4 F5)!:6 (Bb4 Eb5):4 | (Eb4 Ab4):6 .:2 (D4 Ab4)!':3 (D4 G4)':5", v: 1.2, late: 0.05 },
  tune: { n: ".:16 | .:6 Db5?:1 Eb5?:1 E5:2 Eb5:2 Db5':2 Bb4:2 | .:16 | .:2 Ab5':2 Gb5:2 F5:2 Eb5:3 C5:3 A4:2 | .:2 Bb4:2 Db5':2 Eb5:2 F5:3 Eb5:3 Db5:2 | C5':3 Eb5':3 F5!:5 .:5 | .:16 | .:2 Eb5':2 F5:2 Ab5:2 G5:3 F5:3 D5:2", late: 0.08 },
  bass: "Bb1:2 Bb2':2 Bb1:2 Bb2':2 Bb1:2 Bb2':2 F2:2 A1:2 | Ab1:2 Ab2':2 Ab1:2 Ab2':2 Ab1:2 Ab2':2 F2:2 Ab1:2 | G1:2 G2':2 G1:2 G2':2 G1:2 G2':2 Db2:2 G1:2 | Gb1:2 Gb2':2 Gb1:2 Gb2':2 F1:2 F2':2 F1:2 A1:2 | Eb2:2 Eb3':2 Eb2:2 Eb3':2 Eb2:2 Eb3':2 Bb1:2 Eb2:2 | Ab1:2 Ab2':2 Ab1:2 Ab2':2 Ab1:2 Ab2':2 Eb2:2 C2:2 | Db2:2 Db3':2 Db2:2 Db3':2 Gb1:2 Gb2':2 Gb1:2 Gb2':2 | F1:2 F2':2 F1:2 F2':2 Bb1:2 Bb2':2 C2:2 D2:2",
  keys: keys(D, '..x-........x-x- | ..x-..x-..x-..x- | % | % | % | % | % | %', 0.8), guitar: { ...arp('Bbm | Bbm | Gdim | Gb F | Ebm | Ab | Db Gb | Fm Bb', '0 . 0 2 . 1 . 0 2 . 1 . 0 . 2 1', { every: 1, low: 'A3', high: 'A4', size: 3, gate: 0.6 }), v: 0.9 }, organ: pipes(D, '................ | x--------------- | ................ | x-------x------- | x--------------- | % | x-------x------- | %', 0.7, 0.9),
  kit: { boom: 'x...x...x...x... | % | % | x...x...x...x.x.', snap: '....X.......X... | ....X.......X..o', open_hat: '..o...o...o...o.', cowbell: 'o..o......o..o.. | %', hat: 'x..ox..ox..ox..o', crash: 'x............... | ................ | % | % | % | % | % | %' }, pots: { stockpot: 'x..x............', frying_pan: '................ | ......o.........' } });

// ---- B again, now with the saxophone under the trumpet; A again, and the machine sticks
s.vary('B3', 'B2', { tune: { n: 'D4:2 G4:4 Bb4:2 D5:8 | A4:3 C5:3 A4:2 Bb4:3 D5:3 Bb4:2 | C5:3 Eb5:3 C5:2 Bb4:3 E5:3 G5:2 | D5:6 Eb5:2 C5:4 A4:2 F#4:2', v: 0.68, to: 0.85 },
  brass: { ...comp(B2, '................ | ................ | x-----..x-----.. | x-----..X..X....', { low: 'G3', high: 'D5', size: 4 }), v: 0.5, to: 0.8 },
  kit: { boom: 'x..x......x..... | x..x....x..x.... | x..x..x.x..x..x. | x.......x.......', snap: '....x.......x... | % | % | ....X..oX..o,oxX', open_hat: '......o......... | % | ................ | %', hat: 'x.o.x...x.o.x.oo | % | x.o.x.o.x.o.x.o. | x.o.x.o.x.......' } });
const E = 'Gm9 | Cm9:8 F13:8 | Bbmaj9:8 Ebmaj9:8 | Am7b5:8 D7b9:8';
s.part('End', { chords: E, tune: { n: "G4!':3 G4!':3 Eb5!:6 D5:4 | .:2 G4:2 Bb4:1 C5:1 Db5:1 C5:1 Eb5:3 D5:5 | Bb4':3 Bb4':3 G5!:6 F5:4 | Eb5:2 D5:2 C5':2 A4:2 Bb4:3 A4:3 G4:2", late: 0.08 },
  trumpet: { n: ".:16 | .:16 | D5':3 D5':3 Bb5:6 A5:4 | G5:2 F5:2 Eb5':2 C5:2 D5:3 C5:3 Bb4:2", v: 0.75 },
  brass: "(F4 Bb4)!':3 (F4 Bb4)':3 .:10 | .:8 .:4 (Eb4 A4)':1 .:1 (Eb4 A4)!':2 | (D4 F4):6 .:2 (D4 G4 Bb4):6 .:2 | (C4 Eb4 G4):6 .:2 (C4 F#4)!':3 (C4 F#4)':5",
  bass: "G1!':3 G1!':3 .:10 | .:12 F1':2 A1:2 | Bb1:5 F1:1 Bb1':2 Eb2:3 Eb2':3 Bb1:2 | A1:5 Eb2:1 A1':2 D2:3 C2':3 F#1:2",
  keys: keys(E, 'x..x............ | ................ | x-----..x-----.. | x-----..x--..x--'), guitar: { ...comp(E, 'x..x............ | ............o.x. | ..o..x.,..o..x,. | ..o..x.,..o.x..,', { low: 'A3', high: 'A4', size: 3, gate: 0.4, strum: 0.06 }), v: 0.8 },
  organ: pipes(E, '................ | ................ | x-------x------- | x-------x-------', 0.8, 0.9),
  kit: { boom: 'X..X............ | ............x.x. | x..x....x..x.... | x..x....x.......', open_hat: '......X......... | ................ | ......x......... | ................', snap: 'X..X............ | ............x.X. | ....X.......X... | ....X...o.oo..X.', hat: '................ | % | x.o.x...x.o.x.oo | x.o.x.o.........', crash: '................ | % | x............... | ................' },
  pots: { stockpot: 'X..X............ | ................ | x..x............ | x..x............', spoons: '................ | ..o..o..o....... | ..o..o..o..o..o. | %', jar_pop: '..............o. | ................ | % | %' } });
export default s.order('In A A2 Out B1 B2 C D B1 B3 A2 End').done();
