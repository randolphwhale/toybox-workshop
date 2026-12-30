// The heat stands on the dunes. Far off a caravan rolls along the ridge, comes near, melts in a mirage, and then walks right past you, singing.
// Motif, chosen from three: short D, leap of a fifth to a long A, a quick turn (Bb A), two steps down. "da DAAAA, diddle-da dum".
// The others were a 3+3+2 figure on one level (too much like any desert tune) and falling bells (no call in it). This one is proud, and can be tapped.
import { song, comp, arp } from '../kit.mjs';
const s = song({ name: 'The Long Way to Water', bpm: 96, sig: 4, key: 'D with a flat 2 and major 3, B part in G major', about: 'A caravan far off on the dunes comes closer, melts in the heat, and passes by singing.' });
s.lane('tune', 'ney', { volume: 1.22, pan: 0, room: 0.28 });
s.lane('oud', 'oud', { volume: 0.74, pan: -0.25, room: 0.16 });
s.lane('high', 'strings', { volume: 1.2, pan: 0.2, room: 0.26 });
s.lane('low', 'strings', { volume: 0.55, pan: 0.3, room: 0.26, filter: 5000 });
s.lane('harp', 'harp', { volume: 0.5, pan: 0.4, room: 0.28 });
s.lane('lute', 'lute', { volume: 0.58, pan: -0.42, room: 0.16 });
s.lane('choir', 'choir', { volume: 0.5, pan: -0.15, room: 0.32 });
s.lane('bass', 'upright', { volume: 0.85, pan: 0, room: 0.04 });
s.lane('drums', 'hand_drums', { volume: 0.8, pan: 0, room: 0.1 });
s.lane('timp', 'timpani', { volume: 1.2, pan: 0.1, room: 0.25 });

// the oud hook: also the way back out of the mirage
s.part('I', { chords: 'D | D | D | D',
  oud: `D3!:3 D3?:1 F#3:2 G3:2 A3!:3 G3:1 F#3:2 Eb3:2 | D3!:3 D3?:1 F#3:2 Eb3:2 D3:4 A2:2 C3:2 |
        D3!:3 D3?:1 F#3:2 G3:2 A3!:3 G3:1 F#3:2 Eb3:2 | D3!:3 D3?:1 F#3:2 Eb3:2 D3:6 .:2`,
  tune: '.:16 | .:16 | .:16 | .:14 D4:2',
  bass: '.:16 | .:12 A1:2 C2:2 | D2:6 A1:2 D2:4 C2:4 | D2:6 A1:2 D2:4 C2:4',
  drums: { djembe: 'x.......x....... | x.......x.....o. | x.....o.x....... | x.....o.x...o.oo', conga_slap: '............,... | ......o.....o... | ..o...x.....x..,  | ..o...x.....x.o.', shaker: '................ | ................ | o.,.o.,.o.,.o.,, | o.,.o.,.o.,.o.,,' } });

const A = 'D | Ebmaj7 | Gm | D/F# | Gm | Cm7 | Ebmaj7:8 Cm6:8 | D';
const CALL = `A4!:8 [Bb4 A4]:2 G4:2 F#4:4 | G4:10 .:4 Eb4:2 | Bb4!:8 [C5 Bb4]:2 A4:2 G4:4 | `;
const REPLY = `D5!:8 [Eb5 D5]:2 C5:2 Bb4:4 | C5:6 G4:2 C5:3 Bb4:3 .:2 | .:2 G4:2 Bb4!:4 A4:3 G4:3 Eb4:2 | `;
s.part('A', { chords: A,
  tune: { n: CALL + 'A4:10 .:4 F#4:2 | ' + REPLY + 'F#4:11 .:3 D4:2', v: 0.92, to: 1.02, late: 0.08 },
  oud: `D3!:3 D3?:1 F#3:2 A3?:2 D3:4 F#3:2 D3?:2 | Eb3!:3 Eb3?:1 G3:2 Bb3?:2 D4!:2 C4:1 Bb3:1 G3:4 |
        G3!:3 G3?:1 D3:2 G3?:2 Bb3:4 G3:2 D3?:2 | F#3!:3 F#3?:1 A3:2 C4?:2 D4!:2 Eb4:1 D4:1 C4:2 A3:2 |
        G3!:3 G3?:1 D3:2 G3?:2 Bb3:4 G3:2 D3?:2 | Eb3!:3 Eb3?:1 G3:2 C3?:2 Eb3:4 [G3 A3 Bb3 C4]:4 |
        G3!:3 G3?:1 Eb3:4 A3:3 G3:3 Eb3:2 | D3!:3 D3?:1 F#3:2 G3:2 A3!:3 G3:1 F#3:2 Eb3:2`,
  bass: `D2:6 A1:2 D2:4 C2:2 D2:2 | Eb2:6 Bb1:2 Eb2:4 F2:2 F#2:2 | G2:6 D2:2 G2:4 G2:4 | F#2:6 D2:2 F#2:4 A2:2 F#2:2 |
         G2:6 D2:2 G2:4 F2:2 D2:2 | C2:6 G1:2 C2:4 D2:4 | Eb2:6 Eb2?:2 C2:6 C2?:2 | D2:6 A1:2 D2:4 A1:4`,
  drums: { djembe: 'x.....o.x....... | x.....o.x.....o. | % | x.....o.x.o..... | x.....o.x....... | x.....o.x.....o. | x..x....x..x.... | x.....o.x...x.oo',
    conga_slap: '..x...x.....x..,', shaker: 'o.,.o.,.o.,.o.,,' } });

const A2 = 'D | Ebmaj7 | Gm | F7/A | Bbmaj7 | Cm9 | Abmaj7:8 Ebmaj7:8 | D7sus4:8 D7:8';
s.vary('A2', 'A', { chords: A2,
  tune: { n: CALL + 'A4:10 .:4 F4:2 | D5!:8 [Eb5 D5]:2 C5:2 Bb4:4 | Eb5:6 D5:2 C5:3 Bb4:3 .:2 | .:2 G4:2 C5!:4 Bb4:3 G4:3 Eb4:2 | D4:10 .:6', v: 0.98, to: 1.06, late: 0.08 },
  oud: `D3!:3 D3?:1 F#3:2 A3?:2 D3:4 F#3:2 D3?:2 | Eb3!:3 Eb3?:1 G3:2 Bb3?:2 Eb3:4 G3:2 Bb3?:2 |
        G3!:3 G3?:1 D3:2 G3?:2 Bb3:4 G3:2 D3?:2 | A3!:3 A3?:1 C4:2 A3?:2 F3:4 A3:2 C4?:2 |
        Bb3!:3 Bb3?:1 F3:2 A3?:2 D4:4 Bb3:2 F3?:2 | Eb3!:3 Eb3?:1 G3:2 Bb3?:2 Eb3:4 [G3 A3 Bb3 C4]:4 |
        Ab3!:3 Ab3?:1 Eb3:4 G3:3 Bb3:3 G3:2 | D3!:3 D3?:1 G3:2 A3:2 C4!:3 A3:1 F#3:4`,
  low: { n: `(D3 A3):16 | (Eb3 Bb3):16 | (G3 D4):16 | (F3 C4):16 | (F3 D4):16 | (Eb3 Bb3):16 | (Eb3 C4):8 (Eb3 Bb3):8 | (D3 G3 C4):8 (D3 F#3 C4):8`, v: 0.7, to: 1 },
  high: { n: `.:16 | .:4 Eb5:2 D5:2 C5:2 Bb4:4 .:2 | .:16 | .:4 C5:2 D5:2 Eb5:2 C5:4 .:2 | .:16 | .:16 | .:16 | .:8 [D4 E4 F#4 A4]:8`, v: 0.75 },
  lute: { ...comp(A2, '....o.....o.o...', { low: 'G3', high: 'A4', size: 3, strum: 0.12, gate: 0.8 }), v: 1 },
  bass: `D2:6 A1:2 D2:4 C2:2 D2:2 | Eb2:6 Bb1:2 Eb2:4 F2:2 F#2:2 | G2:6 D2:2 G2:4 G2:4 | A2:6 F2:2 A2:4 C3:2 A2:2 |
         Bb2:6 F2:2 Bb2:4 A2:2 Bb2:2 | C3:6 G2:2 C3:4 Bb2:4 | Ab2:6 Ab2?:2 Eb2:6 Eb2?:2 | D2:6 A1:2 D2:4 E2:2 F#2:2`,
  drums: { djembe: 'x.....o.x....... | x.....o.x.....o. | % | x.....o.x.o..... | x.....o.x....... | x.....o.x.....o. | x..x....x..x.... | x.....x.x.x.x.xx',
    conga_slap: '..x...x.....x..,|..x...x...o.x..,|..x...x.....x..,|..x...x...o.x.oo', shaker: 'o.,.o.,.o.,.o.,,', tambourine: '....o.......o...' } });

const B = 'G | D/F# | Cmaj7/E | Cm6/Eb | G/D:8 Em7:8 | Am7:8 D7:8 | Ebmaj7:8 Cm6:8 | D';
const SONG = `B4!:4 D5:6 E5:2 D5:4 | A4:11 .:1 A4:2 B4:2 | C5!:4 E5:6 G5:2 E5:4 | Eb5:10 D5:2 C5:2 .:2 |
              D5!:4 G5:6 F#5:2 E5:4 | C5:3 E5:3 D5:2 C5:3 A4:3 B4:2 | Bb4:8 [C5 Bb4]:2 A4:2 G4:4 | `;
s.part('B', { chords: B,
  high: { n: SONG + 'A4:10 .:6', v: 1, to: 1.1 },
  tune: `.:16 | .:4 F#5:2 E5:2 D5:6 .:2 | .:16 | .:16 | .:16 | .:16 | .:16 | .:4 D5:2 Eb5:2 D5:4 C5:2 .:2`,
  low: { n: `(G3 D4):16 | (F#3 D4):16 | (E3 C4):16 | (Eb3 C4):16 | (D3 B3):8 (E3 B3):8 | (E3 C4):8 (F#3 C4):8 | (Eb3 Bb3):8 (Eb3 C4):8 | (D3 A3):16`, v: 0.75 },
  harp: { ...arp(B, '0 2 1 2 3 2 1 2', { low: 'E3', high: 'E4', size: 3 }), v: 0.8 },
  lute: { ...comp(B, 'o--.o-o-.o-.o-o-', { low: 'G3', high: 'A4', size: 3, strum: 0.12 }), v: 0.85 },
  bass: { n: `G2:8 D2:4 G2:4 | F#2:8 D2:4 F#2:4 | E2:8 G2:4 E2:4 | Eb2:8 C2:4 Eb2:4 | D2:6 D2:2 E2:4 G2:4 | A2:6 E2:2 D2:4 F#2:4 | Eb2:6 Eb2:2 C2:6 C2:2 | D2:8 A1:4 C2:4`, v: 0.85 },
  drums: { djembe: 'x.........o.....', low_conga: '......o.o.....o.', tambourine: '....x.......x...', shaker: 'o,o.o,o,o,o.o,o,' },
  timp: `.:16|.:16|.:16|.:16|.:16|.:16|.:16| D2:8 .:8` });

const C = 'Bbmaj9 | Bbmaj9 | Gbmaj9 | Gbmaj9 | Cm9 | Abmaj9 | Ebmaj7:8 Cm6:8 | D7sus4:8 D7:8';
s.part('C', { chords: C,
  oud: { n: `.:2 Bb3:2 F4!:6 [G4 F4]:2 D4:4 | C4:3 D4:5 .:8 | .:2 Bb3:2 F4!:6 [Gb4 F4]:2 Db4:4 | C4:3 Db4:5 .:8 |
        .:2 C4:2 G4!:6 [Ab4 G4]:2 Eb4:4 | C4:3 Eb4:5 .:8 | Bb3:3 G3:3 Bb3:2 C4:3 A3:3 C4:2 | D4!:4 C4:2 A3:2 F#3:2 A3:2 F#3:2 Eb3:2`, v: 1.25, to: 1.1 },
  tune: { n: `.:16 | .:6 F5:4 [G5 F5]:2 D5:4 | .:16 | .:6 F5:4 [Gb5 F5]:2 Db5:4 | .:16 | .:6 G5:4 [Ab5 G5]:2 Eb5:4 | .:16 | .:16`, v: 0.6 },
  harp: { ...arp(C, '0 1 2 3 4 . . . . 3 2 1 0 . . . 0 1 2 3 4 . . . . 3 2 1 0 . . . 0 1 2 3 4 3 2 1 0 1 2 3 4 3 2 1 0 1 2 3 4 3 2 1 0 1 2 3 4 5 6 5', { low: 'F3', high: 'F4', size: 4 }), v: 0.9 },
  low: { n: `(Bb2 F3 D4):16 | _:16 | (Gb2 Db3 Bb3):16 | _:16 | (C3 G3 Eb4):16 | (Ab2 Eb3 C4):16 | (Eb3 G3 Bb3):8 (C3 G3 C4):8 | (D3 G3 C4):8 (D3 F#3 C4):8`, v: 0.6, to: 1 },
  bass: `Bb1:14 .:2 | .:16 | Gb1:14 .:2 | .:16 | C2:14 .:2 | Ab1:12 Bb1:4 | Eb2:8 C2:8 | D2:8 A1:4 D2:4`,
  drums: { shaker: ',...,...,...,... | % | % | % | ,.,.,.,.,.,.,.,. | % | o.,.o.,.o.,.o.,, | %', djembe: '................ | % | % | % | o............... | o.........o..... | x.......x....... | x.......x...x.xx' },
  timp: { n: `.:16|.:16|.:16|.:16|.:16|.:16|.:16| [D2 D2 D2 D2 D2 D2 D2 D2]:16`, v: 0.6 } });

const A3 = 'D | Ebmaj7 | Gm7 | D7/F# | Gm:8 Gm/F:8 | C7/E | Ebmaj7:8 Cm6:8 | D7sus4:8 D7:8';
s.vary('A3', 'A', { chords: A3,
  tune: { n: CALL + `A4:10 .:4 F#4:2 | D5!:8 [Eb5 D5]:2 C5:2 Bb4:4 | C5:6 G4:2 E5:3 C5:3 .:2 | .:2 G4:2 D5!:4 C5:3 Bb4:3 G4:2 | A4:12 .:4`, v: 1, to: 1.12, late: 0.06 },
  oud: `A3!:2 A3?:2 A3:2 A3?:2 [Bb3 A3]:2 G3:2 F#3:4 | G3!:2 G3?:2 G3:2 G3?:2 Eb3:2 G3:2 Bb3:2 Eb3:2 | Bb3!:2 Bb3?:2 Bb3:2 Bb3?:2 [C4 Bb3]:2 A3:2 G3:4 | A3!:2 A3?:2 A3:2 A3?:2 D3:2 F#3:2 A3:2 F#3:2 |
        D4!:2 D4?:2 D4:2 D4?:2 [Eb4 D4]:2 C4:2 Bb3:4 | C4!:2 C4?:2 C4:2 G3:2 E4:3 C4:3 G3:2 | .:2 G3:2 D4!:2 D4?:2 C4:3 Bb3:3 G3:2 | D3!:3 D3?:1 G3:2 A3:2 C4!:3 A3:1 F#3:4`,
  high: { n: `F#4:8 [G4 F#4]:2 D4:2 D4:4 | Eb4:4 Eb5:2 D5:2 C5:2 Bb4:4 .:2 | G4:8 [A4 G4]:2 F4:2 D4:4 | F#4:4 C5:2 D5:2 Eb5:2 C5:4 .:2 |
        Bb4:8 [C5 Bb4]:2 A4:2 G4:4 | E4:8 G4:3 G4:3 .:2 | .:2 Eb4:2 Bb4:4 G4:3 G4:3 Eb4:2 | .:8 [D4 E4 F#4 A4]:8`, v: 0.7 },
  low: { n: `(D3 A3):16 | (Eb3 Bb3):16 | (G3 D4):16 | (F#3 C4):16 | (G3 D4):8 (F3 D4):8 | (E3 C4):16 | (Eb3 Bb3):8 (Eb3 C4):8 | (D3 G3 C4):8 (D3 F#3 C4):8`, v: 0.8 },
  lute: { ...comp(A3, 'o...x..oo.x.x..o', { low: 'G3', high: 'A4', size: 3, strum: 0.1, gate: 0.8 }), v: 0.9 },
  bass: `D2:3 D2:3 A1:2 D2:4 C2:2 D2:2 | Eb2:3 Eb2:3 Bb1:2 Eb2:4 F2:2 F#2:2 | G2:3 G2:3 D2:2 G2:4 F2:2 G2:2 | F#2:3 F#2:3 D2:2 F#2:4 A2:2 F#2:2 |
         G2:6 D2:2 F2:6 F2:2 | E2:3 E2:3 G2:2 C2:4 E2:4 | Eb2:6 Eb2?:2 C2:6 C2?:2 | D2:6 A1:2 D2:4 E2:2 F#2:2`,
  drums: { djembe: 'X.....x.x.....o. | x..o..x.x.....o. | % | x..o..x.x.o...oo | x.....x.x.....o. | x..o..x.x.....o. | x..x....x..x.... | x.....x.x.x.x.xx',
    conga_slap: '..x...x...o.x..,|..x...x...o.x.o,', shaker: 'o,,,o,,,o,,,o,,,', tambourine: '....x.......x...' },
  timp: `D2:8 .:8 |.:16|.:16|.:16|.:16|.:16|.:16| .:8 D2:2 D2:2 .:4` });

s.vary('B2', 'B', {
  tune: { n: SONG.replace('D5!:4 G5:6 F#5:2 E5:4', 'D5!:4 A5!:4 G5:2 F#5:2 E5:4') + 'A4:10 .:6', v: 1, to: 1.05, late: 0.06 },
  high: { n: `G4:4 B4:6 B4:2 B4:4 | F#4:4 F#5:2 E5:2 D5:6 .:2 | G4:4 C5:6 E5:2 C5:4 | C5:10 .:6 |
        B4:4 D5:4 D5:2 D5:2 B4:4 | A4:3 C5:3 B4:2 A4:3 F#4:3 F#4:2 | G4:8 [A4 G4]:2 Eb4:2 Eb4:4 | F#4:10 .:6`, v: 0.65 },
  choir: { n: `(G3 D4):16 | (F#3 D4):16 | (G3 E4):16 | (G3 Eb4):16 | (G3 D4):8 (G3 E4):8 | (A3 E4):8 (A3 D4):8 | (G3 Bb3):8 (G3 C4):8 | (F#3 A3):10 .:6`, v: 0.9 },
  oud: `G3!:3 G3?:1 D3:2 G3?:2 B3:4 G3:2 D3?:2 | F#3!:3 F#3?:1 D3:2 F#3?:2 A3:4 F#3:2 D3?:2 | E3!:3 E3?:1 G3:2 C4?:2 E3:4 G3:2 C4?:2 | Eb3!:3 Eb3?:1 G3:2 C4?:2 Eb3:4 G3:2 C4?:2 |
        D3!:3 D3?:1 G3:2 B3?:2 E3:4 G3:2 B3?:2 | A3:3 A3?:1 E3:2 G3?:2 F#3:4 A3:2 C4?:2 | Bb3!:3 Bb3?:1 G3:4 A3:3 G3:3 Eb3:2 | D3!:3 D3?:1 F#3:2 G3:2 A3!:2 [Bb3 A3 G3]:2 F#3:2 Eb3:2`,
  drums: { djembe: 'X.....x.x.....o.|x..o..x.x.....o.|%|x..o..x.x.o...oo|x.....x.x.....o.|x..o..x.x.....o.|x..x....x..x....|x.......x.......', conga_slap: '..x...x...o.x..,|%|%|%|%|%|..x...x.....x...|......o.....o...', tambourine: '....x.......x...|%|%|%|%|%|%|................', shaker: 'o,o.o,o,o,o.o,o,|%|%|%|%|%|o.,.o.,.o.,.o.,.|................' },
  timp: `G2:8 .:8|.:16|.:16|.:16|.:16|.:16|.:16|D2:8 .:8` });
export default s.order('I A A2 B C I A3 B2').done();
