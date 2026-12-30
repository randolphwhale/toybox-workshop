// Factory: pipeworks. The decks of a boiler house, packed with plumbing.
//   pipes    fat pipes in copper, cream, brick red and mustard run level round the block, with flanges, hand wheels and gauges. Blue tread plate on top.
//   boilers  upright copper and enamel boilers stand side by side, each with a fire door at its foot. Brass-coloured tread plate on top.
import { land } from './factoryLand.js';
import * as F from './factoryKit.js';
const { tone, shade } = F;
const DECK = '#6d9cbd', BRASS = '#e9b455', BACK = '#56506e', SOOT = '#7a4a45', IN = 0.34;
const COL = ['#e7985c', '#fbe9c8', '#dd6148', '#f3bd4c', '#55ab93', '#f3cf9a'];
const backing = (hex) => (g, put, R, w, h) => { g.fillStyle = shade(hex, 0.7); g.fillRect(0, 0, w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w / 1.5; i++) { F.panel(g, i * 1.5 + 0.015, j + 0.015, 1.47, 0.97, 0.05, hex, 0.96 + R() * 0.07, 0.03); for (const a of [0.1, 1.4]) for (const b of [0.1, 0.9]) F.stud(g, i * 1.5 + a, j + b, 0.026, hex); } };
const tubeRow = (g, w, y, r, hex) => { const f = g.createLinearGradient(0, y - r, 0, y + r); f.addColorStop(0, shade(hex, 0.92)); f.addColorStop(0.24, shade(hex, 1.4)); f.addColorStop(0.45, shade(hex, 1.0)); f.addColorStop(1, shade(hex, 0.52)); g.fillStyle = f; g.fillRect(0, y - r, w, r * 2); };
const ROW = [0.21, 0.31, 0.15, 0.15, 0.26, 0.34, 0.19];
const pipesFlat = (g, put, R, w, h) => { backing(BACK)(g, put, R, w, h); let y = 0.04; for (let i = 0; y + ROW[i % 7] * 2 < h; i++) { const r = ROW[i % 7], c = COL[i % 6]; tubeRow(g, w, y + r, r, c); for (let s = 0; s < 3; s++) { const x = (s + 0.2 + 0.3 * (i % 3)) * w / 3; const f = g.createLinearGradient(0, y - 0.04, 0, y + r * 2 + 0.04); f.addColorStop(0, shade(c, 1)); f.addColorStop(0.25, shade(c, 1.5)); f.addColorStop(0.5, shade(c, 0.95)); f.addColorStop(1, shade(c, 0.5)); g.fillStyle = f; F.rr(g, x, y - 0.03, 0.16, r * 2 + 0.06, 0.03); } y += r * 2 + 0.09; } };
const boilersFlat = (g, put, R, w, h) => { backing(SOOT)(g, put, R, w, h); const n = 4, W = w / n; for (let i = 0; i < n; i++) { const c = ['#e08a50', '#4fa08a', '#e08a50', '#fbe9c8'][i], x = i * W + 0.1, ww = W - 0.2, f = g.createLinearGradient(x, 0, x + ww, 0); f.addColorStop(0, shade(c, 0.55)); f.addColorStop(0.35, shade(c, 1.25)); f.addColorStop(0.55, shade(c, 1)); f.addColorStop(1, shade(c, 0.5)); g.fillStyle = f; g.fillRect(x, 0, ww, h); for (let y = 0.4; y < h; y += 1.0) { g.fillStyle = 'rgba(70,30,20,0.35)'; g.fillRect(x, y, ww, 0.14); for (let k = 0; k < 6; k++) F.stud(g, x + (k + 0.5) * ww / 6, y + 0.07, 0.03, c); } } };

function flanged(K, a, dir, l, r, c, at, o) { const R = [[0, r]]; for (const t of at) if (t > 0.12 && t < l - 0.12) R.push([t - 0.075, r, 1], [t - 0.075, r * 1.12 + 0.045, 1], [t - 0.012, r * 1.12 + 0.045, 1], [t - 0.012, r * 1.02, 1], [t + 0.012, r * 1.02, 1], [t + 0.012, r * 1.12 + 0.045, 1], [t + 0.075, r * 1.12 + 0.045, 1], [t + 0.075, r, 1]); R.push([l, r]); K.lathe(a, dir, R, c, o); }
function pipes(q) {
  const K = new F.Shop(), G = new F.Shop(), z = F.fit(q) ** 0.7, peak = Math.max(...q.body.map((b) => b.hi[1])), dark = tone('#40354a'), red = tone('#e0492f'), done = new Set();
  F.fillOut(K, q, IN, tone(BACK, q.shift.earth)); const plan = []; { let y = peak - (q.stretches.some((s) => s.f === 'top') ? 0.36 : 0.18), i = 0; const low = Math.min(...q.body.map((b) => b.lo[1])); while (y > low - 1 && i < 300) { const r = ROW[i % 7] * z; plan.push([y - r, r, tone(COL[i % 6]), i]); y -= r * 2 + 0.09 * z; i++; } }
  for (const w of F.kerbed(K, F.wallsOf(q, 0), IN, dark)) { const { F: P, a, b, y0, y1 } = w, along = [0, 0, 0], out = [0, 0, 0]; along[w.k] = 1; out[w.o] = w.sg; const mid = [];
    const H = y1 - y0, own = plan.filter(([y, r]) => y + r <= y1 - 0.02 && y - r >= y0 + 0.01); if (!own.length && H > 0.1) { const r = Math.min(0.2, H / 2 - 0.02); own.push([y0 + H / 2, r, tone(COL[3]), 3]); } // a thin slab: one pipe that fits
    for (const [y, r, c, i] of own) { const d = 0.05 - r, s0 = w.ca ? a - d : a, s1 = w.cb ? b + d : b; if (s1 - s0 < 0.06) continue; mid.push([y, r, d, i]);
      const at = F.bays(s0, s1, 2.3 + (i % 3) * 0.5, i).slice(0, -1).map(([, t]) => t - s0 + (i % 2 ? 0.35 : -0.3)); flanged(K, P(s0, y, d), along, s1 - s0, r, c, at, { seg: r > 0.18 ? 9 : 7 });
      for (const [on, s] of [[w.ca, a], [w.cb, b]]) if (on) { const [x, zz] = F.cornerAt(w, s, -d), id = [x, zz, y].map((v) => v.toFixed(2)).join(); if (done.has(id)) continue; done.add(id); const R1 = r * 1.1 + 0.02, H = r * 1.06 + 0.015; K.lathe([x, y - H, zz], [0, 1, 0], [[0, R1 * 0.72, 1], [H * 0.35, R1], [H * 1.65, R1], [H * 2, R1 * 0.72, 1]], c, { seg: 14, shine: 0.25 }); } }
    // hand wheels, gauges and clips in front
    const fat = mid.filter(([, r]) => r > 0.2 * z); if (fat.length && z > 0.7) for (const [f, t, i, Q] of F.bays(a, b, 2.1, w.plane, 5)) { if (t - f < 0.9) continue; const [y, r] = fat[Q() * fat.length | 0], s = f + (t - f) * (0.3 + 0.4 * Q()), k = Q(); if (y - 0.35 < y0 || y + 0.35 > y1) continue; if (k < 0.42) { K.lathe(P(s, y, -0.05), out, [[0, 0.09, 1], [0.12, 0.09, 1], [0.12, 0.05, 1], [0.2, 0.05, 1]], tone('#efb23f'), { seg: 8 }); F.wheel(K, P, s, y, 0.27, 0.12, 0.17, red, { dark, hub: tone('#fbe9c8'), turn: Q() * 6 }); } else if (k < 0.8) F.gauge(K, P, s, y, Math.min(0.26, r * 0.95), 0.1, Q); }
    // uprights that hold it all: iron straps bolted across the pipes
    if (y1 - y0 > 1) for (const [f, , i] of F.bays(a, b, 3.4, 3)) if (i) { K.box(P, f - 0.07, f + 0.07, y0, y1 - 0.02, -IN, 0.085, dark); for (let y = y1 - 0.25; y > y0 + 0.1; y -= 0.62) K.disc(P, f, y, 0.036, 0.07, 0.115, tone('#efb23f'), { seg: 6, bevel: 0.012 }); }
  }
  return F.parts(K, G);
}
function boilers(q) {
  const K = new F.Shop(), G = new F.Shop(), z = F.fit(q), r = (z < 1 ? 0.54 : 0.66) * z, d = 0.1 - r, C = ['#e08a50', '#4fa08a', '#e08a50', '#fbe9c8'].map((c) => tone(c)), band = tone('#8d4a34'), iron = tone('#4a3b46'), brass = tone('#efb23f'), fire = tone('#ff9a2e'), hot = tone('#ffd968'), done = []; F.fillOut(K, q, IN, tone(SOOT, q.shift.earth)); // the tallest walls first: a boiler on a corner stands there once
  for (const w of F.kerbed(K, F.wallsOf(q, 0), IN, iron).sort((u, v) => v.H - u.H)) { const { F: P, a, b, y0, y1, H } = w, top = y1 - (w.top ? 0.02 : 0); if (H < 0.2) continue;
    const s0 = w.ca ? a - d : a + r + 0.04, s1 = w.cb ? b + d : b - r - 0.04, n = Math.max(1, Math.round((s1 - s0) / (r * 2 + 0.12))), spots = s1 - s0 < r * 0.7 ? [w.ca ? s0 : w.cb ? s1 : (a + b) / 2] : Array.from({ length: n + 1 }, (_, i) => s0 + (s1 - s0) * i / n), levels = F.rows(q, w, [3.3], 1.1); if (b - a < r * 1.3) continue;
    spots.forEach((s) => { const p = P(s, 0, d);
      for (const [ya, yb, m] of levels) { const Q = F.chance(p[0], p[2], m), h = Math.min(yb, top) - ya, c = C[(Q() * 4) | 0], e = Math.min(0.26, h * 0.2), last = ya < y0 + 0.01, one = h > 0.03 && !done.some((o) => Math.hypot(o[0] - p[0], o[1] - p[2]) < 0.05 && o[2] < ya + 0.02 && o[3] > ya + h - 0.02); if (one) done.push([p[0], p[2], ya, ya + h]);
        if (one) { const N = [[0, r * 1.05, 1, iron], [Math.min(0.16, h * 0.12), r * 1.05, 1, iron], [Math.min(0.16, h * 0.12), r, 1]]; for (const t of h > 1.6 ? [0.36, 0.72] : h > 0.8 ? [0.55] : []) N.push([h * t - 0.06, r, 1], [h * t - 0.06, r + 0.035, 1, band], [h * t + 0.06, r + 0.035, 1, band], [h * t + 0.06, r, 1]); N.push([h - e, r], [h - e * 0.45, r * 0.93], [h - e * 0.1, r * 0.74], [h, r * 0.45, 1]); K.lathe([p[0], ya, p[2]], [0, 1, 0], N, c, { seg: 12, shine: 0.0 }); }
        if (z < 0.7 || h < 1.2) continue; // the face it turns to this side
        if (last) { const y = ya + 0.52, hw = 0.3; K.plate(P, F.arch(s, y - 0.3, hw + 0.09, 0.72), -0.1, 0.15, iron); G.plate(P, F.arch(s, y - 0.22, hw - 0.02, 0.52, 6), 0.05, 0.158, fire, { bevel: 0.004 }); G.plate(P, F.arch(s, y - 0.22, hw * 0.55, 0.3, 5), 0.05, 0.166, hot, { bevel: 0.004 }); for (const x of [-0.14, 0, 0.14]) K.box(P, s + x - 0.024, s + x + 0.024, y - 0.24, y + 0.32, 0.1, 0.19, iron, { bevel: 0 }); K.box(P, s - hw - 0.14, s + hw + 0.14, y - 0.4, y - 0.28, -0.1, 0.2, brass); }
        if (h > 1.9) F.gauge(K, P, s, ya + h * 0.54, 0.17, 0.12, Q); }
    });
    if (H > 0.9) for (let i = 0; i + 1 < spots.length; i++) { const s = (spots[i] + spots[i + 1]) / 2; K.lathe(P(s, y0, -0.1), [0, 1, 0], [[0, 0.075], [H * 0.62, 0.075, 1], [H * 0.62, 0.12, 1], [H * 0.62 + 0.09, 0.12, 1], [H * 0.62 + 0.09, 0.075, 1], [top - y0, 0.075]], brass, { seg: 6, shine: 0 }); }
  }
  return F.parts(K, G);
}
export default {
  id: 'factory_pipes', label: 'Factory: pipeworks', words: { cover: 'Deck', earth: 'Backing' }, design: { cover: DECK, earth: { v1: SOOT, v2: BACK } }, row: true,
  shape: { overhang: 0.16, capT: 0.3, capR: 0.14, capBevel: 0.1, bodyR: 0.12, bodyBevel: 0.06 }, lipShade: 0.78, sideTop: 1.0, sideBottom: 0.86, curved: {}, cover: F.COVER(DECK), sides: F.SIDES, blades: F.loose(0.035),
  vary: { label: 'Works',
    v2: { label: 'Pipes', cover: F.COVER(DECK, F.floorPaint('tread-blue', DECK, F.TREAD(DECK))), sides: F.both('v2', BACK, F.wallPaint('pipe-back', BACK, backing(BACK), 6, 3), F.wallPaint('pipe-flat', BACK, pipesFlat, 6, 4.02), IN), dress: pipes, landDress: land('pipes') },
    v1: { label: 'Boilers', design: { cover: BRASS, earth: { v1: SOOT, v2: SOOT } }, cover: F.COVER(BRASS, F.floorPaint('tread-brass', BRASS, F.TREAD(BRASS))), sides: F.both('v1', SOOT, F.wallPaint('boiler-back', SOOT, backing(SOOT), 6, 3), F.wallPaint('boiler-flat', SOOT, boilersFlat, 6, 3), IN), dress: boilers, landDress: land('boilers') } },
};
