// Off the path under tall trees: something small keeps peeking out, and hides again when you look.
// The motif is that game: three tiptoe notes to B flat, then a peek up a tritone to E, the bright note of G dorian. Wherever E turns into E flat, the light goes.
import { song, comp, arp } from '../kit.mjs';
const S = { sig: 3 };
const s = song({ name: 'Moss and Lanterns', bpm: 102, sig: 3, swing: 0.1, key: 'G dorian, leaning to B flat', about: 'A game of hide and seek under tall trees. A clarinet tiptoes and peeks, a flute answers from somewhere behind the leaves.' });
s.lane('tune', 'clarinet', { volume: 1, pan: -0.05, room: 0.2 });
s.lane('flute', 'flute', { volume: 0.95, pan: 0.25, room: 0.3, echo: 0.08 });
s.lane('harp', 'harp', { volume: 0.85, pan: -0.35, room: 0.25 });
s.lane('pizz', 'pizz', { volume: 0.8, pan: 0.3, room: 0.2 });
s.lane('marimba', 'marimba', { volume: 0.78, pan: 0.42, room: 0.2 });
s.lane('strings', 'strings', { volume: 0.5, pan: -0.15, room: 0.3 });
s.lane('bass', 'upright', { volume: 0.85, pan: 0, room: 0.05 });
s.lane('wood', 'hand_drums', { volume: 0.85, pan: 0.1, room: 0.15 });

// ---- A: the bass walks down G F E Eb D C under the game, and comes out in the light of B flat
const A1 = 'Gm7 | C7/G | Gm7/F | C7/E | Ebmaj7 | Bb/D | Cm7 F7 | Bbmaj7:8 D7:4';
s.part('A1', { chords: A1,
  tune: ".:2 G4:2' A4:2' Bb4:6 | E5!:4 D5:6 .:2 | .:2 G4:2' A4:2' Bb4:6 | F5!:4 E5:4 C5:2' .:2 | .:2 G4:2' Bb4:2' D5:6 | F5!:6 D5:2 Bb4:3 .:1 | C5:2 D5:2 Eb5!:4 C5:2 A4:2 | Bb4:7 .:5",
  harp: { ...arp(A1, '0 . . 1 2 3 4 . 3 2 1 .', { ...S, every: 2, low: 'F3', high: 'F4', size: 4, gate: 1.6 }), v: 0.85, late: 0.06 },
  pizz: { ...comp(A1, '......o...o. | ....x.......', { ...S, low: 'A3', high: 'A4', size: 3, gate: 0.6, strum: 0.08 }), v: 0.85 },
  bass: "G2:5 .:1 D3:3 .:1 G2:2? | G2:4 .:4 G2:2 F#2:2? | F2:5 .:1 D3:3 .:1 F2:2? | E2:4 .:4 C3:2 E2:2? | Eb2:5 .:1 Bb2:3 .:1 G2:2? | D2:5 .:1 F2:4 D2:2? | C2:5 .:1 F2:3 .:1 A2:2? | Bb2:5 .:3 A2:2 F#2:2",
  wood: { djembe: 'o........... | o.......,...', shaker: '..,.,.o.,.,. | ..,.o...,.,.', claves: '............ | ........o...', bongo: '......,...,. | ....,....... | ......,...,. | ....,....... | ......,...,. | ....,....... | ......,...,. | ....,...,.oo' } });

const A2 = 'Gm7 | C7/G | Gm7/F | C7/E | Ebmaj7 | Abmaj7#11 | Am7b5 D7b9 | Gm6:8 F7:4';
s.part('A2', { chords: A2,
  tune: ".:2 G4:2' A4:2' Bb4:6 | E5!:4 D5:6 .:2 | .:2 D5:2' C5:2' Bb4:6 | F5!:4 E5:4 C5:2' .:2 | .:2 G4:2' Bb4:2' D5:6 | G5!:6 F5:2 D5:4 | Eb5!:4 C5:2 A4:2 F#4:2 A4:2 | G4:7 .:5",
  flute: ".:12 | .:6 E5:2' G5:2' A5:2'? | .:12 | .:6 G5:2' A5:2' G5:2'? | .:12 | .:12 | .:12 | .:4 D5:2 E5:2 F5:4",
  harp: { ...arp(A2, '0 . 2 1 2 3 4 . 3 2 1 2', { ...S, every: 2, low: 'F3', high: 'F4', size: 4, gate: 1.6 }), v: 0.85, late: 0.06 },
  pizz: { ...comp(A2, '......o...o. | ....x...o...', { ...S, low: 'A3', high: 'A4', size: 3, gate: 0.6, strum: 0.08 }), v: 0.9 },
  marimba: ".:6 D4:2 F4:2 D4:2 | .:4 E4:4' G4:4' | .:6 D4:2 F4:2 D4:2 | .:4 E4:4' Bb4:4' | .:6 Bb3:2 G4:2 Bb3:2 | .:4 Eb4:4' G4:4' | .:6 F#4:2 A4:2 C4:2 | D4:4' .:8",
  bass: "G2:5 .:1 D3:3 .:1 G2:2? | G2:4 .:2 D3:2 G2:2 F#2:2? | F2:5 .:1 D3:3 .:1 F2:2? | E2:4 .:2 G2:2 C3:2 E2:2? | Eb2:5 .:1 Bb2:3 .:1 G2:2? | Ab2:5 .:1 Eb2:3 .:1 Ab2:2? | A2:5 .:1 D2:4 F#2:2 | G2:5 .:3 F2:2 A2:2",
  wood: { djembe: 'o......,..,. | o.......o...', shaker: 'o.,.,.o.,.,. | o.,.o.,.,.,.', claves: '............ | ........o...', bongo: '......o...,. | ....,.....,, | ......o...,. | ....,.....,, | ......o...,. | ....,...o.,, | ......o.,.o. | ....x.......', guiro: ['............', '............', '............', '............', '............', '............', '............', '....o.......'].join(' | ') } });

// ---- B: a clearing. The bass stands still on B flat while the light above it changes: E, E flat, D
const B1 = 'Bbmaj7 | C7/Bb | Ebm6/Bb | Bbadd9 | Dm7 | Dbmaj7 | Cm7 | F9sus4:8 F7:4', B2 = 'Bbmaj7 | C7/Bb | Ebm6/Bb | Bb9 | Ebmaj7 | Edim7 | Bb/F | D7/F#';
s.part('B1', { chords: B1,
  flute: "D5:8 C5:2 D5:2 | E5!:10 .:2 | Eb5:8 C5:2 Bb4:2 | D5:6 .:2 C5:2 D5:2 | F5:8 E5:2 F5:2 | Ab5!:6 F5:2 Db5:4 | G5!:6 Eb5:2 C5:4 | F5:4 D5:2 C5:2 A4:2 C5:2",
  tune: { n: ".:12 | .:4 G4:2 Bb4:2 C5:4 | Bb4:4? .:8 | .:4 F4:2 G4:2 Bb4:2 C5:2 | D5:4? .:8 | .:12 | .:12 | .:12", v: 0.75 },
  harp: { ...arp(B1, '0 1 2 3 4 5', { ...S, every: 2, low: 'F3', high: 'F4', size: 4, gate: 2 }), v: 0.75, late: 0.06 },
  strings: { ...comp(B1, [...Array(4).fill('............'), ...Array(3).fill('x-----------'), 'x-------o---'].join(' | '), { ...S, low: 'C3', high: 'A4', size: 4 }), v: 0.6, to: 0.85 },
  bass: { n: "Bb2:10 .:2 | Bb2:6 F2:4 Bb2:2? | Bb2:10 .:2 | Bb2:6 F2:4 C3:2? | D3:8 A2:4 | Db3:8 Ab2:4 | C3:8 G2:4 | F2:6 C3:2 F2:2 A2:2", v: 0.9 },
  wood: { shaker: '..,.,.,.,.,.', djembe: ',...........' } });
s.part('B2', { chords: B2,
  flute: "D5:6 C5:2 D5:2 F5:2 | E5!:10 .:2 | Eb5:8 C5:2 Eb5:2 | D5:4 F5:4 Ab5:4 | G5!:8 Bb5:2 G5:2 | G5:4 E5:4 Bb4:4 | D5!:6 C5:2 Bb4:4 | A4:6 .:6",
  tune: { n: "Bb4:8? A4:2 Bb4:2 | C5:4 G4:2 Bb4:2 C5:4 | C5:6? Bb4:2 Gb4:4 | F4:4 Ab4:4 D5:4 | Bb4:8 D5:2 Bb4:2 | Bb4:4 G4:4 E4:4 | F4:6 Eb4:2 D4:4 | .:4 F#4:2 A4:2 C5:4", v: 0.7 },
  harp: { ...arp(B2, '0 1 2 3 4 5 6 5 4 3 2 1', { ...S, every: 2, low: 'F3', high: 'F4', size: 4, gate: 1.9 }), v: 0.75, late: 0.06 },
  strings: { ...comp(B2, 'x-----------', { ...S, low: 'C3', high: 'A4', size: 4 }), v: 0.7, to: 0.95 },
  pizz: { ...comp(B2, '....o...o...', { ...S, low: 'A3', high: 'A4', size: 3, gate: 0.6 }), v: 0.8 },
  bass: "Bb2:6 F2:4 Bb2:2? | Bb2:6 G2:4 Bb2:2? | Bb2:6 Gb2:4 Bb2:2? | Bb2:6 Ab2:4 F2:2 | Eb2:6 Bb2:4 Eb2:2? | E2:6 Bb2:4 E2:2? | F2:6 D3:4 F2:2? | F#2:6 D3:4 F#2:2",
  wood: { djembe: 'o......,....', shaker: 'o.,.,.o.,.,.', bongo: [...Array(7).fill('........,.,.'), '......,,oox.'].join(' | ') } });

// ---- C: deep in the trees. No beat, only tiptoes. The clarinet hides lower each time (E, C sharp, B flat, minor thirds down to G), the flute finds it a bar later
const C = 'Em7 | A7/E | Em7 | A7/E | C#m7 | F#7/C# | Bbm7 | Eb7/Bb | Abmaj7 | Abmaj7#11 | Am7b5 | D7b9';
s.part('C', { chords: C,
  tune: ".:2 E4:2' F#4:2' G4:6 | C#5!:4 B4:6 .:2 | .:2 E4:2' F#4:2' G4:6 | D5!:4 C#5:4 A4:2' .:2 | .:2 C#4:2' D#4:2' E4:6 | A#4!:4 G#4:6 .:2 | .:2 Bb3:2' C4:2' Db4:6 | G4!:4 F4:6 .:2 | .:2 C4:2 Eb4:2 G4:6 | D5!:8 C5:4 | Eb5!:6 D5:2 C5:4 | A4:4 F#4:2 .:6",
  flute: { n: ".:12 | .:2 E5:2' F#5:2' G5:6 | C#5!:4 B4:6 .:2 | .:2 E5:2' F#5:2' G5:6 | C#5:6 .:6 | .:2 C#5:2' D#5:2' E5:6 | A#4!:4 G#4:6 .:2 | .:2 Bb4:2' C5:2' Db5:6 | G5!:4 F5:6 .:2 | .:12 | .:12 | .:6 [D5 Eb5 F#5 A5]:6", v: 0.8 },
  marimba: { n: "E3:3' B3:3' D4:3' B3:3' | E3:3' A3:3' C#4:3' A3:3' | E3:3' B3:3' D4:3' B3:3' | E3:3' A3:3' C#4:3' A3:3' | C#3:3' G#3:3' B3:3' G#3:3' | C#3:3' F#3:3' A#3:3' F#3:3' | Bb2:3' F3:3' Ab3:3' F3:3' | Bb2:3' Eb3:3' G3:3' Eb3:3' | .:12 | .:12 | .:12 | .:12", v: 0.9 },
  harp: { n: ".:12 | .:12 | .:12 | .:12 | .:12 | .:12 | .:12 | .:12 | Ab2:2 Eb3:2 G3:2 C4:2 Eb4:2 G4:2 | Ab2:2 Eb3:2 G3:2 D4:2 G4:2 D5:2 | A2:2 Eb3:2 G3:2 C4:2 Eb4:2 G4:2 | D3:2 A3:2 C4:2 F#4:2 A4:2 C5:2", v: 0.7, to: 1 },
  strings: { n: ".:12 | .:12 | .:12 | .:12 | .:12 | .:12 | .:12 | .:12 | (Ab3 C4 Eb4):12 | (Ab3 C4 D4):12 | (A3 C4 Eb4):12 | (A3 C4 F#4):10 .:2", v: 0.4, to: 1.1 },
  bass: { n: "E2:6 .:6 | .:8 E2:4? | E2:6 .:6 | .:8 D2:4? | C#2:6 .:6 | .:8 C#2:4? | Bb1:6 .:6 | .:8 Eb2:4 | Ab2:10 .:2 | Ab2:6 Eb2:4 Ab2:2 | A2:6 Eb2:4 A2:2 | D2:4 F#2:4 A2:2 F#2:2", v: 0.85 },
  wood: { claves: ['............', '......o..o..', '............', '........o...', '............', '......o..o..', '............', '........o...', '............', '............', '............', '............'].join(' | '), shaker: [...Array(8).fill('............'), '..,.,.,.,.,.', '..,.,.,.,.,.', 'o.,.,.o.,.,.', 'o.,.o.,.o.o.'].join(' | '), bongo: [...Array(11).fill('............'), '......,o.oxx'].join(' | ') } });

// ---- A3: found. Everyone plays, the flute runs along above, and the bass that always walked down now climbs under the same tune
const A3 = 'Ebmaj7 | C7/E | Bb/F | Fmaj7/A | Gm7/Bb | Abmaj7#11 | Am7b5 D7b9 | Gm6:8 D7:4';
s.vary('A3', 'A2', { chords: A3,
  tune: ".:2 G4:2' A4:2' Bb4:6 | E5!:4 D5:6 .:2 | .:2 G4:2' A4:2' Bb4:6 | F5!:4 E5:4 C5:2' .:2 | .:2 G4:2' Bb4:2' D5:4 Eb5:2 | G5!:6 F5:2 D5:4 | Eb5!:4 C5:2 A4:2 F#4:2 A4:2 | G4:7 .:5",
  flute: { n: ".:2 Bb4:2' C5:2' D5:6 | G5:4 F5:6 .:2 | .:6 D5:2' E5:2' F5:2' | A5:6 G5:4 .:2 | G5:4 .:2 Bb4:2 D5:2 F5:2 | Bb5:6 Ab5:2 G5:4 | G5:4 Eb5:2 C5:2 A4:2 C5:2 | Bb4:4 D5:2 E5:2 F#5:2 A5:2?", v: 0.7 },
  harp: { ...arp(A3, '0 . 2 1 2 3 4 . 3 2 1 2', { ...S, every: 2, low: 'F3', high: 'F4', size: 4, gate: 1.6 }), v: 0.9, late: 0.06 },
  pizz: { ...comp(A3, '......o...o. | ....x...o...', { ...S, low: 'A3', high: 'A4', size: 3, gate: 0.6, strum: 0.08 }), v: 0.9 },
  strings: { ...comp(A3, [...Array(6).fill('x-----------'), 'x-----o-----', 'x-------o---'].join(' | '), { ...S, low: 'C3', high: 'A4', size: 4 }), v: 0.7, to: 0.95 },
  marimba: ".:6 Eb4:2 G4:2 Eb4:2 | .:4 E4:4' G4:4' | .:6 D4:2 F4:2 D4:2 | .:4 A4:4' C4:4' | .:6 Bb3:2 G4:2 Bb3:2 | .:4 Eb4:4' G4:4' | .:6 F#4:2 A4:2 C4:2 | D4:4' .:8",
  bass: "Eb2:5 .:1 Bb2:3 .:1 Eb2:2? | E2:4 .:2 G2:2 C3:2 E2:2? | F2:5 .:1 D3:3 .:1 F2:2? | A2:4 .:2 C3:2 F2:2 A2:2? | Bb2:5 .:1 G2:3 .:1 Bb2:2? | Ab2:5 .:1 Eb2:3 .:1 Ab2:2? | A2:5 .:1 D2:4 F#2:2 | G2:5 .:3 D2:2 F#2:2",
  wood: { djembe: 'o......,..,. | o.......o...', shaker: 'o.,.,.o.,.,. | o.,.o.,.,.,.', claves: '............ | ........o...', bongo: '......o...,. | ....,.....,, | ......o...,. | ....,.....,, | ......o...,. | ....,...o.,, | ......o.,.o. | ....,.o.,oxo', tambourine: '............ | ....o.......' } });
export default s.order('A1 A2 B1 B2 C A1 A3').done();
