// The gates stand open in late golden light. The motif bows a step and then leaps (G F, up to Bb): each time the leap is wider,
// like a gate that opens a little further, until the bow itself comes back at the top. Under it the bass walks down; in the
// hushed middle it walks up a whole octave instead, and that brings the light back.
import { song, comp, arp } from '../kit.mjs';
const s = song({ name: 'Where the Gates Stand Open', bpm: 78, sig: 4, swing: 0, key: 'E flat major', about: 'Golden light on open gates, and a choir somewhere above the stairs. A hymn that opens a little wider each time it bows.' });
s.lane('tune', 'choir', { volume: 1, pan: 0, room: 0.3 });
s.lane('voices', 'choir', { volume: 0.55, pan: -0.2, room: 0.35 });
s.lane('violins', 'strings', { volume: 1.15, pan: 0.18, room: 0.28 });
s.lane('pad', 'strings', { volume: 0.5, pan: -0.25, room: 0.3, filter: 5000 });
s.lane('flute', 'flute', { volume: 0.85, pan: 0.12, room: 0.28 });
s.lane('harp', 'harp', { volume: 0.7, pan: 0.35, room: 0.25 });
s.lane('bell', 'bell', { volume: 1, pan: -0.4, room: 0.35, filter: 7000 });
s.lane('celesta', 'celesta', { volume: 1, pan: -0.35, room: 0.3 });
s.lane('brass', 'brass', { volume: 0.5, pan: -0.15, room: 0.3, filter: 4500 });
s.lane('bass', 'upright', { volume: 0.9, pan: 0, room: 0.06 });
s.lane('timpani', 'timpani', { volume: 0.95, pan: 0.1, room: 0.2 });
s.lane('beat', 'hand_drums', { volume: 0.6, pan: 0, room: 0.12, filter: 9000 });

const H = 'x---------------', HH = 'x-------x-------';
const trip = (text) => text.trim().split('|').map((b) => { const n = b.trim().split(/\s+/); return [0, 3, 6, 9].map((i) => `[${n.slice(i, i + 3).join(' ')}]:4`).join(' '); }).join(' | ');

// ---- the hymn. Bass: Eb D Db C Cb Bb A Bb
const A = 'Ebadd9 | Bb/D | Dbmaj7#11 | Ab/C | Cbmaj7 | Eb/Bb | F9/A | Bb9sus4:8 Bb7:8';
const HYMN = 'G4:6 F4:2 Bb4:8 | G4:6 F4:2 C5:4 Bb4:4 | G4:6 F4:2 Eb5:8 | Db5:2 C5:6 .:4 G4:2 Ab4:2 | Bb4:4 Ab4:2 Bb4:2 Eb5:6 F5:2 | G5:6! F5:2 Eb5:4 Bb4:4';
s.part('A', { chords: A,
  tune: { n: HYMN + ' | .:2 C5:4 A4:2 G4:6 Eb4:2 | F4:10 .:6', v: 0.92 },
  pad: { ...comp(A, [H, H, H, H, H, H, H, HH].join('|'), { low: 'Eb3', high: 'Eb4', size: 3 }), v: 0.65, to: 0.9 },
  harp: { ...arp(A, '0 1 2 3 4 3 2 1', { every: 2, low: 'Bb2', high: 'Bb3', size: 3, gate: 1.8 }), v: 1.05 },
  bell: { n: '. . . . | .:8 F5:4? Bb4:4? | . . . . | .:8 Eb5:4? Ab4:4? | . . . . | . . . . | . . . . | .:4 Bb4:4? D5:4? F5:4?', v: 0.9 },
  bass: { n: 'Eb2:10 Bb2:4 Eb2:2 | D2:10 F2:4 D2:2 | Db2:10 Ab2:4 Db2:2 | C2:8 Eb2:4 Ab2:2 C2:2 | Cb2:10 Gb2:4 Cb2:2 | Bb1:8 Eb2:4 G2:4 | A1:8 C2:4 F2:4 | Bb1:8 F2:4 Bb1:2 D2:2', v: 0.8 } });

// ---- again: the strings sing it, the choir stands behind, the walk begins; it closes this time
const A2 = 'Ebadd9 | Bb/D | Dbmaj7#11 | Ab/C | Cbmaj7 | Eb/Bb | Fm9:8 Bb13:8 | Eb:8 Abm6/Eb:8';
s.part('A2', { chords: A2,
  tune: '. . . . | % | % | % | % | % | .:2 C5:4 Ab4:2 G4:6 F4:2 | Eb4:12 .:4',
  violins: { n: HYMN.replace('Eb5:4 Bb4:4', 'Eb5:4 C5:2 Bb4:2') + ' | .:2 C5:4 Ab4:2 G4:6 F4:2 | Eb4:12 .:4', v: 0.97 },
  voices: { ...comp(A2, [H, H, H, H, H, H, HH, HH].join('|'), { low: 'Eb3', high: 'F4', size: 3 }), v: 0.55, to: 0.75 },
  flute: { n: '.:10 Eb5:2 F5:2 G5:2 | F5:4 .:12 | . . . . | .:8 Eb5:3 F5:1 Eb5:4 | . . . . | .:8 G4:3? Ab4:1? Bb4:4? | . . . . | .:4 Bb4:3 C5:1 Eb5:4 Cb5:4', v: 0.9 },
  harp: { ...arp(A2, '0 . 1 . 2 . 3 4 5 . 4 . 3 . 2 1', { every: 1, low: 'Eb3', high: 'Eb4', size: 3, gate: 2 }), v: 0.95 },
  bell: { n: '.:8 Eb5:8? | . . . . | .:8 Ab4:8? | . . . . | .:8 Bb4:8? | . . . . | . . . . | Eb5:8? . .', v: 0.8 },
  bass: { n: 'Eb2:6 Bb2:2 G2:4 Eb2:4 | D2:6 F2:2 Bb2:4 D2:4 | Db2:6 Ab2:2 F2:4 Db2:4 | C2:6 Eb2:2 Ab2:4 C2:4 | Cb2:6 Gb2:2 Eb2:4 Cb2:4 | Bb1:6 Eb2:2 G2:4 Eb2:4 | F2:6 C2:2 Bb1:4 D2:4 | Eb2:6 Bb1:2 Eb2:4 F2:4', v: 0.9 },
  timpani: { n: 'Eb2:4? . . . | . . . . | . . . . | . . . . | . . . . | Bb2:4? . . . | . . Bb2:4? Bb2:2? Bb2:2? | Eb2:4? . . .' },
  beat: { djembe: 'x.....o.x.......', shaker: '..o...o...o...o.|..o...o...o...oo', low_conga: ('....o.......o...|....o.......o..,|'.repeat(3) + '....o.......o...|....o.......o.oo') } });

// ---- a side garden in G flat, in threes: the flute, with celesta and harp
const B = 'Gbmaj9 | Db/F | Ebm9 | Bbm7 | Cbmaj9 | Gb/Bb | Abm9:8 Db13:8 | Gb';
s.part('B', { chords: B,
  flute: '.:4 Db5:2.667 Eb5:1.333 F5:4 Eb5:2.667 Db5:1.333 | Ab4:8 .:4 [Ab4 Bb4 Db5]:4 | F5:8 Gb5:2.667 F5:1.333 Db5:4 | Bb4:8 .:4 [Db5 Eb5 F5]:4 | Gb5:8 F5:2.667 Eb5:1.333 Bb4:4 | Db5:8 .:4 Bb4:2.667 Cb5:1.333 | Eb5:4 Cb5:2.667 Bb4:1.333 Db5:2.667 Bb4:1.333 Ab4:4 | Gb4:12 .:4',
  harp: { n: trip('Gb2 Db3 Bb3 F4 Bb3 Db3 Gb2 Db3 Bb3 F4 Bb3 Db3 | F2 Db3 Ab3 Db4 Ab3 Db3 F2 Db3 Ab3 Db4 Ab3 F3 | Eb2 Bb2 Gb3 Db4 Gb3 Bb2 Eb2 Bb2 Gb3 Db4 Gb3 Bb2 | Bb2 F3 Ab3 Db4 Ab3 F3 Bb2 F3 Ab3 Db4 Ab3 F3 | Cb3 Gb3 Bb3 Eb4 Bb3 Gb3 Cb3 Gb3 Bb3 Eb4 Bb3 Gb3 | Bb2 Gb3 Bb3 Db4 Bb3 Gb3 Bb2 Gb3 Bb3 Db4 Bb3 Gb3 | Ab2 Eb3 Gb3 Cb4 Gb3 Eb3 Db3 F3 Cb4 Eb4 Cb4 F3 | Gb2 Db3 Bb3 Db4 Gb4 Bb4 Db5 Bb4 Gb4 Db4 Bb3 Gb3'), v: 0.75 },
  voices: { ...comp(B, [H, H, H, H, H, H, HH, H].join('|'), { low: 'F3', high: 'Gb4', size: 3 }), v: 0.6, to: 0.8 },
  pad: { n: '. . . . | . . . . | . . . . | . . . . | (Gb3 Eb4):16 | (Gb3 Db4):16 | (Eb3 Cb4):8 (F3 Cb4):8 | (Gb3 Bb3):14 .:2', v: 0.5, to: 1 },
  celesta: { n: '. . . . | .:4 F5:2.667 Db5:1.333 Ab4:4 .:4 | . . . . | .:4 Ab5:2.667 F5:1.333 Db5:4 .:4 | . . . . | .:4 Gb5:2.667 Db5:1.333 Bb4:4 .:4 | . . . . | .:4 Bb4:2.667 Db5:1.333 Gb5:4 F5:4', v: 0.8 },
  bass: { n: 'Gb2:10.667 Db2:5.333 | F2:10.667 Ab2:5.333 | Eb2:10.667 Bb2:5.333 | Bb1:10.667 F2:5.333 | Cb2:10.667 Gb2:5.333 | Bb1:10.667 Db2:5.333 | Ab1:8 Db2:8 | Gb1:12 .:4', v: 0.8 } });

// ---- hush: the motif in minor, voices alone, a bass that climbs Eb F Gb Ab Bb Cb Db. Then G natural, and the climb to the gates
const C = 'Ebm Db/F | Gb Abm7 | Bbm7 Cbmaj7 | Db9sus4 Db9 | Abmaj7 Gm7 | Fm9 Eb/G | Ab Adim7 | Bb9sus4 Bb7';
s.part('C', { chords: C,
  tune: { n: 'Gb4:6 F4:2 Bb4:4 Ab4:4 | Bb4:6 Ab4:2 Eb5:8 | Db5:6 Cb5:2 Gb5:8 | Eb5:6 Db5:2 F5:6 .:2 | . . . . | . . . . | Eb5:3 F5:1 Ab5:4 Gb5:3 F5:1 C5:4 | Eb5:8 D5:6 .:2', v: 0.8, to: 1 },
  voices: { n: '(Eb3 Bb3 Eb4):8 (F3 Ab3 Db4):8 | (Gb3 Db4 Gb4):8 (Ab3 Cb4 Gb4):8 | (Bb3 F4 Ab4):8 (Cb4 Eb4 Bb4):8 | (Db4 Gb4 Cb5):8 (Db4 F4 Cb5):6 .:2 | (C4 Eb4 G4):8? (Bb3 D4 F4):8? | (Ab3 C4 G4):8? (Bb3 Eb4 G4):8? | (C4 Eb4 Ab4):8 (C4 Eb4 Gb4):8 | (C4 Eb4 Ab4):8 (Bb3 D4 Ab4):6 .:2', v: 0.75 },
  violins: { n: '. . . . | . . . . | . . . . | . . . . | C5:3 Bb4:1 Eb5:4 D5:3 C5:1 F5:4 | Eb5:3 D5:1 G5:4 F5:3 Eb5:1 Bb4:4 | C5:8 Eb5:8 | F5:8 D5:4 F5:4', v: 0.93, to: 0.75 },
  bell: { n: '. . . . | . . . . | . . . . | .:12 Ab4:4? | . . . . | . . . . | . . . . | .:8 Bb4:2? D5:2? F5:2? Ab5:2?', v: 0.8 },
  harp: { n: '. . . . | . . . . | . . . . | . . . . | [Ab2 Eb3 G3 C4 G3 C4 Eb4 G4]:8 [G2 D3 F3 Bb3 F3 Bb3 D4 F4]:8 | [F2 C3 G3 Ab3 G3 Ab3 C4 G4]:8 [G2 Eb3 G3 Bb3 G3 Bb3 Eb4 G4]:8 | [Ab2 Eb3 Ab3 C4 Ab3 C4 Eb4 Ab4]:8 [A2 Eb3 Gb3 C4 Gb3 C4 Eb4 Gb4]:8 | [Bb2 F3 Ab3 C4 Eb4 F4 Ab4 C5]:8 [Bb3 D4 F4 Ab4 Bb4 D5 F5 Ab5]:8', v: 0.6, to: 0.9 },
  pad: { n: '. . . . | . . . . | . . . . | . . . . | Ab2:8 G2:8 | F2:8 G2:8 | Ab2:8 A2:8 | (Bb2 F3):16', v: 0.8, to: 1.2 },
  brass: { n: '. . . . | . . . . | . . . . | . . . . | . . . . | . . . . | (Ab3 C4):8? (Gb3 C4):8? | (Ab3 C4):8 (Ab3 D4):6 .:2', v: 0.9 },
  bass: { n: '. . . . | . . . . | . . . . | . . . . | Ab1:6 Ab1:2 G1:6 G1:2 | F1:6 F1:2 G1:6 G1:2 | Ab1:4 Ab1:4 A1:4 A1:4 | Bb1:4 Bb1:4 Bb1:4 Bb1:2 D2:2', v: 0.8, to: 1 },
  timpani: { n: '. . . . | . . . . | . . . . | . . . . | . . . . | . . . . | . . . . | Bb2:4? Bb2:4? Bb2:2? Bb2:2? Bb2:1 Bb2:1 Bb2:1 Bb2:1', v: 0.9 },
  beat: { djembe: '................|................|................|................|o.......o.......|o.......o.....o.|x...o...x...o...|x...x...x.x.xxxx', shaker: '................|................|................|................|....,.......,...|....,.......,.,.|..o...o...o...o.|..o...o.oooooooo' } });

// ---- the gates open: everyone. It does not close but climbs over Cb and Db, home to the top G
const A3 = 'Ebadd9 | Bb/D | Dbmaj7#11 | Ab/C | Cbmaj7 | Eb/Bb | Fm9:8 Bb13:8 | Cbadd9 Dbadd9';
s.part('A3', { chords: A3,
  tune: { n: 'G4:6 F4:2 Bb4:8 | G4:6 F4:2 C5:3 D5:1 Bb4:4 | G4:6 F4:2 Eb5:8 | Db5:2 C5:4 Bb4:2 Ab4:4 G4:2 Ab4:2 | Bb4:4 Ab4:2 Bb4:2 Eb5:6 F5:2 | G5:6! F5:2 Eb5:4 Bb4:4 | Ab4:3 Bb4:1 C5:4 D5:6 C5:2 | Eb5:8 F5:8', v: 1.1 },
  voices: { ...comp(A3, [H, H, H, H, H, H, HH, HH].join('|'), { low: 'F3', high: 'G4', size: 3 }), v: 0.85 },
  violins: { n: '.:8 Eb5:2 F5:2 G5:4 | F5:6 Eb5:2 D5:4 F5:4 | F5:8 Ab5:3 G5:1 F5:4 | Ab5:6 G5:2 Eb5:4 .:4 | Gb5:8 Bb5:8 | Bb4:6 Ab4:2 G4:4 Eb5:4 | F5:8 Ab5:8 | Gb5:8 Ab5:8', v: 0.6 },
  brass: { ...comp(A3, [H, H, H, H, H, H, HH, HH].join('|'), { low: 'Bb2', high: 'Bb3', size: 3, gate: 0.95 }), v: 0.8 },
  harp: { ...arp(A3, '0 1 2 3 4 3 2 1', { every: 1, low: 'C3', high: 'C4', size: 3, gate: 2 }), v: 0.8 },
  bell: { n: 'Eb5:8 Bb4:8? | F5:8? Bb4:8? | Ab4:8? F5:8? | Eb5:8? Ab4:8? | Bb4:8? Eb5:8? | G5:8 Eb5:8? | . . . . | Eb5:4? Gb5:4? F5:4? Ab5:4?', v: 0.9 },
  bass: { n: 'Eb2:6 Bb2:2 G2:4 Eb2:4 | D2:6 F2:2 Bb2:4 D2:4 | Db2:6 Ab2:2 F2:4 Db2:4 | C2:6 Eb2:2 Ab2:4 Eb2:2 C2:2 | Cb2:6 Gb2:2 Eb2:4 Gb2:2 Cb2:2 | Bb1:6 Eb2:2 G2:4 Bb2:2 G2:2 | F2:6 C2:2 Bb1:4 Bb1:4 | Cb2:6 Gb2:2 Db2:6 Ab2:2', v: 1 },
  timpani: { n: 'Eb2:4 . . . | . . . Bb2:4? | . . . . | . . . . | . . . . | Bb2:4 . . Bb2:4? | . . Bb2:4? Bb2:2? Bb2:2? | . . Ab2:2? Ab2:2? Ab2:2 Ab2:2' },
  beat: { djembe: 'x.....o.x.....o.|x.....o.x..o....', shaker: '..o,..o,..o,..o,', low_conga: '....x.......x..,|....x.......x.oo|'.repeat(3) + '....x.......x..,|....x...o.o.xxxx', tambourine: '....o.......o...' } });

// ---- the garden's tune comes home to E flat, and the choir answers with the gate: Bb, C, Eb. Then only the harp, and round again
const D = 'Ebadd9 | Bb/D | Cm9 | Gm7 | Abmaj9 | Eb/G | Fm9 | Bb9sus4:8 Bb7:8';
s.part('D', { chords: D,
  tune: { n: 'G5:10! .:6 | .:8 G4:3 F4:1 Bb4:4 | . . . . | .:8 G4:3 F4:1 C5:4 | . . . . | .:8 G4:3 F4:1 Eb5:4 | . . . . | . . . .', v: 1.05, to: 0.95 },
  brass: { n: '(G3 Bb3 Eb4):12 .:4 | . . . . | . . . . | . . . . | . . . . | . . . . | . . . . | . . . .', v: 0.7 },
  bell: { n: 'Eb5:8 Bb4:8? | . . . . | . . . . | . . . . | . . . . | . . . . | . . Ab4:8? | . . . .', v: 0.9 },
  violins: { n: '.:4 Bb4:3 C5:1 D5:4 C5:3 Bb4:1 | F4:8 .:4 F4:2 Bb4:2 | D5:8 Eb5:3 D5:1 Bb4:4 | G4:8 .:6 D5:2 | Eb5:8 D5:3 C5:1 G4:4 | Bb4:8 .:4 G4:3 Ab4:1 | C5:4 Ab4:3 G4:1 C5:4 Bb4:3 Ab4:1 | F4:10 .:6', v: 1.04, to: 0.75 },
  pad: { ...comp(D, [H, H, H, H, H, H, H, HH].join('|'), { low: 'Eb3', high: 'Eb4', size: 3 }), v: 0.8, to: 0.6 },
  harp: { ...arp(D, '5 . 4 . 3 . 2 . 1 . 2 . 3 . 4 .', { every: 1, low: 'Bb2', high: 'Bb3', size: 3, gate: 2 }), v: 0.8 },
  celesta: { n: '. . . . | . . . . | .:8 G5:3? F5:1? D5:4? | . . . . | .:8 Bb5:3? G5:1? Eb5:4? | . . . . | . . . . | .:4 Bb4:3? C5:1? D5:4? F5:4?' },
  bass: { n: 'Eb2:6 Bb2:2 G2:4 Eb2:4 | D2:6 F2:2 Bb2:4 D2:4 | C2:6 G2:2 Eb2:4 C2:4 | G1:6 D2:2 G2:4 Bb2:4 | Ab2:6 Eb2:2 C2:4 Ab1:4 | G1:6 Eb2:2 Bb2:4 G2:4 | F2:10 C2:4 F2:2 | Bb1:8 F2:4 Bb1:2 D2:2', v: 0.95, to: 0.8 },
  timpani: { n: 'Eb2:4 . . . | . . . . | . . . . | . . . . | . . . . | . . . . | . . . . | . . . .' },
  beat: { djembe: 'x.....o.x.......|x.....o.x.......|x.....o.x.......|x.....o.x.......|o.......o.......|o.......o.......|................|................', shaker: '..o...o...o...o.|..o...o...o...o.|..o...o...o...o.|..o...o...o...o.|..,...,...,...,.|..,...,...,...,.|................|................', low_conga: '....o.......o...|....o.......o...|....o.......o...|....o.......o..,|....,...........|....,...........|................|................' } });
export default s.order('A A2 B C A3 D').done();
