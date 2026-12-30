# Biome songs

One Music Room song for each terrain style, written as text in `songs/<id>.mjs` and turned into the exact file the Music Room saves.

    node dev/audio/biomes/check.mjs <id> [--read] [--part=B]    read it back, find likely faults (instant)
    node dev/audio/biomes/render.mjs <id> [--lanes] [--part=B]  play it with the real instruments into /tmp/biomes/<id>/, and measure it

`picture.png` there is a piano roll over a spectrogram; `mix.mp3` is the sound.

## The notation

```js
import { song, comp, arp } from '../kit.mjs';
const s = song({ name: 'Title', bpm: 112, sig: 4 /* or 3 */, swing: 0 /* 0-0.33, moves only the off-beat eighths */, key: 'C major', about: 'one or two plain sentences' });
s.lane('tune', 'flute', { volume: 1, pan: 0, room: 0.2, echo: 0, filter: 18000, octave: 0 });   // up to 12 lanes; volume 0-1.5. Name the melody "tune" and the bass "bass"
const A = 'Cmaj7 | A7 | Dm9 | G13:12 G7b9:4';           // chords, bar by bar; :12 = sixteenths, otherwise shared equally
s.part('A', { chords: A,                                 // its length = the bars of its chords, always even
  tune: 'G4:3 A4:1 C5:6 .:2 E5:4 | [C#5 D5 C#5]:4 A4:12 | F5:8 E5!:4 D5?:4 | B4:14 .:2',
  keys: comp(A, 'x-..x-x-..x-x-..', { low: 'G3', high: 'C5', size: 4 }),   // voice-led chords on a rhythm; '-' holds. Also strum: 0.1, gate: 0.6, sig: 3
  harp: { ...arp(A, '0 1 2 3 4 3 2 1', { every: 2, low: 'C4', high: 'C5' }), v: 0.7 },   // chord tones by number; numbers past the top go up an octave
  bass: { n: 'C2:6 G2:2 E2:4 C2:4 | ...', v: 0.9, to: 1.1 },               // v = loudness, to = where it grows or falls to over the part; oct: 1; late: 0.1
  kit: { kick: 'x.....x.x.......', snare: '....x.......x..,', hat: 'x.o.' + 'x.o.x.o.x.oo' } });
s.vary('A2', 'A', { flute2: '...', kit: null });         // like A, with lanes replaced, or silent (null). It may give new chords, but then replace the lanes that follow them
export default s.order('A A2 B A').done();
```

- Notes: `E5:4` is 4 sixteenths (a beat). `.` rest, `_:4` holds the last note longer (also over a bar line), `(C4 E4 G4):4` together, `[C5 D5 E5]:4` evenly spread (triplets, runs). After it: `!` accent, `?` soft, `'` short, `^0.8` loudness, `>0.2` late by that part of a sixteenth. Fractions like `:0.5` work. `|` ends a bar and every bar is counted for you. `%` repeats the bar before.
- A lane text shorter than its part repeats to fill it.
- Drums: one letter a sixteenth, `X x o ,` from loud to very soft. `drum` and all kits take kick snare hat tom clap ohat rim crash; `club_drums` also low_tom, cowbell, open_hat, boom, snap; `hand_drums`: low_conga, conga_slap, shaker, djembe, bongo, tambourine, claves, guiro; `kitchen_drums`: stockpot, frying_pan, spoons, jar_pop, plate, grater, glass, pot_lid.
- Limits of the Music Room: 64 bars, 26 different two-bar patterns, 12 lanes, notes at most 32 sixteenths (and 6 seconds). Repeating a part exactly costs nothing.
- Instruments: piano epiano harpsi organ accordion celesta music_box calliope · marimba vibes bell kalimba steel_drum timpani · guitar electric_guitar violin strings pizz harp lute twang(banjo) koto oud sitar · flute clarinet sax trumpet brass ocarina ney(cane flute) whistle · electric_bass upright pluck_bass pizz_bass sub(velvet, very low) saw_bass(buzz) tuba chip_bass plain_bass · choir cat robot(singing) kazoo rubber_duck jaw_harp wine_glasses theremin · saw_lead square_lead square synth pluck chip pure_tone toy_chime toy_pluck power(power chord from one note) custom · pad dark_pad synth_pad brass_pad chip_pad drone(root and fifth). All are levelled: the same volume is equally loud. Real ones: `RANGE` in check.mjs says where each sounds natural.

## What makes these tracks good

The game should sound like a first-class 3DS platformer: warm, melodic, playful, played by a small band that knows what it is doing. **Every melody is original.** Never quote or closely follow an existing tune, game music above all. The maker (w) said *good*, with stress, and will listen to all 18 in a row.

**The tune comes first.** Someone should hum it after two rounds.
- Start from a short motif (3 to 6 notes) with a rhythm you would recognise if it were only tapped. Repeat it, change one thing, answer it. Do not run on in even eighths and do not wander up and down the scale.
- Mix long and short notes, start some phrases before the bar line or after a rest, and leave air between phrases. One high point per section, reached on purpose.
- Lean on strong beats with colour (the 3rd, 7th, 9th, suspensions that resolve), not always the root.
- Question and answer: the first phrase opens, the last one closes.

**Harmony with a story.** Have at least two moves a listener would notice: a borrowed chord, a secondary dominant, a bass line that walks down under held chords, a chromatic mediant, a change of key for the B part and a smooth way home. Avoid I-V-vi-IV and avoid one chord per bar throughout; let the rate of change speed up into cadences.

**A band, not a grid.** Each lane has a job and leaves room for the others: tune, answer (fills only where the tune rests), harmony, bass, beat. The bass has a line of its own, moves by step into the next chord and plays with the kick. Never have all lanes playing all the time. The accompaniment sits below the tune or clearly to its sides.

**It grows.** 48 to 64 bars, about 80 to 150 seconds, since it loops under a whole level. Something new every 8 bars: another instrument takes the tune, a counter-melody, a break where the drums stop, a fuller last round. Repeats come back with a change (`vary`). One section should be a real contrast, not the same groove with other notes. Write short drum fills into new sections and vary the hats.

**It loops.** The last bar must lead into the first with no stop, no big final chord and no slowing down. It opens with the groove or hook, within two bars, not a long intro.

**It feels played.** Accents, soft notes, small lateness (`late: 0.08`, `>0.1`) on lazy instruments, strums, short against long notes, swells (`v`/`to`) on held parts. Reverb (`room`) 0.1 to 0.35, a little more for wide places; keep bass and kick dry and in the middle; pan the others gently (0.15 to 0.45).

**It works under play.** Players hear it for minutes with jump and coin sounds on top: nothing piercing (long high notes above C6), no constant sixteenth wash up high, no sudden jumps in loudness.

### How to work

1. Decide the scene in a sentence, then tap out the motif. Write three different motifs and keep the best; say why.
2. Write the A tune with chords and bass only. Read it back (`--read`) and sing it in your head, bar by bar. Rewrite until it stands on its own.
3. Then the B part, then the arrangement, then the feel.
4. Run check.mjs. `range`, `mud`, `double` and `bass` are usually mistakes. `clash` is worth a look one by one: a passing or leaning note is fine, a held rub is not. 0 warnings is not the goal, good music is.
5. Run `render.mjs <id> --lanes`. Aim for -21 to -18 LUFS overall and no "too hot". The tune should be the loudest lane, 2 to 5 dB above each backing lane; bass and beat close behind it. Look at picture.png: do sections look different, is there air?
6. Then be a hard critic: what is generic, which 4 bars are dullest, where would a listener lose the thread? Fix those and go round again. At least three full rounds.

You cannot hear it. Do not claim that you did.

## The 18

Each has its own tempo, metre, key and colour so that no two feel alike. Stay close to the row unless you have a clearly better idea for the place; never move into another row's sound.

| id | place | direction |
| --- | --- | --- |
| meadow | Sunny green hills, the first world of the game | A remake of the game's "Hilltop Hop". Keep its opening recognisable (112 BPM, C major, eighths, scale degrees, `_` holds, `.` rests: `1 . 3 5 8 _ 7 6 / 5 . 6 5 3 _ . . / 4 . 6 8 7 _ 6 5 / 4 3 2 3 5 _ . .` over I I IV V) and grow it into a full piece with richer chords, a new B and C. Bouncy, light swing, whistle or flute with marimba, acoustic guitar, upright bass, soft kit |
| forest | Tall trees, dappled light, moss | 3/4, about 100, G dorian leaning to B flat. Clarinet and harp, plucked strings, small wood percussion. Curious, a little secretive, warm |
| desert | Dunes, heat, a caravan far off | 4/4, about 96, D with a flat 2 and a major 3, brighter B part. Oud and cane flute, hand drums, a proud long-breathed tune over a rolling groove |
| canyon | Red rock towers, big sky, wind | 4/4, about 124, A minor to C major. Twangy electric guitar, banjo, a trumpet far away, galloping rhythm. Wide and adventurous, not comic |
| ice | Glittering ice, snow, cold clear air | 3/4, about 144 (felt in one), A flat major. A skating waltz: music box, celesta, vibraphone, plucked strings, wine glasses, then a glide of strings |
| bog | Murky ponds, reeds, frogs, bubbles | 4/4, about 84, heavy swing, C minor blues. Lazy swamp funk: low clarinet, tuba, jaw harp, pots and pans. Sly and funny |
| beach | Surf, palms, warm sand | 4/4, about 108, F major. Steel drum tune, nylon-like guitar off-beats, hand drums, electric bass; sea breeze, a wistful turn in the B part |
| cloud | Bouncing on soft clouds in a blue sky | 4/4, about 132 with a half-time feel, D flat major. Ocarina, soft pad, electric piano with rich ninths, plucked synth. Weightless, dreamy, bright |
| heaven | Golden light, gates, great calm | 4/4, about 76, E flat major. Choir, harp, strings, handbells, a noble hymn-like tune that opens out. Glorious but tender; must still move |
| hell | Brimstone, chains, grinning devils | 4/4 shuffle, about 152, E minor with flat 2 and flat 5. Power chords, organ, electric guitar tune, choir stabs, timpani. Wicked fun, heavy, never merely noisy |
| volcano | Lava rivers, eruptions, danger | 4/4, about 138, B minor. Hand drums and timpani in a driving 3+3+2, low brass, marimba ostinato, trumpet calls. Urgent and heroic |
| lab | Test tubes, glass, blinking machines | 4/4, about 120, E lydian with odd turns. Synth pluck, vibraphone, bubbling pure tones, singing robot answers, theremin glides. Clever, playful, precise |
| factory | Conveyor belts, pistons, gears | 4/4, about 112, G minor funk. A machine rhythm of club drums and pots that locks with electric bass; saxophone and brass section riffs |
| void | Nothing below, floating stone, silence | 4/4, about 66, F sharp minor, unstable centre. Dark pad, wine glasses, piano notes far apart, deep velvet bass. Beautiful and lonely, not horror; still has a tune and still develops |
| haunting | Old haunted grounds, mist, someone was here | 3/4, about 88, C sharp minor. Must not sound like Halloween: no theremin, no organ, no spooky harmonic-minor waltz. Piano, violin, cello-low strings, a broken music box that remembers the tune. Sad, elegant, uneasy |
| dessert | Cakes, cream, candy, sprinkles | 4/4, about 140, swing, D major. A pastry-shop two-beat: accordion or calliope, celesta, plucked strings, clarinet, tuba, brushes. Sugary, cheeky, quick key changes |
| cave | Dark stone, crystals, dripping water, echoes | 4/4, about 92, B minor dorian. Kalimba with echo, low marimba, hand drums, cane flute far off, upright bass. Deep, wondering, a groove you can walk to |
| space | Stars, planets, drifting far from home | 4/4, about 104, B flat major with chromatic-mediant shifts. Synth arpeggio, electric piano, saw lead, synth pad, velvet bass, electronic beat. Vast, hopeful, a bit homesick |
