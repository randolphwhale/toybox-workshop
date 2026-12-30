// Scene: one path of stones hangs over nothing. You drop a pebble, listen, and never hear it land.
// Motif: one long note, a real silence, then slow even notes that fall away. Each time the fall comes later, so the empty space grows.
// Once the last note stays where it is while the ground slips away beneath it.
import { song, arp } from '../kit.mjs';
const s = song({ name: 'Nothing Below', bpm: 68, key: 'F# minor', about: 'One long note over an endless drop, then silence, then a few slow notes that fall away. The ground keeps sinking under them, and somebody far away answers.' });
s.lane('tune', 'piano', { volume: 1.5, pan: 0, room: 0.32, echo: 0.18 });
s.lane('flute', 'flute', { volume: 1.2, pan: 0.05, room: 0.35, echo: 0.1 });
s.lane('glass', 'wine_glasses', { volume: 0.66, pan: 0.35, room: 0.4 });
s.lane('keys', 'piano', { volume: 1.1, pan: -0.2, room: 0.3 });
s.lane('harp', 'harp', { volume: 1.1, pan: -0.35, room: 0.3, echo: 0.12 });
s.lane('pad', 'dark_pad', { volume: 0.5, pan: 0, room: 0.3 });
s.lane('strings', 'strings', { volume: 0.68, pan: 0.2, room: 0.35 });
s.lane('choir', 'choir', { volume: 0.67, pan: -0.15, room: 0.4 });
s.lane('bass', 'sub', { volume: 0.93, pan: 0, room: 0.05 });
s.lane('beat', 'drum', { volume: 0.88, pan: 0, room: 0.2 });

// ---- A: piano alone with its echo. The bass sinks F# E D C# C Bb, and from bar 4 to 5 the ground slips a half step (F# to F) under a held A and E
const A = 'F#m9 | F#m7/E | Dmaj7#11 | Dmaj7:8 F#m7/C#:8 | Fmaj9/C | Bbmaj7#11:12 F#7b9/A#:4 | Bm9 | C#7sus4', A2 = A.replace('C#7sus4', 'E9sus4:8 E9:8');
const padA = '(C#3 A3 E4):16 | (C#3 A3 F#4):16 | (F#3 A3 C#4):16 | (F#3 A3 D4):8 (F#3 A3 E4):8 | (F3 A3 E4):16 | (F3 A3 D4):12 (E3 G3 C#4):4 | (D3 A3 C#4):16 | (F#3 G#3 C#4):16';
s.part('A', { chords: A,
  tune: { n: 'E5!:10 .:6 | C#5:4 A4:4 G#4:8 | F#5!:12 .:4 | . E5:4 C#5:4 A4:4 | _:10 .:6 | . D5?:8 E5:4 | A5!:12 .:4 | .:8 [F#5 E5 C#5]:8', v: 1.16, to: 1.24 },
  bass: { n: 'F#2:14 .:2 | E2:12 .:2 E2?:2 | D2:14 .:2 | D2:8 C#2:8 | C2:10 .:2 F2?:4 | Bb1:8 F2?:4 A#1:4 | B1:10 F#2?:4 .:2 | C#2:14 .:2', v: 0.9 },
  pad: { n: padA.replace(/^.*?\| .*? \|/, '. . . . | % |'), v: 0.68, to: 1 }, glass: '. . . . | % | .:12 A5?:4 | . . . . | .:10 G5?:6 | . . . . | % | B5?:6 .:10' });
// the second time the question reaches higher, glasses hold a slow line above, single low piano notes drop away, and at the half-step slip the glasses take the call themselves
s.vary('A2', 'A', { chords: A2,
  tune: { v: 1.24, n: 'E5!:10 .:6 | . C#5:4 A4:4 G#4:4 | _:6 .:2 F#5!:8 | _:4 . [E5 C#5 A4]:8 | . . . . | .:12 C#5:4 | A5!:12 .:4 | . F#5:4 E5:4 B4:4' },
  bass: { n: 'F#2:12 C#2?:4 | E2:12 .:2 E2?:2 | D2:12 A2?:4 | D2:8 C#2:8 | C2:10 .:2 F2?:4 | Bb1:8 F2?:4 A#1:4 | B1:10 F#2?:4 .:2 | E2:8 G#2:8', v: 0.95 },
  pad: { n: padA.replace(/\| \(F#3 G#3 C#4\):16$/, '| (F#3 A3 D4):8 (F#3 B3 D4):8'), v: 0.9 },
  glass: '.:10 B5:6 | _:4 .:12 | . . . . | .:2 A5:6 .:8 | E5:14^1.4 .:2 | . [D5 C5 A4]:8^1.4 . | .:10 C#5:6 | .:8 B5:8',
  keys: { n: '.:8 C#4:2 G#4:6 | . . . . | .:8 F#3:2 C#4:6 | . . . . | E5:14^0.8 .:2 | . . . . | .:8 F#3:2 D4:6 | . . . .', v: 0.8, late: 0.15 },
  beat: { kick: 'o..,............ | ................ | o..,............ | ..........o..... | o..,............ | ............,... | o..,............ | o.......o..o....', rim: '................ | ................ | ................ | ................ | ................ | ................ | ................ | ............,.,o' } });

// ---- B: solid ground remembered. A major; the falling notes turn round and rise, each long note higher, while the bass walks down: A G# G F# F E D C#
const B = 'Amaj9 | E/G# | Gmaj7#11 | D/F# | Fmaj9 | C/E | Dm9 | C#7sus4:8 C#7b9:8';
const bassB = 'A2:10 E2:4 .:2 | G#2:12 .:2 G#2?:2 | G2:10 D2:4 .:2 | F#2:12 .:2 F#2?:2 | F2:10 C2:4 .:2 | E2:12 .:2 E2?:2 | D2:10 A2:4 .:2 | C#2:8 G#2:4 C#2:4';
const padB = '(E3 G#3 C#4):16 | (E3 G#3 B3):16 | (D3 F#3 B3):16 | (D3 A3 D4):16 | (C3 A3 E4):16 | (C3 G3 E4):16 | (F3 A3 E4):16 | (F#3 B3 C#4):8 (F3 B3 D4):8';
s.part('B', { chords: B,
  flute: 'C#5:12 .:4 | . G#4:4 B4:4 E5:4 | D5:12 C#5:4 | .:8 A4:4 D5:4 | E5:8 A5!:8 | G5:6 .:2 [E5 D5 C5]:8 | A4:8 F5!:8 | . E5:4 D5:4 C#5:4',
  bass: { n: bassB, v: 0.9 }, pad: { n: padB, v: 0.8 },
  harp: { ...arp(B, '0 . 1 2 . 3 2 1 0 . 2 3 4 . 2 .', { every: 2, low: 'E3', high: 'C#5' }), v: 0.7, late: 0.08 },
  tune: { late: 0.12, n: '.:12 A5:4 | E5:4 .:12 | .:12 B5:4 | F#5:4 .:12 | . . . . | % | . C5:4 .:8 | .:12 F4:4', v: 0.6 },
  beat: { kick: 'x.........o..... | x...............', rim: '........,....... | ........,.....,.' } });

// ---- C: the drop. Everything stops; the long note climbs in major thirds, F# minor, Bb minor, D minor, so that no key is home
const C = 'F#m9 | Bbm9 | Dm9 | C#7sus4';
s.part('C', { chords: C, tune: { n: 'E5:6 .:2 [C#5 A4 G#4]:8 | . Ab5:8 F5:4 | C5:4 C6:10 .:2 | . B5:4 F#5:4 C#5:4', v: 1.05, to: 1.2 },
  glass: { late: 0.1, n: '.:10 E5:6 | .:10 Ab5:6 | .:10 A5:6 | G#5:16', v: 0.9 }, strings: { n: '. . . . | (Db4 F4):16 | (F4 A4):16 | (F#4 G#4):8 (F#4 B4):8', v: 0.5, to: 1 },
  pad: { n: '. . . . | % | (F3 A3 E4):16 | (F#3 G#3 C#4):16', v: 0.6, to: 1 }, bass: { n: '. . . . | % | D2:14 .:2 | C#2:14 .:2', v: 0.6, to: 1 },
  beat: { kick: '................ | ................ | ................ | ..........o..o..', tom: '................ | ................ | ................ | ............,.oo' } });

// ---- A3: the call over new ground (D, C#, B). The flute sings, the piano follows half a bar behind (its echo falls through C natural, because the ground has moved), low strings climb below them
const A3 = 'Dmaj7#11 | C#m7 | Bm9 | Bm9:8 E9sus4:8 | Fmaj9 | Bbmaj7#11:12 F#7b9/A#:4 | Bm9 | E9sus4:8 E9:8';
s.part('A3', { chords: A3,
  flute: 'E5!:10 .:6 | . C#5:4 B4:4 G#4:4 | F#5!:12 .:4 | .:8 [E5 C#5 A4]:8 | _:6 .:2 E5:4 G5:4 | F5:8 D5:4 C#5:4 | A5!:12 G#5:4 | F#5:4 E5:4 D5:4 B4:4',
  tune: { n: '.:8 E5:8 | .:12 C#5:4 | B4:4 A4:4 .:8 | . . . . | [E5 C5 A4]:8 .:8 | .:8 F5:4 E5:4 | .:8 D5:4 C#5:4 | .:8 F#5:4 E5:4', v: 0.8 },
  harp: { ...arp(A3, '0 2 . 1 3 . 2 4 5 . 3 . . 2 . 1', { every: 2, low: 'E3', high: 'C#5' }), v: 0.75, late: 0.08 },
  pad: { n: '(F#3 A3 C#4):16 | (E3 G#3 B3):16 | (D3 A3 C#4):16 | (D3 A3 C#4):8 (D3 F#3 B3):8 | (F3 A3 E4):16 | (F3 A3 D4):12 (E3 G3 C#4):4 | (D3 A3 C#4):16 | (F#3 A3 D4):8 (F#3 B3 D4):8', v: 0.8 },
  strings: { n: 'F#3:10 E3:6 | E3:10 G#3:6 | F#3:10 A3:6 | A3:8 B3:8 | C4:10 A3:6 | A3:6 F3:6 G3:4 | F#3:6 B3:4 D4:6 | D4:8 B3:8', v: 0.8, to: 1.1 },
  bass: { n: 'D2:10 A2:4 .:2 | C#2:10 G#2:4 .:2 | B1:10 F#2:4 .:2 | B1:8 E2:8 | F2:10 C2:4 .:2 | Bb1:8 F2?:4 A#1:4 | B1:10 F#2:4 .:2 | E2:8 G#2:8', v: 0.95 },
  beat: { kick: 'x..o......o..... | x..o............', rim: '........o....... | ........o.....,.', hat: '....,.......,... | ....,.......,.,.' } });

// ---- B2: everybody. The piano has the tune and the flute answers above it, over an A that does not move; then the flute takes it back and the bass falls again.
// In the last two bars they leave one by one, down to the first call
const BB = 'Amaj9 | E/A | Gmaj7#11/A | D/A | Fmaj9 | C/E | Dm9 | C#7sus4:8 C#7b9:8';
s.vary('B2', 'B', { chords: BB,
  bass: { n: 'A2:6 .:2 E2:4 A2:4 | A2:10 .:2 E2?:4 | A2:6 .:2 D2:4 A2:4 | A2:8 G2:4 F#2:4 |' + bassB.split('|').slice(4).join('|'), v: 0.9 },
  tune: { late: 0.05, v: 1.4, to: 0.7, n: 'C#5:12 .:4 | . G#4:4 B4:4 E5:4 | D5:12 C#5:4 | .:8 A4:4 D5:4 | . . . . | . C5:4 G4:4 . | .:12 C5:4 | .:8 B4?:4 G#4?:4' },
  flute: '.:6 E5:10^0.6 | G#5:10^0.6 .:6 | . F#5:4^0.65 E5:4^0.6 D5:4^0.55 | F#5:12^0.7 .:4 | E5:8 A5!:8 | G5:6 .:2 [E5 D5 C5]:8 | A4:8 F5:8 | . E5?:4 D5?:4 C#5?:4',
  harp: { ...arp(BB, '0 1 2 3 4 3 2 1 0 2 1 3 2 4 3 2', { every: 2, low: 'E3', high: 'C#5' }), v: 0.85, to: 0.5, late: 0.08 },
  choir: { n: '.:8 E4:8 | B3:8 E4:8 | .:8 F#4:8 | F#4:16 | .:8 A4:8 | G4:16 | F4:16 | F#4:8 F4:8', v: 1, to: 0.6 },
  strings: { n: 'C#4:10 E4:6 | E4:8 B3:8 | B3:10 D4:6 | D4:8 A3:8 | A3:10 C4:6 | C4:8 G3:8 | A3:16 | . . . .', v: 1.1, to: 0.7 },
  beat: { kick: 'x..o......o..... | x..o............ | x..o......o..... | x..o............ | x..o......o..... | x..o............ | o..,............ | ................', rim: '........o....... | ........o.....,. | ........o....... | ........o...,.,. | ........o....... | ........o.....,. | ................ | ................', hat: '..,...,...,...,. | ..,...,...,...,. | ..,...,...,...,. | ..,...,...,...,. | ..,...,...,...,. | ..,...,...,...,. | ....,.......,... | ................' } });
export default s.order('A A2 B C A3 B2').done();
