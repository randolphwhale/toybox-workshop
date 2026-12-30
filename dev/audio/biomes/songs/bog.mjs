import { song, comp, arp } from '../kit.mjs';
// Scene: the old toad who runs the pond strolls round it at dusk, hands behind his back, and every small frog repeats what he says.
// Motif: a leap up and a sly chromatic slide back down (C, A Ab G), then two croaks and a drop (Eb Eb C). Each time he leaps a little further.
// The off-beats are swung, so quick triplets are written 1.33 + 0.67 + 2: the third one lands on the swung off-beat.
const SWING = 0.32;
const s = song({ name: 'The Toad in Charge', bpm: 84, swing: SWING, key: 'C minor blues', about: 'An old toad strolls round his pond at dusk to a lazy tuba, a low clarinet and somebody\'s kitchen. The small frogs repeat everything he says, not always correctly.' });
s.lane('tune', 'clarinet', { volume: 1.1, room: 0.2, pan: 0.05 })
  .lane('sax', 'sax', { volume: 0.88, room: 0.2, pan: -0.2 })
  .lane('guitar', 'electric_guitar', { volume: 0.9, room: 0.15, pan: 0.35, filter: 5000 })
  .lane('keys', 'epiano', { volume: 0.6, room: 0.2, pan: -0.3 })
  .lane('pizz', 'pizz', { volume: 1.2, room: 0.25, pan: -0.35 })
  .lane('bubbles', 'marimba', { volume: 0.95, room: 0.3, pan: 0.4, echo: 0.15 })
  .lane('frogs', 'rubber_duck', { volume: 0.95, room: 0.3, pan: -0.4 })
  .lane('jaw', 'jaw_harp', { volume: 0.95, room: 0.1, pan: 0.2 })
  .lane('bass', 'tuba', { volume: 0.8, room: 0.06 })
  .lane('pots', 'kitchen_drums', { volume: 0.7, room: 0.12, pan: 0.15 })
  .lane('croak', 'hand_drums', { volume: 1.05, room: 0.2, pan: -0.25 })
  .lane('kit', 'drum', { volume: 0.76, room: 0.08 });

const chop = (c, beat = '....x.......x.o.', o = {}) => ({ ...comp(c, beat, { low: 'Eb3', high: 'Bb4', size: 3, strum: 0.07, gate: 0.6, ...o }), v: 0.9 });
const bed = (c, beat = 'x---------------', o = {}) => ({ ...comp(c, beat, { low: 'Bb2', high: 'D4', size: 4, ...o }), v: 0.8 });
const GROOVE = { stockpot: 'x.....o.........|x.....o...o.....', spoons: 'o...x.,.o...x.o.', jar_pop: '..............o.|..........o.....' };

s.part('V', { chords: 'Cm6 | Cm6 F9',
  bass: 'C2!:4 .:2 C2:2 G1:4 A1:2 B1:2 | C2!:4 .:2 Eb2:2 F2:4 G2\':2 G1:2',
  jaw: '.:6 C3:2 .:4 C3!:4 | .:6 C3:2 .:4 F2:4',
  bubbles: '.:16 | .:12 [G4 A4 C5 Eb5]:2.6^0.7 .:1.4',
  pots: GROOVE, croak: { guiro: '........o.......|........x.......' },
  kit: { kick: 'x.....x...o.....|x.....x...o.....', snare: '....o.......o...|....o.......o.,.' } });

const A = 'Cm6 | Cm7/Bb | Am7b5 | Ab7 | F9 | D7b9 | G7:8 Db7:8 | Cm6';
s.part('A', { chords: A,
  tune: '.:2 C4:2 A4!:6 Ab4:2 G4:4 | .:4 Eb4\':2 Eb4!:2 C4:4 .:4 | .:2 C4:2 A4!:6 Ab4:2 G4:2 F4:2 | Gb4!:6 F4:2 Eb4:4 .:4 | .:2 C4:2 C5!:6 Bb4:2 A4:4 | .:2 C4:2 Eb5!:6 C5:2 F#4:4 | G4:2 F4:2 D4:4 Ab4!:2 F4:2 B3:4 | C4:6 .:10',
  guitar: chop(A),
  bass: 'C2!:4 .:2 C2:2 G1:4 C2:2 B1:2 | Bb1!:4 .:2 Bb1:2 G1:4 Bb1:4 | A1!:4 .:2 A1:2 Eb2:4 C2:2 A1:2 | Ab1!:4 .:2 Ab1:2 Eb2:4 Gb1:4 | F1!:4 .:2 F1:2 A1:4 C2:2 Eb2:2 | D2!:4 .:2 D2:2 F#2:4 A1:4 | G1!:4 B1:2 D2:2 Db2:4 F2:2 Db2:2 | C2!:4 .:2 G2\':2 F2:2 Eb2:2 C2:2 G1:2',
  jaw: '.:6 C3:2 .:8 | .:6 Bb2:2 .:4 Bb2!:4 | .:6 A2:2 .:8 | .:6 Ab2:2 .:4 Ab2!:4 | .:6 F2:2 .:8 | .:6 D2:2 .:8 | .:16 | .:6 C3:2 .:4 C3!:4',
  pots: { stockpot: 'x.....o.........|x.....o...o.....', spoons: 'o...x.,.o...x.o.', jar_pop: '................|............x.o.' },
  kit: { kick: 'x.....x...o.....|x.....x...o.....', snare: '....x.......x...|....x.......x.,.|....x.......x...|....x.......x.,.|....x.......x...|....x.......x.,.|....x.......x...|....x...o.x.o.x.' } });

const A2 = 'Cm6 | Cm7/Bb | Am7b5 | Ab7 | F9 | D7b9 | G7:8 Db7:8 | Cm6:8 C7b9:8';
s.vary('A2', 'A', { chords: A2,
  tune: '.:16 | .:12 G3\':2 G3\':2 | .:16 | .:10 C4:2 Eb4:4 | .:2 C4:2 C5!:4 D5:1.33 C5:0.67 Bb4:2 A4:4 | .:2 C4:2 Eb5!:4 D5:2 C5:2 A4:2 F#4:2 | G4:2 F4:2 D4:2 F4:2 Ab4!:4 B3:4 | C4:6 .:10',
  sax: '.:2 C4:2 A4!:6 Ab4:2 G4:4 | .:4 Eb4\':2 Eb4!:2 C4:4 .:4 | .:2 C4:2 A4!:4 Bb4:1.33 A4:0.67 Ab4:2 G4:2 F4:2 | Gb4!:6 F4:2 Eb4:4 .:4 | A3:2^0.6 .:2 Eb4:6^0.6 D4:2^0.6 C4:4^0.6 | .:4 A4:6^0.6 F#4:2^0.6 C4:4^0.6 | B3:8^0.6 F4:2^0.6 Db4:2^0.6 Ab3:4^0.6 | G3:6^0.6 .:10',
  frogs: '.:16 | .:12 Eb4\':2 C4\':2 | .:16 | .:16 | .:16 | .:16 | .:16 | .:12 E4\':2 C4\':2',
  bubbles: '.:16 | .:16 | .:16 | .:8 .:4 [Eb4 Gb4 Ab4 C5]:2.6 .:1.4 | .:16 | .:16 | .:16 | .:8 [G4 C5 Eb5 G5]:2.6 .:5.4',
  guitar: chop(A2, '....x...o...x.o.'),
  bass: 'C2!:4 .:2 C2:2 G1:4 C2:2 B1:2 | Bb1!:4 .:2 Bb1:2 G1:4 Bb1:4 | A1!:4 .:2 A1:2 Eb2:4 C2:2 A1:2 | Ab1!:4 .:2 Ab1:2 Eb2:4 Gb1:4 | F1!:4 .:2 F1:2 A1:4 C2:2 Eb2:2 | D2!:4 .:2 D2:2 F#2:4 A1:4 | G1!:4 B1:2 D2:2 Db2:4 F2:2 Db2:2 | C2!:4 .:4 C2:2 Bb1:2 G1:4',
  croak: { shaker: '..,.o...,.,.o...', guiro: '................|........o.......' },
  kit: { kick: 'x.....x...o.....|x.....x...o.....|x.....x...o.....|x.....x...o.....|x.....x...o.....|x.....x...o.....|x.......x.......|x.......x.......', snare: '....x.......x...|....x.......x.,.|....x.......x...|....x.......x.,.|....x.......x...|....x.......x.,.|....x.......x...|....x.....o.x.o.' } });

// The big one speaks. Everybody stops when he does; the small ones answer in the wrong key.
const C = 'Fm6 | Fm6 | Db7 | C7b9 | Fm6 | Ab7 | D7b9 | G7#5';
s.part('C', { chords: C,
  bass: { n: '.:2 F2:2 D3!:6 Db3:2 C3:4 | .:4 Ab2\':2 Ab2!:2 F2:4 .:4 | Db2!:4 .:12 | C2!:4 .:12 | .:2 F2:2 F3!:6 Eb3:2 D3:4 | .:2 Ab2:2 Eb3!:4 C3:2 Eb3:2 Gb2:4 | D2!:4 F#2:2 A2:2 C3:4 A2:2 F#2:2 | G2!:4 .:4 Eb2:2 D2:2 B1:2 G1:2', v: 1.2 },
  frogs: '.:16 | .:12 Ab4\':2 F4\':2 | .:2 Ab4:2 F5!:6 E5:2 Eb5:4 | .:4 E4\':2 E4!:2 C4:4 .:4 | .:16 | .:16 | .:16 | .:16',
  bubbles: '.:16 | .:16 | .:2 Ab3:2 F4!:6 E4:2 Eb4:4 | .:4 E4\':2 E4!:2 C4:4 [G4 Bb4 Db5 E5]:2.6 .:1.4 | .:16 | .:12 [Ab4 C5 Eb5 Gb5]:2.6 .:1.4 | .:16 | .:4 [G4 B4 Eb5 G5]:2.6 .:9.4',
  tune: '.:16 | .:16 | .:16 | .:16 | .:16 | .:16 | F#4!:4 A4:2 C5:2 Eb5:4 C5:2 A4:2 | B4:6 .:10',
  sax: '.:16 | .:16 | .:16 | .:16 | .:16 | .:16 | A3:4 C4:2 F#4:2 A4:4 F#4:2 C4:2 | Eb4:6 .:10',
  guitar: chop(C, 'x...............'),
  pizz: 'F3\':4 .:12 | F3\':4 .:12 | Db3\':4 .:4 Db3\':4 .:4 | C3\':4 .:4 C3\':4 .:4 | F3\':4 .:12 | Ab3\':4 .:12 | .:16 | .:16',
  pots: { spoons: '....o.......o.,.', stockpot: 'x...............', frying_pan: '................|................|................|..............x.', pot_lid: 'o...............' + '|................'.repeat(3) },
  croak: { guiro: '................|........x.......|................|........x.......' },
  kit: { kick: 'x...............|x...............|x.......x.......|x.......x.......|x...............|x...............|x...x...x...x...|x...............', snare: '................|................|....,.......,...|....,.......,...|................|................|....o.......o...|........o.o.x.x.' } });

// The moon comes out and he turns sentimental. The motif, legato, from the third of each chord.
const B = 'Abmaj7 | Db9 | Ebmaj7/G | C7b9 | Fm9 | Abm6 | Eb6:8 D7b9:8 | G7sus4:4 G7#5:12';
const SONG = 'Eb4:2 C5!:8 Bb4:2 G4:4 | Ab4:4 F4:2 Eb4:10 | .:2 Eb4:2 D5!:6 C5:2 Bb4:4 | .:2 Bb4:2 Db5:4 C5:2 Bb4:2 G4:4 | Ab4:6 G4:2 C5:8 | B4!:6 Ab4:2 F4:8 | G4:4 F4:2 Eb4:2 F#4:6 A4:2 | C5:4 Eb5!:4 D5:2 B4:2 G4:4';
s.part('B', { chords: B, sax: { n: SONG, v: 0.95, to: 1.1 },
  tune: { n: '.:16 | .:8 Ab3:2 C4:2 F4:4 | .:16 | .:12 E4:4 | F4:8 _:8 | Eb4:8 B3:8 | .:16 | .:16', v: 0.7 },
  keys: bed(B, 'x---------------|x---------------|x---------------|x---------------|x---------------|x---------------|x-------x-------|x---x-----------', { low: 'C3', high: 'Eb4' }),
  bubbles: { ...arp(B, '. 0 1 2 . 3 2 1', { every: 2, low: 'G3', high: 'G4' }), v: 0.55 },
  bass: 'Ab1:10 Eb2:4 Ab1:2 | Db2:10 Ab1:4 Db2:2 | G1:10 Bb1:4 G1:2 | C2:6 Db2:2 E2:4 G2:4 | F2:10 C2:4 F1:2 | Ab1:6 Eb2:2 B1:4 Eb2:4 | Eb2:8 D2:8 | G1:8 G1:4 B1:4',
  pots: { spoons: '..,.o.,.,.,.o.,.', jar_pop: '................|............o...' },
  kit: { kick: 'x.........o.....', rim: '........o.......' } });

const D = 'Cm6 | Cm7/Bb | Am7b5 | Ab7:8 G7b9:8';
s.part('D', { chords: D,
  pizz: '.:2 A4:2 C4!:4 .:2 C#4:2 D4:4 | .:4 Eb4\':2 Eb4!:2 G4:4 .:4 | .:2 A4:2 C4!:4 .:2 D4:2 Eb4:4 | Eb4:4 Gb4:2 Ab4:2 B4!:4 D5:2 F5!:2', // the motif upside down
  bass: { n: 'C2\':4 .:12 | Bb1\':4 .:12 | A1\':4 .:12 | Ab1:4 Eb2:4 G1:4 B1:4', v: 0.9, to: 1.05 },
  jaw: '.:16 | .:12 Bb2:4 | .:16 | .:16', frogs: '.:16 | .:12 Eb4\'?:2 C4\'?:2 | .:16 | .:16',
  pots: { jar_pop: '....o.......o...', glass: '..............,.', stockpot: '................|................|................|x.......x...x...' },
  kit: { rim: '....,.......,...', snare: '................|................|................|........o.o.x.xx' } });

s.vary('A3', 'A2', { chords: 'Cm6 | Cm7/Bb | Am7b5 | Ab7 | F9 | D7b9 | G7:8 Db7:8 | Cm6:8 Eb7:8',
  tune: '.:2 C4:2 A4!:4 Bb4:1.33 A4:0.67 Ab4:2 G4:4 | .:4 Eb4\':2 Eb4!:2 C4:4 .:4 | .:2 C4:2 A4!:6 Ab4:2 G4:2 F4:2 | Gb4!:4 Ab4:1.33 Gb4:0.67 F4:2 Eb4:4 .:4 | .:2 C4:2 C5!:6 Bb4:2 A4:4 | .:2 C4:2 F#5!:6 Eb5:2 C5:4 | B4:2 D5:2 B4:4 Ab4!:2 F4:2 B3:4 | C4:6 .:10',
  bass: 'C2!:4 Eb2:4 G2:4 Eb2:2 C2:2 | Bb1!:4 Eb2:4 G2:4 Bb1:4 | A1!:4 C2:4 Eb2:4 C2:2 A1:2 | Ab1!:4 C2:4 Eb2:4 Gb2:4 | F2!:4 Eb2:4 C2:4 A1:2 C#2:2 | D2!:4 F#2:4 A2:4 F#2:4 | G2!:4 D2:2 B1:2 Db2:4 Ab1:4 | C2!:4 .:4 Eb2:4 Db2:2 Bb1:2',
  kit: { kick: 'x.......x.....o.', snare: '....x.......x...|....x.......x.,.|....x.......x...|....x.......x.,.|....x.......x...|....x.......x.,.|....x.......x...|....x...x...o.x.', hat: ',.o.,.o.,.o.,.o.' },
  jaw: '.:6 C3:2 .:8 | .:6 Bb2:2 .:4 Bb2!:4 | .:6 A2:2 .:8 | .:6 Ab2:2 .:4 C3!:4 | .:6 F2:2 .:8 | .:6 D2:2 .:8 | .:16 | .:6 C3:2 .:8',
  frogs: '.:16 | .:12 Eb4\':2 C4\':2 | .:16 | .:16 | .:16 | .:16 | .:16 | .:12 Bb4\':2 G4\':2',
  sax: { n: '.:2 G3:2 Eb4:6 F4:2 Eb4:4 | .:4 G3\':2 G3!:2 Eb3:4 .:4 | .:2 G3:2 Eb4!:6 F4:2 Eb4:2 C4:2 | C4!:6 Ab3:2 Gb3:4 C4:2 Eb4:2 | .:2 A3:2 Eb4!:6 D4:2 C4:4 | .:2 A3:2 A4!:6 F#4:2 C4:4 | B3:4 G3:4 F4:2 Db4:2 Ab3:4 | G3:6 .:10', v: 0.8 },
  keys: bed('Cm6 | Cm7/Bb | Am7b5 | Ab7 | F9 | D7b9 | G7:8 Db7:8 | Cm6:8 Eb7:8', '................|................|................|........x-------|x-----x---------|x-----x---------|x-------x-------|x-------x-------'),
  pizz: '.:16 | .:8 .:2 G4\':2 Bb4\':2 G4\':2 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16' });

const O = 'Abmaj7 | Db9 | Ebmaj7/G | C7b9 | D7b9 | G7#5';
s.part('O', { chords: O,
  tune: 'Eb4:2 C5!:8 Bb4:2 G4:4 | Ab4:4 F4:2 Eb4:10 | .:2 Eb4:2 D5!:6 C5:2 Bb4:4 | .:2 Bb4:2 Db5:4 C5:2 Bb4:2 G4:4 | F#4:4 A4:2 C5:2 Eb5!:4 C5:2 A4:2 | B4:6 .:10',
  sax: { n: 'C4:2 Eb4:8 D4:2 C4:4 | F4:4 Db4:2 B3:10 | .:2 Bb3:2 G4:6 G4:2 G4:4 | .:2 E4:2 G4:4 E4:2 Db4:2 E4:4 | C4:4 F#4:2 A4:2 C5:4 A4:2 F#4:2 | Eb4:6 .:10', v: 0.7 },
  keys: bed(O, 'x-----x---------'), bubbles: '.:16 | .:12 [F4 Ab4 B4 Eb5]:2.6 .:1.4 | .:16 | .:12 [G4 Bb4 C#5 E5]:2.6 .:1.4 | .:16 | .:8 [G4 B4 Eb5 G5]:2.6 .:5.4', frogs: '.:16 | .:16 | .:16 | .:16 | .:16 | .:12 G4\':2 Eb4\':2', guitar: chop(O, '....x...o...x.o.'),
  bass: 'Ab1!:4 .:2 Ab1:2 Eb2:4 C2:2 Ab1:2 | Db2!:4 .:2 Db2:2 Ab1:4 Db2:4 | G1!:4 .:2 G1:2 Bb1:4 Eb2:2 G1:2 | C2!:4 .:2 C2:2 E2:4 C2:4 | D2!:4 .:2 D2:2 F#2:4 A2:4 | G2!:4 .:4 Eb2:2 D2:2 B1:2 G1:2',
  pots: GROOVE, croak: { shaker: '..,.o...,.,.o...' },
  kit: { kick: 'x.....x...o.....', snare: '....x.......x.,.|....x.......x.,.|....x.......x.,.|....x.......x.,.|....x.......x.,.|....x...o.x.x.o.', hat: ',.o.,.o.,.o.,.o.' } });

const out = s.order('V A A2 C B D A3 O').done();
// Lengths follow the swing: a note that ends on an off-beat waits for it, and one that starts there does not run over the next.
const warp = (x) => x + (Math.abs((x % 4) - 2) < 0.02 ? SWING * 2 : 0);
out.score.tracks.forEach((t, i) => { if (['pots', 'croak', 'kit'].includes(out.meta.ids[i])) return;
  for (const n of t.notes) { const a = n.step + n.delay, end = a + n.length; if (Math.abs(end - Math.round(end)) < 0.02) n.length = Math.round((warp(end) - a - (n.step % 4 === 2 ? SWING * 2 : 0)) * 100) / 100; } });
// Nobody hurries here: the sax hangs furthest behind the beat, the tuba and the drums hold it.
const LAZY = { tune: 0.07, sax: 0.14, guitar: 0.1, frogs: 0.12, keys: 0.06 };
out.score.tracks.forEach((t, i) => { const d = LAZY[out.meta.ids[i]] || 0; for (const n of t.notes) n.delay = Math.round(Math.min(0.95, n.delay + d) * 1000) / 1000; });
export default out;
