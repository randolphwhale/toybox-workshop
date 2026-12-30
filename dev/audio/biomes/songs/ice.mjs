import { song, comp, arp } from '../kit.mjs';
// Push, push, gliiide: two quick steps and a long note that leans over the bar line (C Eb Bb). The Bb is a note frozen in the ice: it fits
// every chord of the A tune, while the bass slides down by half steps underneath. The twirl (D) squeezes the same three notes into groups of
// two beats across the bar; the wide middle (B) stretches them to twice the length. The tune's last note is the first note of the next turn.
const s = song({ name: 'Glass Lake Waltz', bpm: 140, sig: 3, key: 'Ab major', about: 'Skating on a frozen lake: two quick pushes and a long glide, over a bass that slides downhill. Then a twirl, wide aurora strings, and a still moment under the ice.' });
s.lane('tune', 'music_box', { volume: 1.5, room: 0.22 })
  .lane('strings', 'strings', { volume: 0.9, pan: -0.12, room: 0.3 })
  .lane('pizz', 'pizz', { volume: 0.8, pan: 0.2, room: 0.2 })
  .lane('vibes', 'vibes', { volume: 1.05, pan: -0.32, room: 0.25 })
  .lane('celesta', 'celesta', { volume: 1.1, pan: 0.38, room: 0.28 })
  .lane('glass', 'wine_glasses', { volume: 0.5, pan: -0.25, room: 0.35 })
  .lane('harp', 'harp', { volume: 0.55, pan: 0.35, room: 0.25 })
  .lane('violin', 'violin', { volume: 0.7, pan: 0.28, room: 0.28 })
  .lane('low', 'strings', { volume: 0.38, pan: 0.1, room: 0.28, filter: 5000 })
  .lane('bass', 'upright', { volume: 0.7, room: 0.05 })
  .lane('kit', 'drum', { volume: 0.55, room: 0.1 })
  .lane('bells', 'hand_drums', { volume: 0.95, pan: -0.2, room: 0.15 });

const R = (t) => { const b = t.split('|').map((x) => x.trim()), o = []; for (const x of b) if (x === '%%') o.push(...o.slice(-2)); else o.push(x); return o.join(' | '); }; // %% = the two bars before, again
const Q = 'Abadd9 | % | Abmaj7/G | Gb6 | Dbmaj7/F | Dbm6/E | Ab/Eb | Eb9sus4:8 Eb9:4';   // the bass slides downhill: Ab G Gb F E Eb
const N = 'Abadd9 | % | C7/G | Fm7 | Dbmaj7:8 Dbm6:4 | Dbm6:4 Eb9:8 | Abadd9 | Abmaj7/G';
const tQ = 'C5:2 Eb5:2 Bb5!:8 | _:4 Ab5:4 Eb5?:4 | C5:2 Eb5:2 Bb5!:8 | _:4 Ab5:2 F5:4 .:2 | Db5:2 F5:2 C6!:8 | _:4 Bb5:4 Ab5?:4 | Ab5:6 G5:2 Eb5:4 | F5:8 .:4';
const tN6 = 'C5:2 Eb5:2 Bb5!:8 | _:4 Ab5:4 Eb5?:4 | E5:2 G5:2 Bb5!:8 | _:4 Ab5:4 G5:4 | F5!:8 E5:4 | _:4 Db5:4 Bb4:4';
const ice = '.:4 Bb4:8 | _:12 | .:4 Bb4:8 | _:12 | .:4 Bb4:8 | _:12 | .:4 Bb4:8 | _:10 .:2';   // the frozen note
const blade = '....X....... | ............';   // the skate on the ice, on every glide
const off = '....x...x... | ....x...o.o.';
const V = { sig: 3, low: 'Eb3', high: 'Bb4', size: 3, gate: 0.7 };
s.part('Q', { chords: Q, tune: tQ,
  pizz: { ...comp(Q, off, V), v: 0.75 },
  glass: { n: ice, v: 0.8 },
  bass: 'Ab2:8 .:4 | Ab2:8 Eb2:4 | G2:8 .:4 | Gb2:8 Ab2:4 | F2:8 .:4 | E2:8 B1:4 | Eb2:8 Ab2:4 | Eb2:4 F2:4 G2:4',
  celesta: '.:12 | .:12 | .:12 | .:12 | .:12 | .:12 | .:12 | .:4 Db5:2 F5:2 Ab5:2 G5?:2',
  bells: { tambourine: 'o.......o... | ........o.,.', shaker: blade } });
s.part('N', { chords: N, tune: tN6 + ' | C5:10 .:2 | .:12',
  pizz: { ...comp(N, R('....x...x... | ....x...o.o. | %% | x.......x... | ....x....... | ....x...x... | ....x...x...'), V), v: 0.75 },
  glass: { n: ice, v: 0.8 },
  bass: 'Ab2:8 .:4 | Ab2:8 Eb2:4 | G2:8 C2:4 | F2:8 C3:4 | Db3:8 Db3:4 | _:4 Eb2:8 | Ab2:8 Eb2:4 | G2:8 F2?:4',
  celesta: '.:12 | .:12 | .:12 | .:12 | .:12 | .:12 | .:4 Eb5:2 Ab5:2 C6:4 | Bb5:4 G5:2 Eb5:2 .:4',
  low: { n: '.:12 | .:12 | (E3 Bb3):12 | (Eb3 Ab3):12 | (F3 Ab3):8 (E3 Ab3):4 | _:4 (Db3 G3):8 | (Eb3 C4):12 | .:12', v: 0.7 },
  violin: { n: '.:12 | .:12 | E4:2 G4:2 Bb4:8 | _:4 Ab4:4 G4:4 | F4:8 E4:4 | _:4 Db4:4 Bb3:4 | C4:10 .:2 | .:12', v: 0.75 },   // the glide blooms an octave below
  kit: { kick: '............ | ............ | x........... | ........o... | x.......o... | ....o....... | x........... | ........o...', rim: '............ | ............ | ............ | o........... | ............ | ............ | ............ | o...........', hat: '............ | ............ | ....o...,... | ....o...o.,. | ............ | ............ | ....o...,... | o...o.,.o.o.' },
  bells: { tambourine: R('o.......o... | ........o.,. | %% | x.......x... | ....x....... | ........o... | ........o.o.'), shaker: blade } });

const D = 'Fm9 | Bb13 | Ebmaj9 | Abmaj7 | Fm9 | Bb13 | Cm9 | B9sus4';
const twirl = 'Ab4:2 C5:2 G5!:4 Ab4:2 C5:2 | F5!:4 Ab4:2 C5:2 D5!:4 |', twirl2 = 'G4:2 Bb4:2 F5!:4 G4:2 Bb4:2 | Eb5!:4 G4:2 Bb4:2 C5!:4 |';
s.part('D', { chords: D,
  pizz: { n: twirl + twirl2 + twirl + 'C5:2 Eb5:2 D5!:8 | _:4 C#5:4 .:4', v: 1.2 },
  vibes: { n: 'Ab4:2 C5:2 G5:4 .:4 | F5:4 .:4 D5:4 | G4:2 Bb4:2 F5:4 .:4 | Eb5:4 .:4 C5:4 | Ab4:2 C5:2 G5:4 .:4 | F5:4 .:4 D5:4 | C5:2 Eb5:2 D5:8 | _:4 C#5:8', v: 0.8 },
  tune: { n: '.:12 | .:12 | .:12 | .:8 C6?:2 G5?:2 | .:12 | .:12 | .:12 | .:12', v: 0.8 },
  low: { n: '(Ab3 C4):12 | (Ab3 D4):12 | (G3 D4):12 | (G3 C4):12 | (Ab3 C4):12 | (Ab3 D4):12 | (G3 Bb3 Eb4):12 | (F#3 A3 E4):12', v: 0.6 },
  bass: "F2:4' .:4 C2:4' | Bb1:4' .:4 F2:4 | Eb2:4' .:4 Bb2:4' | Ab2:4' .:4 G2:4 | F2:4' .:4 C2:4' | Bb1:4' .:4 F2:4 | C2:8 G2:4 | B1:8 F#2:4",
  kit: { kick: R('x........... | ....x....... | %% | %% | x........... | x...........'), rim: R('....x.......  | x.......x... | %% | %% | ....x....... | ............'), hat: R('x.o.o.x.o.o. | o.x.o.o.x.o. | %% | %% | x...o...o... | x...........'), tom: R('............ | ............ | %% | %% | ............ | ......o.x.x.') } });

const then = (a, b) => ({ made: { bars: a.made.bars + b.made.bars, notes: [...a.made.notes, ...b.made.notes.map((n) => ({ ...n, at: n.at + a.made.bars * 12 }))] } });   // one, then the other
const B1 = 'Emaj9 | % | B/D# | C#m9 | Amaj7 | % | Am6 | B9sus4:8 B7:4', B2 = 'Emaj9 | % | B/D# | C#m9 | Amaj7 | F#m7 | Bbm7b5 | Eb7b9';
const tB = 'G#4:4 B4:8 | F#5!:12 | _:4 E5:4 D#5:4 | B4:8 G#4?:2 B4:2 |', H = { sig: 3, every: 2, low: 'B3', high: 'B4', size: 4 }, P = { sig: 3, low: 'D#3', high: 'E4', size: 3 };
const swirl = { kick: 'x........... | ........o...', snare: '............ | o...........', hat: 'o...,.o...,. | ,...o.,...o.' };
s.part('B1', { chords: B1, strings: tB + 'C#5:4 E5:8 | G#5!:12 | _:4 F#5:4 E5:4 | C#5:9 .:3',
  harp: arp(B1, '0 1 2 3 2 1', H), low: comp(B1, 'x----------- | '.repeat(7) + 'x-------x---', P),
  bass: 'E2:12 | _:8 B2:4 | D#2:12 | C#2:8 B1:4 | A1:12 | _:8 E2:4 | A2:8 E2:4 | B1:8 D#2:4',
  celesta: '.:12 | .:4 B5?:2 G#5?:2 .:4 | .:12 | .:4 G#5?:2 E5?:2 .:4 | .:12 | .:4 E5?:2 C#5?:2 .:4 | .:12 | .:4 F#5:2 A5:2 B5:4',
  kit: swirl, bells: { tambourine: 'o........... | ............' } });
s.part('B2', { chords: B2, strings: tB + 'C#5:4 E5:4 G#5:4 | A5!:8 G#5:4 | E5!:8 C#5:4 | Eb5:8 Db5:4',
  harp: then(arp(B2.split(' | ').slice(0, 4).join(' | '), '0 1 2 3 2 1', H), arp(B2.split(' | ').slice(4).join(' | '), '0 1 2 3 4 5', H)), low: comp(B2, 'x-----------', P),
  bass: 'E2:12 | _:8 B2:4 | D#2:12 | C#2:8 B1:4 | A1:8 B1:4 | F#2:8 C#2:4 | Bb1:8 E2:4 | Eb2:12',
  celesta: '.:12 | .:4 B5?:2 G#5?:2 .:4 | .:12 | .:4 G#5?:2 E5?:2 .:4 | .:12 | .:12 | .:12 | .:12',
  violin: { n: '.:12 | .:12 | .:12 | .:12 | E4:8 G#4:4 | C#5:12 | .:4 Bb4:4 G#4:4 | G4:10 .:2', v: 1.15 },
  kit: { kick: R(swirl.kick + ' | %% | %% | x........... | x...........'), snare: R(swirl.snare + ' | %% | %% | ............ | ............'), hat: R(swirl.hat + ' | %% | %% | o........... | ............') }, bells: { tambourine: 'o........... | ............' } });

const C = 'Abadd9/Eb | % | Dbm6/Eb | % | Bmaj7/Eb | % | Eb9sus4 | Eb7b9';
s.part('C', { chords: C, tune: { n: 'C5:2 Eb5:2 Bb5:8 | _:12 | Db5:2 E5:2 Bb5:8 | _:12 | Eb5:2 Gb5:2 Bb5:8 | _:12 | F5:2 Ab5:2 Bb5!:8 | _:12', v: 1.1 },
  vibes: { n: '.:12 | C4:2 Eb4:2 Bb4:8 | .:12 | Db4:2 E4:2 Bb4:8 | .:12 | Eb4:2 Gb4:2 Bb4:8 | .:12 | .:12', v: 0.8, late: 0.1 },
  glass: { n: '(Bb4 C5):12 | _:12 | (Bb4 Db5):12 | _:12 | (Bb4 Eb5):12 | _:12 | (Bb4 F5):12 | (Bb4 E5):12', v: 0.75 },
  low: { n: '(Eb3 Ab3):12 | _:12 | (E3 Ab3):12 | _:12 | (Gb3 B3):12 | _:12 | (F3 Ab3 Db4):12 | (G3 Db4 E4):12', v: 0.5, to: 1.1 },
  bass: { n: 'Eb2:12 | .:12 | Eb2:12 | .:12 | Eb2:12 | .:8 Eb2:4 | Eb2:8 Eb2:4 | Eb2:4 F2:4 G2:4', v: 0.7, to: 1 },
  harp: { n: '.:12 | .:12 | .:12 | .:12 | .:12 | .:12 | .:4 Bb3:2 Db4:2 F4:2 Ab4:2 | Eb4:2 G4:2 Bb4:2 Db5:2 E5:2 G5:2', v: 0.8, to: 1.1 },
  kit: { crash: '............', snare: R('............ | ............ | %% | %% | ............ | o...o...o.xx'), tom: R('............ | ............ | %% | %% | ............ | ....o...x...') } });

const go = { kick: 'x........... | ........x...', snare: '............ | x...........', hat: 'x...o...o.,. | o...x...o.,.' }, ring = { tambourine: 'x...,...o... | x...,...o.,.', shaker: blade };
const lilt = '. 1 2 . 1 2', L = { sig: 3, every: 2, low: 'Eb3', high: 'Bb4', size: 3, gate: 0.7 };   // three and three against the waltz
const c1 = '.:6 Eb4:2 F4:2 G4:2 | Bb4:4 Ab4:8 |', b1 = 'Ab2:8 Eb2:4 | Ab2:4 Eb2:4 Ab2:4 |', cel1 = '.:12 | .:12 |';
// last time round the strings sing it plainly, the music box skates little turns around them, and the frozen Bb at last breaks loose upwards (N2, bar 3)
const turn = 'C5:2 Eb5:2 Bb5!:8 | _:4 Ab5:2 G5?:2 Eb5:4 |', tQ2 = turn + 'C5:2 Eb5:2 Bb5!:8 | _:4 Ab5:2 F5:4 Db5?:2 | Db5:2 F5:2 C6!:8 | _:4 Bb5:2 C6?:2 Ab5:4 | Ab5:6 G5:2 Eb5:4 | F5:8 .:4';
const up = 'E5:2 G5:2 C6!:8 | _:4 Ab5:4 G5:4 | F5!:8 E5:4 | _:4 Db5:4^0.85 Bb4:4^0.7';
s.part('Q2', { chords: Q, tune: tQ2, strings: { n: tQ, v: 0.88 }, pizz: arp(Q, lilt, L), harp: { ...comp(Q, 'x...........', { sig: 3, low: 'Eb3', high: 'Eb4', size: 3, strum: 0.35, gate: 8 }), v: 0.85 },
  violin: { n: c1 + '.:6 Eb4:2 Ab4:2 Bb4:2 | Db5:4 Bb4:8 | .:6 F4:2 Ab4:2 C5:2 | Db5:4 Bb4:8 | C5:4 Bb4:4 Ab4:4 | Ab4:8 G4:4', v: 0.88 },
  bass: b1 + 'G2:8 Eb2:4 | Gb2:4 Db2:4 Gb2:4 | F2:8 C2:4 | E2:4 B1:4 E2:4 | Eb2:8 Ab2:4 | Eb2:4 F2:4 G2:4',
  celesta: cel1 + '.:12 | .:12 | .:12 | .:12 | .:12 | .:4 Db5:2 F5:2 Ab5:2 G5:2',
  kit: { ...go, snare: R('............ | x........... | %% | %% | ............ | x.....o.x.x.') }, bells: ring });
const N2 = 'Abadd9 | % | C7/G | Fm7 | Dbmaj7:8 Dbm6:4 | Dbm6:4 Eb9:8';
s.part('N2', { chords: N2, tune: turn + up, strings: { n: tN6.split('|').slice(0, 2).join('|') + '|' + up, v: 0.88 }, pizz: arp(N2, lilt, L), harp: { ...comp(N2, 'x........... | '.repeat(4) + 'x.......x... | ....x.......', { sig: 3, low: 'Eb3', high: 'Eb4', size: 3, strum: 0.35, gate: 8 }), v: 0.85 },
  violin: { n: c1 + '.:6 G4:2 C5:2 E5:2 | C5:4 Ab4:4 G4:4 | Ab4:8 Bb4:4 | _:4 G4:8', v: 0.88 },
  bass: b1 + 'G2:8 C2:4 | F2:4 C2:4 F2:4 | Db2:8 Db2:4 | _:4 Eb2:4 G2:4',
  celesta: cel1 + '.:12 | .:12 | .:12 | .:12', low: { n: '.:12 | .:12 | (E3 Bb3):12 | (Eb3 C4):12 | (F3 Ab3):8 (E3 Ab3):4 | _:4 (Db3 G3):8', v: 0.9 },
  kit: { kick: R(go.kick + '| %% | x.......x... | ....x.......'), snare: R('............ | x........... | %% | ....o....... | x.......x...'), hat: R(go.hat + '| %% | x...o...x... | o...x...o...') }, bells: ring });
export default s.order('Q N D B1 B2 C Q2 N2').done();
