// The scene: an old house whose garden has gone to mist. A music box on the sill still tries the waltz somebody danced to here.
// It always stops before the high note. The piano and the violin remember how it went.
// The motif limps: short-LONG-middling (2+6+4), a fourth up and a step back,  B E' D# | then the reach to the high G#.
// The box gets as far as D#, every time, until the last page.
import { song, comp, arp } from '../kit.mjs';
const s = song({ name: 'The Waltz It Remembers', bpm: 88, sig: 3, key: 'C sharp minor', about: 'A broken music box in a misty garden keeps starting an old waltz and stopping before the high note. Piano and violin remember the rest.' });
s.lane('tune', 'violin', { volume: 1.25, pan: 0.05, room: 0.28 });
s.lane('piano', 'piano', { volume: 1.4, pan: -0.08, room: 0.22 });
s.lane('left', 'piano', { volume: 0.7, pan: -0.2, room: 0.2 });
s.lane('box', 'music_box', { volume: 1.35, pan: 0.3, room: 0.35, echo: 0.12 });
s.lane('cello', 'strings', { volume: 0.78, pan: 0.22, room: 0.28 });
s.lane('pad', 'strings', { volume: 0.5, pan: -0.3, room: 0.33 });
s.lane('harp', 'harp', { volume: 0.66, pan: 0.38, room: 0.28 });
s.lane('pizz', 'pizz', { volume: 0.62, pan: -0.38, room: 0.2 });
s.lane('bass', 'upright', { volume: 0.74, room: 0.06 });
s.lane('kit', 'drum', { volume: 0.6, room: 0.12 });
const S = { sig: 3 };

// A: the piano walks through the garden. The bass falls a step at a time under it; a clock ticks.
const A = `C#madd9 | C#m7/B | A#m7b5 | Amaj7 | E/G# | F#m9 | Dmaj7 | G#7sus4:6 G#m7:6
  | C#madd9 | C#m7/B | F#/A# | Amaj7 | E/G# | F#m9 | Dmaj7:6 G#7sus4:6 | C#m9:8 B7:4`;
s.part('A', { chords: A,
  piano: `B4:2 E5!:6>0.1 D#5:4 | G#5!:8 F#5:4 | E5:8 C#5:4 | B4:8 .:4
    | G#4:2 C#5:6>0.1 B4:4 | E5:8 C#5:4 | A4:2 F#5!:6>0.1 E5:4 | D#5:8 .:4
    | B4:2 E5!:6>0.1 D#5:4 | G#5:6 F#5:2 E5:4 | C#5:2 A#5!:6>0.15 G#5:4 | C#5:8 .:4
    | B4:2 G#5!:6>0.1 F#5:4 | E5:4 C#5:4 A4:4 | A4:2 F#5:4 D#5:6 | C#5:8 .:4`,
  tune: { n: '. .:8 | . .:8 | . .:8 | . .:8 | . .:8 | . .:8 | . .:8 | . .:8 | . .:8 | . .:8 | . .:8 | . .:8 | . .:8 | . .:8 | . .:8 | .:8 B4:4', v: 0.8 },
  box: `.:12 | B4:2 E5:6>0.2 D#5?:4>0.3 | .:12 | .:12 | .:12 | .:12 | .:12 | .:12
    | .:12 | .:12 | .:12 | B4:2 E5:6>0.2 D#5?:4>0.3 | .:12 | .:12 | .:12 | B4:2 E5:6>0.2 D#5?:4>0.3`,
  cello: { n: `.:12 | .:12 | .:12 | .:12 | B3:12 | A3:6 G#3:6 | A3:12 | C#4:6 B3:6
    | G#3:6 E3:6 | G#3:12 | F#3:4 A#3:4 C#4:4 | C#4:4 E4:4 C#4:4 | B3:12 | A3:4 C#4:4 E4:4 | F#3:6 C#4:6 | G#3:8 A3:4`, v: 0.7, to: 1 },
  left: { ...arp(A, '. 0 2 1 3 2 . 1 2 0 3 1', { ...S, every: 2, low: 'C#3', high: 'E4', gate: 1.4 }), v: 0.85 },
  pizz: { ...comp(A, Array(8).fill('............').join('|') + '|......o.....|......o...,.|......o.....|......o...,.|......o.....|......o...,.|......o.....|....o...o...', { ...S, low: 'G#3', high: 'G#4', size: 3, gate: 0.5 }), v: 1.3 },
  bass: { n: `C#2:8 G#2:4 | B1:12 | A#1:8 C#2:4 | A1:12 | G#1:8 E2:4 | F#1:8 C#2:4 | D2:8 A1:4 | G#1:6 D#2:4 B1:2
    | C#2:4 G#2:4 E2:4 | B1:8 C#2:2 B1:2 | A#1:8 C#2:4 | A1:8 E2:4 | G#1:8 B1:4 | F#1:6 A1:6 | D2:6 G#1:6 | C#2:8 D#2:4` },
  kit: { rim: 'o...,...,...', kick: '............|............|............|............|o...........|o.........,.|o...........|o.....,.....|o...........|o.........,.|o...........|o.........,.|o...........|o.........,.|o.....o.....|o...........',
    hat: '............|............|............|............|............|............|............|............|....,...,...|....,...,...|....,...,.,.|....,...,...|....,...,...|....,...,.,.|....,...,...|....,.,.,.,.' } });

// B: for a moment the ballroom is lit. E major, the violin sings; long-short-short instead of the turn.
const over = (ch, holds) => ({ chords: ch,
  piano: { ...comp(ch, '....x...o...', { ...S, low: 'G#3', high: 'G#4', size: 3, gate: 0.8, strum: 0.1 }), v: 0.55 },
  harp: { ...arp(ch, '0 1 2 3 4 3', { ...S, every: 2, low: 'B2', high: 'B3', gate: 1.5 }), v: 0.7 },
  pad: { ...comp(ch, holds, { ...S, low: 'E3', high: 'E4', size: 3 }), v: 0.8 } });
s.part('B', { ...over('Emaj9 | C#m7 | Amaj7 | Am6 | E/G# | Gmaj7 | F#m9 | B7sus4:6 B7:6', Array(7).fill('x-----------').join('|') + '|x-----x-----'),
  tune: { late: 0.08, n: `G#5!:8 F#5:2 E5:2 | D#5:4 E5:2 B4:4 .:2 | C#5:8 D#5:2 E5:2 | F#5!:6 E5:2 C5:4 | B4:4 G#5:8 | B5!:6 A5:2 F#5:4 | G#5:4 E5:2 A4:6 | E5:6 D#5:2 B4:4` },
  bass: `E2:8 B1:4 | C#2:8 G#1:4 | A1:8 E2:4 | A1:8 A1?:4 | G#1:8 B1:4 | G1:8 D2:4 | F#1:8 C#2:4 | B1:6 F#2:2 D#2:4`,
  kit: { kick: 'x.........o.|x...........', rim: '....o...o...', hat: 'o...o.,.o...|o.,.o...o.,.' } });
s.part('B2', { ...over('Emaj9 | C#m7 | Amaj7 | D9 | E/B | G#7/C | C#m7:6 F#/A#:6 | Amaj7:6 G#7sus4:6', Array(6).fill('x-----------').join('|') + '|x-----x-----|x-----x-----'),
  tune: { late: 0.08, n: `G#5!:8 F#5:2 E5:2 | D#5:4 E5:2 B4:4 .:2 | C#5:4 A5!:8 | F#5:6 E5:2 C5:4 | B4:2 G#5!:6 F#5:4 | D#5:8 F#5:4 | E5:6 C#5:6 | B4:4^0.85 C#5:8^0.8` },
  cello: { n: `.:12 | .:12 | E3:4 A3:4 C#4:4 | D4:6 C4:6 | B3:12 | G#3:6 C4:6 | C#4:6 A#3:6 | A3:6 G#3:6`, v: 0.8 },
  bass: `E2:8 B1:4 | C#2:8 G#1:4 | A1:8 C#2:4 | D2:8 C2:4 | B1:8 G#1:4 | C2:12 | C#2:6 A#1:6 | A1:6 G#1:6`,
  kit: { kick: 'x.........o.|x...........', rim: '....o...o...|....o...o...|....o...o...|....o...o...|....o...o...|....o...o...|....o...o...|o.....o.....', hat: 'o...o.,.o...|o.,.o...o.,.|o.,.o.,.o.,.|o.,.o...o.o.|o...o.,.o...|o.,.o...o.,.|o.....o.....|............' } });

// C: everybody stops. Only the box: the waltz in the major, as it was. It sticks, twice; then it slips into the minor and out of the key.
const C = 'C#add9 | F#m6/C# | C#add9 | F#m6/C# | Amaj7 | F#m9 | Cmaj7 | B7sus4:6 B7:6';
s.part('C', { chords: C,
  box: { n: `C5:2 F5!:6>0.2 D#5:4 | .:4 D#5?:4>0.3 .:4 | C5:2 F5!:6>0.2 D#5:4 | .:4 D#5?:4>0.3 .:4
    | B4:2 E5!:6>0.2 D#5:4 | C#5:8 A4:4 | D5:2 G5!:6>0.1 F#5:4 | E5:6 D#5:6`, v: 1.25 },
  left: { n: '(C#2 G#2):12 | .:12 | (C#2 G#2):12 | .:12 | .:12 | .:12 | .:12 | .:12', v: 0.8 },
  pad: { n: '(G#3 D#4):12^0.8 | (A3 D#4):12^0.8 | (G#3 D#4):12^0.8 | (A3 D#4):12^0.8 | (G#3 C#4 E4):12^0.9 | (A3 C#4 E4):12 | (G3 B3 E4):12^1.1 | (A3 B3 E4):6^1.2 (A3 B3 D#4):6^1.3', v: 0.9 },
  harp: { n: '.:12 | .:12 | .:12 | .:12 | A2:2 E3:2 G#3:2 C#4:6 | F#2:2 C#3:2 E3:2 A3:6 | C3:2 G3:2 B3:2 E4:6 | B2:2 F#3:2 A3:2 B3:2 D#4:2 F#4:2', v: 0.8 },
  bass: { n: '.:12 | .:12 | .:12 | .:12 | A1:12 | F#1:12 | C2:12 | B1:6 F#1:4 D#2:2', v: 0.9 },
  kit: { rim: '............|............|............|............|o...,...,...|o...,...,...|o...,...,...|o...,...,...', tom: '............|............|............|............|............|............|............|......o.o.x.' } });

// D: the waltz walks again, a third higher and with everyone in it.
const D = 'Emadd9 | Em7/D | C#m7b5 | Cmaj7 | G/B | Am9 | Fmaj7 | B7sus4:6 G#7sus4:6';
s.part('D', { chords: D,
  tune: { n: `D5:2 G5!:6 F#5:4 | B5!:8 A5:4 | G5:8 E5:4 | D5:8 .:4 | B4:2 E5:6 D5:4 | G5:8 E5:4 | C5:2 A5!:6 G5:4 | F#5:6 D#5:4 C#5:2` },
  piano: { n: `.:12 | .:4 [B4 D5 G5 E5]:8 | .:12 | .:6 [E5 G5 B5]:6 | .:12 | .:12 | .:12 | .:12`, v: 0.6 },
  left: { ...arp(D, '. 0 2 1 3 2 . 1 2 0 3 1', { ...S, every: 2, low: 'C#3', high: 'E4', gate: 1.4 }), v: 0.9 },
  cello: { n: 'G3:6 E3:6 | D3:4 E3:4 G3:4 | G3:12 | E3:4 G3:4 B3:4 | D4:6 B3:6 | C4:6 B3:6 | A3:12 | A3:6 G#3:6', v: 0.9, to: 1.1 },
  harp: { n: '.:12 | .:12 | .:12 | .:6 [C3 E3 G3 B3 D4 E4]:6 | .:12 | .:12 | .:12 | .:6 [G#3 C#4 D#4 F#4 G#4 C#5]:6', v: 0.8, to: 1 },
  pizz: comp(D, 'x.....x.....|x.....x...o.', { ...S, low: 'G3', high: 'A4', size: 3, gate: 0.5 }),
  bass: 'E2:8 B1:4 | D2:8 D2?:4 | C#2:8 G1:4 | C2:8 C2?:4 | B1:8 G1:4 | A1:8 E2:4 | F1:8 C2:4 | B1:6 G#1:6',
  kit: { kick: 'x.....o.....|x.....o...,.', rim: '....o...o...', hat: 'o.,.o.,.o.,.|o.,.o.,.o.o.' } });

// E: home. In bar 5 the others step back and the box gets its high note at last; then it is alone, starting over.
const E = 'C#madd9 | C#m7/B | F#/A# | Amaj7 | E/G# | F#m9 | Dmaj7 | C#m7/G#:8 G#7sus4:4';
s.part('E', { chords: E,
  tune: { n: 'B4:2 E5!:6 D#5:4 | G#5!:6 F#5:2 E5:4 | C#5:2 A#5!:6 G#5:4 | C#5:8 .:4 | B4:12^0.4 | A4:12^0.4 | C#5:12 | C#5:8 .:4', v: 1.1, to: 0.6 },
  piano: { n: 'B3:2 E4:6 D#4:4 | G#4:6 F#4:2 E4:4 | C#4:2 A#4:6 G#4:4 | C#4:8 .:4 | .:12 | .:12 | A4:2 F#5!:6>0.1 E5:4 | G#4:8 .:4', v: 0.8, to: 1 },
  box: '.:12 | .:12 | .:12 | B4:2^1.2 E5:6^1.2>0.2 D#5:4^1.1 | G#5:8^1.4 F#5:4 | E5:4 C#5:4 A4:4 | .:12 | B4:2 E5:6>0.2 D#5?:4>0.3',
  left: { ...arp(E, '. 0 2 1 3 2 . 1 2 0 3 1', { ...S, every: 2, low: 'C#3', high: 'E4', gate: 1.4 }), v: 0.9 },
  harp: { n: 'C#3:2 G#3:2 C#4:2 E4:2 G#4:4 | .:12 | A#2:2 F#3:2 A#3:2 C#4:2 F#4:4 | .:12 | .:12 | .:12 | .:12 | .:12' },
  cello: { n: 'E3:6 G#3:6 | G#3:12 | A#3:6 C#4:6 | C#4:4 B3:4 A3:4 | B3:12 | A3:12 | F#3:12 | F#3:6 .:6', v: 1.1, to: 0.6 },
  bass: 'C#2:4 G#2:4 E2:4 | B1:8 C#2:2 B1:2 | A#1:8 C#2:4 | A1:8 E2:4 | G#1:8 B1:4 | F#1:8 A1:4 | D2:8 A1:4 | G#1:8 B1:4',
  kit: { kick: 'x.....o.....|x.....o...,.|x.....o.....|x.........,.|o...........|o...........|............|............', rim: 'o...,...,...', hat: 'o.,.o.,.o.,.|o.,.o.,.o.o.|o.,.o.,.o.,.|o...o...,...|....,...,...|....,...,...|............|............' } });
export default s.order('A B B2 C D E').done();
