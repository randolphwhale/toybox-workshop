// Scene: walking the wet sand at the water's edge. The motif is the wave: it steps up and hangs (bar 1), then runs back down (bar 2).
// Tapped, it is ". da daa daa DAAAA": silent on the beat, then 2 + 3 + 3 + a long one.
import { song, comp, arp } from '../kit.mjs';
const s = song({ name: 'Tide and Seek', bpm: 108, sig: 4, key: 'F major', about: 'Steel drum and guitar follow the waves up the sand and back. In the middle a flute looks out to sea for a while, then the band dances home.' });
s.lane('tune', 'steel_drum', { volume: 1.42, pan: 0.05, room: 0.2 });
s.lane('flute', 'flute', { volume: 1.02, pan: -0.15, room: 0.28 });
s.lane('answer', 'marimba', { volume: 0.8, pan: 0.38, room: 0.18 });
s.lane('guitar', 'guitar', { volume: 0.45, pan: -0.32, room: 0.14 });
s.lane('strings', 'strings', { volume: 0.42, pan: 0.15, room: 0.32 });
s.lane('bass', 'electric_bass', { volume: 0.85, pan: 0, room: 0.03 });
s.lane('hands', 'hand_drums', { volume: 0.6, pan: 0.2, room: 0.12 });
s.lane('kit', 'drum', { volume: 0.55, pan: 0, room: 0.08 });

const OFF = '..x-..xo..x-..x. | ..x-..x-..xo.xo.', gtr = (c, beat = OFF, o = {}) => ({ ...comp(c, beat, { low: 'C3', high: 'G4', size: 4, strum: 0.09, gate: 0.8, ...o }), late: 0.05 });

// ---- A: the wave. The bass walks down F E D C B flat while the tune keeps coming back up
const A = 'F6 | A7/E | Dm7 | Cm7 F7 | Bbmaj7 | Bbm6 | Am7 D7b9 | Gm9 C13';
s.part('A', { chords: A,
  tune: '.:2 C5:2 A4:3 C5:3 D5!:6 | .:2 C#5:2 A4:3 G4:3 E4:6 | .:2 A4:2 F4:3 A4:3 C5!:6 | Bb4:6 G4:4 A4?:2 C5:2 D5:2 | E5!:6 D5:4 A4:5 .:1 | .:2 Db5:2 Bb4:3 G4:3 F4:6 | .:2 E4:2 G4:3 C5!:5 A4:2 F#4:2 | G4:3 A4:3 Bb4:2 A4:6 .:2',
  guitar: gtr(A),
  bass: { n: 'F2:4 .:2 C3:4 .:2 A2:2 F2:2 | E2:4 .:2 A2:4 .:2 C#3:2 A2:2 | D2:4 .:2 A2:4 .:2 D3:2 D2:2 | C2:4 .:2 G2:2 F2:4 Eb2:2 C2:2 | Bb1:4 .:2 F2:4 .:2 D2:2 F2:2 | Bb1:4 .:2 F2:4 Db2:2 C2:2 Bb1:2 | A1:4 .:2 E2:2 D2:4 F#2:2 A2:2 | G2:4 .:2 D2:2 C2:4 D2:2 E2:2' },
  hands: { shaker: 'o.,.x.,.o.,.x.,.', conga_slap: '....x.......o...|%|%|%|%|%|%|....x.....o.x.x.', low_conga: '......o.......xo', bongo: '................|%|%|%|%|%|%|...........o.o.x' },
  kit: { kick: 'x.....x.....o...', rim: '............x...|................' } });

// the second time the marimba answers in the gaps, and the close hurries through four chords
const A2 = 'F6 | A7/E | Dm7 | Cm7 F7 | Bbmaj7 | Bbm6 | Am7 D7b9 Gm9 C13 | F6';
s.vary('A2', 'A', { chords: A2,
  tune: '.:2 C5:2 A4:3 C5:3 D5!:6 | .:2 C#5:2 A4:3 G4:3 E4:6 | .:2 A4:2 F4:3 A4:3 C5!:4 [Bb4 A4]:2 | Bb4:6 G4:4 A4?:2 C5:2 D5:2 | E5!:6 D5:4 A4:5 .:1 | .:2 Db5:2 Bb4:3 G4:3 F4:6 | C5:2 E5!:2 Eb5:3 D5:3 Bb4:2 A4:4 | F4:3 G4:3 A4:6 .:4',
  answer: { late: 0.1, n: ".:12 A4:1 C5:1 A4':2 | .:12 E4:1 G4:1 A4':2 | . . . . | .:4 Eb4:1 G4:1 Bb4':2 .:8 | .:12 F4:1 A4:1 D5':2 | .:12 Db4:1 F4:1 G4':2 | . . . . | .:10 C5':2 A4:1 G4:1 F4':2" },
  guitar: gtr(A2),
  bass: { n: 'F2:4 .:2 C3:4 .:2 A2:2 F2:2 | E2:4 .:2 A2:4 .:2 C#3:2 A2:2 | D2:4 .:2 A2:4 .:2 D3:2 D2:2 | C2:4 .:2 G2:2 F2:4 Eb2:2 C2:2 | Bb1:4 .:2 F2:4 .:2 D2:2 F2:2 | Bb1:4 .:2 F2:4 Db2:2 C2:2 Bb1:2 | A1:4 D2:4 G2:4 C2:4 | F2:4 .:2 C3:2 F2:4 Eb2:4' },
  hands: { shaker: 'o,,.x.,.o.,.x.,o', conga_slap: '....x.......o...', low_conga: '......o.......xo|%|%|%|%|%|%|......o.........', bongo: '................|..........o.oo..|................|..........o.oo..|................|..........o.oo..|................|................' },
  kit: { kick: 'x.....x.....o...', rim: '...x..x.....x...|....x...x.......', hat: '..o...o...o...o.' } });

// ---- B: looking out to sea, in A flat. The motif at half speed on the flute; no tune in the steel drum
const B = 'Dbmaj9 | Ab/C | Bbm9 | Eb9sus4 Eb9 | Abmaj7 | Dbmaj7 | Gm7b5 | C7sus4 C7';
const ONE = 'x---------------', TWO = 'x-------x-------', HOLD = [ONE, ONE, ONE, TWO, ONE, ONE, ONE, TWO].join('|');
const SEA = '..x---x-..x---o-';
s.part('B', { chords: B,
  flute: { n: '.:4 Eb5:4 C5:4 Eb5:4 | G5!:10 F5:2 Eb5:4 | Db5:6 C5:9 .:1 | .:2 Bb4:2 C5:2 Db5:2 F5:6 Eb5:2 | .:4 Eb5:4 C5:4 Eb5:4 | Ab5!:10 G5:2 F5:4 | F5:6 Db5:4 Bb4:6 | C5:12 .:4', v: 0.95, late: 0.08 },
  tune: { n: '. . . . | % | % | % | % | % | % | .:8 E4:2 G4:2 [Bb4 C5 Bb4]:4', v: 0.55 },
  strings: { ...comp(B, HOLD, { low: 'C3', high: 'Ab4', size: 3 }), v: 0.7, to: 1 },
  guitar: gtr(B, SEA),
  bass: { n: 'Db2:6 Ab2:8 Db2:2 | C2:6 Ab2:6 C2:4 | Bb1:6 F2:8 Bb1:2 | Eb2:6 Bb2:2 Eb2:6 G2:2 | Ab2:6 Eb2:8 Ab2:2 | Db2:6 Ab2:6 Db2:4 | G2:6 Db2:6 G2:4 | C2:6 G2:2 C2:4 C3:2 C2:2' },
  hands: { shaker: 'o...,...o...,...', low_conga: '......,.......o.|%|%|%|%|%|%|......o...o.o.oo' },
  kit: { kick: 'o.....o.........', rim: '........o.......' } });
const B2 = 'Dbmaj9 | Ab/C | Bbm9 | Eb9sus4 Eb9 | Abmaj7 | Adim7 | Bbm9 | C7sus4 C7';
s.vary('B2', 'B', { chords: B2,
  flute: { late: 0.08, n: '.:4 Eb5:4 C5:4 Eb5:4 | G5!:10 F5:2 Eb5:4 | Db5:6 C5:4 Bb4:2 C5:2 Db5:2 | F5!:8 G5:4 F5:2 Eb5:2 | .:4 Eb5:4 C5:4 Eb5:4 | Gb5!:10 F5:2 Eb5:4 | F5:4 Db5:4 Ab5!:8 | G5:8 E5:4 C5:3 .:1' },
  tune: { n: '. . . . | .:6 C5:2 Ab4:3 C5:3 Eb4:2 | . . . . | . . . . | .:2 C5:2 G4:3 Ab4:3 Eb4:6 | .:6 C5:2 A4:3 C5:3 Eb5:2 | . . . . | .:8 .:2 C5:2 Bb4:2 G4:2', v: 0.55, to: 0.7 },
  strings: { ...comp(B2, HOLD, { low: 'C3', high: 'Ab4', size: 3 }), v: 0.85, to: 1.2 },
  guitar: { ...arp(B2, '. 0 1 2 3 2 1 2', { every: 2, low: 'E3', high: 'Ab4', gate: 1.7 }), v: 1.25 },
  bass: { n: 'Db2:6 Ab2:8 Db2:2 | C2:6 Ab2:6 C2:4 | Bb1:6 F2:8 Bb1:2 | Eb2:6 Bb2:2 Eb2:6 G2:2 | Ab2:6 Eb2:6 Ab2:4 | A2:6 Eb2:6 A2:4 | Bb2:6 F2:6 Bb2:4 | C3:6 G2:2 C2:4 D2:2 E2:2' },
  hands: { shaker: 'o.,.x.,.o.,.x.,.', conga_slap: '....o...........|....o...........|....o...........|....o...........|....o...........|....o...........|....o.......o...|....o...x.x.xxxx', low_conga: '......o.......o.' },
  kit: { kick: 'x.....x.........', rim: '........x.......' } });

// ---- C: the beach party. Steel drum in thirds calls, marimba answers; a flat seventh chord for the sun
const C1 = 'F6 | Ebmaj7 | Bbmaj7 | C9sus4', C2 = 'F6 | Ebmaj7 | Dbmaj7 | C9sus4 C7';
const JUMP = 'x..x..x...x.x...', party = { shaker: 'x.o,x.o,x.o,x.o,', conga_slap: '....x..o....x...', low_conga: '..o...x...o...xx', tambourine: '....o.......o...', claves: 'x..x..x.....x.x.' };
s.part('C1', { chords: C1,
  tune: { v: 0.85, n: "(A4 C5)':2 (A4 C5)':1 (F4 A4):1 (A4 C5)':2 (Bb4 D5)!:4 .:6 | (G4 Bb4)':2 (G4 Bb4)':1 (Eb4 G4):1 (G4 Bb4)':2 (Ab4 C5)!:4 .:6 | (Bb4 D5)':2 (Bb4 D5)':1 (F4 Bb4):1 (Bb4 D5)':2 (C5 E5)!:4 (Bb4 D5):2 (A4 C5):4 | (Bb4 D5)':3 (Bb4 D5)':3 (G4 C5)!:4 .:2 G4':2 Bb4':2" },
  answer: ".:10 F4:1 A4:1 C5':2 A4':2 | .:10 Eb4:1 G4:1 Bb4':2 G4':2 | . . . . | .:10 D4:1 F4:1 G4':4",
  guitar: gtr(C1, JUMP, { gate: 0.6 }),
  bass: "F2:3 F2':3 C3:2 .:2 A2:2 C3:2 F2:2 | Eb2:3 Eb2':3 Bb2:2 .:2 G2:2 Bb2:2 Eb2:2 | Bb1:3 Bb1':3 F2:2 .:2 D2:2 F2:2 A2:2 | C2:3 C2':3 G2:2 C3:3 G2:3 E2:2",
  hands: party, kit: { kick: 'x..x..x...x...x.', snare: '....o.......o...', hat: '..o...o...o...o.' } });
s.part('C2', { chords: C2,
  tune: { n: "(A4 C5)':2 (A4 C5)':1 (F4 A4):1 (A4 C5)':2 (Bb4 D5)!:4 .:6 | (G4 Bb4)':2 (G4 Bb4)':1 (Eb4 G4):1 (G4 Bb4)':2 (Ab4 C5)!:4 .:6 | (F4 Ab4)':2 (F4 Ab4)':1 (Ab4 C5):1 (Ab4 C5)':2 (C5 Eb5)!:4 (Ab4 C5):2 (F4 Ab4):4 | (F4 Bb4):6 (G4 C5):8 .:2", v: 0.85 },
  flute: { n: '.:10 C5:2 F5:4 | Eb5:6 .:4 Bb4:2 G5:4 | F5:12 Eb5:4 | D5:6 C5:8 .:2', v: 0.7 },
  answer: ".:10 F4:1 A4:1 C5':2 A4':2 | .:10 Eb4:1 G4:1 Bb4':2 G4':2 | . . . . | . . . .",
  guitar: gtr(C2, JUMP, { gate: 0.6 }),
  bass: "F2:3 F2':3 C3:2 .:2 A2:2 C3:2 F2:2 | Eb2:3 Eb2':3 Bb2:2 .:2 G2:2 Bb2:2 Eb2:2 | Db2:3 Db2':3 Ab2:2 .:2 F2:2 Ab2:2 Db2:2 | C2:6 C2:9 .:1",
  hands: { shaker: 'x.o,x.o,x.o,x.o,|%|%|x.....x.........', conga_slap: '....x..o....x...|%|%|x.....x.........', low_conga: '..o...x...o...xx|%|%|................', claves: 'x..x..x.....x.x.|%|%|................' },
  kit: { kick: 'x..x..x...x...x.|%|%|x.....x.........', snare: '....o.......o...|%|%|................', hat: '..o...o...o...o.|%|%|................', crash: '................|%|%|......o.........' } });

// ---- D: the tide is out. No drums but a shaker like foam; the motif slow, once
const D = 'Bbmaj9 | Bbm6 | F/A Abdim7 | Gm9 C13';
s.part('D', { chords: D,
  tune: { n: '.:4 C5:4 A4:4 C5:4 | Db5!:10 C5:2 Bb4:4 | C5:6 A4:2 B4:6 Ab4:2 | Bb4:8 A4:4 .:4', v: 0.95 },
  guitar: { ...arp(D, '0 1 2 3 4 3 2 1', { every: 2, low: 'D3', high: 'A4', gate: 1.6 }), v: 1.1 },
  strings: { ...comp(D, 'x---------------|x---------------|x-------x-------|x-------x-------', { low: 'C3', high: 'G4', size: 3 }), v: 0.6, to: 1 },
  bass: { n: 'Bb1:14 .:2 | Bb1:14 .:2 | A1:8 Ab1:8 | G1:8 C2:6 E2:2', v: 0.8 },
  hands: { shaker: ',,,,ooo,,,......|,,,,ooo,,,......|,,,,ooo,,,......|,,,,oooxo.......', conga_slap: '................|%|%|..........x.xx.x', low_conga: '................|%|%|........o..x..x.' } });

// ---- A3: everybody. In bar 2 the wave no longer runs back: it climbs higher. With the flute in long notes over the top, and a different way out
const A3 = 'F6 | A7/E | Dm7 | Cm7 F7 | Bbmaj7 | Bbm6 | Am7 D7b9 Gm9 C13 | Dbmaj7 Eb6';
s.vary('A3', 'A2', { chords: A3,
  tune: '.:2 C5:2 A4:3 C5:3 (A4 D5)!:6 | .:2 C#5:2 A4:3 C#5:3 (A4 E5)!:6 | .:2 A4:2 F4:3 A4:3 (F4 C5)!:6 | Bb4:6 G4:4 A4?:2 C5:2 D5:2 | E5!:6 D5:4 A4:5 .:1 | .:2 Db5:2 Bb4:3 G4:3 (Db4 F4):6 | C5:2 E5!:2 Eb5:3 D5:3 Bb4:2 A4:4 | F4:3 Ab4:3 C5:2 Bb4:3 C5!:3 .:2',
  flute: { n: 'F5:12 .:4 | G5:12 .:4 | A5:12 .:4 | Eb5:8 .:8 | A5:10 F5:4 .:2 | F5:6 G5:8 .:2 | . . . . | Ab5:8 G5:6 .:2', v: 0.6 },
  answer: ".:12 (F4 A4):1 (A4 C5):1 (F4 A4)':2 | .:12 (C#4 E4):1 (E4 G4):1 (C#4 A4)':2 | .:12 (D4 F4):1 (F4 A4):1 D4':2 | .:2 (Eb4 G4)':4 (Eb4 G4)':10 | .:12 F4:1 A4:1 D5':2 | .:12 Db4:1 F4:1 G4':2 | . . . . | .:3 F4:1 Ab4':2 .:5 G4:1 Bb4':4",
  strings: { ...comp(A3, 'x---------------|x---------------|x---------------|x-------x-------|x---------------|x---------------|x---x---x---x---|x-------x-------', { low: 'C3', high: 'F4', size: 3 }), v: 0.9 },
  guitar: gtr(A3, '..x-..xo..x-..xo | ..x-.ox-..xo.xox'),
  bass: { n: 'F2:4 .:2 C3:4 .:2 A2:2 F2:2 | E2:4 .:2 A2:4 .:2 C#3:2 A2:2 | D2:4 .:2 A2:4 .:2 D3:2 D2:2 | C2:4 .:2 G2:2 F2:4 Eb2:2 C2:2 | Bb1:4 .:2 F2:4 .:2 D2:2 F2:2 | Bb1:4 .:2 F2:4 Db2:2 C2:2 Bb1:2 | A1:4 D2:4 G2:4 C2:4 | Db2:4 .:2 Ab2:2 Eb2:4 Bb2:2 Eb2:2' },
  hands: { shaker: 'x.o,x.o,x.o,x.o,', conga_slap: '....x..o....x...|%|%|%|%|%|%|x..x..x.x.x.xxxx', low_conga: '......x...o...xx', tambourine: '....o.......o...' },
  kit: { crash: ',...............|................|%|%|%|%|%|%', kick: 'x.....x...x.x...', rim: '...x..x.....x...|....x...x.......', hat: '..o...o...o...o.' } });
export default s.order('A A2 B B2 C1 C2 D A3 C1').done();
