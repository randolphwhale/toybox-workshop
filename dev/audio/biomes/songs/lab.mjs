import { song, comp, arp } from '../kit.mjs';
const s = song({ name: 'Eureka Machine', bpm: 120, sig: 4, swing: 0, key: 'E lydian', about: 'A clever little machine asks a question in five notes, works on it while the test tubes bubble, and finds out that its two ideas were one all along.' });

s.lane('tune', 'vibes', { volume: 1.25, pan: 0, room: 0.2 });
s.lane('lead', 'square_lead', { volume: 0.7, pan: 0.05, room: 0.2, echo: 0.1 });
s.lane('robot', 'robot', { volume: 0.85, pan: 0.3, room: 0.15 });
s.lane('glide', 'theremin', { volume: 0.8, pan: -0.1, room: 0.3 });
s.lane('pluck', 'pluck', { volume: 0.78, pan: -0.35, room: 0.15 });
s.lane('keys', 'epiano', { volume: 0.68, pan: 0.2, room: 0.2 });
s.lane('bubble', 'pure_tone', { volume: 0.7, pan: 0.42, room: 0.3, echo: 0.2 });
s.lane('wood', 'marimba', { volume: 0.8, pan: -0.25, room: 0.15 });
s.lane('pad', 'synth_pad', { volume: 0.45, pan: 0.15, room: 0.3 });
s.lane('bass', 'pluck_bass', { volume: 0.85 });
s.lane('kit', 'club_drums', { volume: 0.7 });
s.lane('glass', 'kitchen_drums', { volume: 0.9, pan: 0.25, room: 0.2 });

const until = (o, bar) => ({ ...o, made: { ...o.made, notes: o.made.notes.filter((n) => n.at < bar * 16) } }); // a made lane that stops before the part does

// ---- A: the question. Rhythm 2+2+3+3+6, and it hangs on the raised fourth
const ARP = '0 . 2 1 . 3 1 2', R = '.:16';
const A = 'Emaj7#11 | F#/E | G#m7 | C#9 | F#9 | Cmaj7#11 | G#m7:8 C#m9:8 | F#13:8 F7#11:8';
const bassA = "E2:3 .:3 B1:2 E2:4 G#2:2' F#2:2 | E2:3 .:3 E2:2 C#2:4 D#2:2 F#2:2 | G#2:3 .:3 D#2:2 G#2:4 F#2:2' D#2:2 | C#2:3 .:3 C#2:2 G#2:4 F2:4 | F#2:3 .:3 C#2:2 F#2:4 E2:2' D2:2 | C2:3 .:3 G2:2 B2:4 G2:4";
const bassHalf = "G#2:4 .:2 D#2:2 C#2:4 .:2 E2:2 | F#2:4 .:2 C#2:2 F2:4 .:2 D#2:2";
s.part('A', { chords: A,
  tune: "B4:2' B4:2' D#5:3! C#5:3 A#4:6 | _:4 .:8 F#4:2' G#4:2 | B4:2' B4:2' D#5:3! C#5:3 F#5:6 | F5:3 D#5:3 B4:4 .:6 | C#5:2' C#5:2' E5:3! D#5:3 A#4:4 .:2 | .:4 F#4:2' G4:2 B4:3 E5:5! | F#5:2' F#5:2' G#5:3! F#5:3 D#5:6 | E5:3 C#5:3 A#4:2 B4:6 .:2",
  robot: `${R} | .:6 F#4:2' A#4:2' G#4:4 .:2 | ${R} | .:10 C#4:2' D#4:2' F4:2 | ${R} | ${R} | ${R} | .:12 B3:2' A3:2'`,
  pluck: { ...arp(A, ARP, { every: 2, low: 'E3', high: 'G#4', gate: 0.7 }), v: 0.8 },
  bubble: `${R} | ${R} | ${R} | ${R} | .:13 [E5 F#5 A#5]:3 | .:16 | ${R} | ${R}`,
  bass: `${bassA} | ${bassHalf}`,
  kit: { boom: 'x.....o.x....... | x.....o.x....... | x.....o.x....... | x.....o.x.....o. | x.....o.x....... | x.....o.x....... | x.....o.x....... | x.....o.x.......', snap: '....x.......x... | % | % | % | % | % | % | ....x.......x.oo', hat: '..o...o...o...o.' },
  glass: { glass: '................ | ..............o. | ................ | ................ | ................ | ..............o. | ................ | ................', jar_pop: '................ | ....o........... | ................ | ........o....... | ................ | ..o............. | ................ | ..........o.....' } });

// ---- A2: the robot has learnt the question and sings it a third below. The second half breathes in long notes, and finds an end
const A2 = 'Emaj7#11 | F#/E | G#m7 | C#9 | F#9 | Cmaj7#11 | F#9:8 F7#11:8 | E6/9:8 Emaj9:8';
s.vary('A2', 'A', { chords: A2,
  tune: "B4:2' B4:2' D#5:3! C#5:3 A#4:6 | _:2 .:4 A#4:2' C#5:2' A#4:2' F#4:2' G#4:2 | B4:2' B4:2' D#5:3! C#5:3 F#5:6 | F5:3 G#5:3 D#5:4 .:6 | A#4:2 C#5:4 D#5:2 E5:6 F#5:2 | G5:6! F#5:2 E5:4 B4:4 | F#5:2' F#5:2' G#5:3! E5:3 D#5:6 | _:2 E5:4 .:2 B4:2' G#4:2' E4:2 .:2",
  robot: { n: `G#4:2' G#4:2' B4:3! A#4:3 F#4:4 .:2 | ${R} | G#4:2' G#4:2' B4:3! A#4:3 D#4:4 .:2 | .:10 C#4:2' D#4:2' F4:2 | ${R} | ${R} | ${R} | .:8 B3:2' G#3:2' E3:2 .:2`, v: 0.8 },
  glide: `${R} | ${R} | ${R} | ${R} | ${R} | ${R} | ${R} | .:12 E4:4?`,
  keys: { ...comp(A2, '..x-..x-....x-..', { low: 'G#3', high: 'B4', size: 3, gate: 0.6 }), v: 0.75, late: 0.06 },
  pluck: { ...arp(A2, ARP, { every: 2, low: 'E3', high: 'G#4', gate: 0.7 }), v: 0.8 },
  bass: `${bassA} | F#2:4 .:2 C#2:2 F2:4 .:2 D#2:2 | E2:4 .:2 B1:2 E2:2' D2:2' C#2:4`,
  kit: { boom: 'x.....o.x..o....', snap: '....x.......x... | % | % | ....x.......x..o | ....x.......x... | % | % | ....x.....x.x...', hat: 'o.x.o.x.o.x.o.x.', clap: '................ | ............o... | % | % | % | % | % | ................' } });

// ---- B: something floats in the tank. The same four degrees, slow, over a machine that counts 3+3+3+3+4
const B = 'Cmaj9 | D/C | Bm7 | Em7:8 A9:8 | Abmaj7#11 | Gmaj7 | F#m7b5:8 B7b9:8 | Emaj9';
s.part('B', { chords: B,
  glide: "G4:4 B4:10 A4:2 | F#4:10 .:2 E4:2? F#4:2 | A4:6 F#4:2? D5:8 | B4:6 .:2 C#5:8 | C5:4 Eb5:8! D5:4 | B4:10^0.9 .:2 G4:4 | A4:4 C5:4! B4:4 A4:4^0.9 | G#4:12^0.8 .:4",
  wood: { ...arp(B, '0 . . 1 . . 2 . . 3 . . 1 . . .', { every: 1, low: 'E3', high: 'E4', gate: 2 }), v: 0.85 },
  keys: { ...comp(B, 'x-------x-----..', { low: 'E3', high: 'A4', size: 4, strum: 0.08 }), v: 0.6 },
  bubble: `.:16 | .:12 [D5 F#5 A5]:3 .:1 | ${R} | .:16 | .:16 | .:12 [D5 F#5 B5]:3 .:1 | ${R} | .:8 [E5 G#5 B5]:3 .:5`,
  bass: "C2:6 .:2 G2:6 E2:2 | C2:6 .:2 D2:4 C2:4 | B1:6 .:2 F#2:6 B1:2 | E2:6 .:2 A1:4 C#2:4 | Ab1:6 .:2 Eb2:6 C2:2 | G1:6 .:2 D2:4 G2:4 | F#2:6 .:2 B1:4 D#2:4 | E2:6 .:2 B1:4 E2:4",
  kit: { boom: 'x.........o.....', snap: '........x.......', hat: '...o..o..o..o...' },
  glass: { glass: 'o............... | ................', jar_pop: '................ | ......o...o.....', spoons: '............,.,.' } });

// ---- C: it works on it. The question climbs by minor thirds, robot and glass in turn, faster and faster, then everything stops
const C = 'C#m9 | F#13 | Em9 | A13 | Gm9 | C13 | Bbm9:8 Eb13:8 | F7#11';
s.part('C', { chords: C,
  tune: `${R} | .:4 C#5:2' C#5:2' A#4:3 C#5:3 D#5:2' | ${R} | .:4 E5:2' E5:2' C#5:3 E5:3 F#5:2' | Bb4:2' Bb4:2' D5:3! C5:3 A4:4 .:2 | ${R} | Db5:2' Db5:2' F5:2! Eb5:2' .:8 | .:8 D#5:2'! .:6`,
  robot: `E4:2' E4:2' G#4:3! F#4:3 D#4:4 .:2 | ${R} | G4:2' G4:2' B4:3! A4:3 F#4:4 .:2 | ${R} | ${R} | .:4 G4:2' G4:2' E4:3 G4:3 A4:2' | .:8 G4:2' G4:2' C5:2! Bb4:2' | ${R}`,
  pluck: { ...until(arp(C, '0 . . 1 . . 2 . . 3 . . 2 . 1 .', { every: 1, low: 'G#3', high: 'B4', gate: 1.5 }), 7), v: 0.6, to: 1 },
  wood: `${R} | ${R} | ${R} | ${R} | ${R} | ${R} | ${R} | B3:1 C#4:1 D#4:1 F4:1 G4:1 A4:1 B4:1 C#5:1 D#5:2'! .:6`,
  bubble: `${R} | ${R} | ${R} | ${R} | ${R} | ${R} | ${R} | .:12 B5:1! .:3`,
  bass: { n: "C#2:2' .:10 G#2:2' C#2:2' | F#2:2' .:10 C#2:2' D#2:2' | E2:2' .:4 E2:2' .:4 B2:2' E2:2' | A1:2' .:4 A1:2' .:4 E2:2' F#2:2' | G2:2' .:2 G2:2' .:2 G2:2' .:2 D2:2' G2:2' | C2:2' .:2 C2:2' .:2 C2:2' .:2 G2:2' A2:2' | Bb2:2' Bb2:2' F2:2' Bb2:2' Eb2:2' Eb2:2' G2:2' Eb2:2' | F2:2' .:6 F2:2'! .:6", v: 0.85, to: 1.05 },
  kit: { hat: '................ | ................ | ..o...o...o...o. | % | ..o...o...o...o. | % | o.o.o.o.x.x.x.x. | ................', rim: '................', boom: '................ | % | x............... | % | x.......x....... | % | x...x...x.x.x.x. | x.......X.......', snap: '................ | % | % | % | ............o... | ............o... | ....o...o.o.oooo | oooooxxxX.......' },
  glass: { spoons: 'o..o..o..o..o... | % | % | % | % | % | % | ................', glass: '................ | % | % | % | % | % | % | ............X...' } });

// ---- A3: switched on, and by surprise a minor third too high. The lead sings the question, glass and robot have the answers, an inner line climbs, and bar 5 finds the way back to E
const A3 = 'Gmaj7#11 | A/G | Bm7 | E9 | F#9 | Cmaj7#11 | G#m7:8 C#m9:8 | F#13:8 F7#11:8';
s.part('A3', { chords: A3,
  lead: "D5:2' D5:2' F#5:3! E5:3 C#5:6 | _:4 .:8 A4:2' B4:2 | D5:2' D5:2' F#5:3! E5:3 A5:6 | G#5:3 F#5:3 D5:4 .:2 B4:2 C5:2 | C#5:2' C#5:2' E5:3! D#5:3 A#4:4 .:2 | .:4 F#4:2' G4:2 B4:3 E5:5! | F#5:2' F#5:2' G#5:3! F#5:3 D#5:6 | E5:3 C#5:3 A#4:2 B4:6 .:2",
  tune: { n: `${R} | .:6 E5:2' C#5:2' A4:2 .:4 | ${R} | ${R} | .:12 E4:2' F#4:2' | .:16 | B4:2' B4:2' E5:3 D#5:3 G#4:6 | C#5:3 A#4:3 F#4:2 A4:6 .:2`, v: 0.85 },
  robot: `${R} | ${R} | ${R} | .:10 G#4:2' B4:2' .:2 | ${R} | .:12 G4:2' E4:2' | ${R} | .:12 B3:2' A3:2'`,
  pad: "D4:16 | E4:16 | F#4:16 | G#4:16 | A#4:16 | B4:16 | B4:8 G#4:8 | F#4:8 D#4:8",
  keys: { ...comp(A3, '..x-..x-.o..x-.o', { low: 'G#3', high: 'B4', size: 3, gate: 0.6 }), v: 0.75, late: 0.06 },
  pluck: { ...arp(A3, '0 3 . 2 1 . 3 2', { every: 2, low: 'E3', high: 'G#4', gate: 0.7 }), v: 0.8 },
  bubble: `${R} | ${R} | ${R} | ${R} | .:13 [E5 F#5 A#5]:3 | .:16 | ${R} | ${R}`,
  bass: `G2:3 .:3 D2:2 G2:4 B2:2' A2:2 | G2:3 .:3 G2:2 E2:4 F#2:2 A2:2 | B2:3 .:3 F#2:2 B2:4 A2:2' F#2:2 | E2:3 .:3 B1:2 E2:4 G#2:2' E2:2 | F#2:3 .:3 C#2:2 F#2:4 E2:2' D2:2 | C2:3 .:3 G2:2 B2:4 G2:4 | ${bassHalf}`,
  kit: { boom: 'x..o..x.x..o....', snap: '....x.......x... | % | % | ....x.......x.,o | ....x.......x... | % | % | ....x..o.o..xoxx', hat: 'o,x,o,x,o,x,o,x,', crash: 'o............... | ................ | % | % | % | % | % | %' },
  glass: { glass: '................ | ..............o. | ................ | % | % | ..............o. | ................ | %', jar_pop: '................ | ....o........... | ................ | ........o....... | ................ | ..o............. | ................ | ..........o.....' } });

// ---- D: eureka. The floating tune comes home to E, the question fits under it note for note, and in bar 7 the tune itself turns into the question
const D = 'Emaj9 | F#/E | D#m7 | G#m7:8 C#9:8 | Cmaj9 | Bmaj7 | F#9 | F7#11';
s.part('D', { chords: D,
  lead: { n: "B4:4 D#5:10 C#5:2 | A#4:10 .:2 G#4:2 A#4:2 | C#5:6 A#4:2 F#5:8 | D#5:6 .:2 F5:8 | E5:4 G5:8! F#5:4 | D#5:10 .:2 B4:4 | C#5:2' C#5:2' E5:3! D#5:3 G#5:6! | F5:3 D#5:3 B4:6 .:4", v: 0.95 },
  glide: { n: "B3:4 D#4:10 C#4:2 | A#3:10 .:2 G#3:2 A#3:2 | C#4:6 A#3:2 F#4:8 | D#4:6 .:2 F4:8 | E4:4 G4:8! F#4:4 | D#4:10 .:2 B3:4 | C#4:4 E4:3 D#4:3 G#4:6 | F4:3 D#4:3 B3:6 .:4", v: 0.7 },
  tune: `${R} | .:4 C#5:2' C#5:2' E5:3! C#5:3 .:2 | ${R} | ${R} | ${R} | .:4 F#4:2' F#4:2' A#4:3! F#4:3 .:2 | ${R} | .:12 A4:2' B4:2'`,
  robot: "B3:2' B3:2' D#4:3! C#4:3 A#3:4 .:2 | .:16 | A#3:2' A#3:2' C#4:3! B3:3 F#3:4 .:2 | .:16 | B3:2' B3:2' E4:3! D4:3 G3:4 .:2 | .:16 | A#3:2' A#3:2' C#4:3! A#3:3 E4:4 .:2 | .:16",
  keys: { ...comp(D, 'x-.x-.x-.x-.x-..', { low: 'G#3', high: 'B4', size: 3, gate: 0.7 }), v: 0.7 },
  pluck: { ...arp(D, '0 2 1 3 2 1 3 2', { every: 2, low: 'E3', high: 'G#4', gate: 0.7 }), v: 0.8 },
  bass: "E2:3 .:1 E2:2' B1:2 E2:4 G#2:2' B2:2 | E2:3 .:1 E2:2' F#2:2 E2:4 C#2:4 | D#2:3 .:1 D#2:2' A#1:2 D#2:4 F#2:4 | G#2:3 .:1 G#2:2' D#2:2 C#2:4 F2:4 | C2:3 .:1 C2:2' G2:2 E2:4 D2:4 | B1:3 .:1 B1:2' F#2:2 D#2:4 B1:4 | F#2:3 .:1 F#2:2' C#2:2 A#1:4 C#2:4 | F2:3 .:1 F2:2' C2:2 F2:4 D#2:4",
  kit: { boom: 'x...x...x...x...', snap: '....x.......x... | % | % | ....x.......x..o | ....x.......x... | % | % | ....x.......x.oo', hat: '..x,..x,..x,..x,', crash: 'o............... | ................ | % | % | % | % | % | %', clap: '............o...' },
  glass: { spoons: 'o..o..o..o..o...', glass: '................ | ............o...' } });

// ---- T: the lights go down one by one. The question comes in pieces, one from each machine, and only the first bar of the song puts it together again
const T = 'Emaj7#11 | F#/E | Cmaj7#11 | F#13:8 F7#11:8';
s.part('T', { chords: T,
  tune: `.:4 D#5:3! C#5:3 .:6 | .:4 C#5:2 A#4:2 F#4:8 | .:4 F#4:2' G4:2 B4:3 E5:5 | E5:3 C#5:3 A#4:2 B4:6 .:2`,
  robot: `B3:2' B3:2' .:12 | ${R} | ${R} | .:12 B3:2' A3:2'`,
  glide: `.:10 A#4:6 | _:2 .:14 | .:16 | ${R}`,
  bubble: `${R} | .:12 [A#4 C#5 F#5]:3 .:1 | ${R} | ${R}`,
  pluck: { ...arp(T, '0 . . 1 . 2 . 3', { every: 2, low: 'E3', high: 'G#4', gate: 0.7 }), v: 0.75 },
  bass: "E2:3 .:3 B1:2 E2:4 G#2:2' F#2:2 | E2:3 .:3 E2:2 C#2:4 D#2:4 | C2:3 .:3 G2:2 B2:4 G2:4 | F#2:4 .:2 C#2:2 F2:4 .:2 D#2:2",
  kit: { boom: 'x.....o.x.......', hat: '..o...o...o...o.', snap: '................ | % | ....o.......o... | ....x.......x.oo' },
  glass: { jar_pop: '................ | ..........o.....', glass: '................ | ..............o.' } });
export default s.order('A A2 B C A3 D T').done();
