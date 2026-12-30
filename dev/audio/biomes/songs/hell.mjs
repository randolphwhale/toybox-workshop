// Hell: a band of devils on the night shift. The hook is a quick turn on one note, a jump up, and a drop of a tritone: "diddle-a DAH, hah".
// It comes back as slow choir notes in B, as a tiptoe on the piano in C, and with two guitars at the end.
import { song, comp } from '../kit.mjs';
// Shuffle triplets. [B4 C5 B4]:4 would put its last note on the step that swing delays as well, so it is written as beat, a third later, swung eighth.
const T = (t) => t.replace(/\[(\S+) (\S+) (\S+)\]:4/g, '$1:1 $2:1>0.333 $3:2');
const men = (t) => t.replace(/([A-G][#b]?)(\d)/g, (m, n, o) => `(${n}${o} ${n}${o - 1})`); // a choir line with the men an octave below
const H = 'x.o.x.o.x.o.x.o.', S = '....x.......x...', K = 'x.....x...x.....', O = '................';

const s = song({ name: 'Devils on the Night Shift', bpm: 152, swing: 0.33, key: 'E minor', about: 'A grinning devil band stokes the furnaces and swings its chains in time. A heavy shuffle with a cackling guitar and a choir that is having far too much fun.' });
s.lane('tune', 'electric_guitar', { volume: 1.15, room: 0.18, pan: 0.05 })
  .lane('twin', 'electric_guitar', { volume: 0.85, room: 0.18, pan: -0.35 })
  .lane('power', 'power', { volume: 0.95, room: 0.08, pan: -0.15 })
  .lane('bass', 'electric_bass', { volume: 0.85 })
  .lane('organ', 'organ', { volume: 0.8, room: 0.2, pan: 0.3 })
  .lane('choir', 'choir', { volume: 0.75, room: 0.32, pan: -0.1 })
  .lane('brass', 'brass', { volume: 0.7, room: 0.2, pan: -0.25 })
  .lane('piano', 'piano', { volume: 1, room: 0.18, pan: 0.2 })
  .lane('timp', 'timpani', { volume: 0.8, room: 0.22, pan: 0.12 })
  .lane('kit', 'drum', { volume: 0.66, room: 0.05 })
  .lane('chains', 'kitchen_drums', { volume: 0.7, room: 0.25, pan: 0.4 });

// A: the hook. Guitar, riff and bass fall into the tritone together
const A = 'Em:6 Bb:6 G:2 F:2 | Em:6 G:6 F:4 | C:8 F:8 | B7 | Em:6 Bb:6 G:2 F:2 | Am:6 Eb:10 | C7:8 F7:4 B7:4 | Em:6 F:2 Em:8';
const riff = "E2:2' .:2 E2:2' Bb2:4 .:2 G2:2' F2:2 | E2:2' .:2 E2:2' G2:4 .:2 F2:4 | C3:2' .:2 C3:2' .:2 F2:2' .:2 F2:2' .:2 | B2:6 F#2:2 B2:2' .:6 | E2:2' .:2 E2:2' Bb2:4 .:2 G2:2' F2:2 | A2:2' .:2 A2:2' Eb3:4 .:2 Eb3:2' Db3:2 | C3:2' .:2 C3:2' .:2 F2:4 B2:4 | E2:2' .:4 F2:2 E2:2' .:6";
const low = "E1:4' E1:2 Bb1:4 Bb1:2' G1:2 F1:2 | E1:4' E1:2 G1:4 G1:2' F1:4 | C2:4' G1:4' F1:4' A1:4' | B1:4 A1:4 G1:4 F#1:4 | E1:4' E1:2 Bb1:4 Bb1:2' G1:2 F1:2 | A1:4' A1:2 Eb2:4 Eb2:2' Eb2:2 Db2:2 | C2:4 E2:4 F2:4 B1:4 | E1:2' .:4 F1:2 E1:4' B1:4";
const chop = '..x...x...x...x.', hook = "E5:6! Bb4:6 [B4 C5 B4]:4 | E5:6! G5:6 [F5 E5 D5]:4 | C5:2' .:2 C5:2 B4:2 A4:2' .:2 G4:2 F4:2";
const up = "E5:6! Bb4:6 [E5 F5 E5]:4 | A5:6! Eb5:6 [Eb5 D5 Db5]:4 | C5:2' .:2 C5:2 Bb4:2 A4:2' .:2 A4:2 F#4:2";
s.part('A', {
  chords: A, power: riff, bass: low,
  tune: T(`${hook} | F#4:6 D#4:2 .:4 [B4 C5 B4]:4 | ${up} | E4:2'! .:4 F4:2 E4:2'! .:6`),
  organ: { ...comp(A, `${chop} | ${chop} | ${chop} | x-----x-x....... | ${chop} | ${chop} | ${chop} | x.....x-x.......`, { low: 'C3', high: 'C4', size: 3, gate: 0.6 }), v: 0.85, late: 0.06 },
  choir: ".:16 | .:16 | .:16 | .:8 (B3 D#4 A4):2'! .:2 (B3 D#4 A4):2'? .:2 | .:16 | .:16 | .:16 | .:8 (B3 E4 G4):2'! .:6",
  brass: T('.:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:16 | .:12 [B3 C4 B3]:4'),
  timp: '.:16 | .:16 | .:16 | B2:2 .:6 F#2:2 .:6 | .:16 | .:16 | .:16 | E2:2 .:4 F2:2 E2:2 .:6',
  kit: { kick: `${K} | ${K} | x...x...x...x... | x.....x.x....... | ${K} | ${K} | x...x...x...x... | x.....x.x.......`, snare: `${S} | ${S} | ${S} | ....x.......x.o. | ${S} | ${S} | ${S} | ....x.....o.x...`,
    hat: `${H} | ${H} | ${H} | x.o.x.o.x.......`, crash: `x............... | ${O} | ${O} | ${O} | ${O} | ${O} | ${O} | ${O}`, tom: `${O} | ${O} | ${O} | ${O} | ${O} | ${O} | ${O} | ............x.x.` },
  chains: { frying_pan: '............x... | ............x...', spoons: `${O} | ........o.x.....` },
});

// A2: the brass growls the tune an octave down, the guitar cackles in its gaps, then takes it back
const A2 = 'Em:6 Bb:6 G:2 F:2 | Em:6 G:6 F:4 | C:8 F:8 | B7 | Em:6 Bb:6 G:2 F:2 | Am:6 Eb:10 | C7:8 F7:4 B7:4 | Em:6 F:2 Em:2 D7:6';
s.vary('A2', 'A', {
  chords: A2, power: riff.replace(/E2:2' \.:6$/, "E2:2' .:2 D3:4"), bass: low.replace(/E1:4' B1:4$/, "E1:2' .:2 D2:2 F#1:2"),
  brass: { n: T(`E4:6! Bb3:6 [B3 C4 B3]:4 | E4:6! G4:6 [F4 E4 D4]:4 | C4:2' .:2 C4:2 B3:2 A3:2' .:2 G3:2 F3:2 | F#3:8 .:8 | .:8 (G3 Bb3 E4):2' .:6 | .:8 (Bb3 Eb4 G4):2' .:6 | (Bb3 E4):4' (Bb3 E4):4' (A3 Eb4):4' (A3 D#4):4' | (G3 B3 E4):2' .:4 (A3 C4 F4):2 (G3 B3 E4):2' .:6`), v: 1.15 },
  tune: T(`.:8 [Bb5 G5 E5]:4 .:4 | .:8 [B5 G5 D5]:4 .:4 | .:16 | .:4 [F#4 A4 B4]:4 D#5:4' [B4 C5 B4]:4 | E5:4! D5:2' Bb4:6 [E5 F5 E5]:4 | A5:4! G5:2' Eb5:6 [Eb5 D5 Db5]:4 | C5:4' [C5 D5 C5]:4 A4:4' [A4 G4 F#4]:4 | E4:2'! .:4 F4:2 E4:2'! .:6`),
  organ: { ...comp(A2, 'x-----x-----x-x- | x-----x-----x--- | x-------x------- | x-----------.... | x-----x-----x-x- | x-----x--------- | x-------x---x--- | x.....x-x.......', { low: 'C3', high: 'C4', size: 3 }), v: 0.45, late: 0.06 },
  choir: "(B3 E4 G4):6? (Bb3 D4 F4):6? .:4 | (B3 E4 G4):6? (B3 D4 G4):6? .:4 | .:16 | .:8 (B3 D#4 A4):2'! .:2 (B3 D#4 A4):2'? .:2 | .:6 (Bb3 D4 F4):6 .:4 | .:6 (Bb3 Eb4 G4):10 | .:16 | .:8 (B3 E4 G4):2' .:2 (A3 D4):2 (C4 F#4):2",
  timp: "E2:4 .:2 Bb2:4 .:6 | E2:4 .:2 G2:4 .:6 | C3:4 .:4 F2:4 .:4 | B2:4 .:4 F#2:2 .:6 | E2:4 .:2 Bb2:4 .:6 | A2:4 .:2 Eb2:4 .:6 | C3:4 .:4 F2:4 B2:4 | E2:2 .:4 F2:2 E2:2 .:2 D2:2 D2:2",
  kit: { kick: `${K} | ${K} | x...x...x...x... | x.....x.x....... | ${K} | ${K} | x...x...x...x... | x.....x.x.......`, snare: `${S} | ....x.......x.o. | ${S} | ....x.....o.x.o. | ${S} | ${S} | ${S} | ....x.....x.x.x.`,
    hat: `x...x...x...x... | x...x...x...x... | ${H} | x.o.x.o.x.......`, ohat: `..o...o...o...o. | ..o...o...o...o. | ${O} | ${O} | ..o...o...o...o. | ..o...o...o...o. | ${O} | ${O}`, crash: `x............... | ${O} | ${O} | ${O} | ${O} | ${O} | ${O} | ${O}`, tom: `${O} | ${O} | ${O} | ............x.x. | ${O} | ${O} | ${O} | ............x.x.` },
});

// B: half as fast, in G minor. The choir sings the turn in slow notes while the bass goes down the stairs, G F# F E Eb D C B
const Bh = 'Gm | D/F# | Gm/F | C/E', choirUp = 'D4:6 Eb4:2 D4:4 G4:4 | A4:10 G4:2 F#4:4 | Bb4:6 C5:2 Bb4:4 D5:4 | E5:8 C5:2 D5:2 E5:4', choirDown = 'G5:6! F5:2 Eb5:4 Bb4:4 | F#5:6! Eb5:2 D5:4 A4:4';
const half = { kick: 'x.........x..... | x.....x...x.....', snare: '........x....... | ........x.....o.', hat: 'x...x.o.x...x.o.' };
s.part('B', {
  chords: Bh + ' | Eb | D7 | C7 | Bm7b5:8 E7:8',
  choir: { n: men(`${choirUp} | ${choirDown} | E5:4 D5:2 C5:2 Bb4:4 C5:4 | D5:6 B4:2 G#4:6 .:2`), v: 0.85, to: 1.05 },
  power: 'G2:16 | D3:16 | Bb2:16 | C3:16 | Eb3:16 | D3:16 | C3:16 | B2:8 E2:8',
  bass: "G1:10 G1:2 A1:2 G1:2 | F#1:10 F#1:2 A1:2 F#1:2 | F1:10 F1:2 G1:2 F1:2 | E1:10 G1:2 C2:2 D2:2 | Eb2:10 Eb2:2 Bb1:2 Eb2:2 | D2:10 D2:2 A1:2 D2:2 | C2:10 C2:2 Bb1:2 C2:2 | B1:8 E1:4 G#1:4",
  organ: { ...comp(Bh + ' | Eb | D7 | C7 | Bm7b5:8 E7:8', '..x.x...x...x.x.', { low: 'F#3', high: 'F#4', size: 3, gate: 0.7 }), v: 0.65, late: 0.06 },
  timp: 'G2:4 .:12 | .:12 F#2:2 F#2:2 | F2:4 .:12 | .:12 C3:2 C3:2 | Eb2:4 .:12 | D2:4 .:8 D2:2 D2:2 | C3:4 .:12 | B2:4 .:4 E2:2? E2:2? E2:2 E2:2!',
  kit: { ...half, kick: 'x.........x..... | x.....x...x..... | x.........x..... | x.....x...x..... | x.........x..... | x.....x...x..... | x.........x..... | x.......x.......', snare: '........x....... | ........x.....o. | ........x....... | ........x.....o. | ........x....... | ........x.....o. | ........x....... | ........x...x.x.', crash: `x............... | ${O} | ${O} | ${O} | x............... | ${O} | ${O} | ${O}` },
  chains: { frying_pan: '........x.......', spoons: '....o.o.....o.o.', pot_lid: `x............... | ${O}` },
});

// C: the drums stop. On tiptoe: the band hits once, the piano sneaks on with the hook
const C = 'Am | Am | Dm | Dm | F7 | E7 | F:8 F#dim7:8 | C/G:8 E7/G#:8';
s.part('C', {
  chords: C,
  piano: { n: T("(A3 E4):2' .:2 [E4 F4 E4]:4 A4:2' .:2 Eb4:4 | .:4 [E4 F4 E4]:4 A4:2' C5:2 B4:2' A4:2 | .:4 [A4 Bb4 A4]:4 D5:2' .:2 Ab4:4 | .:4 [A4 Bb4 A4]:4 D5:2' F5:2 E5:2' D5:2 | Eb5:2' .:2 C5:2 A4:2 F4:2' .:6 | D5:2' .:2 B4:2 G#4:2 E4:2' .:6 | [C5 D5 C5]:4 A4:4' [C5 D5 C5]:4 Eb5:4' | [E5 F5 E5]:4 C5:4' [E5 F5 E5]:4 G#5:4'"), v: 0.85, to: 1.15 },
  power: "A2:2'! .:14 | .:16 | D3:2'! .:14 | .:16 | .:16 | .:16 | .:16 | .:16",
  bass: "A1:2' .:14 | .:12 A1:2' C2:2' | D2:2' .:14 | .:12 D2:2' E2:2' | F2:2' .:6 F2:2' .:6 | E2:2' .:6 E2:2' .:6 | F1:4' F1:4' F#1:4' F#1:4' | G1:4' G1:4' G#1:4' G#1:4'",
  choir: ".:16 | .:16 | .:16 | .:16 | .:8 (C4 Eb4 A4):2'? .:2 (C4 Eb4 A4):2'? .:2 | .:8 (B3 D4 G#4):2'? .:2 (B3 D4 G#4):2'? .:2 | (A3 C4 F4):8? (A3 C4 Eb4):8? | (G3 C4 E4):8 (G#3 B3 E4):8",
  timp: "A2:4 .:12 | .:16 | D2:4 .:12 | .:16 | F2:2? .:14 | E2:2? .:14 | F2:2? .:2 F2:2? .:2 F#2:2? .:2 F#2:2? .:2 | G2:2 .:2 G2:2 G2:2 G#2:2 G#2:2 G#2:2 G#2:2!",
  kit: { kick: `x............... | ${O} | x............... | ${O} | ${O} | ${O} | x...x...x...x... | x...x...x...x...`, rim: '....o.......o... | ....o.......o.o. | ....o.......o... | ....o.......o.o. | ....o.......o... | ....o.......o.o. | ................ | ................', hat: `,.....,.,.....,. | ,.....,.,.....,. | ,.....,.,.....,. | ,.....,.,.....,. | ,.....,.,.....,. | ,.....,.,.....,. | x...x...x...x... | x.o.x.o.x.o.x.o.`, snare: `${O} | ${O} | ${O} | ${O} | ${O} | ${O} | ,...,...,...,... | o.,.o.,.o.o.x.x.` },
  chains: { spoons: `${O} | ............o.o. | ${O} | ............o.o. | ........x.....o. | ........x.....o. | ${O} | ${O}`, pot_lid: `x............... | ${O} | x............... | ${O} | ${O} | ${O} | ${O} | ${O}`, jar_pop: `${O} | ..o............. | ${O} | ..o............. | ${O} | ${O} | ${O} | ${O}` },
});

// D: the chase. Walking bass, the hook turned round, brass and choir shout back
const D = 'Am | Am/G | F7 | E7 | Am:8 A7/C#:8 | Dm | Eb7 | D7';
s.part('D', {
  chords: D,
  tune: T("A5:6! G5:2 E5:4' [E5 F5 E5]:4 | C5:2' .:2 D5:2 Eb5:2 E5:4' .:4 | F5:6! Eb5:2 C5:4' [C5 D5 C5]:4 | B4:2' .:2 D5:2 F5:2 E5:4' .:4 | C5:2 D5:2 E5:4' C#5:2 D5:2 E5:4' | F5:2 G5:2 A5:6! F5:2 D5:4 | G5:6! F5:2 [Eb5 F5 Eb5]:4 Db5:4' | C5:6 A4:2 F#4:4' .:4"),
  bass: 'A1:4 C2:4 D2:4 E2:4 | G2:4 E2:4 D2:4 C2:4 | F1:4 A1:4 C2:4 Eb2:4 | E2:4 D2:4 B1:4 G#1:4 | A1:4 B1:4 C#2:4 E2:4 | D2:4 E2:4 F2:4 D2:4 | Eb2:4 Db2:4 Bb1:4 G1:4 | D2:4 C2:4 A1:4 F#1:4',
  piano: { ...comp(D, '..x...x.x.....x. | ..x...x.x.....x. | ..x...x.x.....x. | ..x...x.x.....x. | ..x...x...x...x. | ..x...x...x...x. | ..x...x...x...x. | x-....x.x.......', { low: 'E3', high: 'G4', size: 3, gate: 0.5 }), v: 0.7 },
  power: "A2:2' .:4 A2:2' .:8 | A2:2' .:4 A2:2' .:8 | F2:2' .:4 F2:2' .:8 | E2:2' .:4 E2:2' .:8 | A2:2' .:4 A2:2' .:8 | D3:2' .:4 D3:2' .:8 | Eb3:2' .:4 Eb3:2' .:8 | D3:6 D3:2' D3:2' .:6",
  brass: "(C4 E4):12? .:4 | .:10 (C4 E4 G4):2 (C4 E4 A4):2' .:2 | (A3 Eb4):12? .:4 | .:10 (B3 D4 G#4):2 (B3 D4 G#4):2' .:2 | .:16 | (A3 D4 F4):12? .:4 | (Bb3 Db4 G4):12 .:4 | (A3 C4 F#4):6 (A3 C4 F#4):2' (A3 C4 F#4):2' .:6",
  choir: ".:16 | .:16 | .:16 | .:16 | .:4 (C4 E4 A4):2'! .:6 (C#4 E4 A4):2'! .:2 | .:16 | .:16 | .:12 A3:2 C4:2",
  timp: '.:16 | .:16 | .:16 | .:12 E2:2 E2:2 | A2:2 .:14 | D2:2 .:14 | Eb2:2 .:14 | D2:2 .:10 D2:2 D2:2',
  kit: { kick: 'x...x...x...x...', snare: `${S} | ....x.......x.o. | ${S} | ....x.....o.x.x. | ${S} | ....x.......x.o. | ${S} | ....x...x.x.x.x.`, hat: 'x.x.x.x.x.x.x.x.', ohat: '......o.......o.', crash: `x............... | ${O} | ${O} | ${O} | x............... | ${O} | ${O} | ${O}`, tom: `${O} | ${O} | ${O} | ${O} | ${O} | ${O} | ${O} | ..........x.x.x.` },
  chains: { frying_pan: '....o.......o...' },
});

// B2: the stairs again. From the middle the guitar and the brass join, and it falls home to E
s.vary('B2', 'B', {
  chords: Bh + ' | Eb | D7 | C7 | B7',
  choir: { n: men(`${choirUp} | ${choirDown} | E5:4 D5:2 C5:2 Bb4:4 C5:4 | D#5:12 .:4`), v: 0.85, to: 1.05 },
  tune: T('.:16 | .:16 | .:16 | .:16 | .:8 [Bb4 C5 Bb4]:4 Eb5:4 | .:8 [A4 Bb4 A4]:4 D5:4 | .:8 [G4 A4 G4]:4 C5:4 | .:4 [F#4 G4 F#4]:4 B4:4 [B4 C5 B4]:4'),
  brass: { n: '.:16 | .:16 | .:16 | .:16 | (G3 Bb3 Eb4):14 .:2 | (F#3 A3 D4):14 .:2 | (E3 G3 C4):14 .:2 | (D#3 A3 B3):12 .:4', v: 0.7, to: 1 },
  power: 'G2:16 | D3:16 | Bb2:16 | C3:16 | Eb3:16 | D3:16 | C3:16 | B2:12 .:4',
  bass: "G1:10 G1:2 A1:2 G1:2 | F#1:10 F#1:2 A1:2 F#1:2 | F1:10 F1:2 G1:2 F1:2 | E1:10 G1:2 C2:2 D2:2 | Eb2:6 Eb2:2 Bb1:4 Eb2:4 | D2:6 D2:2 A1:4 D2:4 | C2:6 C2:2 G1:4 Bb1:4 | B1:4 A1:4 G1:4 F#1:4",
  organ: { ...comp(Bh + ' | Eb | D7 | C7 | B7', '..x.x...x...x.x.', { low: 'F#3', high: 'F#4', size: 3, gate: 0.7 }), v: 0.65, late: 0.06 },
  timp: 'G2:4 .:12 | .:12 F#2:2 F#2:2 | F2:4 .:12 | .:12 C3:2 C3:2 | Eb2:4 .:4 Eb2:4 .:4 | D2:4 .:4 D2:4 .:4 | C3:4 .:4 C3:4 .:4 | B2:2? B2:2? B2:2? B2:2? B2:2 B2:2 B2:2! B2:2!',
});

// A3: two guitars, everyone in. The last bar empties so that the hook can start again
s.vary('A3', 'A', {
  tune: T(`${hook} | F#4:4' [B4 D#5 F#5]:4 A5:4' [B4 C5 B4]:4 | ${up.replace('Eb5:6 [Eb5 D5 Db5]:4', 'Bb5:6! [G5 F5 Eb5]:4')} | E4:2'! .:4 F4:2 E4:2'! .:2 [B4 C5 B4]:4`),
  twin: T("B4:6 F4:6 [G4 A4 G4]:4 | B4:6 D5:6 [A4 G4 F4]:4 | G4:2' .:2 G4:2 G4:2 F4:2' .:2 E4:2 C4:2 | D#4:4' [F#4 B4 D#5]:4 F#5:4' [G4 A4 G4]:4 | B4:6 F4:6 [C5 D5 C5]:4 | E5:6 G5:6 [Eb5 D5 C5]:4 | G4:2' .:2 G4:2 G4:2 F4:2' .:2 Eb4:2 D#4:2 | B3:2' .:4 C4:2 B3:2' .:6"),
  choir: { n: "(B3 E4 G4):6 (Bb3 D4 F4):6 .:4 | (B3 E4 G4):6 (B3 D4 G4):6 .:4 | (C4 E4 G4):8 (A3 C4 F4):8 | (B3 D#4 A4):8 .:8 | (B3 E4 G4):6 (Bb3 D4 F4):6 .:4 | (A3 C4 E4):6 (Bb3 Eb4 G4):10 | (Bb3 C4 E4):8 (A3 C4 Eb4):4 (A3 B3 D#4):4 | (B3 E4 G4):2'! .:4 (C4 F4 A4):2 (B3 E4 G4):2'! .:6", v: 0.55 },
  brass: "E3:6 Bb3:6 .:4 | E3:6 G3:6 F3:4 | C4:4' C4:4' A3:4' A3:4' | (B3 F#4):8 .:8 | E3:6 Bb3:6 .:4 | A3:6 Eb4:10 | (Bb3 E4):4' (Bb3 E4):4' (A3 Eb4):4' (A3 D#4):4' | (G3 B3 E4):2' .:4 (A3 C4 F4):2 (G3 B3 E4):2' .:6",
  timp: "E2:4 .:2 Bb2:4 .:6 | E2:4 .:2 G2:4 .:2 F2:4 | C3:4 .:4 F2:4 .:4 | B2:4 .:4 F#2:2 .:6 | E2:4 .:2 Bb2:4 .:6 | A2:4 .:2 Eb2:4 .:6 | C3:4 C3:4 F2:4 B2:4 | E2:2 .:4 F2:2 E2:2 .:6",
  kit: { kick: `${K} | ${K} | x...x...x...x... | x.....x.x....... | ${K} | ${K} | x...x...x...x... | x.....x.x.......`, snare: `${S} | ....x.......x.o. | ${S} | ....x.......x.x. | ${S} | ....x.......x.o. | ....x...x...x.x. | ....x...........`,
    hat: `x...x...x...x... | x...x...x...x... | ${H} | x.o.x.o.x....... | x...x...x...x... | x...x...x...x... | ${H} | x.o.x.o.........`, ohat: `..x...x...x...x. | ..x...x...x...x. | ${O} | ${O} | ..x...x...x...x. | ..x...x...x...x. | ${O} | ${O}`, crash: `x............... | ${O} | ${O} | ${O} | x............... | ${O} | ${O} | ${O}`, tom: `${O} | ${O} | ${O} | ............x.x. | ${O} | ${O} | ${O} | ${O}` },
});

export default s.order('A A2 B C D B2 A3').done();
