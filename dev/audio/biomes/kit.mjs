// A small notation for writing Music Room songs as text. A song file in songs/ calls song(), and out comes the same score the
// Music Room saves (version 2: two-bar patterns, at most 26 of them, 32 clips and 12 lanes). How to write one: README.md here.
import { cleanScore, lane as blank, isDrum } from '../../../src/audio/score.js';
import { KITS } from '../../../src/audio/instruments.js';
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, ACC = { '#': 1, b: -1, '♯': 1, '♭': -1 };
export const pitch = (s) => { const m = /^([A-G])([#b]*)(-?\d)$/.exec(s); if (!m) throw Error(`not a note: "${s}"`); let p = LETTER[m[1]] + 12 * (+m[3] - 4); for (const c of m[2]) p += ACC[c]; return p; }; // semitones from C4
const pc = (s) => { const m = /^([A-G])([#b]*)$/.exec(s); if (!m) throw Error(`not a note name: "${s}"`); let p = LETTER[m[1]]; for (const c of m[2]) p += ACC[c]; return (p + 12) % 12; };
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export const nameOf = (p) => NAMES[((p % 12) + 12) % 12] + (4 + Math.floor(p / 12));
// ---- chords: C  Cm  C7  Cmaj7  Cm7  Cm7b5  Cdim7  Caug  Csus4  C7sus4  C6  Cm6  C9  Cmaj9  Cm9  Cadd9  C6/9  C5  C13  C7b9  C7#11 ... and /bass
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], '6/9': [0, 4, 7, 9, 14], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], mmaj7: [0, 3, 7, 11], m7b5: [0, 3, 6, 10], dim: [0, 3, 6], dim7: [0, 3, 6, 9],
  aug: [0, 4, 8], '7#5': [0, 4, 8, 10], 'maj7#5': [0, 4, 8, 11], sus2: [0, 2, 7], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10], '9sus4': [0, 5, 7, 10, 14], 9: [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], m11: [0, 3, 7, 10, 14, 17], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14],
  13: [0, 4, 7, 10, 14, 21], maj13: [0, 4, 7, 11, 14, 21], '7b9': [0, 4, 7, 10, 13], '7#9': [0, 4, 7, 10, 15], '7#11': [0, 4, 7, 10, 18], 'maj7#11': [0, 4, 7, 11, 18], '7b5': [0, 4, 6, 10], '7b13': [0, 4, 7, 10, 20] };
export function chord(sym) {
  let s = sym, bass = null; const slash = /^(.+)\/([A-G][#b]?)$/.exec(s); if (slash) { s = slash[1]; bass = pc(slash[2]); }
  const m = /^([A-G][#b]?)(.*)$/.exec(s), q = m && QUAL[m[2]]; if (!q) throw Error(`unknown chord "${sym}". Known endings: ${Object.keys(QUAL).join('  ')}`);
  const root = pc(m[1]); return { sym, root, bass: bass ?? root, tones: q.map((x) => (root + x) % 12) };
}
const bars = (text) => text.trim().replace(/^\||\|$/g, '').split('|').map((b) => b.trim());
const ditto = (list) => list.map((b, i) => { if (b !== '%') return b; let k = i; while (k && list[k] === '%') k--; if (list[k] === '%') throw Error('% needs a bar before it'); return list[k]; });
// chords of a part: 'Am7 | D7 G7 | Cmaj7:12 A7:4' -> [{ at, len, ...chord }] in sixteenths
export function chordLine(text, sig = 4) {
  const N = sig * 4, out = [];
  ditto(bars(text)).forEach((b, i) => {
    const t = b.split(/\s+/).filter(Boolean); let at = i * N;
    for (const x of t) { const m = /^(.*?)(?::(\d+))?$/.exec(x), len = m[2] ? +m[2] : N / t.length; out.push({ at, len, ...chord(m[1]) }); at += len; }
    if (at !== (i + 1) * N) throw Error(`chords, bar ${i + 1}: ${at - i * N} sixteenths instead of ${N}: "${b}"`);
  });
  return out;
}
// ---- notes: see README. Returns { bars, notes: [{ at, pitch, length, velocity }] }; `at` may have a fraction
function noteLine(text, sig, where) {
  const N = sig * 4, notes = [], list = ditto(bars(text));
  list.forEach((b, i) => {
    let at = i * N;
    for (const tok of b.match(/\([^)]*\)[^\s]*|\[[^\]]*\][^\s]*|[^\s]+/g) || []) {
      const m = /^(\([^)]*\)|\[[^\]]*\]|[A-G][#b]*-?\d|\.|_)([!?']*)(?::([\d.]+))?([!?']*)(?:\^([\d.]+))?(?:>([\d.]+))?$/.exec(tok);
      if (!m) throw Error(`${where}, bar ${i + 1}: cannot read "${tok}" in "${b}"`);
      const [, what, a, len, z, vel, late] = m, L = len ? +len : 4, marks = a + (z || '');
      let v = vel ? +vel : 1, gate = 1, d = late ? +late : 0; for (const c of marks) { if (c === '!') v *= 1.2; if (c === '?') v *= 0.65; if (c === "'") gate *= 0.45; }
      if (what === '_') { const last = Math.max(...notes.map((n) => n.at)); if (!notes.length) throw Error(`${where}: "_" with nothing to hold`); for (const n of notes) if (n.at === last) n.length += L; }
      else if (what[0] === '(') for (const p of what.slice(1, -1).trim().split(/\s+/)) notes.push({ at: at + d, pitch: pitch(p), length: L * gate, velocity: v });
      else if (what[0] === '[') { const run = what.slice(1, -1).trim().split(/\s+/), one = L / run.length; run.forEach((p, k) => { if (p !== '.') notes.push({ at: at + d + k * one, pitch: pitch(p), length: one * gate, velocity: v, even: run.length === 3 }); }); }
      else if (what !== '.') notes.push({ at: at + d, pitch: pitch(what), length: L * gate, velocity: v });
      at += L;
    }
    if (Math.abs(at - (i + 1) * N) > 1e-6) throw Error(`${where}, bar ${i + 1}: ${+(at - i * N).toFixed(3)} sixteenths instead of ${N}: "${b}"`);
  });
  return { bars: list.length, notes };
}
const DRUM_KEYS = { kick: 0, snare: 1, hat: 2, tom: 3, clap: 4, ohat: 5, rim: 6, crash: 7 };
export const drumNames = (voice) => (KITS[voice] ? KITS[voice].drums.map((d) => d[0].toLowerCase().replace(/ /g, '_')) : Object.keys(DRUM_KEYS));
const HIT = { X: 1.2, x: 0.9, o: 0.6, ',': 0.35 };
function drumLines(kit, voice, sig, where) {
  const N = sig * 4, notes = []; let most = 0, all = [];
  for (const [name, text] of Object.entries(kit)) {
    const k = drumNames(voice).indexOf(name) >= 0 ? drumNames(voice).indexOf(name) : DRUM_KEYS[name]; if (k == null) throw Error(`${where}: no drum "${name}" in ${voice}. It has ${drumNames(voice).join(', ')}`);
    const list = ditto(bars(text)).map((b) => b.replace(/\s/g, '')); all.push([name, k, list]); most = Math.max(most, list.length);
  }
  for (const [name, k, list] of all) {
    if (most % list.length) throw Error(`${where} ${name}: ${list.length} bars do not fit into ${most}`);
    for (let i = 0; i < most; i++) { const b = list[i % list.length]; if (b.length !== N) throw Error(`${where} ${name}, bar ${i % list.length + 1}: ${b.length} characters instead of ${N}: "${b}"`);
      [...b].forEach((c, j) => { if (c === '.' || c === '-') return; if (!HIT[c]) throw Error(`${where} ${name}: "${c}" is not one of X x o , .`); notes.push({ at: i * N + j, pitch: k, length: 1, velocity: HIT[c] }); }); }
  }
  return { bars: most, notes };
}
// ---- helpers that make a lane out of chords. All return the object a lane takes, so { ...comp(...), v: 0.8 } works.
// voicings: `size` chord tones inside [low, high], each as near as possible to the one before
export function voicings(line, { low = 'G3', high = 'C5', size = 4, omitBass = true } = {}) {
  const lo = pitch(low), hi = pitch(high); let last = null; return line.map((c) => {
    let t = [...new Set(c.tones)]; if (omitBass && t.length > size) t = t.filter((x) => x !== c.root); if (t.length > size) t = t.filter((x) => x !== (c.root + 7) % 12); t = t.slice(0, size);
    const options = []; for (let base = lo; base <= hi; base++) { if (!t.includes(((base % 12) + 12) % 12)) continue; const v = []; for (let p = base; p <= hi && v.length < t.length; p++) if (t.includes(((p % 12) + 12) % 12)) v.push(p); if (v.length === t.length) options.push(v); }
    if (!options.length) throw Error(`no room for ${c.sym} between ${low} and ${high}`);
    const cost = (v) => (last ? v.reduce((s, p) => s + Math.min(...last.map((q) => Math.abs(p - q))), 0) + 0.5 * Math.abs(v[0] - last[0]) + 0.5 * Math.abs(v.at(-1) - last.at(-1)) : Math.abs((v[0] + v.at(-1)) / 2 - (lo + hi) / 2)) + v.slice(1).filter((p, i) => p - v[i] === 1).length;
    last = options.reduce((a, b) => (cost(b) < cost(a) ? b : a)); return { ...c, voicing: last };
  });
}
const rhythm = (text, N) => ditto(bars(text)).map((b, i) => { b = b.replace(/\s/g, ''); if (b.length !== N) throw Error(`rhythm bar ${i + 1}: ${b.length} characters instead of ${N}: "${b}"`); return b; });
// comp('Am7 | D7', 'x--.x-..', ...): the chord on X x o , held through '-'
export function comp(chords, beat, o = {}) {
  const sig = o.sig || 4, N = sig * 4, line = voicings(chordLine(chords, sig), o), r = rhythm(beat, N), n = Math.round((line.at(-1).at + line.at(-1).len) / N), s = Array.from({ length: n }, (_, i) => r[i % r.length]).join(''), notes = [];
  for (let i = 0; i < s.length; i++) if (HIT[s[i]]) { let L = 1; while (s[i + L] === '-') L++; const c = line.find((c) => i >= c.at && i < c.at + c.len); c.voicing.forEach((p, k) => notes.push({ at: i + (o.strum || 0) * k, pitch: p, length: L * (o.gate || 1), velocity: HIT[s[i]] })); }
  return { made: { bars: n, notes } };
}
// arp('Am7 | D7', '0 2 1 3', { every: 2 }): walks the voicing; numbers past its top go up an octave, '.' rests
export function arp(chords, order, o = {}) {
  const sig = o.sig || 4, N = sig * 4, every = o.every || 2, line = voicings(chordLine(chords, sig), o), seq = order.trim().split(/\s+/), n = Math.round((line.at(-1).at + line.at(-1).len) / N), notes = [];
  for (let i = 0, k = 0; i < n * N; i += every, k++) { const x = seq[k % seq.length]; if (x === '.') continue; const c = line.find((c) => i >= c.at && i < c.at + c.len), V = c.voicing; notes.push({ at: i, pitch: V[((+x % V.length) + V.length) % V.length] + 12 * Math.floor(+x / V.length), length: every * (o.gate || 1), velocity: k % seq.length ? 0.85 : 1 }); }
  return { made: { bars: n, notes } };
}
export function song({ name, bpm, sig = 4, swing = 0, key = 'C', about = '', credit = '' }) {
  const lanes = new Map(), parts = new Map(); let order = null, N = sig * 4;
  const api = {
    // lane('tune', 'flute', { volume, pan, room, echo, filter, octave, ... }): one instrument of the song
    lane(id, voice, set = {}) { if (lanes.size >= 12) throw Error('12 lanes at most'); lanes.set(id, { ...blank(voice), volume: 1, ...set, voice, id, notes: [] }); return api; },
    // part('A', { chords: '...', tune: '...', drums: { kick: '...' } }): its length is the number of bars of its chords
    part(id, { chords, ...rest }) {
      const line = chordLine(chords, sig), length = Math.round((line.at(-1).at + line.at(-1).len) / N); if (length % 2) throw Error(`part ${id} has ${length} bars. A Music Room pattern is two bars, so use an even number`);
      const content = {};
      for (const [l, raw] of Object.entries(rest)) {
        const L = lanes.get(l); if (!L) throw Error(`part ${id}: no lane "${l}"`); if (raw == null) continue;
        const where = `part ${id}, ${l}`, o = typeof raw === 'string' ? { n: raw } : raw;
        const got = isDrum(L.voice) ? drumLines(Object.fromEntries(Object.entries(o).filter(([k]) => !['v', 'to', 'late'].includes(k))), L.voice, sig, where) : o.made || noteLine(o.n, sig, where);
        if (length % got.bars) throw Error(`${where}: ${got.bars} bars do not fit into the part's ${length}`);
        const v = o.v ?? 1, to = o.to ?? v, notes = [];
        for (let k = 0; k < length / got.bars; k++) for (const n of got.notes) { const at = n.at + k * got.bars * N + (o.late || 0); notes.push({ ...n, at, pitch: n.pitch + 12 * (o.oct || 0), velocity: n.velocity * (v + (to - v) * at / (length * N)) }); }
        content[l] = notes;
      }
      parts.set(id, { id, length, line, content }); return api;
    },
    // vary('A2', 'A', { flute: '...', drums: null }): a part like another, with some lanes replaced or (null) silent
    vary(id, from, change = {}) {
      const p = parts.get(from); if (!p) throw Error(`no part ${from}`); const { chords, ...rest } = change;
      const text = chords || p.line.reduce((s, c) => s + (c.at && c.at % N === 0 ? ' | ' : ' ') + c.sym + ':' + c.len, ''); api.part(id, { chords: text, ...rest }); const q = parts.get(id); if (q.length !== p.length) throw Error(`${id} and ${from} differ in length`);
      for (const [l, notes] of Object.entries(p.content)) if (!(l in rest)) q.content[l] = notes; return api;
    },
    order(text) { order = text.trim().split(/\s+/); return api; },
    done() {
      const seen = new Map(), clips = [], raw = { version: 2, levels: 1, name, sig, bpm, swing, credit, markers: [], order: [], tracks: [...lanes.values()].map(({ id, ...l }) => ({ ...l, notes: [] })) }, ids = [...lanes.keys()], form = []; let bar = 0;
      for (const id of order || parts.keys()) {
        const p = parts.get(id); if (!p) throw Error(`order: no part "${id}"`); form.push({ id, bar, length: p.length, line: p.line }); bar += p.length;
        for (let c = 0; c < p.length / 2; c++) {
          const own = ids.map((l) => (p.content[l] || []).filter((n) => Math.floor(n.at / (2 * N)) === c).map((n) => { const at = n.at - c * 2 * N, step = Math.floor(at + 1e-6), late = n.even && step % 4 === 2 ? 2 * swing : 0, delay = Math.round(Math.max(0, at - step - late) * 1000) / 1000; // the game swings this step itself, and a triplet should stay even
            if (delay > 0.95) throw Error(`part ${id}: a delay over 0.95 of a sixteenth`); if (n.pitch < -36 || n.pitch > 48) throw Error(`part ${id}: ${nameOf(n.pitch)} is outside C1-C8`); if (n.velocity > 1.5) throw Error(`part ${id}: velocity ${n.velocity.toFixed(2)} is over 1.5`);
            return { step, pitch: n.pitch, length: Math.round(Math.min(32, Math.max(0.25, n.length)) * 100) / 100, velocity: Math.round(n.velocity * 100) / 100, delay }; }));
          const key = JSON.stringify(own); if (!seen.has(key)) { const k = seen.size; seen.set(key, k); own.forEach((notes, i) => raw.tracks[i].notes.push(...notes.map((n) => ({ pattern: k, ...n })))); } clips.push(seen.get(key));
        }
      }
      if (seen.size > 26) throw Error(`${seen.size} different two-bar patterns. The Music Room holds 26: repeat something exactly`); if (clips.length > 32) throw Error(`${clips.length * 2} bars. The Music Room holds 64`);
      raw.order = clips; const score = cleanScore(raw); if (score.tracks.some((t, i) => t.notes.length !== raw.tracks[i].notes.length)) throw Error('the Music Room dropped notes (over 4096 in a lane)');
      return { score, meta: { ids, form, key, about, bars: bar, patterns: seen.size } };
    },
  };
  return api;
}
