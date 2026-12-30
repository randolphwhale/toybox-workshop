// Writes every biome song as the file the Music Room imports (Share > Import Toybox song), and one level that holds all of them.
//   node dev/audio/biomes/export.mjs <folder>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const ORDER = ['meadow', 'forest', 'desert', 'canyon', 'ice', 'bog', 'beach', 'cloud', 'heaven', 'hell', 'volcano', 'lab', 'factory', 'void', 'haunting', 'dessert', 'cave', 'space'];
export const NAMES = { ice: 'Ice', haunting: 'Haunting grounds', space: 'Outer space' };
export const label = (id) => NAMES[id] || id[0].toUpperCase() + id.slice(1);
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const load = async (id) => (await import(path.join(HERE, 'songs', id + '.mjs'))).default;
// leave out what the Music Room fills in by itself
const slim = (s) => ({ ...s, tracks: s.tracks.map((t) => ({ ...t, notes: t.notes.map(({ delay, ...n }) => (delay ? { ...n, delay } : n)) })) });
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2]; if (!out) throw Error('Give a folder'); fs.mkdirSync(out, { recursive: true }); const songs = {};
  for (const id of ORDER) { const { score } = await load(id); songs[id] = slim({ ...score, name: `${label(id)}: ${score.name}`.slice(0, 44) }); fs.writeFileSync(path.join(out, id + '.toybox-song.json'), JSON.stringify(slim(score))); }
  const level = { version: 1, name: 'Biome songs', settings: { sky: 'day', music: true, musicTrack: 'song:meadow', bpm: songs.meadow.bpm, timeSig: 4, swing: songs.meadow.swing }, ext: { songs }, parts: [['start', [0, 0.1, 0], [1, 1, 1]], ['terrain_block', [0, -1, 0], [14, 1, 14]]].map(([type, pos, scale], i) => ({ id: 'p' + i, type, pos, rot: [0, 0, 0], scale, props: {} })) };
  fs.writeFileSync(path.join(out, 'All biome songs.toybox.json'), JSON.stringify(level));
}
