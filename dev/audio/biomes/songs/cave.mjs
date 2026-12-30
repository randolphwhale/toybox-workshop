// Cave. The motif is a drop that falls twice, steps up and sinks (B B C# G#), always after a rest. The Music Room's echo comes back
// after three sixteenths, so it repeats the drops inside the motif's own held note, and each bar ends in air for it.
import { song, comp, chordLine, voicings } from '../kit.mjs';
const s = song({ name: 'Lantern Below', bpm: 92, key: 'B dorian', about: 'A walker goes down with a small lantern. The dark answers, a crack lets in daylight, and a hall of crystals lights up.' });
s.lane('tune', 'kalimba', { volume: 1.5, pan: 0, room: 0.22, echo: 0.34 })
  .lane('far', 'ney', { volume: 1, pan: -0.22, room: 0.34, echo: 0.12 })
  .lane('vibes', 'vibes', { volume: 0.6, pan: 0.34, room: 0.25 })
  .lane('low', 'marimba', { volume: 0.74, pan: -0.32, room: 0.12 })
  .lane('drip', 'celesta', { volume: 0.85, pan: 0.42, room: 0.32, echo: 0.4 })
  .lane('glass', 'wine_glasses', { volume: 0.55, pan: -0.15, room: 0.35 })
  .lane('strings', 'strings', { volume: 0.6, pan: 0.18, room: 0.3 })
  .lane('bass', 'upright', { volume: 0.65 })
  .lane('hands', 'hand_drums', { volume: 0.66, pan: 0.06, room: 0.08 });

// broken chords: one character a sixteenth, a digit picks a chord tone from below, '.' rests; big accents on the first of a bar
const riff = (chords, text, { low, high, size = 4, long = 2 }) => {
  const line = voicings(chordLine(chords), { low, high, size }), t = text.replace(/[\s|]/g, ''), all = line.at(-1).at + line.at(-1).len, notes = [];
  for (let i = 0; i < all; i++) { const c = t[i % t.length]; if (c === '.') continue; const V = line.find((x) => i >= x.at && i < x.at + x.len).voicing; notes.push({ at: i, pitch: V[+c % V.length] + 12 * Math.floor(+c / V.length), length: long, velocity: i % 16 === 0 ? 1 : i % 8 === 0 ? 0.88 : 0.72 }); }
  return { made: { bars: all / 16, notes } };
};
const LOW = { low: 'B2', high: 'E4', size: 4 }, WALK = '0.2...1.3.2..1.. | 0.2...1.3..1.2..';   // leaves the drops' place free

const V = 'Bm6 | E9/B', STEP = '..........x----- | x-........x---..';
const walk = { djembe: 'x.....o.x.......', low_conga: '......o.......oo|......o...o...o.', conga_slap: '....o.......x...', shaker: 'o.,.o.,.o.,.o.,,' };
s.part('I', { chords: V, drip: { n: '.:4 B5:1 B5:1 G#5:2 .:8 | .:4 B5:1 B5:1 G#5:2 F#5:4 .:4', v: 1.4 }, vibes: comp(V, STEP, { low: 'F#3', high: 'B4', size: 3 }), low: riff(V, WALK, LOW), bass: 'B1:6 F#2:2 B1:4 .:2 A1:2 | B1:6 F#2:2 B2:4 F#2:4', hands: walk });

const A = 'Bm6 | Bm7/A | E9/G# | Gmaj9 | F#m7 | Em9 | Cmaj7#11 C#m7b5 | F#7sus4 F#7b9';
const bassA = 'B1:6 F#2:2 B1:4 .:2 B1:2 | A1:6 F#2:2 A2:4 F#2:2 A1:2 | G#1:6 E2:2 B2:4 .:2 G#1:2 | G1:6 D2:2 G2:4 D2:2 G1:2 | F#1:6 C#2:2 F#2:4 .:2 F#1:2 | E1:6 B1:2 E2:4 B1:4 | C2:6 G2:2 C#2:6 G2:2 | F#2:6 C#2:2 F#1:4 A#1:4';
const STAB = `${STEP} | ${STEP} | ${STEP} | x-----..x-----.. | x-----..x-----..`;
// the last turn of the motif, in bar 7, has G where the first had G#
s.part('A', { chords: A, tune: { n: '.:4 B4:1 B4:1 C#5:2 G#4!:5 .:3 | .:4 B4:1 B4:1 C#5:2 F#5!:4 E5:2 C#5:2 | D5:6 .:6 B4:2 D5:2 | C#5!:6 B4:2 A4:4 .:4 | .:4 E5:1 E5:1 F#5:2 C#5!:5 .:3 | .:4 E5:1 E5:1 F#5:2 G5!:4 F#5:2 D5:2 | E5:6 .:2 B4:1 B4:1 C#5:2 G4!:4 | .:2 F#4:2 B4:4 A#4:5 .:3', v: 1.25 },
  low: riff(A, WALK, LOW), vibes: { ...comp(A, STAB, { low: 'F#3', high: 'B4', size: 3 }), v: 1.05 }, bass: bassA,
  hands: { ...walk, bongo: '................|................|................|............o.oo|................|................|................|........o.o.xx.x' } });
// second time: the beat thins out and the two talk. The flute finishes the kalimba's phrases, then sings the second half alone
s.vary('A2', 'A', {
  tune: { n: '.:4 B4:1 B4:1 C#5:2 G#4!:4 .:4 | .:4 B4:1 B4:1 C#5:2 F#5!:4 .:4 | .:8 E5:1 E5:1 D5:2 B4:4 | .:12 F#4:2 A4:2 | .:12 A4:1 A4:1 B4:2 | E4:4 .:12 | .:8 B4:1 B4:1 C#5:2 G4!:4 | .:2 F#4:2 B4:4 A#4:4 .:4', v: 1.22 },
  far: { n: '.:12 E5:1 E5:1 F#5:2 | C#5:3 .:9 B4:1 B4:1 C#5:2 | D5!:7 .:9 | C#5!:6 B4:2 A4:4 .:4 | .:4 E5:1 E5:1 F#5:2 C#5!:4 .:4 | .:4 E5:1 E5:1 F#5:2 G5!:4 F#5:2 D5:2 | E5:7 .:9 | .:10 C#5:2 D5:2 E5:2', v: 1.12, late: 0.08 },
  low: riff(A, '0.....1...2..... | 0.....2.....1... | 0.....1...2..... | 0.....2.....1... | ' + WALK + '|' + WALK, LOW),
  drip: '.:16 | .:16 | .:16 | .:8 A5:1 A5:1 F#5:2 .:4 | .:16 | .:16 | .:16 | .:16',
  hands: { djembe: 'x...............|x.........o.....|x...............|x.........o.....|x.....o.x.......|x.....o.x.o.....|x.....o.x.......|x.....o.x.o.....', low_conga: '..........o.....|..............oo|..........o.....|..........o...oo|......o.......oo|......o...o...o.|......o.......oo|......o...o.....',
    claves: '....,,......,...|....,,..........|....,,......,...|................|................|................|................|................', conga_slap: '................|................|................|............o...|....o.......x...|....o.......x...|....o.......x...|....o...........', shaker: '................|................|................|........o.,.o.,.|o.,.o.,.o.,.o.,,|o.,.o.,.o.,.o.,,|o.,.o.,.o.,.o.,,|o.,.o.,.........', bongo: '................|................|................|................|................|................|................|........o.o.xx.x' } });

const B = 'Gmaj9 | A/G | F#m7 | B7sus4 B7 | Em9 | Gm6 | Dmaj9 | Am9 D13';
const farB = 'F#5:9 E5:1 D5:2 .:2 D5?:2 | E5:4 C#5:2 A4:8 .:2 | .:2 A4:2 C#5:2 F#5:4 E5!:6 | _:6 F#5:2 D#5:6 .:2 | G5:9 F#5:1 E5:2 .:2 E5?:2 | E5:2 G5:4 Bb5!:4 A5:6 | F#5:6 E5:2 A4:6 .:2 | .:2 A4:2 B4:2 C5:2 E5:6 .:2';
const bassB = 'G1:8 D2:4 G2:4 | G1:8 A2:4 G2:4 | F#1:8 C#2:4 F#2:4 | B1:8 A2:4 B1:4 | E2:8 B1:4 E2:4 | G2:8 D2:4 Bb1:4 | D2:8 A1:4 D2:4 | A1:8 D2:4 F#2:4';
s.part('B', { chords: B, far: { n: farB, v: 1.12 }, tune: { n: '.:16 | .:8 E5:1 E5:1 F#5:2 C#5:4 | .:16 | .:16 | .:16 | .:16 | .:8 D5:1 D5:1 E5:2 A4:4 | .:16', v: 0.75 },
  vibes: { ...comp(B, 'x-----....x---.. | x-----....x---.. | x-----....x---.. | x-----..x---x--- | x-----....x---.. | x-----....x---.. | x-----....x---.. | x-----..x---x---', { low: 'A3', high: 'C#5', size: 4, strum: 0.12 }), v: 0.75 }, low: { ...riff(B, '..1...2...1...3.', LOW) }, bass: bassB,
  hands: { djembe: 'x.........o.....', shaker: 'x.o.x.o.x.o.x.o,', tambourine: '........o.......', low_conga: '..............o.' } });

const C = 'Gmaj9 | Gmaj9 | Ebmaj9 | Ebmaj9 | Bmaj9 | G#m9 | Cmaj7#11 | F#7sus4 F#7b9';
s.part('C', { chords: C, tune: { n: 'D5:2 D5:2 E5:4 B4!:8 | .:16 | Bb4:2 Bb4:2 C5:4 G4!:8 | .:12 Bb4:2 D5:2 | F#5:2 F#5:2 G#5:4 D#5!:8 | .:4 F#5:2 F#5:2 A#5!:8 | G5:4 F#5:4 E5:4 B4:4 | C#5:4 B4:4 A#4:4 .:4', v: 1.2 },
  drip: { ...riff(C, '................|..0.1.2.4...3...', { low: 'E4', high: 'E5', size: 4, long: 3 }), v: 0.8 },
  glass: { n: '.:8 B4:8 | _:14 .:2 | .:8 G4:8 | _:14 .:2 | .:8 D#5:8 | _:8 A#4:8 | B4:16 | B4:8 A#4:8', v: 0.8, to: 1.1 },
  vibes: { ...comp(C, 'x---------------|x---------------|x---------------|x---------------|x---------------|x---------------|x-------x-------|x-------x-------', { low: 'F#3', high: 'B4', size: 4, strum: 0.3 }), v: 0.8 },
  bass: { n: 'G1:14 .:2 | D2:12 .:4 | Eb2:14 .:2 | Bb1:12 .:4 | B1:14 .:2 | G#1:12 G#2:4 | C2:8 G2:4 C2:4 | F#2:6 C#2:2 F#1:4 A#1:4', v: 0.85 },
  hands: { claves: '................|......,.........|................|..........,..,..|................|................|................|................', shaker: '................|................|................|................|................|............,.,.|o...o...o.,.o.,.|o.,.o.,.o,o,oooo', djembe: '................|................|................|................|................|................|o.......o.......|x.....o.x...o...', bongo: '................|................|................|................|................|................|................|......o...o.o.xx' } });

// third time: in two parts, the drops come twice as often and the third call leaps up to the top instead of sinking
const full = { djembe: 'X.....o.x.o.....', low_conga: '..o...o...o...oo', conga_slap: '....x..o....x...', shaker: 'x.o,x.o,x.o,x.oo', bongo: '................|..........o.o...|................|............o.oo|................|..........o.o...|................|....o.o.o.xxX.x.' };
s.vary('A3', 'A', {
  tune: { n: '.:4 (B4 F#4):1 (B4 F#4):1 (C#5 F#4):2 (G#4 D4)!:4 B4:1 B4:1 C#5:2 | (F#5 D5)!:6 .:2 E5:1 E5:1 F#5:2 (C#5 A4):4 | .:4 (D5 B4):1 (D5 B4):1 (E5 B4):2 (B5 G#5)!:5 .:3 | (A5 D5):4 F#5:2 D5:2 A4:4 .:4 | .:4 (E5 C#5):1 (E5 C#5):1 (F#5 C#5):2 (C#5 A4)!:5 .:3 | .:4 (E5 B4):1 (E5 B4):1 (F#5 B4):2 (G5 D5)!:4 F#5:2 D5:2 | (E5 B4):6 .:2 B4:1 B4:1 C#5:2 (G4 E4)!:4 | .:2 F#4:2 (B4 F#4):4 A#4:4 B4:2 C#5:2', v: 1.15 },
  far: { n: '.:16 | .:16 | .:16 | .:12 E5:1 E5:1 F#5:2 | C#5:3 .:9 B4:1 B4:1 C#5:2 | E5:3 .:13 | .:16 | .:10 C#5:2 D5:2 E5:2', v: 1.05, late: 0.08 },
  bass: 'B1:6 D2:2 F#2:4 B2:2 F#2:2 | A1:6 C#2:2 F#2:4 A2:2 F#2:2 | G#1:6 B1:2 E2:4 G#2:2 E2:2 | G1:6 B1:2 D2:4 G2:2 D2:2 | F#1:6 A1:2 C#2:4 F#2:2 C#2:2 | E1:6 G1:2 B1:4 E2:2 D2:2 | C2:6 G2:2 C#2:6 G2:2 | F#2:6 C#2:2 E2:4 F#2:4',
  low: riff(A, '0.2...1.3.2.1.2. | 0.2...1.3..1.23.', LOW), vibes: { ...comp(A, '..........x---x- | x-....x---x---.. | ..........x---x- | x-....x---x---.. | ..........x---x- | x-....x---x---.. | x-----..x---x--- | x-----..x---x---', { low: 'F#3', high: 'B4', size: 3 }), v: 1.05 },
  strings: { n: 'D4:16 | _:16 | B3:16 | B3:8 A3:8 | A3:8 C#4:8 | B3:8 D4:8 | E4:8 B3:8 | B3:8 A#3:8', v: 0.7, to: 1.05 }, hands: full });

const B2 = 'Gmaj9 | A/G | F#m7 | B7sus4 B7 | Em9 | Gm6 | Dmaj9 C#m7b5 | F#7sus4 F#7b9', last = farB.replace(/\|[^|]*\|[^|]*$/, '| F#5:6 E5:2 B4:6 .:2 | .:2 C#5:2 B4:4 A#4:6 .:2');
// the last round of the daylight tune gets small turns in the flute while the kalimba stays plain
s.vary('B2', 'B', { chords: B2, far: { n: last.replace('F#5:9', 'F#5:8 [G5 F#5]:1').replace('G5:9', 'G5:8 [A5 G5]:1').replace('Bb5!:4', '[A5 Bb5]!:1 Bb5!:3'), v: 1.12 }, tune: { n: last, oct: -1, v: 0.8 },
  strings: { n: '(B3 F#4):16 | (C#4 E4):16 | (C#4 A4):16 | (A3 E4):8 (A3 D#4):8 | (B3 G4):16 | (Bb3 G4):16 | (A3 F#4):8 (B3 G4):8 | (B3 F#4):8 (A#3 E4):8', v: 0.8, to: 1.05 },
  vibes: { ...comp(B2, 'x-----x---x----- | x-----x---x----- | x-----x---x----- | x-----x-x---x--- | x-----x---x----- | x-----x---x----- | x-----x-x---x--- | x-----x-x---x---', { low: 'A3', high: 'C#5', size: 4, strum: 0.12 }), v: 0.75 }, low: riff(B2, WALK, LOW),
  bass: 'G1:6 D2:2 G2:4 D2:2 G1:2 | G1:6 E2:2 A2:4 G2:4 | F#1:6 C#2:2 F#2:4 C#2:4 | B1:6 F#2:2 B1:4 D#2:4 | E2:6 B1:2 E2:4 F#2:4 | G2:6 D2:2 G2:4 Bb1:4 | D2:6 A1:2 C#2:4 G2:4 | F#2:6 C#2:2 F#1:4 A#1:4',
  hands: { ...full, tambourine: '....o.......o...', bongo: '................|..........o.o...|................|............o.oo|................|..........o.o...|................|................' } });

const T = 'Bm6 | E9/B | Gmaj9 | F#7sus4 F#7b9';
s.part('T', { chords: T, drip: { n: '.:4 B5:1 B5:1 G#5:2 .:8 | .:4 B5:1 B5:1 G#5:2 F#5:4 .:4 | .:4 A5:1 A5:1 F#5:2 D5:4 .:4 | .:4 E5:1 E5:1 C#5:2 A#4:4 .:4', v: 1.4 }, vibes: comp(T, STEP + ' | ..........x----- | x-----..x-----..', { low: 'F#3', high: 'B4', size: 3 }), low: riff(T, WALK, LOW), bass: 'B1:6 F#2:2 B1:4 .:2 A1:2 | B1:6 F#2:2 B2:4 F#2:4 | G1:6 D2:2 G2:4 D2:2 G1:2 | F#2:6 C#2:2 F#1:4 A#1:4', hands: walk });
export default s.order('I A A2 B C A3 B2 T').done();
