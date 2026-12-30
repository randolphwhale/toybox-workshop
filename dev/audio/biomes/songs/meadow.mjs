// Scene: the first morning. You run out of the door, the hill drops away in front of you, and half way up you stop to look at the view.
// Motif (from the old "Hilltop Hop"): hop, a rest, two quick steps, a held crest, and a tumble down (1 . 3 5 8 _ 7 6). Section C is that same tune
// at half speed in another key, and the whistle answers it at the old speed from the next hill.
import { song, comp, arp } from '../kit.mjs';
const s = song({ name: 'Hilltop Hop', bpm: 112, sig: 4, swing: 0.14, key: 'C major', about: 'A bouncy walk over sunny hills, with a stop at the top to look at the view. The old Hilltop Hop tune, grown into a full piece.' });
s.lane('tune', 'flute', { volume: 1, room: 0.2 })
  .lane('whistle', 'whistle', { volume: 0.9, pan: 0.15, room: 0.24, echo: 0.12 })
  .lane('sing', 'strings', { volume: 0.95, pan: -0.1, room: 0.3 })
  .lane('marimba', 'marimba', { volume: 0.78, pan: -0.32, room: 0.16 })
  .lane('guitar', 'guitar', { volume: 0.6, pan: 0.34, room: 0.12 })
  .lane('pizz', 'pizz', { volume: 0.75, pan: -0.42, room: 0.22 })
  .lane('harp', 'harp', { volume: 0.6, pan: 0.42, room: 0.3 })
  .lane('pad', 'strings', { volume: 0.5, pan: 0.2, room: 0.34 })
  .lane('bass', 'upright', { volume: 0.85, room: 0.04 })
  .lane('kit', 'drum', { volume: 0.6, room: 0.08 })
  .lane('hands', 'hand_drums', { volume: 1, pan: 0.25, room: 0.14 });

// ---- A: the hook. Flute, guitar, bass and brushes; the marimba comes in when the tune starts over
const chA = 'C6 | C/E | Fmaj7 | G9sus4 G7 | C6 | Gm7 C7 | F Fm6 | C/G G7';
const CHUCK = '....x-o.....x-o.';
s.part('A', { chords: chA,
  tune: "C5':2 .:2 E5:2 G5:2 C6!:4 B5:2^0.95 A5:2^0.85 | G5':2 .:2 A5:2 G5:2 E5:4 .:4 | F5':2 .:2 A5:2 C6:2 B5!:4 A5:2^0.95 G5:2^0.85 | F5:2 E5:2 D5:2 E5:2 G5:4 .:4 "
    + "| C5':2 .:2 E5:2 G5:2 C6!:4 B5:2^0.95 A5:2^0.85 | G5':2 .:2 A5:2 G5:2 Bb5!:5 .:3 | A5':2 .:2 F5:2 A5:2 Ab5!:4 G5:2^0.95 F5:2^0.85 | E5:2 F5:2 E5:2 C5:2 D5:5 .:3",
  marimba: { n: ".:16 | .:10 C4':2 E4:2 G4:2 | .:16 | .:10 B3':2 D4:2 F4:2 | E4':2 .:4 G4':2 .:2 E4:2 C4':2 G4':2 | D4':2 .:4 F4':2 .:2 E4:2 G4':2 Bb4':2 | A4':2 .:4 C4':2 .:2 D4:2 F4':2 Ab4':2 | G4':2 .:4 E4':2 .:2 F4:2 D4':2 B3':2", v: 0.85 },
  guitar: { ...comp(chA, CHUCK, { low: 'E3', high: 'B4', size: 4, strum: 0.12, gate: 0.9 }), v: 0.85, late: 0.06 },
  bass: { n: 'C2:4 .:2 G2:2 C3:4 G2:2 D2:2 | E2:4 .:2 E2:2 G2:4 E2:4 | F2:4 .:2 C2:2 F2:4 F2:2 F#2:2 | G2:4 .:2 D2:2 G2:4 A2:2 B2:2 | C3:4 .:2 G2:2 E2:4 F2:2 F#2:2 | G2:4 .:2 D2:2 C2:4 D2:2 E2:2 | F2:4 .:2 C2:2 F2:4 Ab2:4 | G2:4 .:2 E2:2 G2:4 F2:2 D2:2' },
  kit: { kick: 'x.....o.x.......', rim: '....o.......o...', hat: 'o.,.o.,.o.,.o.,o' },
  hands: { shaker: '................|................|................|................|,.o.,.o.,.o.,.o.|,.o.,.o.,.o.,.oo|,.o.,.o.,.o.,.o.|,.o.,.o.,.o.,ooo' } });

// ---- A2: the same hook over a bass that walks down a whole octave; it closes this time
const chA2 = 'C G/B | Am7 C/G | Fmaj7 Em7 | Dm7 G7 | C Em7 | Gm7 C7 | F Fm6 | C/G G7 C C7';
s.part('A2', { chords: chA2,
  tune: "C5':2 .:2 E5:2 G5:2 C6!:4 B5:2^0.95 A5:2^0.85 | G5':2 .:2 [G5 A5 G5]:4 E5:4 .:2 E5?:2 | F5':2 .:2 A5:2 C6:2 B5!:4 A5:2^0.95 G5:2^0.85 | F5:2 E5:2 [D5 E5]:2 G5!:7 .:3 "
    + "| C5':2 .:2 E5:2 G5:2 C6!:4 B5:2^0.95 A5:2^0.85 | G5':2 .:2 A5:2 G5:2 Bb5!:5 .:3 | A5':2 .:2 C6:2 A5:2 Ab5!:4 G5:2^0.95 F5:2^0.85 | E5:2 D5:2 B4:2 D5:2 C5:5 .:3",
  whistle: { n: ".:16 | .:16 | .:16 | .:16 | .:16 | .:16 | A4':2 .:2 C5:2 A4:2 Ab4:4 G4:2 F4:2 | E4:2 D4:2 B3:2 D4:2 C4:5 .:3", v: 0.55 }, // the whistle falls in beside the flute, and then goes first in B
  marimba: { ...arp(chA2, '0 . 2 3 . 2 1 2', { every: 2, low: 'G3', high: 'B4', gate: 0.6 }), v: 0.72 },
  pizz: ".:16 | .:10 G4:2 E4':2 G4':2 | .:16 | .:10 G4:2 B4':2 D5':2 | .:16 | .:10 C5:2 Bb4':2 G4':2 | .:16 | .:8 E4':2 G4':2 Bb4!':2 C5':2",
  guitar: { ...comp(chA2, 'o--.x-o.o--.x-o.', { low: 'E3', high: 'B4', size: 4, strum: 0.12, gate: 0.9 }), v: 0.85, late: 0.06 },
  bass: 'C3:4 G2:2 C3:2 B2:4 G2:4 | A2:4 E2:2 A2:2 G2:4 C2:2 E2:2 | F2:4 C2:2 F2:2 E2:4 B1:2 E2:2 | D2:4 A1:2 D2:2 G2:4 F2:2 D2:2 | C2:4 .:2 G2:2 E2:4 E2:2 F#2:2 | G2:4 D2:2 G2:2 C3:4 Bb2:2 G2:2 | F2:4 C2:2 F2:2 F2:4 D2:2 F2:2 | G2:4 G1:4 C2:4 C2:2 E2:2',
  kit: { kick: 'x.....x.x.......', snare: '....o..,....o...|....o..,....o..,|....o..,....o...|....o..,....o.,,|....o..,....o...|....o..,....o..,|....o..,....o...|....o..,o..oo.xx', hat: 'o.x.o.x.o.x.o.xo' },
  hands: { shaker: ',.o.,.o.,.o.,.o.', tambourine: '............o...' } });

// comp in pieces, so that bars 5-6 of B are voiced exactly like bars 1-2
const join = (...list) => { let at = 0; const notes = []; for (const { made } of list) { notes.push(...made.notes.map((n) => ({ ...n, at: n.at + at * 16 }))); at += made.bars; } return { made: { bars: at, notes } }; };
const compB = (beat, o) => { const [a, b, c] = ['Fmaj7 | G/F', 'Em7 E7/G# | Am7 C7/G', 'Em7 A7 | Dm7 G7'].map((x) => comp(x, beat, o)); return join(a, b, a, c); };
// ---- B: the whistle sets off on its own, on the off-beat, over F
const chB = 'Fmaj7 | G/F | Em7 E7/G# | Am7 C7/G | Fmaj7 | G/F | Em7 A7 | Dm7 G7';
const tuneB = 'A4:2 A4:2 C5!:4 A4:2 G4:4 | B4!:6 G4:2 D4:4 .:4', wB = `.:2 ${tuneB} | .:2 G4:2 G4:2 B4!:4 A4:2 G#4:4 | A4:6 E4:2 G4:4 .:4 | .:2 ${tuneB} | .:2 G4:2 B4:2 D5!:4 C#5:2 A4:4 | A4:4 F4:2 A4:2 G4:6 .:2`;
s.part('B', { chords: chB, whistle: wB, marimba: { n: wB, v: 0.8 },
  tune: { n: ".:16 | .:11 G5:1 F5':2 D5:2 | .:16 | .:11 C5:1 E5':2 G5:2 | .:16 | .:11 G5:1 F5':2 D5:2 | .:16 | .:16", v: 0.8 },
  guitar: { ...compB('x--.o.x-o.x.o-x.', { low: 'E3', high: 'B4', size: 4, strum: 0.1, gate: 0.8 }), v: 0.75, late: 0.05 },
  pizz: { ...compB('..x...x...x...x.', { low: 'B3', high: 'C5', size: 2, gate: 0.6 }), v: 0.7 },
  bass: 'F2:6 C3:2 F2:4 A2:2 C3:2 | F2:6 D3:2 F2:4 G2:2 F2:2 | E2:6 B2:2 G#2:4 E2:2 G#2:2 | A2:6 E2:2 G2:4 E2:2 G2:2 | F2:6 C3:2 F2:4 A2:2 C3:2 | F2:6 D3:2 F2:4 G2:2 F2:2 | E2:6 B2:2 A2:4 G2:2 E2:2 | D2:6 A2:2 G2:4 F2:4',
  kit: { kick: 'x.....x.x.....o.|x.....x.x.......|x.....x.x.....o.|x.....x.x.......|x.....x.x.....o.|x.....x.x.......|x.....x.x.....o.|x.....x.o.......', snare: '....x.......x...|....x..,....x..,|....x.......x...|....x..,....x.o,|....x.......x...|....x..,....x..,|....x.......x...|....x..,o.......', hat: 'o.x.o.x.o.x.o.x.' },
  hands: { tambourine: '..o...o...o...o.' } });

// ---- C: the top of the hill. E flat, half time: the hook in long notes, no kit. The whistle answers from the next hill
const chC = 'Ebadd9 | Cm9 | Abmaj9 | Eb/G | Fm7 | Gm7 | Abmaj7 Fm7 | Bb9sus4 Bb7';
s.part('C', { chords: chC,
  tune: { n: 'Eb4:6 .:2 G4:4 Bb4:4 | Eb5!:8 D5:4 C5:4 | Bb4:6 .:2 [C5 D5 C5]:4 Bb4:4 | G4:10 .:6 | Ab4:6 Bb4:2 C5:4 Eb5:4 | D5!:6 [Eb5 D5]:2 C5:4 Bb4:4 | Ab4:6 G4:2 F4:4 G4:4 | Bb4:12 .:4', v: 1.1 },
  whistle: { n: ".:16 | .:16 | .:16 | .:4 Bb4':2 .:2 C5:2 Bb4:2 G4:4 | .:16 | .:16 | .:16 | .:4 F4':2 .:2 Ab4:2 C5:2 Bb4:4", v: 0.65 },
  harp: { ...arp(chC, '0 1 2 3 4 3 2 1', { every: 2, low: 'Eb3', high: 'D5' }), v: 0.8 },
  pad: { ...comp(chC, 'x---------------|%|%|%|%|%|x-------x-------|x-------x-------', { low: 'Eb3', high: 'G4', size: 3 }), v: 0.65, to: 0.95 },
  bass: { n: 'Eb2:12 Bb1:4 | C2:12 G1:4 | Ab1:12 Eb2:4 | G1:12 Bb1:4 | F1:12 C2:4 | G1:12 D2:4 | Ab1:8 F1:8 | Bb1:8 Bb1:4 D2:4', v: 0.85 },
  pizz: { ...join({ made: { bars: 4, notes: [] } }, comp('Fm7 | Gm7 | Abmaj7 Fm7 | Bb9sus4 Bb7', '....x.....x.x...', { low: 'C4', high: 'C5', size: 2, gate: 0.6 })), v: 0.6 },
  hands: { shaker: '....,.......,...' } });

// ---- C2: the strings take over and rise, the bass goes down step by step, and G7 opens the way home
const chC2 = 'Ebmaj7 | Bb/D | Cm7 | Cm7/Bb | Abmaj7 | Abm6 | G7sus4 | G7';
s.part('C2', { chords: chC2,
  sing: { n: '.:4 G5:6 F5:2 Eb5:4 | F5:6 D5:2 Bb4:8 | .:4 Eb5:6 D5:2 C5:4 | D5:6 Eb5:2 G5:4 Bb5:4 | C6!:6 Bb5:2 G5:8 | B5!:6 Ab5:2 F5:8 | G5:6 F5:2 D5:4 C5:4 | D5:12 .:4', v: 0.85, to: 1.1 },
  tune: { n: '.:16 | .:8 .:2 F4:2 Bb4:2 D5:2 | C5:4 .:12 | .:16 | .:8 .:2 Eb5:2 D5:2 C5:2 | B4:4 .:12 | .:16 | .:8 G4:2 A4:2 B4:2 D5:2', v: 0.9 },
  harp: { ...arp(chC2, '0 1 2 3 4 5 4 2', { every: 2, low: 'D3', high: 'D5' }), v: 0.8 },
  pad: { ...comp(chC2, 'x---------------', { low: 'F3', high: 'Ab4', size: 3 }), v: 0.7, to: 1 },
  guitar: { ...comp(chC2, 'o.......o.....o.', { low: 'E3', high: 'Bb4', size: 4, strum: 0.2 }), v: 0.7 },
  bass: { n: 'Eb2:10 Eb2:2 Bb1:4 | D2:10 D2:2 Bb1:4 | C2:10 C2:2 G1:4 | Bb1:10 Bb1:2 Bb1:4 | Ab1:10 Ab1:2 Eb2:4 | Ab1:10 Ab1:2 Ab1:4 | G1:6 G1:2 G1:4 D2:4 | G1:4 G1:4 G2:4 A2:2 B2:2', v: 0.9 },
  kit: { kick: 'x.........o.....|x.........o.....|x.........o.....|x.........o.....|x.........o.....|x.........o.....|x.....o.x.....o.|x...x...x.x.x.x.', rim: '........o.......|........o.......|........o.......|........o.......|........o.......|........o.......|........o.......|................', hat: ',...,...,...,...|,...,...,...,...|,...,...,...,...|,...,...,...,...|,.,.,.,.,.,.,.,.|,.,.,.,.,.,.,.,.|o.,.o.,.o.,.o.,.|o.o.o.o.........', snare: '................|................|................|................|................|................|................|........,.,.oooo' },
  hands: { shaker: ',.,.o.,.,.,.o.,.' } });

// ---- A3: home again, everyone in, with quicker chords and a line for the strings
const chA3 = 'C Am7 | Em7 A7 | Dm7 G13 | E7 Am7 | C/G Am7 | Gm7 C7 | F Fm6 | C/G G7 C C7';
const T3 = "C5':2 .:2 E5:2 G5:2 C6!:3 D6:1 B5:2^0.95 A5:2^0.85 | G5':2 .:2 [G5 A5 G5]:4 E5:4 .:4 | F5':2 .:2 A5:2 C6:2 D6!:3 C6:1 B5:2^0.95 G5:2^0.85 | F5!':2 E5':2 D5':2 E5':2 G5!:5 .:3 | C5':2 .:2 E5:2 G5:2 C6!:4 E6:2 D6:2 | C6':2 .:2 A5:2 G5:2 Bb5!:5 .:3 | A5':2 .:2 C6:2 A5:2 Ab5!:4 G5:2^0.95 F5:2^0.85 | E5:2 D5:4 B4:2 C5:5 .:3";
const AR = ['0 . 2 3 . 2 1 2', { every: 2, low: 'G3', high: 'B4', gate: 0.6 }], STOP = { made: { bars: 1, notes: [5, 4, 2, 4, 7].map((pitch, k) => ({ at: k * 2, pitch, length: k > 3 ? 5 : 1, velocity: 1.3 })) } }; // bar 4: the band stops and plays the tune's rhythm with it
s.part('A3', { chords: chA3, tune: T3,
  whistle: { n: ".:16 | .:10 G4:2 A4':2 C#5:2 | D5:4 .:12 | .:10 G4:2 A4':2 B4:2 | C5:4 .:12 | .:10 G4:2 Bb4':2 C5:2 | A4:4 .:12 | .:16", v: 0.75 },
  pad: { n: 'G4:8 E4:8 | D4:8 C#4:4 E4:4 | F4:8 D4:4 F4:4 | G#4:8 A4:8 | G4:8 E4:8 | F4:4 D4:4 E4:4 G4:4 | C5:8 C5:4 Ab4:4 | G4:4 F4:4 E4:4 Bb4:4', v: 1.1 },
  marimba: { ...join(arp('C Am7 | Em7 A7 | Dm7 G13', ...AR), STOP, arp('C/G Am7 | Gm7 C7 | F Fm6 | C/G G7 C C7', ...AR)), v: 0.75 },
  guitar: { ...comp(chA3, 'o--.x-o.o--.x-o.|%|%|x.x.x.x.x----...|o--.x-o.o--.x-o.|%|%|%', { low: 'E3', high: 'B4', size: 4, strum: 0.12, gate: 0.9 }), v: 0.9, late: 0.06 },
  bass: "C2:4 G2:2 C3:2 A2:4 G2:2 F#2:2 | E2:4 B2:2 E2:2 A2:4 G2:2 E2:2 | D2:4 A2:2 D2:2 G2:4 F2:4 | E2':2 E2':2 G#2':2 B2':2 A2:5 .:3 | G2:4 E2:2 G2:2 A2:4 E2:2 A2:2 | G2:4 D2:2 G2:2 C3:4 Bb2:2 G2:2 | F2:4 C2:2 F2:2 F2:4 D2:2 F2:2 | G2:4 G1:4 C2:4 C2:2 E2:2",
  kit: { kick: 'x.....x.x.......|x.....x.x.....o.|x.....x.x.......|x.x.x.x.x.......|x.....x.x.......|x.....x.x.....o.|x.....x.x.......|x.....x.x.....o.', snare: '....x..,....x...|....x..,....x..,|....x..,....x...|x.o.x.o.x...oooX|....x..,....x...|....x..,....x..,|....x..,....x...|....x..,o..oo.xx', hat: 'o.x.o.x.o.x.o.xo|%|%|................|o.x.o.x.o.x.o.xo|%|%|%', crash: 'o...............|................|................|................|o...............|................|................|................' },
  hands: { tambourine: '....o.......o...|%|%|................|....o.......o...|%|%|%', shaker: ',.o.,.o.,.o.,.o.|%|%|................|,.o.,.o.,.o.,.o.|%|%|%' } });

// ---- B2: whistle and flute side by side; the last two bars thin out and lead back to the lone flute
s.vary('B2', 'B', {
  tune: { n: '.:2 F5:2 F5:2 A5:4 F5:2 E5:4 | G5:6 D5:2 B4:4 .:4 | .:2 E5:2 E5:2 D5:4 C5:2 B4:4 | C5:6 C5:2 Bb4:4 .:4 | .:2 F5:2 F5:2 A5:4 F5:2 E5:4 | G5:6 D5:2 B4:4 .:4 | .:2 E5:2 G5:2 B5:4 A5:2 C#5:4 | F5:4 D5:2 F5:2 D5:6 .:2', v: 0.8 },
  pad: { n: 'C4:8 E4:4 C5:4 | B4:8 G4:4 D4:4 | E4:8 G#4:8 | C5:8 Bb4:8 | C4:8 E4:4 C5:4 | B4:8 G4:4 D4:4 | G4:8 E4:8 | F4:8 F4:4 .:4', v: 1 },
  bass: 'F2:6 C3:2 F2:4 A2:2 C3:2 | F2:6 D3:2 F2:4 G2:2 F2:2 | E2:6 B2:2 G#2:4 E2:2 G#2:2 | A2:6 E2:2 G2:4 E2:2 G2:2 | F2:6 C3:2 F2:4 A2:2 C3:2 | F2:6 D3:2 F2:4 G2:2 F2:2 | E2:6 B2:2 A2:4 G2:2 E2:2 | D2:6 A2:2 G2:4 A2:2 B2:2',
  kit: { kick: 'x.....x.x.....o.|x.....x.x.......|x.....x.x.....o.|x.....x.x.......|x.....x.x.....o.|x.....x.x.......|x.....x.x.......|x.......o.......', snare: '....x..,....x...|....x..,....x..,|....x..,....x...|....x..,..x.x.o,|....x..,....x...|....x..,....x..,|....x.......o...|....o...........', hat: 'o.,.o.,.o.,.o.,.|%|%|%|%|%|%|o.,.o.,.o.,.o.,o', ohat: '..o...o...o...o.|%|%|%|%|%|................|................' },
  hands: { tambourine: '..o...o...o...o.|%|%|%|%|%|....o.......o...|....o...........' } });
export default s.order('A A2 B C C2 A3 B2').done();
