import { song, comp, pitch, nameOf } from '../kit.mjs';
// The pastry shop before opening time. Somebody small wants the cherry on the top shelf: two hops on the same note, then a reach,
// and every reach goes one shelf higher (F#, G#, A, B). In the last bar the fingers slip, and the whole shop drops a semitone, back to the start.
const s = song({ name: 'The Cherry on the Top Shelf', bpm: 140, swing: 0.3, key: 'D major', about: 'A cheeky pastry-shop two-step: two little hops and a reach for the cherry, one shelf higher each time.' });
s.lane('tune', 'accordion', { volume: 1, pan: -0.08, room: 0.16 })
  .lane('reed', 'clarinet', { volume: 1.05, pan: 0.22, room: 0.2 })
  .lane('sugar', 'celesta', { volume: 1, pan: 0.4, room: 0.28 })
  .lane('steam', 'calliope', { volume: 0.55, pan: -0.35, room: 0.22 })
  .lane('cream', 'strings', { volume: 0.85, pan: -0.15, room: 0.3 })
  .lane('pluck', 'pizz', { volume: 0.6, pan: 0.28, room: 0.18 })
  .lane('strum', 'guitar', { volume: 0.5, pan: -0.4, room: 0.14 })
  .lane('bass', 'tuba', { volume: 0.7, room: 0.08 })
  .lane('kit', 'drum', { volume: 0.6, room: 0.1 })
  .lane('pans', 'kitchen_drums', { volume: 0.75, pan: 0.3, room: 0.18 });

// ---- little tools
const up = (text, n) => text.replace(/[A-G][#b]*-?\d/g, (x) => nameOf(pitch(x) + n));
const tri = (text) => { const [a, b, c] = text.split(' '); return `${a}:1.33 ${b}:0.73 ${c}:1.94`; }; // an even triplet: the swing pushes its last note, so that one is written early
const oom = (text) => text.trim().split(/\s+/).map((x) => (x === '|' || x.includes(':') ? x : x === '.' ? '.:4' : `${x}:3 .:1`)).join(' '); // tuba: short beats
const chain = (...list) => { let at = 0; const notes = []; for (const { made } of list) { notes.push(...made.notes.map((n) => ({ ...n, at: n.at + at }))); at += made.bars * 16; } return { made: { bars: at / 16, notes } }; };
const chop = (ch, beat, o = {}) => comp(ch, beat, { low: 'F3', high: 'C5', size: 3, gate: 0.55, ...o });

// ---- A: the shop, accordion
const A1 = 'D6 | D6 B7 | E9 | Em7 A7 | G6 G#dim7 | D6/A B7 | E9 | A7sus4 A7', A2 = 'D6 | D9/F# | G6 | Gm6 | D6/A B7 | E9 A7 | Bb6 A7 | D6 C7';
s.part('A1', { chords: A1,
  tune: `A4:1.4 .:0.6 A4:1.4 .:0.6 F#5:6! E5:2 B4:4' | .:2 B4:2 D5:4' A4:6 .:2 | A4:1.4 .:0.6 A4:1.4 .:0.6 G#5:6! F#5:2 D5:4' | .:2 D5:2 E5:4' C#5:6 .:2 |
    A4:1.4 .:0.6 A4:1.4 .:0.6 A5:4 A4:1.4 .:0.6 A4:1.4 .:0.6 B5:4! | A5:2 F#5:2 D5:2 B4:6 .:4 | .:4 B4:2 C#5:2 D5:4 G#4:4 | C#5:1.4 .:0.6 C#5:1.4 .:0.6 E5:6 .:6`,
  sugar: { n: `.:16 | .:16 | .:16 | .:12 ${tri('A5 G5 E5')} | .:16 | .:12 ${tri('D#5 F#5 A5')} | .:16 | .:8 ${tri('A5 B5 A5')} ${tri('G5 E5 C#5')}`, v: 0.8 },
  pluck: chop(A1, '....x.......x...'), strum: { ...chain({ made: { bars: 4, notes: [] } }, chop(A1.split(' | ').slice(4).join(' | '), '....o.......o.,.', { strum: 0.12, low: 'A2', high: 'E4' })), late: 0.08 },
  bass: oom('D2 . A1 . | D2 . B1 D#2 | E2 . B1 . | E2 . A2 F#2 | G2 . G#2 . | A2 . B1 D#2 | E2 . B1 G#1 | A1 . A1 C#2'),
  kit: { kick: 'x.......o.......', snare: `....o.......o... | ....o.......o.., | ....o.......o... | ....o.....,.o.., | ....o.......o... | ....o.......o.., | ....o.......o... | ....o...o.,.x.o.`, hat: '....x.o.....x.o.' },
  pans: { jar_pop: `................ | ..............x. | ................ | ................ | ................ | ................ | ................ | ................`, spoons: `................ | ................ | ................ | ................ | ................ | ............x.o. | ................ | ................` } });
s.part('A2', { chords: A2,
  tune: `A4:1.4 .:0.6 A4:1.4 .:0.6 F#5:6! E5:2 B4:4' | .:2 B4:2 C5:4' A4:6 .:2 | A4:1.4 .:0.6 A4:1.4 .:0.6 G5:6! F#5:2 D5:4' | .:2 D5:2 E5:4' Bb4:6 .:2 |
    A4:1.4 .:0.6 A4:1.4 .:0.6 A5:4 A4:1.4 .:0.6 A4:1.4 .:0.6 B5:4! | G#5:2 F#5:2 D5:2 C#5:6 .:4 | F5:4 D5:2 F5:4 E5:2 C#5:4 | D5:4' .:12`,
  reed: { n: `F#4:14 .:2 | F#4:8 C4:6 .:2 | B3:14 .:2 | Bb3:8 D4:6 .:2 | F#4:8 D#4:8 | E4:8 G4:6 .:2 | F4:8 E4:6 .:2 | .:2 A4:2 D5:2 F#5:2 G5:4 E5:2 Bb4:2`, v: 0.55, to: 0.75 },
  sugar: { n: `A4:1.4 .:0.6 A4:1.4 .:0.6 F#5:6 E5:2 B4:4' | .:12 ${tri('C6 A5 F#5')} | A4:1.4 .:0.6 A4:1.4 .:0.6 G5:6 F#5:2 D5:4' | .:12 ${tri('G5 Bb5 G5')} | .:16 | .:12 ${tri('E5 G5 A5')} | .:16 | .:16`, v: 0.75 },
  pluck: chop(A2, '....x.......x...'), strum: { ...chop(A2, '....o.....,.o.,.', { strum: 0.12, low: 'A2', high: 'E4' }), late: 0.08 },
  bass: oom('D2 . A1 . | F#2 . D2 F#2 | G2 . D2 . | G2 . Bb2 . | A2 . B1 D#2 | E2 . A1 A1 | Bb1 . A1 C#2 | D2 . C2 .'),
  kit: { kick: 'x.......x.......', snare: `....x.......x.., | ....x..,....x... | ....x.......x.., | ....x..,....x.o. | ....x.......x.., | ....x..,....x... | ....x.......x.., | x...x...o.o.x.o.`, hat: 'o...x.o.o...x.o.' },
  pans: { jar_pop: `................ | ..............x. | ................ | ................ | ................ | ................ | ................ | ................`, spoons: '............o.o.' } });

// ---- B: nose against the glass: clarinet over a sly habanera, up a minor third every time (F, A flat, B) and round the corner home
const b1 = 'F6 | F#dim7 | Gm7 | C9', b2 = 'Ab6 | Adim7 | Bbm7 | Eb9', b3 = 'B6 G#m7 | C#m7 F#7 | Bm7 E9 | A7', B = `${b1} | ${b2} | ${b3}`;
const look = 'C5:10 B4:2 C5:4 | Eb5:6 C5:2 A4:4 .:4 | .:2 Bb4:2 D5:2 F5:6 D5:4 | E5:4 D5:4 .:8', creep = 'F2:5 .:1 C2:2 A2:3 .:1 C2:3 .:1 | F#2:5 .:1 C2:2 A2:3 .:1 F#2:3 .:1 | G2:5 .:1 D2:2 Bb2:3 .:1 D2:3 .:1 | C2:5 .:1 G2:2 E2:3 .:1 G2:3 .:1';
s.part('B', { chords: B,
  reed: { n: `${look} | Eb5:6 D5:2 Eb5:4 F5:4 | Gb5:6 Eb5:2 C5:4 .:4 | .:2 Db5:2 F5:2 Ab5:8 F5:2 | G5:6 F5:2 .:8 | F#5:6 F5:2 F#5:4 D#5:4 | E5:6 D#5:2 C#5:4 A#4:4 | D5:6 C#5:2 B4:4 G#4:4 | G4:4' .:12`, late: 0.12 },
  tune: { n: `.:16 | .:16 | .:16 | .:8 C5:1.4 .:0.6 C5:1.4 .:0.6 G5:4 | .:16 | .:16 | .:16 | .:8 Eb5:1.4 .:0.6 Eb5:1.4 .:0.6 Bb5:4 | .:16 | .:16 | .:16 | .:16`, v: 0.85 },
  cream: { ...chain(comp(`${b1} | ${b2}`, 'x---------------', { low: 'G3', high: 'G4', size: 3 }), comp(b3, 'x-------x-------', { low: 'G3', high: 'A4', size: 3 })), v: 0.27, to: 0.45 },
  strum: { ...chop(B, '....x.o.....x.o.', { strum: 0.14 }), late: 0.1 },
  sugar: { n: `.:16 | .:16 | .:16 | .:16 | .:16 | .:12 ${tri('C6 A5 Gb5')} | .:16 | .:16 | .:16 | .:16 | .:16 | .:4 ${tri('A4 B4 C#5')} ${tri('D5 E5 F#5')} ${tri('G5 A5 B5')}`, v: 0.85 },
  bass: `${creep} | ${up(creep, 3)} | B1:5 .:1 F#2:2 G#2:3 .:1 B1:3 .:1 | C#2:5 .:1 G#2:2 F#2:3 .:1 A#1:3 .:1 | B1:5 .:1 F#2:2 E2:3 .:1 G#2:3 .:1 | A2:4 .:12`,
  kit: { kick: `${'x.....o.x...o... | '.repeat(11)}x...............`, rim: `${`${'....o.....o..... | '.repeat(3)}....o.....o.o.o. | `.repeat(2)}....o.....o..... | ....o.....o.o... | ....o.o...o.o.o. | ............o.o.`, hat: `${`${'o...o...o...o... | '.repeat(3)}o...o.o......... | `.repeat(2)}${'o.,.o.,.o.,.o.,. | '.repeat(3)}................` },
  pans: { spoons: `${'................ | '.repeat(4)}${'......o.....o.o. | '.repeat(7)}................`, plate: `x............... | ${'................ | '.repeat(3)}x............... | ${'................ | '.repeat(3)}x............... | ................ | ................ | ................` } });

// ---- C: cream: the same hop and reach, four times slower, in strings. Then the bass climbs by semitones and everybody jumps for it in turn
const C = 'Cm9 | F13 | Bbmaj9 | Bb6 Bdim7 | Cm9 | Ebm6 | Bbmaj7/F G7b9 | Cm7 F7 | Cm7 C#dim7 | Bb/D Eb6 | Edim7 F7 | Bb7';
s.part('C', { chords: C,
  cream: `F4:4 F4:4 D5:8! | _:4 C5:4 G4:8 | A4:14 .:2 | .:2 F4:2 Bb4:4 B4:8 | F4:4 F4:4 Eb5:8! | _:4 C5:4 Gb4:8 | F4:4 F4:4 F5:6! Eb5:2 | D5:4 C5:4 A4:6 .:2 | (Eb4 G4):8? (E4 G4):8? | (F4 Bb4):8 (G4 Bb4):8 | (G4 Bb4):8 (A4 C5):8 | (Ab4 D5):3 .:13`,
  reed: { n: `.:16 | .:16 | .:16 | .:16 | Eb4:16 | Eb4:16 | D4:8 F4:8 | Eb4:12 .:4 | Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 Eb5:4! .:8 | Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 F5:4! .:8 | Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 Bb5:4! A5:2 G5:2 Eb5:4 | D5:4' ${tri('D4 Eb4 E4')} ${tri('F4 F#4 G4')} ${tri('Ab4 A4 Bb4')}`, v: 0.8, to: 1 },
  tune: { n: `${'.:16 | '.repeat(8)}.:8 Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 E5:4! | .:8 Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 G5:4! | Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 Bb5:4! A5:2 G5:2 Eb5:4 | D5:4' .:12`, v: 0.9 },
  sugar: { n: `.:10 G5:2 Bb5:2 G5:2 | .:10 A5:2 C6:2 A5:2 | .:6 F5:2 A5:2 C6:2 A5:2 F5:2 | .:8 B5:4 Ab5:4 | .:10 G5:2 Bb5:2 G5:2 | .:10 Gb5:2 Bb5:2 C6:2 | .:8 Ab5:4 B5:4 | .:12 ${tri('C6 A5 Eb5')} | .:16 | .:16 | .:16 | .:16`, v: 0.75 },
  pluck: chain(chop(C.split(' | ').slice(0, 8).join(' | '), '....o.....o.....', { low: 'D4', high: 'A5' }), chop(C.split(' | ').slice(8, 11).join(' | '), 'x...x...x...x...'), chop('Bb7', 'x...............')),
  bass: `C2:11 .:1 G2:4 | F2:11 .:1 C2:4 | Bb1:11 .:1 F2:4 | Bb1:7 .:1 B1:7 .:1 | C2:11 .:1 G2:4 | Eb2:11 .:1 Bb1:4 | F2:7 .:1 G2:7 .:1 | C2:7 .:1 F2:7 .:1 | ${oom('C2 C2 C#2 C#2 | D2 D2 Eb2 Eb2 | E2 E2 F2 F2')} | Bb1:4 .:12`,
  kit: { kick: `${'................ | '.repeat(8)}x.......x....... | x.......x....... | x...x...x...x... | X...............`, snare: `${'................ | '.repeat(7)}............,.,. | ,.,.,.o.,.,.,.o. | o.,.o.o.o.,.o.o. | o.o.o.o.x.o.x.x. | X...........o.x.`, hat: `${'................ | '.repeat(4)}${'....,.......,... | '.repeat(4)}................ | ................ | ................ | ................` },
  pans: { grater: `${'....o.......o... | '.repeat(8)}................ | ................ | ................ | ................`, glass: `o............... | ................ | ................ | ................ | o............... | ................ | ................ | ................ | ................ | ................ | ................ | ................`, stockpot: `${'................ | '.repeat(11)}......o...x.....` } });

// ---- E: the whole shop, a semitone up in E flat, the tuba walking. The last reach is only a small one, and it slips
const E1 = 'Eb6 | Eb6 C7 | F9 | Fm7 Bb7', E2 = 'Ab6 Adim7 | Eb6/Bb C7 | F9', E = `${E1} | ${E2} | B6 Bb7 | Ab6 Abm6 | Eb6/Bb C7 | F9 Bb7 | Eb6 Eb7`;
s.part('E', { chords: E,
  tune: `Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 G5:6! F5:2 C5:4' | .:2 C5:2 Eb5:4' Bb4:6 .:2 | Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 A5:6! G5:2 Eb5:4' | .:2 Eb5:2 F5:4' D5:6 .:2 |
    C6:6! Bb5:2 Gb5:4 Eb5:4 | G5:6 F5:2 E5:4 C5:4 | .:4 C5:2 D5:2 Eb5:4 A4:4 | F#5:4 Eb5:2 F#5:4 F5:2 D5:4 |
    Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 C6:6! B5:2 Ab5:4' | Bb5:4' G5:4' E5:6 .:2 | G5:2 Eb5:2 C5:4 D5:4 F5:4 | Eb5:4' .:4 Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 Db5:4`,
  steam: `G4:1.4 .:0.6 G4:1.4 .:0.6 Eb5:6 C5:2 G4:4' | .:10 (G4 Bb4):1.4 .:0.6 .:2 (G4 Bb4):1.4 .:0.6 | G4:1.4 .:0.6 G4:1.4 .:0.6 Eb5:6 Eb5:2 C5:4' | .:10 (Ab4 D5):1.4 .:0.6 .:2 (Ab4 D5):1.4 .:0.6 |
    Eb5:6 C5:2 A4:4 Gb4:4 | Eb5:6 C5:2 Bb4:4 G4:4 | .:16 | D#5:4 B4:2 D#5:4 D5:2 Ab4:4 |
    Ab4:1.4 .:0.6 Ab4:1.4 .:0.6 Ab5:6 Ab5:2 F5:4' | G5:4' Eb5:4' C5:6 .:2 | Eb5:2 C5:2 A4:4 Ab4:4 D5:4 | G4:4' .:12`,
  reed: { n: `.:12 ${tri('Eb5 G5 Bb5')} | Bb5:6 G5:2 E5:6 .:2 | .:12 ${tri('C5 Eb5 A5')} | C6:6 Ab5:2 F5:6 .:2 | Eb4:8 Eb4:8 | G4:8 G4:8 | A4:8 G4:8 | B4:8 Ab4:8 | .:12 ${tri('Eb5 F5 Ab5')} | .:12 ${tri('C5 E5 G5')} | A5:6 G5:2 F5:4 Ab5:4 | G5:4' .:12`, v: 0.6 },
  sugar: { n: `Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 G5:6 F5:2 C5:4' | .:16 | Bb4:1.4 .:0.6 Bb4:1.4 .:0.6 A5:6 G5:2 Eb5:4' | .:16 | C6:6 Bb5:2 Gb5:4 Eb5:4 | G5:6 F5:2 E5:4 C5:4 | .:16 | .:16 | .:16 | .:16 | .:16 | .:4 ${tri('Bb5 G5 Eb5')} .:8`, v: 0.8 },
  // the last four bars: one line sinking by semitones, C B Bb A Ab G, and F# is where the song begins
  cream: { n: `.:16 | .:16 | .:16 | .:8 (F4 Ab4):8 | (Eb4 C5):8 (Eb4 A4):8 | (Eb4 G4):8 (E4 Bb4):8 | (Eb4 A4):8 (Eb4 G4):8 | (D#4 B4):6 .:2 (D4 Ab4):6 .:2 | C5:8 B4:8 | Bb4:14 .:2 | A4:8 Ab4:8 | G4:14 .:2`, v: 0.7, to: 0.85 },
  pluck: chop(E, '....x.......x...'), strum: { ...chop(E, '....x.....,.x.,.', { strum: 0.12, low: 'A2', high: 'E4' }), late: 0.06 },
  bass: oom('Eb2 G2 Bb2 C3 | Bb2 G2 C2 E2 | F2 A2 C3 A2 | F2 Ab2 Bb2 Bb1 | Ab1 Eb2 A1 C2 | Bb1 Eb2 C2 E2 | F2 A2 C3 A2 | B1 . Bb1 . | Ab1 . B1 . | Bb1 Eb2 C2 E2 | F2 A2 Bb2 D2 | Eb2 . Eb2 Eb2'),
  kit: { kick: `${'x...o...x...o... | '.repeat(7)}x.......x....... | x.......x....... | x...o...x...o... | x...o...x...o... | x.......x...x...`, snare: `${'....x..,....x.., | ....x.,.....x.o. | '.repeat(3)}....x..,....x.., | x...o.o.x.o.x.o. | ....x.......x..o | ....x..,....x.., | ....x.,.o.o.x.o. | x.......o.o.x...`, hat: `${'x...x.o.x...x.o. | '.repeat(11)}x...............`, crash: `o............... | ${'................ | '.repeat(11).slice(0, -3)}` },
  pans: { spoons: `${'............o.o. | '.repeat(11)}................`, jar_pop: `................ | ..............x. | ................ | ..............x. | ${'................ | '.repeat(7)}......x.........` } });
const out = s.order('A1 A2 B A2 C E').done();
// The swing moves a note's start and leaves its length alone. Join them up again: late notes end on time, and a held note reaches the late one after it
const late = out.score.swing * 2;
for (const t of out.score.tracks) if (t.voice !== 'drum' && t.voice !== 'kitchen_drums') for (const n of t.notes) {
  if (n.length === 1.4) continue; // the hops, both alike
  if (n.step % 4 === 2) n.length = Math.max(0.5, n.length - late);
  else if (n.step % 4 === 1 && n.length < 1) n.length = 1.3;
  else if (n.step % 4 === 0 && n.length >= 2 && n.length % 4 === 2) n.length += late;
  n.length = Math.round(n.length * 100) / 100;
}
export default out;
