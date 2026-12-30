import { song, comp, arp } from '../kit.mjs';
// A lone pilot drifts from planet to planet and keeps looking back at one small light.
// The motif drifts against the straight arpeggio: three slow triplets before the bar line, F up to C and back to B flat, then a long held D.
// When the ground turns from B flat to G flat the same three notes lead to D flat: one note gives way by a semitone. Later the held note
// lies further from home (G, then a high B flat, then A), and only in the last bar does the line sink to B flat and stay there.
// The keys go round by major thirds: B flat, D, G flat, B flat.
const s = song({ name: 'One Small Light', bpm: 104, sig: 4, key: 'B flat major, by way of D, G flat and D flat', about: 'Drifting from planet to planet, always looking back at the one small light that is home.' });
s.lane('tune', 'saw_lead', { volume: 1.08, room: 0.25, echo: 0.14, filter: 5200 })
  .lane('hope', 'square_lead', { volume: 0.88, room: 0.25, echo: 0.12, filter: 6000, pan: 0.08 })
  .lane('whistle', 'whistle', { volume: 0.8, room: 0.4, echo: 0.2, pan: -0.15 })
  .lane('keys', 'epiano', { volume: 0.6, room: 0.18, pan: -0.25 })
  .lane('arp', 'pluck', { volume: 0.58, room: 0.25, echo: 0.2, pan: 0.35, filter: 4500 })
  .lane('pad', 'synth_pad', { volume: 0.38, room: 0.35, filter: 2600 })
  .lane('choir', 'choir', { volume: 0.45, room: 0.4, pan: 0.15 })
  .lane('strings', 'strings', { volume: 0.68, room: 0.35, pan: -0.35 })
  .lane('beacon', 'pure_tone', { volume: 0.95, room: 0.4, echo: 0.35, pan: 0.45 })
  .lane('stars', 'toy_chime', { volume: 0.85, room: 0.4, echo: 0.25, pan: -0.45 })
  .lane('bass', 'sub', { volume: 0.8 })
  .lane('kit', 'club_drums', { volume: 0.65, room: 0.06 });

// the held chords leave the ninths and the sharp eleventh to the tune and the arpeggio, so that nothing rubs down low
const plain = (c) => c.replace(/maj9|maj7#11/g, 'maj7').replace(/m9/g, 'm7').replace(/C9/g, 'C7').replace(/B7b9/g, 'B7');
const PING = '.:8 F5:1.5 .:2.5 F5?:1.5 .:2.5';
// ---- lift: the engine hums, the light blinks
const I = 'Bbmaj9 | Bbmaj9 | Gbmaj7#11 | Gbmaj7#11';
s.part('I', { chords: I,
  keys: { n: '.:4 (Bb3 D4):4 .:8 | .:4 (A3 D4):4 [F4 C5 Bb4]:8 | (Bb3 Db4):8 .:2 (Bb3 Db4):6 | .:4 (Bb3 F4):4 .:8', v: 1.15, late: 0.06 },
  tune: '.:16 | .:16 | .:16 | .:8 [F4 C5 Bb4]:8',
  choir: { n: '(D4 A3):16 | (D4 A3):16 | (Db4 Bb3):16 | (Db4 Bb3):16', v: 0.85, to: 0.6 },
  strings: { n: 'F4:16 | D4:8 F4:8 | F4:16 | Db4:16', v: 0.85, to: 0.7 },
  arp: { ...arp(I, '0 2 1 3 2 4', { every: 2, low: 'D4', high: 'D5', gate: 0.8 }), v: 1 },
  pad: { ...comp(plain(I), 'x--------------- | ----------------', { low: 'F3', high: 'F4', size: 3 }), v: 0.95 },
  beacon: `${PING} | .:16 | ${PING} | .:16`,
  bass: 'Bb1:6 Bb1:4 F1:4 A1:2 | Bb1:6 Bb1:4 F1:2 Bb1:4 | Gb1:6 Gb1:4 Db2:4 F1:2 | Gb1:6 Gb1:4 Ab1:3 A1:3',
  kit: { v: 1.12, boom: 'x.....x......... | x.....x...x..... | x.....x......... | x.....x...x.....', hat: '..o...o...o.o,o. | ..o...o...o.o,o.', snap: '................ | ............o... | ................ | ....o.......o..o' } });

// ---- A: the tune, close to home
const A = 'Bbmaj9 | Bbmaj9/D | Gbmaj7#11 | Gbmaj7#11 | Ebmaj9 | Dm7 D7/F# | Gm9 C9/E | Ebmaj9 F9sus4';
const bassA = 'Bb1:6 Bb1:4 F1:4 A1:2 | D2:6 D2:4 C2:2 Bb1:2 Ab1:2 | Gb1:6 Gb1:4 Db2:4 F1:2 | Gb1:6 Bb1:4 Db2:4 D2:2 | Eb2:6 Eb2:4 Bb1:4 Eb2:2 | D2:6 C2:2 F#1:6 F#1:2 | G1:6 D2:2 E2:6 E2:2 | Eb2:6 Eb2:2 F1:4 F1:2 A1:2';
s.part('A', { chords: A,
  tune: 'D5!:10 C5:2 F4:4 | _:4 .:4 [F4 C5 Bb4]:8 | Db5!:10 C5:2 F4:4 | _:4 .:4 [F4 Db5 C5]:8 | G5!:10 F5:2 D5:4 | .:2 D5:2 F5:4 [Eb5 C5 A4]:8 | Bb4:6 D5:2 E5:8 | F5!:6 D5:2 [F4 C5 Bb4]:8',
  keys: { ...comp(plain(A), '......x---x-.... | ......x---x-.... | ......x---x-.... | ......x---x-.... | ......x---x-.... | ......x.x---.... | ......x.x---.... | ......x.x---....', { low: 'C3', high: 'D4', size: 3, strum: 0.08 }), v: 0.85, late: 0.06 },
  arp: { ...arp(A, '0 2 1 3 2 4', { every: 2, low: 'Bb3', high: 'Bb4', gate: 0.8 }), v: 0.75 },
  pad: { ...comp(plain(A), 'x--------------- | x--------------- | x--------------- | ---------------- | x--------------- | x-------x------- | x-------x------- | x-------x-------', { low: 'E3', high: 'E4', size: 3 }), v: 0.65 },
  beacon: `${PING} | .:16 | ${PING} | .:16 | .:16 | .:16 | .:16 | .:16`,
  bass: bassA,
  kit: { boom: 'x.....x...x..... | x.....x.......x. | x.....x...x..... | x.....x.......x.', snap: '....x.......x... | ....x.......x..,', hat: 'x.o.x.o.x.o.x,o. | x.o.x.o.x.o.x.oo' } });

// ---- A2: the same light from further off
const A2 = 'Bbmaj9 | Bbmaj9/D | Gbmaj7#11 | Ebm9 Ab9sus4 | Ebmaj9 | Dm7 D7/F# | Gm9:4 C9/E:4 Ebmaj9:4 F13:4 | Bbmaj9';
s.part('A2', { chords: A2,
  tune: 'D5!:10 C5:2 F4:4 | _:4 Bb4:2 D5:2 [F5 C5 Bb4]:8 | Db5!:10 C5:2 Ab4:4 | Bb4:6 Db5:2 [Bb4 Eb5 Db5]:8 | Bb5!:10 A5:2 G5:4 | F5:6 D5:2 [Eb5 C5 A4]:8 | Bb4:4 E5:4 [G5 F5 D5]:8 | A5!:12 .:4',
  keys: { ...comp(plain(A2), '......x---x-..x. | ..x...x---x-.... | ......x---x-..x. | ..x...x.x---.... | ......x---x-..x. | ..x...x.x---.... | x-..x-..x-..x-.. | ..x...x---x-....', { low: 'C3', high: 'D4', size: 3, strum: 0.08 }), v: 0.9, late: 0.06 },
  arp: { ...arp(A2, '0 2 1 3 2 4', { every: 2, low: 'Bb3', high: 'Bb4', gate: 0.8 }), v: 0.8 },
  pad: { ...comp(plain(A2), 'x--------------- | x--------------- | x--------------- | x-------x------- | x--------------- | x-------x------- | x---x---x---x--- | x---------------', { low: 'E3', high: 'E4', size: 3 }), v: 0.7 },
  strings: { n: '.:8 A3:8 | Bb3:8 C4:8 | Bb3:16 | Gb3:8 Bb3:8 | G3:8 Bb3:8 | A3:8 C4:8 | Bb3:4 G3:4 Bb3:4 A3:4 | A3:12 .:4', v: 0.8, to: 1.1 },
  stars: '.:16 | .:16 | .:16 | .:16 | .:8 [G5 Bb5 D6]:3 .:5 | .:16 | .:16 | .:10 [A5 F5 C5]:3 .:3',
  beacon: `${PING} | .:16 | ${PING} | .:16 | .:16 | .:16 | .:16 | .:16`,
  bass: 'Bb1:6 Bb1:4 F1:4 A1:2 | D2:6 D2:4 C2:2 Bb1:2 Ab1:2 | Gb1:6 Gb1:4 Db2:4 F1:2 | Eb2:6 Eb2:2 Ab1:6 D2:2 | Eb2:6 Eb2:4 Bb1:4 Eb2:2 | D2:6 C2:2 F#1:6 F#1:2 | G1:4 E2:4 Eb2:4 F1:4 | Bb1:6 Bb1:4 C2:3 C#2:3',
  kit: { boom: 'x.....x...x..... | x.....x...x...x. | x.....x...x..... | x.....x...x...x. | x.....x...x..... | x.....x...x...x. | x...x...x...x... | x.....x.........', snap: '....x.......x... | ....x.......x..o | ....x.......x... | ....x.......x..o | ....x.......x... | ....x.......x..o | ....x.......x..o | ....x.....o.x.xx', hat: 'x.oox.o.x.oox,o. | x.oox.o.x.oox.oo', crash: ['................', '................', '................', '................', 'o...............', '................', '................', '................'].join('|') } });

// ---- B: full thrust, D major
const B = 'Dmaj9 | Dmaj9/C# | Bm9 | Bm9/A | Gmaj9 | Gm6 | D/F# B7b9 | Em9 A9sus4';
s.part('B', { chords: B,
  hope: '.:2 A4:2 D5:2 E5:2 F#5!:8 | _:2 E5:2 C#5:4 A4:6 .:2 | .:2 A4:2 D5:2 E5:2 A5!:8 | _:2 F#5:2 E5:4 D5:5 .:3 | .:2 B4:2 D5:2 F#5:2 B5!:8 | Bb5:6 A5:2 G5:4 E5:4 | F#5!:6 E5:2 D#5:4 F#5:4 | [G5 F#5 B4]:8 E5:6 .:2',
  keys: { ...comp(plain(B), '..x...x...x...x.', { low: 'D3', high: 'E4', size: 3 }), v: 0.7 },
  arp: { ...arp(B, '0 . 2 1 . 3 2 . 1 . 3 0 . 2 1 .', { every: 1, low: 'C#4', high: 'D5', gate: 1.2 }), v: 0.8 },
  strings: { n: 'F#4:16 | E4:8 C#4:8 | D4:16 | C#4:8 B3:8 | B3:8 D4:8 | Bb3:8 D4:8 | A3:8 A3:8 | G3:8 B3:8', v: 0.75, to: 1.1 },
  pad: { ...comp(plain(B), 'x--------------- | x--------------- | x--------------- | x--------------- | x--------------- | x--------------- | x-------x------- | x-------x-------', { low: 'E3', high: 'E4', size: 3 }), v: 0.7 },
  bass: 'D2:3 D2:3 D2:2 A1:3 D2:3 D2:2 | C#2:3 C#2:3 C#2:2 A1:3 C#2:3 C#2:2 | B1:3 B1:3 B1:2 F#1:3 B1:3 B1:2 | A1:3 A1:3 A1:2 E2:3 D2:3 A1:2 | G1:3 G1:3 G1:2 D2:3 G1:3 G1:2 | G1:3 G1:3 G1:2 Bb1:3 A1:3 G1:2 | F#1:3 F#1:3 D2:2 B1:3 B1:3 D#2:2 | E2:3 E2:3 E2:2 A1:3 A1:3 A1:2',
  kit: { boom: 'x...x...x...x...', clap: '....x.......x...', open_hat: '..o...o...o...o.', hat: 'x.,xx.,xx.,xx.,x', low_tom: ['................', '................', '................', '.............o.x', '................', '................', '................', '........o.oox.x.'].join('|'), crash: ['o...............', ...Array(7).fill('................')].join('|') } });

// ---- C: engines off
const C = 'Gbmaj9 | Gbmaj9 | Bbm7 | Ebm9 | Bmaj9 | Bbm7 Ebm9 | Abm9 | Ab9sus4 Ab13';
s.part('C', { chords: C,
  whistle: { n: 'Bb4:12 Ab4:4 | [Db4 Ab4 Gb4]:16 | Db5:12 Bb4:4 | [F4 Db5 Bb4]:16 | Eb5:10 Db5:2 Bb4:4 | Ab4:6 F4:2 [Gb4 Db5 Bb4]:8 | B4:12 Bb4:4 | Ab4:8 .:8', v: 1.2 },
  tune: '.:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:8 [Ab4 Eb5 C5]:8',
  keys: { n: '(Db4 F4):12 .:4 | .:8 Ab3:2 Db4:6 | (Db4 F4):12 .:4 | .:8 Gb3:2 Bb3:2 F4:4 | (Eb4 Gb4):12 .:4 | (Db4 F4):8 (Db4 Gb4):8 | (B3 Eb4):12 .:4 | (Db4 Gb4):8 (C4 F4):8', v: 0.8 },
  pad: { ...comp(plain(C), 'x--------------- | ---------------- | x--------------- | x--------------- | x--------------- | x-------x------- | x--------------- | x-------x-------', { low: 'Eb3', high: 'Eb4', size: 3 }), v: 0.7, to: 1 },
  choir: { n: '.:16 | .:16 | .:16 | .:16 | Bb3:16 | Ab3:8 Bb3:8 | B3:16 | Bb3:8 C4:8', v: 0.8, to: 1.2 },
  beacon: `.:16 | ${PING} | .:16 | ${PING} | .:16 | .:16 | .:16 | .:16`,
  stars: '.:12 [Ab5 Db6]:2 .:2 | .:16 | .:12 [F5 Bb5]:2 .:2 | .:16 | .:10 [Bb5 F#5 C#5]:3 .:3 | .:16 | .:12 [Eb5 Bb5]:2 .:2 | .:16',
  bass: { n: 'Gb1:16 | Gb1:10 Ab1:6 | Bb1:16 | Eb2:12 Db2:4 | B1:16 | Bb1:8 Eb2:8 | Ab1:16 | Ab1:6 Ab1:4 Ab1:4 C2:2', v: 0.72, to: 0.95 },
  kit: { hat: [...Array(6).fill('................'), '..,...,...,...,.', '..o...o...o.o.oo'].join('|'), boom: [...Array(6).fill('................'), 'o...............', 'o.....o...o...x.'].join('|'), low_tom: [...Array(7).fill('................'), '............,.oo'].join('|') } });

// ---- D: from world to world, a major third down each time
const D = 'Dbmaj9 | Dbmaj9 | Amaj7#11 | Amaj7#11 | Fmaj9 | Dm9 | Ebmaj9 | F9sus4';
s.part('D', { chords: D,
  tune: 'F5!:10 Eb5:2 Ab4:4 | .:8 [Ab4 Eb5 Db5]:8 | E5!:6 D#5:2 G#5:8 | .:8 [A4 E5 C#5]:8 | A5!:6 G5:2 C5:6 .:2 | .:2 A4:2 D5:2 E5:2 F5!:6 .:2 | G5!:6 F5:2 Bb4:6 .:2 | [C5 D5 Eb5]:8 [F5 C5 Bb4]:8',
  whistle: { n: '.:16 | F4:6 Eb4:2 Bb4:6 .:2 | .:16 | E4:6 D#4:2 B4:6 .:2 | .:16 | .:16 | .:16 | .:16', v: 1.25 },
  hope: '.:16 | .:16 | .:16 | .:16 | .:8 [E4 C5 G4]:8 | A4:8 [F4 C5 A4]:8 | Bb4:8 [Eb4 Bb4 G4]:8 | .:16',
  keys: { ...comp(plain(D), '......x---x-..x. | ..x...x---x-....', { low: 'C3', high: 'D4', size: 3, strum: 0.08 }), v: 0.85, late: 0.06 },
  arp: { ...arp(D, '0 . 2 1 . 3 2 . 4 . 3 1 . 2 3 .', { every: 1, low: 'Ab3', high: 'A4', gate: 1.2 }), v: 0.7, to: 1 },
  pad: { ...comp(plain(D), 'x---------------', { low: 'E3', high: 'E4', size: 3 }), v: 0.75 },
  choir: { n: 'F3:16 | Ab3:16 | G#3:16 | A3:16 | A3:16 | A3:16 | Bb3:16 | C4:16', v: 0.7, to: 1.2 },
  bass: 'Db2:6 Db2:4 Ab1:4 C2:2 | Db2:6 Db2:4 Ab1:6 | A1:6 A1:4 E2:4 G#1:2 | A1:6 A1:4 E1:2 E1:4 | F1:6 F1:4 C2:4 E2:2 | D2:6 D2:4 A1:4 D2:2 | Eb2:6 Eb2:4 Bb1:4 Eb2:2 | F1:4 F1:4 F1:4 F1:2 A1:2',
  kit: { boom: 'x.....x...x..... | x.....x.......x. | x.....x...x..... | x.....x.......x. | x.....x...x..... | x.....x...x..... | x...x...x...x... | x...x...x...x.x.', snap: '............x... | ............x... | ............x... | ............x..o | ....x.......x... | ....x.......x... | ....x.......x.oo | ....x...x.o.xoxX', hat: 'x.o.x.o.x.o.x,o. | x.o.x.o.x.o.x.oo' } });

// ---- A4: everyone, and at last the motif comes home
const A4 = 'Bbmaj9 | Bbmaj9/D | Gbmaj7#11 | Ebm9 Ab9sus4 | Ebmaj9 | Dm7 D7/F# | Gm9:4 C9/E:4 Ebmaj9:4 F13:4 | Bb Ebm6/Bb';
s.vary('A4', 'A2', { chords: A4,
  tune: 'D5!:10 C5:2 F4:4 | .:2 F4:2 Bb4:2 C5:2 F5!:6 C5:2 | Db5!:10 C5:2 F4:4 | .:2 F4:2 Bb4:2 Db5:2 [Gb5 Eb5 Db5]:8 | Bb5!:10 A5:2 G5:4 | .:2 A5:2 F5:4 [Eb5 C5 A4]:8 | D5:4 E5:4 [G5 F5 C5]:8 | D5!:6 C5:2 Bb4:8',
  whistle: { n: '.:8 F4:2 A4:6 | _:4 .:12 | .:8 F4:2 Ab4:6 | .:16 | .:16 | .:16 | .:16 | .:8 Eb4:2 Gb4:6', v: 1.2 },
  hope: { n: '.:16 | .:16 | .:16 | .:16 | D5:10 C5:2 Bb4:4 | C5:6 A4:2 F#4:8 | Bb4:4 G4:4 Bb4:4 A4:4 | F4:6 Eb4:2 Eb4:8', v: 0.82 },
  choir: { n: '(D4 A3):16 | (D4 A3):16 | (Db4 Bb3):16 | (Db4 Bb3):16 | (D4 G3):16 | (C4 A3):16 | (D4 Bb3):4 (E4 C4):4 (D4 Bb3):4 (D4 A3):4 | (D4 Bb3):8 (Eb4 C4):8', v: 0.72 },
  strings: { n: 'F4:8 A4:8 | Bb4:8 A4:8 | F4:16 | Gb4:8 Eb4:8 | G4:8 Bb4:8 | A4:8 F#4:8 | F4:4 G4:4 G4:4 A4:4 | F4:8 Gb4:8', v: 0.75 },
  arp: { ...arp(A4, '0 . 2 1 . 3 2 . 4 . 3 1 . 2 3 .', { every: 1, low: 'Bb3', high: 'Bb4', gate: 1.2 }), v: 0.8 },
  keys: { ...comp(plain(A4), '..x...x---x-..x. | ..x...x---x-..x. | ..x...x---x-..x. | ..x...x.x---..x. | ..x...x---x-..x. | ..x...x.x---..x. | x-..x-..x-..x-.. | ..x...x.x---....', { low: 'C3', high: 'D4', size: 3, strum: 0.08 }), v: 0.9, late: 0.06 },
  pad: { ...comp(plain(A4), 'x--------------- | x--------------- | x--------------- | x-------x------- | x--------------- | x-------x------- | x---x---x---x--- | x-------x-------', { low: 'E3', high: 'E4', size: 3 }), v: 0.7 },
  beacon: null,
  kit: { v: 0.92, boom: 'x.....x...x..... | x.....x...x...x. | x.....x...x..... | x.....x...x...x. | x.....x...x..... | x.....x...x...x. | x...x...x...x... | x.....x...x.....', snap: '....x.......x... | ....x.......x..o | ....x.......x... | ....x.......x..o | ....x.......x... | ....x.......x..o | ....x.......x..o | ....x.......o...', hat: 'x.oox.o.x.oox,o. | x.oox.o.x.oox.oo' },
  bass: 'Bb1:6 Bb1:4 F1:4 A1:2 | D2:6 D2:4 C2:2 Bb1:2 Ab1:2 | Gb1:6 Gb1:4 Db2:4 F1:2 | Eb2:6 Eb2:2 Ab1:6 D2:2 | Eb2:6 Eb2:4 Bb1:4 Eb2:2 | D2:6 C2:2 F#1:6 F#1:2 | G1:4 E2:4 Eb2:4 F1:4 | Bb1:6 Bb1:4 Bb1:3 A1:3' });
export default s.order('I A A2 B C D A4').done();
