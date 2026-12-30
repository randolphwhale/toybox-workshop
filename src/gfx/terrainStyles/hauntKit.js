// What the haunting grounds share. The bog's kit has the closed little shapes and the free edges, the desert's the pictures worked out point by point.
import { rng } from '../terrainPaint.js';
import { canvas } from '../terrainPaint.js';
import { hash } from './desertKit.js';

// strokes that follow a flow which repeats at the borders: grass combed into whorls, the grain of old wood
// flow(x, y) -> angle, x and y 0..1. tone(k, R) -> css colour, k = 0..1 through the pile
export function combed(S, { n, len, wide, flow, tone, base, seed = 5, step = 5 }) {
  return canvas(S, S, (g) => { const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, S, S); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < n; i++) { let x = R() * S, y = R() * S; const L = len[0] + R() * (len[1] - len[0]), P = [[x, y]]; let x0 = x, x1 = x, y0 = y, y1 = y;
      for (let d = 0; d < L; d += step) { const a = flow(x / S, y / S); x += Math.cos(a) * step; y += Math.sin(a) * step; P.push([x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      g.strokeStyle = tone(i / n, R); g.lineWidth = wide[0] + R() * (wide[1] - wide[0]);
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (x1 + ox < -4 || x0 + ox > S + 4 || y1 + oy < -4 || y0 + oy > S + 4) continue; g.beginPath(); P.forEach(([u, v], k) => (k ? g.lineTo(u + ox, v + oy) : g.moveTo(u + ox, v + oy))); g.stroke(); } } });
}
// even places along the whole of an edge from bogKit's edges(), round its corners too: fn(place, random source). The lattice is fixed to the land.
export function rimAlong(e, cell, salt, fn) { for (let i = Math.floor(e.start / cell); i * cell < e.end; i++) { const R = rng(hash(e.line % 9973, salt, i)), s = (i + 0.25 + 0.5 * R()) * cell; if (s > e.start && s < e.end) fn(s, R, i); } }
