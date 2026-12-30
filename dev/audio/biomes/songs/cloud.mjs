// Cloud: a trampoline of white cloud over nothing but blue. Every landing sinks a little, then throws you higher than the last one.
// The motif is that bounce: two quick notes dip (3 + 3 sixteenths) and a long one is thrown up. The dip stays Ab F; the throw goes to Eb, then F, then Ab.
// Also tried: a rising syncopated ninth chord (pretty, but nobody hums an arpeggio) and a long falling scale (restful, but no bounce in it).
import { song, comp, arp, chordLine } from '../kit.mjs';
const s = song({ name: 'Higher Than the Last One', bpm: 132, sig: 4, key: 'D flat major', about: 'You land on a cloud, it sinks under your feet and throws you up, a little higher every time. In the middle you fall slowly past the clouds, and are caught.' });
s.lane('tune', 'ocarina', { volume: 1.05, room: 0.25, echo: 0.12 });
s.lane('flute', 'flute', { volume: 0.8, pan: 0.25, room: 0.28 });
s.lane('vibes', 'vibes', { volume: 1.3, pan: -0.2, room: 0.32, echo: 0.2 });
s.lane('keys', 'epiano', { volume: 0.68, pan: -0.22, room: 0.18 });
s.lane('pad', 'pad', { volume: 0.36, room: 0.3 });
s.lane('pluck', 'pluck', { volume: 0.72, pan: 0.35, room: 0.25, echo: 0.2 });
s.lane('harp', 'harp', { volume: 1.05, pan: -0.38, room: 0.3 });
s.lane('strings', 'strings', { volume: 0.8, pan: 0.15, room: 0.3 });
s.lane('bass', 'electric_bass', { volume: 0.8, room: 0.03 });
s.lane('kit', 'drum', { volume: 0.62, room: 0.1 });

// one held chord for each chord of the part
const held = (c, o) => { const line = chordLine(c), n = (line.at(-1).at + line.at(-1).len) / 16, r = Array(n * 16).fill('-'); for (const x of line) r[x.at] = 'x'; return comp(c, Array.from({ length: n }, (_, i) => r.slice(i * 16, i * 16 + 16).join('')).join(' | '), o); };
const pad = (c, v = 1, to = v) => ({ ...held(c, { low: 'Eb3', high: 'Bb4', size: 4 }), v, to });
// the pad lies down only from bar `from` on
const after = (from, lane) => ({ ...lane, made: { ...lane.made, notes: lane.made.notes.filter((n) => n.at >= (from - 1) * 16) } });
const keys = (c, beat, v = 0.9, gate = 0.72) => ({ ...comp(c, beat, { low: 'F3', high: 'Bb4', size: 4, strum: 0.06, gate }), v, late: 0.08 });   // springy: let go before the next one
const skip = (c, v = 0.8) => ({ ...arp(c, '0 2 . 3 1 . 4 2', { low: 'Ab3', high: 'Ab4', gate: 0.8 }), v });

const A = 'Dbmaj9 | Gbmaj9 | Bbm9 | Eb13 | Gbmaj9 | B9 | Fm9 Bb7b9 | Ebm9 Ab13';
const BOUNCE = 'x-----o---..o-.. | x---..o--..o--.. | x-----o---..o-.. | x---..o--..o--.. | x-----o---..o-.. | x---..o--..o--.. | x-----o-x---..o- | x-----o-x-----..';
s.part('A1', { chords: A,
  tune: `Ab4:3 F4:3 Eb5!:10 | _:2 .:2 Db5:3 Bb4:3 Ab4:4 .:2 | Ab4:3 F4:3 F5!:10 | _:2 .:2 Eb5:3 C5:3 G4:4 .:2 |
         Ab4:3 F4:3 Ab5!:10 | _:4 Gb5:2 F5:4 Eb5:2 Db5:4 | .:2 C5:2 Eb5:4 D5:4 C5:2 B4:2 | Bb4:3 Gb4:3 C5:8 .:2`,
  keys: keys(A, BOUNCE), pad: after(5, pad(A)),
  bass: `Db2:5 .:1 Ab2:4 .:2 Ab2:2 F2:2 | Gb2:5 .:1 Db3:4 .:2 C3:2 B2:2 | Bb2:5 .:1 F2:4 .:2 Ab2:2 F2:2 | Eb2:5 .:1 Bb2:4 .:2 G2:2 F2:2 |
         Gb2:5 .:1 Db3:4 .:2 Db3:2 C3:2 | B2:5 .:1 F#2:4 .:2 F#2:2 E2:2 | F2:6 C3:2 Bb2:6 F2:2 | Eb2:6 Bb2:2 Ab2:4 Eb2:2 C2:2`,
  kit: { kick: 'x.....x......... | x.....x...o..... | x.....x......... | x.....x...o..... | x.....x......... | x.....x...o..... | x.....x......... | x.....o...x.....', rim: '........x.......', hat: 'o...o...o...o.,.' } });

const A2 = 'Dbmaj9 | Gbmaj9 | Bbm9 | Eb13 | Gbmaj9 | Gbm6:8 Fm7:4 Bb7b9:4 | Ebm9 Ab13 | Db6/9:8 Gbm9:4 B13:4';
s.vary('A2', 'A1', { chords: A2,
  tune: `Ab4:3 F4:3 Eb5!:10 | _:2 .:2 Db5:3 Bb4:3 Ab4:4 .:2 | Ab4:3 F4:3 F5!:10 | _:2 .:2 Eb5:2 F5:2 Eb5:2 C5:2 Bb4:4 |
         Ab4:3 F4:3 Ab5!:6 F5:4 | Gb5:6 Ab5:2 Eb5:4 D5:4 | Db5:3 Bb4:3 F5!:6 Eb5:4 | Db5:9 .:7`,
  flute: { n: `.:8 F4:2 Ab4:2 C5:4 | Bb4:10 .:6 | .:8 F4:2 Bb4:2 Db5:4 | Db5:4 Bb4:4 .:8 | .:8 Bb4:2 Db5:2 F5:4 | Eb5:6 .:2 C5:4 B4:4 | Bb4:6 .:2 C5:8 | Ab4:8 .:4 B4:2 D#5:2`, v: 0.75 },
  harp: { n: '.:16 | .:16 | .:16 | .:16 | .:2 [Db4 F4 Ab4 Db5]:4 F5:10 | .:16 | .:16 | .:2 [Db4 F4 Ab4 C5]:4 Eb5:10', v: 0.8 },
  keys: keys(A2, 'x-----o---..o-.. | x---..o--..o--.. | x-----o---..o-.. | x---..o--..o--.. | x-----o---..o-.. | x-----..x---x--. | x-----o-x---..o- | x-----..x---x---'), pad: pad(A2),
  pluck: skip(A2, 0.75),
  bass: `Db2:5 .:1 Ab2:4 .:2 Ab2:2 F2:2 | Gb2:5 .:1 Db3:4 .:2 C3:2 B2:2 | Bb2:5 .:1 F2:4 .:2 Ab2:2 F2:2 | Eb2:5 .:1 Bb2:4 .:2 G2:2 F2:2 |
         Gb2:5 .:1 Db3:4 .:2 Ab2:2 Db3:2 | Gb2:6 A2:2 F2:4 Bb2:4 | Eb2:6 Bb2:2 Ab2:6 C3:2 | Db3:6 Ab2:2 F#2:4 B2:2 D#2:2`,
  kit: { kick: 'x.....x......... | x.....x...x.....', snare: '........x....... | ........x......, | ........x....... | ........x....... | ........x....... | ........x......, | ........x....... | ........x...,.oo', hat: 'x.o.x.o.x.o.x.o. | x.o.x.o.x.o.x.,,', ohat: '................ | ..............o. | ................ | ................' } });

// B: up in E major, where the Ab of home is a sunny third. Long glides, no backbeat; the plucked figure goes round in sixes and drifts across the bar
const B1 = 'Emaj9 | C#m9 | Amaj9 | D9 | G#m7 | C#7b9 | F#m9 | Am6 B13';
s.part('B1', { chords: B1,
  flute: `G#5:10 F#5:2 E5:4 | F#5:4 D#5:2 B4:8 .:2 | .:4 C#5:2 D#5:2 E5:4 G#5:4 | F#5:10 .:6 | B5:10 A5:2 G#5:4 | G#5:4 F5:2 D5:4 C#5:4 .:2 | .:4 A4:2 B4:2 C#5:4 E5:4 | F#5:8 D#5:5 .:3`,
  vibes: { n: '.:16 | .:8 G#4:2 B4:2 D#5:4 | .:16 | .:6 A4:2 C5:2 E5:6 | .:16 | .:16 | .:16 | .:8 .:2 G#4:2 C#5:4', v: 0.7 },
  keys: keys(B1, 'x-----------.... | x-----------....  | x-----------.... | x-----------.... | x-----------.... | x-----------.... | x-----------.... | x-------x-----..', 0.8, 1), pad: after(5, pad(B1, 0.8, 1)),
  pluck: { ...arp(B1, '0 2 4 5 3 1', { low: 'G#3', high: 'A4', gate: 0.8 }), v: 0.9 },
  bass: { n: `E2:10 G#2:2 B2:4 | C#3:10 B2:2 G#2:4 | A2:10 C#3:2 E3:4 | D3:10 A2:2 F#2:4 | G#2:10 D#2:2 B2:4 | C#3:10 B2:2 G#2:4 | F#2:10 C#3:2 B2:4 | A2:8 B2:6 F#2:2`, v: 0.9 },
  kit: { kick: 'x...............', hat: '..o...o...o...o. | ..o...o...o...oo', crash: 'o............... | ................ | ................ | ................ | ................ | ................ | ................ | ................' } });
const B2 = 'Emaj9 | C#m9 | Amaj9 | D9 | C#m9 | F#m9 | Amaj7 | Ab9sus4 Ab13';
s.part('B2', { chords: B2,
  tune: `G#5:10 F#5:2 E5:4 | F#5:4 D#5:2 B4:8 .:2 | .:4 C#5:2 D#5:2 E5:4 G#5:4 | F#5:6 E5:2 C5:4 .:4 | G#4:3 E4:3 D#5!:10 | _:2 .:2 E5:3 C#5:3 A4:4 .:2 | G#4:3 E4:3 G#5!:10 | _:4 Gb5:4 F5:4 Eb5:3 .:1`,
  flute: { n: `.:8 B4:4 C#5:4 | D#5:2 .:6 E5:2 D#5:2 G#4:4 | A4:12 .:4 | .:8 E5:2 F#5:2 A5:4 | G#5:6 .:10 | .:16 | .:8 B4:2 C#5:2 E5:4 | Eb5:8 C5:6 .:2`, v: 0.7 },
  strings: { n: '.:16 | .:16 | .:16 | .:16 | E4:16 | C#4:8 E4:8 | E4:8 C#4:8 | Db4:8 C4:8', v: 0.6, to: 1 },
  keys: keys(B2, 'x-----o---..o-.. | x---..o--..o--.. | x-----o---..o-.. | x---..o--..o--.. | x-----o---..o-.. | x---..o--..o--.. | x-----o---..o-.. | x-----..x-----..'), pad: pad(B2),
  pluck: { ...arp(B2, '0 1 2 3 4 3 2 1', { low: 'G#3', high: 'A4', gate: 0.8 }), v: 0.75 },
  bass: `E2:6 B2:2 E3:6 D#3:2 | C#3:6 G#2:2 C#3:4 B2:4 | A2:6 E2:2 A2:4 C#3:4 | D3:6 A2:2 F#2:4 A2:4 | C#3':3 C#3':3 G#2:4 .:2 G#2:2 E2:2 | F#2:6 C#3:4 .:2 C#3:2 B2:2 | A2':3 A2':3 E3:4 .:2 A2:4 | Ab2:8 Ab2:4 Eb2:2 F2:2`,
  kit: { kick: 'x.....x......... | x.....x...x.....', snare: '........x....... | ........x......, | ........x....... | ........x....... | ........x....... | ........x......, | ........x....... | ........x...o...', hat: 'x.o.x.o.x.o.x.o.', ohat: '..............o. | ................' } });

// C: no drums. Every chord sinks a semitone while one note, Ab, stays where it is. Then the bounce comes back quicker and quicker
const C = 'Gbmaj9 | Fm7 | Emaj9 | Ebm9 | Dmaj7#11 | Dbmaj9 | Ebm9 Fm7 | Gbmaj9 Ab13';
s.part('C', { chords: C,
  vibes: `F5:3 Db5:3 Ab4:10 | _:4 C5:4 Eb5:8 | D#5:3 B4:3 G#4:10 | _:2 .:2 Bb4:4 Db5:8 | A4:3 F#4:3 G#4:10 | _:4 C5:4 F5:8 | .:16 | .:16`,
  tune: '.:16 | .:16 | .:16 | .:16 | .:16 | .:16 | Bb4:2 Gb4:2 Db5!:4 C5:2 Ab4:2 Eb5!:4 | Db5:2 Bb4:2 F5!:4 Eb5:2 C5:2 Gb5!:3 .:1',
  keys: { ...held(C, { low: 'F3', high: 'Ab4', size: 4, strum: 0.5 }), v: 0.75 }, pad: pad(C, 0.8, 1.1),
  harp: { n: '.:16 | .:8 [Ab4 C5 Eb5 Ab5]:8 | .:16 | .:8 [Bb4 Db5 F5 Ab5]:8 | .:16 | .:16 | .:16 | .:8 [Ab3 C4 Eb4 F4 Gb4 Ab4 C5 Eb5]:8', v: 0.6 },
  bass: { n: 'Gb2:14 .:2 | F2:14 .:2 | E2:14 .:2 | Eb2:14 .:2 | D2:14 .:2 | Db2:12 .:4 | Eb2:6 .:2 F2:6 .:2 | Gb2:4 Gb2:4 Ab2:4 Ab2:2 C3:2', v: 0.75, to: 1 },
  kit: { kick: '................ | ................ | ................ | ................ | ................ | ................ | x.......x....... | x...x...x...x...', snare: '................ | ................ | ................ | ................ | ................ | ................ | ................ | ........,,o.o.xx', hat: '................ | ................ | ................ | ................ | ................ | ................ | ..o...o...o...o. | ..o...o...o...o.' } });


// home. The first four bars are A2's own, then flute and ocarina fly together
const A3 = 'Dbmaj9 | Gbmaj9 | Bbm9 | Eb13 | Gbmaj9 | B9 | Fm9 Bb7b9 | Ebm9 Ab13';
s.vary('A3', 'A2', { chords: A3,
  tune: `Ab4:3 F4:3 Eb5!:10 | _:2 .:2 Db5:3 Bb4:3 Ab4:4 .:2 | Ab4:3 F4:3 F5!:10 | _:2 .:2 Eb5:2 F5:2 Eb5:2 C5:2 Bb4:4 |
         Ab4:3 F4:3 Ab5!:10 | _:4 Gb5:2 F5:4 Eb5:2 Db5:4 | .:2 C5:2 Eb5:4 D5:4 C5:2 B4:2 | Bb4:3 Gb4:3 C5:8 .:2`,
  flute: { n: `.:8 F4:2 Ab4:2 C5:4 | Bb4:10 .:6 | .:8 F4:2 Bb4:2 Db5:4 | Db5:4 Bb4:4 .:8 | F4:3 Db4:3 F5:10 | _:4 Eb5:2 Db5:4 B4:2 A4:4 | .:2 Ab4:2 C5:4 Ab4:6 F4:2 | Gb4:3 Eb4:3 Gb4:8 .:2`, v: 0.75 },
  harp: { n: '.:16 | .:16 | .:16 | .:16 | .:2 [Db4 F4 Ab4 Db5]:4 F5:10 | .:16 | .:16 | .:16', v: 0.8 },
  strings: { n: '.:16 | .:16 | .:16 | .:16 | Bb3:16 | A3:16 | Ab3:16 | Gb3:8 Gb3:8', v: 0.6, to: 1 },
  keys: keys(A3, BOUNCE), pad: pad(A3), pluck: skip(A3, 0.75),
  bass: `Db2:5 .:1 Ab2:4 .:2 Ab2:2 F2:2 | Gb2:5 .:1 Db3:4 .:2 C3:2 B2:2 | Bb2:5 .:1 F2:4 .:2 Ab2:2 F2:2 | Eb2:5 .:1 Bb2:4 .:2 G2:2 F2:2 |
         Gb2:5 .:1 Db3:4 .:2 Db3:2 C3:2 | B2:5 .:1 F#2:4 .:2 F#2:2 E2:2 | F2:6 C3:2 Bb2:6 F2:2 | Eb2:6 Bb2:2 Ab2:4 Eb2:2 C2:2` });
// the last round: the strings slide down in semitones under it, and the third throw is the highest of all
const A4 = 'Dbmaj9 | Gbmaj9:8 F7#9:8 | Bbm9 | Eb13 | Gbmaj9 | Gbm6:8 Fm7:4 Bb7b9:4 | Ebm9 Ab13 | Db6/9:8 Ebm7:4 Ab13:4';
s.part('A4', { chords: A4,
  tune: `Ab4:3 F4:3 Eb5!:6 F5:2 Eb5:2 | .:4 Db5:3 Bb4:3 Ab4:4 .:2 | Ab4:3 F4:3 F5!:6 Gb5:2 F5:2 | .:4 Eb5:2 F5:2 Eb5:2 C5:2 G4:4 |
         Ab4:3 F4:3 Bb5!:10 | Ab5:6 Gb5:2 Eb5:4 D5:4 | Db5:3 Bb4:3 F5!:6 Eb5:4 | Db5:8 .:8`,
  flute: { n: `F4:3 Db4:3 C5:10 | .:4 Bb4:3 Gb4:3 Eb4:4 .:2 | F4:3 Db4:3 Db5:10 | .:4 C5:2 Db5:2 C5:2 G4:2 .:4 | F4:3 Db4:3 F5:10 | Eb5:8 C5:4 B4:4 | Bb4:3 Gb4:3 Db5:2 C5:8 | Ab4:6 .:2 Bb4:2 Db5:2 C5:2 Gb4:2`, v: 0.75 },
  harp: { n: '.:2 [Db4 F4 Ab4 C5]:4 Eb5:10 | .:16 | .:16 | .:16 | .:2 [Db4 F4 Bb4 Db5]:4 F5:10 | .:16 | .:16 | .:2 [Db4 F4 Ab4 Bb4]:4 Eb5:10', v: 0.8 },
  strings: { n: 'C4:16 | Bb3:8 A3:8 | Ab3:16 | G3:16 | Bb3:16 | A3:8 Ab3:8 | Gb3:8 Gb3:8 | F3:8 Gb3:8', v: 1, to: 0.9 },
  vibes: { n: '.:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:4 F4:2 Ab4:4 .:6', v: 0.8 },
  keys: keys(A4, 'x-----o---..o-.. | x---..o-o---o-.. | x-----o---..o-.. | x---..o--..o--.. | x-----o---..o-.. | x-----..x---x--. | x-----o-x---..o- | x-----..x---x---'), pad: pad(A4), pluck: skip(A4, 0.8),
  bass: `Db2':3 Db2':3 Db3:4 .:2 Ab2:2 F2:2 | Gb2:5 .:1 Db3:2 F2:4 C3:2 A2:2 | Bb2':3 Bb2':3 F2:4 .:2 Ab2:2 F2:2 | Eb2:5 .:1 Bb2:4 .:2 G2:2 F2:2 |
         Gb2':3 Gb2':3 Db3:4 .:2 Ab2:2 Db3:2 | Gb2:6 A2:2 F2:4 Bb2:4 | Eb2':3 Eb2':3 Bb2:2 Ab2:6 C3:2 | Db3:4 Ab2:2 F2:2 Eb2:4 Ab2:2 C2:2`,
  kit: { kick: 'x..o..x...x..... | x.....x...x...o.', snare: '........x....... | ........x......, | ........x....... | ........x.....,o | ........x....... | ........x......, | ........x....... | ........x...,,o.', hat: 'x.o.x.o.x.o.x.o. | x.o.x.o.x.o.x.,,', ohat: '..............o. | ................',
    crash: 'o............... | ................ | ................ | ................ | ................ | ................ | ................ | ................' } });
export default s.order('A1 A2 B1 B2 C A3 A4').done();
