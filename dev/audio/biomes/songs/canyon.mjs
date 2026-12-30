// Scene: riding the rim of a red canyon at first light. The guitar calls, and the far wall answers in a trumpet's voice.
// The call is three notes, 3 + 3 + long: E A B, a fourth and then the open ninth. The echo comes half a bar later. In the B part
// the same rhythm runs up to a long note instead (G C E), in the break the canyon speaks first and the guitar answers it,
// and in the last round both play the call together.
import { song, comp, arp } from '../kit.mjs';
const s = song({ name: 'Echo Rim', bpm: 124, sig: 4, swing: 0, key: 'A minor to C major',
  about: 'A ride along the rim of a red canyon at first light. The guitar calls out, and the far wall sends the call back as a trumpet.' });
s.lane('tune', 'electric_guitar', { volume: 1.25, pan: -0.05, room: 0.2, echo: 0.08 });
s.lane('horn', 'trumpet', { volume: 0.9, pan: 0.08, room: 0.28 });
s.lane('far', 'trumpet', { volume: 0.85, pan: 0.45, room: 0.55, echo: 0.2, filter: 4200 });
s.lane('fiddle', 'violin', { volume: 0.85, pan: -0.35, room: 0.3 });
s.lane('banjo', 'twang', { volume: 0.78, pan: 0.32, room: 0.12 });
s.lane('strum', 'guitar', { volume: 0.52, pan: -0.32, room: 0.12 });
s.lane('strings', 'strings', { volume: 0.72, pan: 0.15, room: 0.35 });
s.lane('brass', 'brass', { volume: 0.75, pan: -0.18, room: 0.3 });
s.lane('bass', 'electric_bass', { volume: 0.8, pan: 0, room: 0.03 });
s.lane('kit', 'drum', { volume: 0.62, pan: 0, room: 0.08 });
s.lane('perc', 'hand_drums', { volume: 0.95, pan: 0.2, room: 0.15 });

// the gallop: a long eighth and two light sixteenths, broken up so that it breathes
const GALLOP = 'x.oox.o.x.oox.o.|x.oox.o.x.oox.oo', OPEN = 'x--.o-x-..x-o-x-', ROLL = '0 . 1 2 . 3 1 . 0 . 2 3 . 1 2 .';
const low = { low: 'E3', high: 'E4', size: 3, strum: 0.12, gate: 0.7 };
const REST = '................', TRAIN = ',.o,x.,o,.o,x.,o';

// ---- the vamp: the call, down low, over the hooves
const V = 'Am | Am/G:8 D/F#:8 | Fmaj7 | E7sus4';
s.part('V', { chords: V,
  tune: 'E3:3 A3:3 B3:10 | _:4 .:4 A3:3 F#3:3 D3:2 | E3:3 A3:3 C4:10 | _:4 .:4 [E3 G3 A3 B3]:4 D4:4',
  far: { n: '. . . . | . . . . | .:8 E4:3 A4:3 C5:2 | B4:14 .:2', v: 0.8 },
  strum: { ...comp(V, GALLOP, low), v: 0.85 },
  bass: { n: 'A1:6 A1:2 E2:4 A1:4 | G1:6 G1:2 F#1:4 A1:2 F#1:2 | F1:6 F1:2 C2:4 F1:4 | E1:6 E1:2 B1:4 E1:2 G#1:2', v: 0.9 },
  kit: { kick: 'x.....x.x.......', rim: '....o.......o..,', snare: '................|................|................|........o.o,x.xx' },
  perc: { shaker: 'x.,ox.,ox.,ox.,o' } });

// ---- A: call and echo
const A = 'Am | Am/G | Fmaj7 | G | Am | D/F# | Bbmaj7 | E7sus4:8 E7:8';
s.part('A', { chords: A,
  tune: 'E4:3 A4:3 B4:10 | _:4 .:2 C5:2 B4:2 A4:2 G4:4 | E4:3 A4:3 C5:10 | _:4 .:2 D5:2 C5:2 G4:2 B4:4 | E4:3 A4:3 E5!:6 D5:2 E5:2 | F#5!:6 E5:2 D5:4 A4:4 | D5:3 C5:3 A4:6 F4:4 | E4:3 A4:3 B4:2 G#4:6 .:2',
  far: '.:8 E4:3 A4:3 B4:2 | _:6 .:10 | .:8 E4:3 A4:3 C5:2 | _:6 .:10 | . . . . | . . . . | . . . . | . . . .',
  strum: { ...comp(A, GALLOP, low), v: 0.8 },
  bass: 'A1:6 E2:2 A2:4 E2:2 A1:2 | G1:6 E2:2 G2:4 G1:2 E1:2 | F1:6 C2:2 F2:4 C2:2 F#1:2 | G1:6 D2:2 G2:4 G1:2 G#1:2 | A1:6 E2:2 A2:4 G2:4 | F#2:6 A2:2 F#2:4 D2:2 C2:2 | Bb1:6 F2:2 Bb2:4 F2:2 D2:2 | E2:6 E2:2 B1:4 E1:2 G#1:2',
  kit: { kick: 'x.....x.x..o....', rim: ['....x.......x...', '....x.......x..o', '....x.......x...', '....x.......x...', REST, REST, REST, REST].join('|'), snare: [REST, REST, REST, '..........,.o,xx', TRAIN, TRAIN, TRAIN, ',.o,x.,oo.xxX.o,'].join('|') },
  perc: { shaker: 'x.,ox.,ox.,ox.,o' } });

// ---- A2: the banjo joins, the fiddle holds a line of its own, and the end turns up into C
const A2 = 'Am | Am/G | Fmaj7 | G:8 E7/G#:8 | Am | D/F# | F | G7sus4:8 G7:8';
s.vary('A2', 'A', { chords: A2,
  tune: 'E4:3 A4:3 B4:10 | _:4 C5:3 B4:3 G4:2 E4:4 | E4:3 A4:3 C5:10 | _:4 D5:3 C5:3 B4:2 G#4:4 | E4:3 A4:3 E5!:6 D5:2 E5:2 | F#5!:6 E5:2 D5:4 A4:4 | A4:3 C5:3 E5:10 | D5:8 .:8',
  horn: '. . . . | . . . . | . . . . | . . . . | . . . . | . . . . | . . . . | .:10 G4:3 C5:3',
  far: '.:8 E4:3 A4:3 B4:2 | _:3 .:13 | .:8 E4:3 A4:3 C5:2 | _:3 .:13 | .:8 E4:3 A4:3 E5?:2 | _:3 .:13 | . . . . | . . . .',
  fiddle: { n: 'C4:16 | E4:6 D4:6 C4:4 | A3:12 C4:4 | _:4 D4:4 B3:8 | C4:12 E4:4 | D4:12 C4:4 | A3:8 C4:8 | C4:8 B3:4 .:4', v: 0.6, to: 0.95, late: 0.12 },
  strum: { ...comp(A2, 'x...x.o.x...x.oo', { ...low, gate: 1.6 }), v: 0.8 },
  banjo: { ...arp(A2, ROLL, { every: 1, low: 'G3', high: 'G4' }), v: 0.75, late: 0.08 },
  bass: 'A1:6 E2:2 A2:4 E2:2 A1:2 | G1:6 E2:2 G2:4 G1:2 E1:2 | F1:6 C2:2 F2:4 C2:2 F#1:2 | G1:6 D2:2 G#1:4 B1:2 G#1:2 | A1:6 E2:2 A2:4 G2:4 | F#2:6 A2:2 F#2:4 D2:2 E2:2 | F2:6 C2:2 F1:4 A1:2 F1:2 | G1:6 D2:2 G2:4 F2:2 D2:2',
  kit: { kick: 'x.....x.x..o..o.', snare: [TRAIN, TRAIN, TRAIN, TRAIN, TRAIN, TRAIN, TRAIN, ',.o,x.,ox.xxX.X.'].join('|'), hat: 'x...x...x...x.o.' } });

// ---- B: the view opens. The trumpet has the tune, and the bass walks down by half steps under it
const B = 'C | G/B | Bb | F/A | Abmaj7 | C/G | D7/F# | G7sus4:8 G7:8';
const HORN = 'E5!:10 D5:3 C5:3 | D5:12 G4:2 B4:2 | D5:6 F5!:10 | E5:3 D5:3 C5:8 .:2 | Eb5:10 D5:3 C5:3 | E5:6 G5!:10 | ';
s.part('B', { chords: B,
  horn: HORN + 'F#5:3 E5:3 D5:6 A4:4 | C5:6 B4:4 G4:3 C5:3',
  strum: { ...comp(B, OPEN, { low: 'G3', high: 'G4', size: 3, strum: 0.15, gate: 0.9 }), v: 0.8 },
  strings: { n: 'G4:16 | G4:16 | F4:16 | F4:16 | Eb4:8 G4:8 | G4:16 | A4:8 F#4:8 | F4:16', v: 0.6, to: 0.9 },
  tune: '. . . . | .:6 D4:2 G4:3 B4:3 .:2 | . . . . | .:6 F4:2 A4:3 C5:3 .:2 | . . . . | . . . . | .:8 F#4:2 G4:2 A4:4 | . . . .',
  bass: 'C2:6 G2:2 C2:4 G1:2 C2:2 | B1:6 G2:2 B1:4 D2:2 B1:2 | Bb1:4 D2:2 F2:2 Bb2:4 F2:2 Bb1:2 | A1:6 F2:2 A1:4 C2:2 A1:2 | Ab1:6 Eb2:2 Ab2:4 Eb2:2 Ab1:2 | G1:4 C2:2 E2:2 G2:4 E2:2 C2:2 | F#1:6 D2:2 A2:4 F#2:2 D2:2 | G2:6 D2:2 G1:4 B1:2 D2:2',
  kit: { kick: 'x......xx.x.....', snare: '....x.......x...|....x.......x..,|....x.......x...|....x.......x.,o|....x.......x...|....x.......x..,|....x.......x...|....x..ox.xoX.xx', hat: 'x.o.x.o.x.o.x.o.', crash: ['o...............', ...Array(7).fill('................')].join('|') },
  perc: { tambourine: '..o...o...o...o.' } });

// ---- B2: everybody, and the end falls back to A minor
const B2 = 'C | G/B | Bb | F/A | Abmaj7 | C/G | Fmaj7 | E7sus4:8 E7:8';
s.vary('B2', 'B', { chords: B2,
  horn: HORN.replace('C5:8 .:2', 'C5:4 G4:3 C5:3') + 'F5:3 E5:3 C5:6 A4:4 | B4:6 A4:2 G#4:6 .:2',
  tune: 'E4!:10 D4:3 C4:3 | D4:12 G3:2 B3:2 | D4:6 F4!:10 | E4:3 D4:3 C4:4 G3:3 C4:3 | Eb4:10 D4:3 C4:3 | E4:6 G4!:10 | F4:3 E4:3 C4:6 A3:4 | B3:6 A3:2 G#3:6 .:2',
  fiddle: { n: '.:8 G4:4 C5:4 | B4:16 | Bb4:12 C5:4 | A4:16 | .:4 G4:4 C5:8 | .:8 C5:4 E5:4 | A4:16 | . . . .', v: 0.8 },
  strum: { ...comp(B2, OPEN, { low: 'G3', high: 'G4', size: 3, strum: 0.15, gate: 0.9 }), v: 0.75 },
  banjo: { ...arp(B2, ROLL, { every: 1, low: 'G3', high: 'G4' }), v: 0.8, late: 0.08 },
  brass: { n: '(C3 G3):14 .:2 | (B2 G3):14 .:2 | (Bb2 F3):14 .:2 | (C3 F3):14 .:2 | (Ab2 Eb3):14 .:2 | (C3 G3):14 .:2 | (C3 A3):14 .:2 | (B2 E3):8 (B2 D3):6 .:2', v: 0.7 },
  strings: { n: '. . . . | . . . . | . . . . | .:12 C5:4 | Eb5:16 | C5:16 | A4:16 | A4:8 G#4:6 .:2', v: 0.7, to: 0.9 },
  bass: 'C2:6 G2:2 C2:4 G1:2 C2:2 | B1:6 G2:2 B1:4 D2:2 B1:2 | Bb1:4 D2:2 F2:2 Bb2:4 F2:2 Bb1:2 | A1:6 F2:2 A1:4 C2:2 A1:2 | Ab1:6 Eb2:2 Ab2:4 Eb2:2 Ab1:2 | G1:4 C2:2 E2:2 G2:4 E2:2 C2:2 | F1:6 C2:2 F2:4 C2:2 F1:2 | E1:6 B1:2 E2:4 B1:2 G#1:2' });

// ---- C: the wind drops. The far wall calls first, the light on the rock changes (F, D flat, A minor share one note), the guitar answers
const C = 'Fmaj7 | Fmaj7 | Dbmaj7 | Dbmaj7 | Am9 | D9 | Bbmaj7 | E7sus4:8 E7:8';
s.part('C', { chords: C,
  far: { n: '.:4 E4:3 A4:3 C5:6 | _:8 .:8 | .:4 F4:3 Ab4:3 C5:6 | _:8 .:8 | .:4 E4:3 A4:3 C5:6 | B4:8 .:8 | . . . . | . . . .', v: 0.95 },
  tune: '. . . . | .:4 E3:3 A3:3 C4:6 | _:6 .:10 | .:4 F3:3 Ab3:3 C4:6 | _:6 .:10 | .:4 F#3:3 A3:3 E4:6 | D4:6 C4:2 A3:4 F3:4 | E3:3 A3:3 B3:4 [B3 D4 E4 G#4]:6',
  strum: { ...arp(C, '0 1 2 3 4 3 2 1', { every: 2, low: 'C3', high: 'C4', gate: 1.8 }), v: 0.7 },
  strings: { n: '(A3 C4):16 | _:16 | (Ab3 C4):16 | _:16 | (G3 C4):16 | (F#3 C4):16 | (F3 D4):16 | (A3 D4):8 (G#3 D4):8', v: 0.45, to: 0.95 },
  bass: 'F1:16 | _:8 C2:4 F1:4 | Db2:16 | _:8 Ab1:4 Db2:4 | A1:16 | F#1:12 A1:4 | Bb1:6 Bb1:2 F2:4 Bb1:4 | E1:6 E1:2 B1:4 E1:2 G#1:2',
  perc: { v: 0.65, djembe: 'o...............|........o.....o.|o...............|........o.....o.|o.....o.........|o.....o...o.o...|x..ox..ox..ox.oo|x.oox.oox.xxx.xx' },
  kit: { kick: ['x...............', '................', 'x...............', '................', 'x...............', 'x.......x.......', 'x...x...x...x...', 'x...x...x.x.x.x.'].join('|'), tom: [...Array(6).fill('................'), '..............oo', '..o...o...oxoxxX'].join('|') } });

// ---- A3: the call and its echo at last together, over the full gallop
s.vary('A3', 'A2', {
  tune: 'E4:3 A4:3 B4:10 | .:4 C5:2 E5:4 D5:2 B4:4 | E4:3 A4:3 C5:10 | D5:3 E5:3 D5:2 B4:4 G#4:4 | E4:3 A4:3 E5!:6 D5:2 E5:2 | F#5!:6 E5:2 D5:4 A4:4 | A4:3 C5:3 E5:10 | D5:8 .:8',
  strum: { ...comp(A2, [...Array(4).fill('................'), ...Array(4).fill('x.oox.o.x.oox.oo')].join('|'), low), v: 0.75 },
  far: null,
  horn: { n: 'C4:3 E4:3 G4:10 | _:2 .:2 A4:2 C5:4 B4:2 G4:4 | C4:3 F4:3 A4:10 | B4:3 C5:3 B4:2 G#4:4 E4:4 | C4:3 E4:3 C5:6 B4:2 C5:2 | D5:6 C5:2 A4:4 F#4:4 | F4:3 A4:3 C5:10 | C5:6 B4:2 .:2 G4:3 C5:3', v: 0.75 },
  fiddle: { n: '.:8 E4:3 A4:3 B4:2 | _:4 .:12 | .:8 E4:3 A4:3 C5:2 | . . . . | .:8 E4:3 A4:3 E5:2 | _:4 D5:4 A4:8 | .:8 F4:3 A4:3 C5:2 | _:4 .:4 B4:4 .:4', v: 0.8 },
  strings: { ...comp(A2, 'x.oox...x.oox...', { low: 'C3', high: 'C4', size: 3, gate: 0.6 }), v: 0.7 },
  kit: { kick: 'x.....x.x..o..x.', snare: [TRAIN, TRAIN, TRAIN, TRAIN, TRAIN, TRAIN, TRAIN, 'x.oox.oox.xxX.XX'].join('|'), hat: 'x...x...x...x.o.', crash: ['x...............', ...Array(7).fill('................')].join('|') } });

export default s.order('V A A2 B B2 C A3 B2').done();
