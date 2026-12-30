import { song, comp, arp } from '../kit.mjs';
const s = song({ name: 'Try', bpm: 112, key: 'C major' });
s.lane('tune','flute',{room:.2}).lane('keys','epiano',{volume:.7}).lane('bass','upright').lane('kit','drum',{volume:.8});
const ch='Cmaj7 | A7 | Dm9 | G13:12 G7b9:4';
s.part('A',{chords:ch,tune:'G4:3 A4:1 C5:6 .:2 E5:4 | [C#5 D5 C#5]:4 A4:12 | F5:8 E5!:4 D5?:4 | B4:14 .:2',keys:comp(ch,'x-..x-x-..x-x-..'),bass:'C2:6 G2:2 E2:4 C2:4 | A2:8 C#3:8 | D2:8 A2:8 | G2:8 B2:8',kit:{kick:'x.....x.x.......',snare:'....x.......x..,',hat:'x.o.x.o.x.o.x.oo'}});
export default s.order('A A').done();
