import { song, comp } from '../kit.mjs';
// Scene: a run across a thin crust of rock while the mountain wakes under it.
// Motif: three quick steps and a leap in 3+3+2 (B D C# -> F#). The first try drops short, the second clears the gap.
const s = song({ name: 'Leap the Lava', bpm: 138, key: 'B minor', about: 'A run across thin rock while the volcano wakes. The trumpet theme takes three quick steps and a leap: the first falls short, the second clears the gap.' });
s.lane('tune', 'trumpet', { volume: 1, room: 0.22, pan: 0, filter: 11000 })
  .lane('horn', 'brass', { volume: 0.66, room: 0.3, pan: -0.28, filter: 5000 })
  .lane('low', 'brass', { volume: 0.52, room: 0.18, pan: 0.22, filter: 3500 })
  .lane('strings', 'strings', { volume: 1, room: 0.3, pan: -0.15 })
  .lane('flute', 'flute', { volume: 0.95, room: 0.35, pan: 0.15, echo: 0.18 })
  .lane('marimba', 'marimba', { volume: 0.6, room: 0.15, pan: 0.38 })
  .lane('bass', 'electric_bass', { volume: 0.8, room: 0 })
  .lane('timp', 'timpani', { volume: 0.6, room: 0.2, pan: -0.1 })
  .lane('hands', 'hand_drums', { volume: 0.5, room: 0.12, pan: -0.35 })
  .lane('kit', 'drum', { volume: 0.5, room: 0.06 });

// the marimba engine, one half bar each: accents fall 3+3+2 between its two hands
const m = (a, b, c) => `${a}!:2 ${c}?:1 ${b}:2 ${c}?:1 ${a}:2`, w = (a, b, c) => `${b}!:2 ${c}?:1 ${a}:2 ${c}?:1 ${b}:2`;
const bar = (a, b, c) => `${m(a, b, c)} ${w(a, b, c)}`;
// drums
const RUN = { djembe: 'X..x..x.o..x..x. | X..x..x.o..x.oxo', conga_slap: '....o.....x..... | ....o.....x...x.', shaker: 'o.,.o.,.o.,.o.,.' };
const KIT1 = { kick: 'X..x....x..x....', rim: '......o.......o.' };
const KIT2 = { kick: 'X..x..x.x..x....', snare: '....x..,....x.,.', hat: 'x.o.x.o.x.o.x.o.' };
const last = (n, a, b) => Array(n - 1).fill(a).concat(b).join(' | ');

// ---- I: the engine starts
s.part('I', { chords: 'Bm | Bm | Bm | C:8 F#7:8',
  marimba: { n: `${bar('B3', 'D4', 'F#4')} | ${bar('B3', 'D4', 'F#4')} | ${bar('B3', 'D4', 'F#4')} | ${m('C4', 'E4', 'G4')} ${m('A#3', 'C#4', 'F#4')}`, v: 0.9 },
  bass: "B1:3 .:3 B1':2 .:3 A1:3 F#1:2 | B1:3 .:3 B1':2 .:3 D2:3 C#2:2 | B1:3 B1:3 D2:2 F#2:3 B2:3 A2:2 | C2:3 C2:3 G2:2 F#2:3 F#1:3 A#1:2",
  timp: 'B2:8 .:8 | B2:3 .:11 F#2:2 | B2:8 .:8 | C2:8 F#2:3 F#2:3 F#2:2',
  tune: { n: ".:16 | .:16 | .:8 F#4':3 F#4':1 B4:4 | C5:6 E5:2 C#5:6 .:2", v: 0.85 },
  low: { n: '.:16 | .:16 | (B2 F#3):6 .:10 | (C3 G3):6 .:2 (F#2 C#3):6 .:2', v: 0.8 },
  hands: { djembe: 'X..x..x.o..x..x. | X..x..x.o..x.oxo', conga_slap: '................ | ....o.....x...x.', shaker: 'o.,.o.,.o.,.o.,.' },
  kit: { kick: 'X............... | ................ | X..x....x..x.... | X..x....x..x....', crash: 'o............... | ................ | ................ | ................', tom: '................ | ................ | ................ | ..........o.oxxX' } });

// ---- A: the theme
const A = "Bm | Bm/A | Gmaj7 | C:8 F#7:8 | Bm | Bm/A:8 G#m7b5:8 | Gmaj7:8 C:8 | F#7:8 Bm:8";
const HOP = 'B4!:2.6 .:0.4 D5:2.6 .:0.4 C#5:2';   // the three steps, tongued
const T1 = `${HOP} F#4:6 .:2 | ${HOP} F#5!:7 .:1 | .:4 D5:2 E5:2 F#5:3 E5:3 D5:2 | E5!:6 G5:2 C#5:5 .:1 A#4?:2`;
const M1 = `${bar('B3', 'D4', 'F#4')} | ${bar('A3', 'D4', 'F#4')} | ${bar('B3', 'D4', 'G4')} | ${m('C4', 'E4', 'G4')} ${m('A#3', 'C#4', 'F#4')}`;
const B1 = "B1:3 B1:3 D2:2 F#2:3 B2:3 A2:2 | A1:3 A1:3 D2:2 F#2:3 A2:3 F#2:2 | G1:3 G1:3 D2:2 G2:3 F#2:3 D2:2 | C2:3 C2:3 G2:2 F#2:3 F#1:3 A#1:2";
const T2 = `${HOP} F#4:6 .:2 | ${HOP} F#5:4 G#5:4`, T3 = `${HOP} F#4:4 B4:2 C#5:2 | D5!:2.6 .:0.4 F#5:2.6 .:0.4 E5:2 F#5:4 G#5:4`;
s.part('A', { chords: A,
  tune: `${T1} | ${T2} | B5!:6 A5:2 G5:4 E5:4 | F#5:3 E5:3 C#5:2 B4:6 .:2`,
  marimba: `${M1} | ${bar('B3', 'D4', 'F#4')} | ${m('A3', 'D4', 'F#4')} ${m('B3', 'D4', 'F#4')} | ${m('B3', 'D4', 'G4')} ${m('C4', 'E4', 'G4')} | ${m('A#3', 'C#4', 'F#4')} ${m('B3', 'D4', 'F#4')}`,
  bass: `${B1} | B1:3 B1:3 D2:2 F#2:3 B2:3 A2:2 | A1:3 A1:3 F#2:2 G#1:3 B1:3 D2:2 | G1:3 G1:3 D2:2 C2:3 E2:3 C2:2 | F#1:3 A#1:3 C#2:2 B1:3 F#1:3 A#1:2`,
  low: { ...comp(A, '........x-.x-.x- | ........x-.x-.x- | x-----.......... | x------.x-.x-.x- | ........x-.x-.x- | ........x------- | x------.x------- | x-.x-.x-x-----..', { low: 'A2', high: 'D4', size: 3, gate: 0.8 }), v: 0.75 },
  timp: "B2:3 .:13 | .:14 F#2:2 | G2:3 .:13 | C2:8 F#2:8 | B2:3 .:13 | .:8 .:8 | G2:8 C2:8 | F#2:3 F#2:3 F#2:2 B2:6 .:2",
  hands: { ...RUN, v: 0.85 }, kit: { kick: KIT1.kick, rim: KIT1.rim, crash: last(8, 'x...............', '................').replace(/\| x/g, '| .'), tom: last(8, '................', '..........o.oxxX') } });

// ---- A2: the horns answer, the kit opens up
const A2a = "Bm | Bm/A | Gmaj7 | C:8 F#7:8";
s.part('A2a', { chords: A2a, tune: T1, marimba: M1, bass: B1,
  horn: 'F#4:6 .:2 B3:3 C#4:3 D4:2 | D4:6 .:2 D5:3 C#5:3 A4:2 | B4:4 .:4 A4:3 B4:5 | G4:8 F#4:7 .:1',
  low: { ...comp(A2a, 'x-.x-.x-x-.x-.x- | x-.x-.x-........ | x--x--x.x-.x-.x- | x------.x-.x-.x-', { low: 'A2', high: 'D4', size: 3, gate: 0.8 }), v: 0.8 },
  strings: { n: '(D4 B4):16 | (D4 A4):16 | (D4 G4):8 (D4 B4):8 | (E4 C5):8 (E4 A#4):8', v: 0.5, to: 0.65 },
  timp: "B2:8 .:8 | A2:8 .:6 F#2:2 | G2:8 .:8 | C2:8 F#2:3 F#2:3 F#2:2", hands: RUN,
  kit: { ...KIT2, crash: 'x............... | ................ | ................ | ................', tom: '................ | ................ | ................ | ..............xx' } });
const A2b = "Bm | Bm/A:8 G#m7b5:8 | Gmaj7:8 Em7:8 | A7sus4:8 A7:8";
s.part('A2b', { chords: A2b, tune: `${T3} | B5!:6 A5:2 G5:4 E5:4 | D5:3 E5:3 D5:2 C#5:6 .:2`,
  marimba: `${bar('B3', 'D4', 'F#4')} | ${m('A3', 'D4', 'F#4')} ${m('B3', 'D4', 'F#4')} | ${m('B3', 'D4', 'G4')} ${m('B3', 'E4', 'G4')} | ${m('A3', 'D4', 'G4')} ${m('A3', 'C#4', 'G4')}`,
  bass: "B1:3 B1:3 D2:2 F#2:3 B2:3 A2:2 | A1:3 A1:3 F#2:2 G#1:3 B1:3 D2:2 | G1:3 G1:3 D2:2 E2:3 B1:3 G1:2 | A1:3 A1:3 E2:2 A2:3 G2:3 E2:2",
  horn: 'F#4:6 .:2 B3:3 C#4:3 D4:2 | F#4:6 .:2 D5:4 B4:4 | D5:8 B4:8 | G4:6 .:2 E4:3 F#4:3 G4:2',
  low: { ...comp(A2b, 'x-.x-.x-x-.x-.x- | x-.x-.x-x------- | x------.x------- | x-.x-.x-x-------', { low: 'A2', high: 'D4', size: 3, gate: 0.8 }), v: 0.68 },
  strings: { ...comp(A2b, 'x--------------- | x-------x------- | x-------x------- | x-------x-------', { low: 'C#4', high: 'C5', size: 3 }), v: 0.38, to: 0.7 },
  timp: "B2:8 .:8 | A2:6 .:10 | G2:8 E2:8 | A2:3 A2:3 A2:2 [A2 A2 A2 A2 A2 A2 A2 A2]?:8", hands: { ...RUN, v: 0.9 },
  kit: { ...KIT2, v: 0.88, snare: '....x..,....x.,. | ....x..,....x.,. | ....x..,....x.,. | x..x..x.,,ooxxXX', tom: '................ | ................ | ................ | ............x.x.' } });

// ---- B: over the rim, blue sky. The motif at half speed in D, over a bass that sinks by semitones
const Bc = "D | A/C# | C | G/B | Gm/Bb | D/A | Em7/G | F#7sus4:8 F#7:8";
const BT = 'D5:6 F#5:6 E5:4 | A5!:11 .:1 G5:2 F#5:2 | E5:6 G5:6 F#5:4 | D5:12 .:4 | G5:6 Bb5:6 A5:4 | F#5:12 .:4 | G5:4 F#5:2 E5:6 B4:4 | C#5:3 B4:3 C#5:2 A#4:6 .:2';
s.part('B', { chords: Bc, strings: { n: BT, v: 0.95 },
  horn: { n: '.:16 | .:8 C#4:3 E4:3 A4:2 | G4:12 .:4 | .:8 B3:3 D4:3 G4:2 | Bb3:6 D4:6 E4:4 | F#4:4 A4:6 F#4:6 | E4:4 D4:4 G4:8 | F#4:8 E4:7 .:1', v: 0.75, to: 0.9, late: 0.08 },
  low: { ...comp(Bc, 'x-------------..', { low: 'A2', high: 'E4', size: 3 }), v: 0.5, to: 0.62 },
  flute: { n: ".:16 | .:4 E5:2 A5:2 C#6:4 .:4 | .:16 | .:4 B4:2 D5:2 G5:4 A5:2 B5:2 | .:16 | .:4 D5:2 F#5:2 A5:6 .:2 | .:16 | .:16", v: 0.8 },
  tune: { n: ".:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:8 F#4':3 F#4':1 F#4:4", v: 0.8 },
  marimba: { n: [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['G3', 'C4', 'E4'], ['G3', 'B3', 'D4'], ['G3', 'Bb3', 'D4'], ['F#3', 'A3', 'D4'], ['G3', 'B3', 'E4'], ['F#3', 'B3', 'E4']].map(([a, b, c], i) => (i < 7 ? `${a}:2 ${b}:2 ${c}:2 ${a}:2 ${b}:2 ${c}:2 ${b}:2 ${c}:2` : 'F#3:2 B3:2 E4:2 B3:2 A#3:2 C#4:2 E4:2 F#4:2')).join(' | '), v: 0.8 },
  bass: 'D2:6 A2:6 D2:4 | C#2:6 E2:6 A2:4 | C2:6 G2:6 E2:4 | B1:6 D2:6 G2:4 | Bb1:6 D2:6 G2:4 | A1:6 D2:6 F#2:4 | G1:6 B1:6 E2:4 | F#1:3 F#1:3 C#2:2 F#2:3 E2:3 C#2:2',
  timp: 'D2:8 .:8 | .:16 | C2:8 .:8 | .:16 | .:16 | A2:6 .:10 | G2:8 .:8 | F#2:3 F#2:3 F#2:2 [F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2]?:8',
  hands: { tambourine: '....o.......o...', shaker: 'o.,.o.,.o.,.o.,.', djembe: 'x.........x..... | x.........x...o.' },
  kit: { kick: 'X.........x..... | X.........x..... | X.........x..... | X.........x..x.. | X..x......x..x.. | X..x......x..x.. | X..x..x...x..x.. | X..x..x.x..x....', snare: last(8, '........X.......', 'x..x..x.,,ooxxXX'), hat: 'x...o...x...o... | x...o...x...o... | x...o...x...o... | x...o...x...o.o. | x.o.x.o.x.o.x.o. | x.o.x.o.x.o.x.o. | x.o.x.o.x.o.x.o. | x.o.x.o.x.o.x.o.', crash: last(8, 'x...............', '................').replace(/\| x/g, '| .') } });

// ---- E: the eruption. The motif as a low riff, then the same thing a semitone higher; the trumpet calls over it
const E = 'Bm | C | Bm | C:8 F#7:8', hush = (p, q) => `.:8 [${p} ${p} ${p} ${p} ${q} ${q} ${q} ${q}]:8`;
s.part('E', { chords: E,
  low: { v: 1.15, n: "(B2 B3)!:3 (D3 D4):3 (C#3 C#4):2 (F#2 F#3)!:7 .:1 | (C3 C4)!:3 (E3 E4):3 (D3 D4):2 (G2 G3)!:7 .:1 | (B2 B3)!:3 (D3 D4):3 (C#3 C#4):2 (F#2 F#3)!:7 .:1 | (G3 C4)!:3 (E3 G3):3 (C3 E3):2 (F#3 A#3)!:3 (F#3 C#4):3 (A#3 E4):2" },
  bass: 'B1!:3 D2:3 C#2:2 F#1!:7 .:1 | C2!:3 E2:3 D2:2 G1!:7 .:1 | B1!:3 D2:3 C#2:2 F#1!:7 .:1 | C2:3 C2:3 G1:2 F#1:3 A#1:3 C#2:2',
  tune: ".:8 F#5':3 F#5':1 F#5!:4 | .:8 G5':3 G5':1 G5!:4 | .:8 F#5':3 F#5':1 B5!:4 | G5:3 E5:3 C5:2 C#5:3 E5:3 C#5:2",
  horn: ".:8 D4':3 D4':1 D4:4 | .:8 E4':3 E4':1 E4:4 | .:8 D4':3 D4':1 F#4:4 | E4:8 F#4:7 .:1",
  strings: { n: `${hush('B4', 'D5')} | ${hush('C5', 'E5')} | ${hush('B4', 'D5')} | C5:8 A#4:8`, v: 0.5, to: 0.75 },
  marimba: { n: '.:8 [B4 F#4 B4 F#4 B4 F#4 B4 D5]:8 | .:8 [C5 G4 C5 G4 C5 G4 C5 E5]:8 | .:8 [B4 F#4 B4 F#4 B4 F#4 B4 D5]:8 | [C5 G4 E4 C5 G4 E4 C5 G4]:8 [A#4 F#4 C#4 A#4 F#4 C#4 E4 F#4]:8', v: 0.75 },
  timp: 'B2!:6 .:2 F#2:3 F#2:3 F#2:2 | C2!:6 .:2 G2:3 G2:3 G2:2 | B2!:6 .:2 F#2:3 F#2:3 F#2:2 | C2:3 C2:3 C2:2 F#2:3 F#2:3 F#2:2',
  hands: { v: 0.88, djembe: 'X..x..x.X..o..o.', conga_slap: '........o.x.xox.', low_conga: '........x..x..x.' },
  kit: { v: 0.85, kick: 'X..x..x.X.......', tom: '........X..o..o. | ........X..o..o. | ........X..o..o. | ........x.xoxxXX', snare: 'X..x..x......... | X..x..x......... | X..x..x......... | x..x..x.x..x..x.', crash: 'x............... | o............... | x............... | ................' } });

// ---- C: a cave of cooling glass a third away, then the motif climbs back, a step at a time
const C = 'Gm9 | Ebmaj7/G | Gm9 | C7/G | Ebmaj7 | Fmaj7 | Bm/F# | F#7';
s.part('C', { chords: C,
  flute: { n: '.:4 D5:4 Bb4:4 C5:4 | G5:10 F5:2 Eb5:4 | D5:6 F5:6 Eb5:4 | E5:12 .:4 | .:16 | .:16 | .:16 | .:16', v: 1 },
  horn: { n: '.:16 | .:16 | .:16 | .:16 | G4:3 Bb4:3 A4:2 D5:7 .:1 | A4:3 C5:3 B4:2 E5:7 .:1 | D4:8 F#4:8 | E4:8 F#4:7 .:1', v: 1.1 },
  tune: { n: ".:16 | .:16 | .:16 | .:16 | .:16 | .:16 | B4!:3 D5:3 C#5:2 F#5!:7 .:1 | .:2 F#5:3 E5:3 C#5:2 F#4':3 F#4:3", v: 0.95 },
  marimba: { n: `${bar('G3', 'Bb3', 'D4')} | ${bar('G3', 'Bb3', 'Eb4')} | ${bar('G3', 'Bb3', 'D4')} | ${bar('G3', 'Bb3', 'E4')} | ${bar('G3', 'Bb3', 'Eb4')} | ${bar('A3', 'C4', 'F4')} | ${bar('B3', 'D4', 'F#4')} | ${bar('A#3', 'C#4', 'F#4')}`, v: 0.7, to: 1 },
  strings: { ...comp(C, last(8, 'x---------------', 'x---------------'), { low: 'D3', high: 'A4', size: 3 }), v: 0.35, to: 0.75 },
  bass: { n: 'G1:14 .:2 | G1:14 .:2 | G1:14 .:2 | G1:8 Bb1:4 G1:4 | Eb2:3 Eb2:3 Bb1:2 Eb2:8 | F2:3 F2:3 C2:2 F2:8 | F#2:3 F#2:3 F#1:2 F#2:3 F#2:3 F#1:2 | F#1:3 F#1:3 F#1:2 F#1:3 A#1:3 C#2:2', v: 0.75, to: 1.05 },
  timp: { n: 'G2:3 .:13 | .:16 | G2:3 .:13 | .:16 | Eb2:3 .:13 | F2:3 .:5 F2:3 F2:5 | F#2:3 F#2:3 F#2:2 F#2:3 F#2:3 F#2:2 | [F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2]:16', v: 0.6, to: 0.95 },
  hands: { djembe: 'x.....o......... | x.....o......... | x.....o......... | x.....o......... | x..x..x.o....... | x..x..x.o....... | X..x..x.X..x..x. | X..x..x.X..x..x.', shaker: '....,.......,... | ....,.......,... | ....,.......,... | ....,.......,... | o.,.o.,.o.,.o.,. | o.,.o.,.o.,.o.,. | o.,.o.,.o.,.o.,. | o.,.o.,.o.,.o.,.', claves: '................ | ..........,..... | ................ | ......,......... | ................ | ................ | ................ | ................' },
  kit: { tom: '................ | ................ | ................ | ................ | ................ | ................ | ........o..o..o. | x..x..x.xxoxxxXX', snare: '................ | ................ | ................ | ................ | ................ | ................ | ................ | ,,,,,,,,ooooxxxx' } });

// ---- A3b: this time the theme turns towards F, a third higher than before
const A3b = 'Bm | Bm/A:8 G#m7b5:8 | Gmaj7:8 Gm7:8 | C9sus4:8 C7:8';
s.vary('A3b', 'A2b', { chords: A3b, tune: `${T3} | B5!:6 A5:2 Bb5:6 G5:2 | F5:3 G5:3 F5:2 E5:6 .:2`,
  marimba: `${bar('B3', 'D4', 'F#4')} | ${m('A3', 'D4', 'F#4')} ${m('B3', 'D4', 'F#4')} | ${m('B3', 'D4', 'G4')} ${m('Bb3', 'D4', 'G4')} | ${m('Bb3', 'D4', 'F4')} ${m('Bb3', 'C4', 'E4')}`,
  bass: "B1:3 B1:3 D2:2 F#2:3 B2:3 A2:2 | A1:3 A1:3 F#2:2 G#1:3 B1:3 D2:2 | G1:3 G1:3 B1:2 G1:3 Bb1:3 D2:2 | C2:3 C2:3 G2:2 C2:3 Bb1:3 G1:2",
  horn: 'F#4:6 .:2 B3:3 C#4:3 D4:2 | F#4:6 .:2 D5:4 B4:4 | D5:8 D5:8 | Bb4:6 .:2 G4:3 A4:3 Bb4:2',
  low: { ...comp(A3b, 'x-.x-.x-x-.x-.x- | x-.x-.x-x------- | x------.x------- | x-.x-.x-x-------', { low: 'A2', high: 'D4', size: 3, gate: 0.8 }), v: 0.85 },
  strings: { ...comp(A3b, 'x--------------- | x-------x------- | x-------x------- | x-------x-------', { low: 'C#4', high: 'C5', size: 3 }), v: 0.42, to: 0.8 },
  hands: { ...RUN, tambourine: '....o.......o...' }, kit: { ...KIT2, snare: '....x..,....x.,. | ....x..,....x.oo | ....x..,....x.,. | x..x..x.,,ooxxXX', crash: 'o............... | ................ | ................ | ................', tom: '................ | ................ | ................ | ............x.x.' },
  timp: 'B2:8 .:8 | A2:6 .:10 | G2:8 G2:8 | C2:3 C2:3 C2:2 [C2 C2 C2 C2 C2 C2 C2 C2]?:8' });

// ---- B2: everyone, in F. The bass sinks by semitones all the way home to B
const Bd = 'F | C/E | Eb | Bb/D | Bbm/Db | F/C | Em7/B | F#7/A#';
s.part('B2', { chords: Bd,
  tune: 'F5!:6 A5:6 G5:4 | C6:9 .:3 Bb5:2 A5:2 | G5:6 Bb5:6 A5:4 | F5:12 .:4 | Bb4:6 Db5:6 C5:4 | F5!:12 .:4 | G5:4 F#5:2 E5:6 B4:4 | C#5:3 B4:3 C#5:2 F#5:6 .:2',
  strings: { n: 'F4:6 A4:6 G4:4 | C5:12 Bb4:2 A4:2 | G4:6 Bb4:6 A4:4 | F4:6 Bb4:6 D5:4 | F4:6 Bb4:6 Ab4:4 | .:4 C5:4 F5:4 A5:4 | G5:4 F#5:2 E5:6 B4:4 | C#5:8 A#4:8', v: 0.88 },
  horn: '.:16 | .:8 E4:3 G4:3 C5:2 | Bb4:8 G4:3 A4:3 Bb4:2 | .:4 D4:4 F4:3 Bb4:5 | F4:6 Bb4:6 Ab4:4 | .:8 C5:3 A4:3 F4:2 | E4:8 G4:8 | F#4:8 E4:8',
  low: { ...comp(Bd, 'x-.x-.x-x------- | x-.x-.x-..x-..x- | x-.x-.x-x------- | x-.x-.x-x-x-x-x- | x--------------- | x-.x-.x-x------- | x-------x------- | x-.x-.x-x-------', { low: 'A2', high: 'D4', size: 3, gate: 0.85 }), v: 0.95 },
  marimba: [['A3', 'C4', 'F4'], ['G3', 'C4', 'E4'], ['G3', 'Bb3', 'Eb4'], ['F3', 'Bb3', 'D4'], ['F3', 'Bb3', 'Db4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'E4'], ['A#3', 'C#4', 'F#4']].map((x) => bar(...x)).join(' | '),
  bass: 'F2:3 F2:3 C2:2 F2:3 C2:3 F2:2 | E2:3 E2:3 C2:2 E2:3 G2:3 E2:2 | Eb2:3 Eb2:3 Bb1:2 Eb2:3 G2:3 Eb2:2 | D2:3 D2:3 Bb1:2 D2:3 F2:3 D2:2 | Db2:3 Db2:3 Bb1:2 Db2:3 F2:3 Db2:2 | C2:3 C2:3 A1:2 C2:3 F2:3 C2:2 | B1:3 B1:3 G1:2 B1:3 E2:3 B1:2 | A#1:3 A#1:3 F#1:2 A#1:3 C#2:3 A#1:2',
  timp: 'F2:6 .:10 | E2:6 .:10 | Eb2:6 .:10 | D2:6 .:8 D2:2 | Db2:6 .:10 | C2:6 .:10 | B2:6 .:2 .:8 | F#2:3 F#2:3 F#2:2 [F#2 F#2 F#2 F#2 F#2 F#2 F#2 F#2]?:8',
  hands: { ...RUN, tambourine: '..o...o...o...o.', low_conga: '..........x..x..' },
  kit: { v: 1.08, kick: 'X..x..x.x..x.... | X..x..x.x..x.... | X..x..x.x..x.... | X..x..x.x..x.... | X............... | X..x..x.x..x.... | X..x..x.x..x.... | X..x..x.x..x..x.', hat: 'x.o.x.o.x.o.x.o. | x.o.x.o.x.o.x.o. | x.o.x.o.x.o.x.o. | x.o.x.o.x.o.x.o. | o...o...o...o... | x.o.x.o.x.o.x.o. | x.o.x.o.x.o.x.o. | x.o.x.o.x.o.x.o.', snare: '....x..,....x.,. | ....x..,....x.,. | ....x..,....x.,. | ....x..,....x.oo | ............,ooo | ....x..,....x.,. | ....x..,....x.,. | x..x..x.,,ooxxXX', crash: 'x............... | ................ | ................ | ................ | ................ | x............... | ................ | ................', tom: '................ | ................ | ................ | ............o.xx | ................ | ................ | ................ | ................' } });
export default s.order('I A A2b B E C A2a A3b B2 E').done();
