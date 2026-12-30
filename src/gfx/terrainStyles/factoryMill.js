// Factory: mill. An old factory hall seen from outside; Lad runs over its roof.
//   brick  a hall of red brick with piers, a cream cornice and tall arched windows, some still lit. The roof is green copper sheet with a few skylights.
//   tin    a shed of mustard-yellow corrugated iron on a green frame, with big sliding doors and fans. The roof is painted rust red.
import { land } from './factoryLand.js';
import * as F from './factoryKit.js';
const { tone, shade } = F;
const BRICK = '#cf5f43', CREAM = '#ffeecb', ROOF = '#52c0a2', TIN = '#f7bd4a', RED = '#d9694a';

// ---- paintings ----
const brickwork = (g, put, R, w, h) => { const H = 0.25, W = 0.5; g.fillStyle = shade('#e79a78', 1); g.fillRect(0, 0, w, h); const tones = ['#cf5f43', '#d56b4c', '#c5553c', '#dc7654', '#cb5a40', '#d0634a'];
  for (let j = 0; j * H < h - 0.01; j++) for (let i = 0; i * W < w - 0.01; i++) { const c = tones[R() * tones.length | 0], k = 0.97 + R() * 0.06; put(i * W + (j % 2 ? W / 2 : 0) + W / 2, j * H + H / 2, 0.4, (x, y) => { x -= W / 2; y -= H / 2; g.fillStyle = shade(c, 0.8 * k); F.rr(g, x + 0.014, y + 0.014, W - 0.028, H - 0.028, 0.035); g.fillStyle = shade(c, 1.12 * k); F.rr(g, x + 0.014, y + 0.014, W - 0.034, H - 0.05, 0.035); g.fillStyle = shade(c, k); F.rr(g, x + 0.026, y + 0.034, W - 0.056, H - 0.07, 0.03); }); }
  F.worn(g, put, R, w, h, 26, 0.09); };
const paneGrid = (g, x, y, w, h, nx, ny, lit) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { g.fillStyle = lit(i, j) ? '#ffcf5e' : '#3d6b74'; g.fillRect(x + i * w / nx + 0.03, y + j * h / ny + 0.03, w / nx - 0.06, h / ny - 0.06); } };
const windowed = (g, put, R, w, h) => { brickwork(g, put, R, w, h); for (let i = 0; i < 3; i++) { const x = (i + 0.5) * w / 3; g.fillStyle = '#ffeecb'; g.fillRect(i * w / 3 - 0.001, 0, 0, 0); g.beginPath(); g.moveTo(x - 0.68, 3.1); g.lineTo(x - 0.68, 1.45); g.arc(x, 1.45, 0.68, Math.PI, 0); g.lineTo(x + 0.68, 3.1); g.fill(); g.save(); g.beginPath(); g.moveTo(x - 0.52, 2.95); g.lineTo(x - 0.52, 1.45); g.arc(x, 1.45, 0.52, Math.PI, 0); g.lineTo(x + 0.52, 2.95); g.clip(); g.fillStyle = '#29474f'; g.fillRect(x - 1, 0, 2, 4); paneGrid(g, x - 0.52, 0.9, 1.04, 2.05, 3, 5, (a, b) => (a * 7 + b * 5 + i * 3) % 6 === 0); g.restore(); } g.fillStyle = '#ffeecb'; g.fillRect(0, 0.18, w, 0.24); g.fillStyle = 'rgba(80,20,20,0.3)'; g.fillRect(0, 0.42, w, 0.06); };
const roof = (hex) => (g, put, R, w, h) => { const n = 7, W = w / n; g.fillStyle = shade(hex, 0.66); g.fillRect(0, 0, w, h);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * W, y = j * W, k = 0.97 + R() * 0.06;
    F.panel(g, x + 0.016, y + 0.016, W - 0.032, W - 0.032, 0.07, hex, k, 0.034); for (const a of [0.13, W - 0.13]) for (const b of [0.13, W - 0.13]) F.stud(g, x + a, y + b, 0.032, hex); }
  F.worn(g, put, R, w, h, 30, 0.05); };
const ribs = (g, w, h, hex) => { const W = 0.25; for (let i = 0; i * W < w - 0.01; i++) { const f = g.createLinearGradient(i * W, 0, (i + 1) * W, 0); f.addColorStop(0, shade(hex, 0.74)); f.addColorStop(0.22, shade(hex, 0.96)); f.addColorStop(0.45, shade(hex, 1.24)); f.addColorStop(0.62, shade(hex, 1.04)); f.addColorStop(1, shade(hex, 0.74)); g.fillStyle = f; g.fillRect(i * W, 0, W + 0.01, h); } };
const tin = (g, put, R, w, h) => { ribs(g, w, h, TIN); for (let j = 0; j * 2 < h; j++) { g.fillStyle = 'rgba(110,50,10,0.32)'; g.fillRect(0, j * 2 + 1.98, w, 0.035); g.fillStyle = 'rgba(255,246,206,0.4)'; g.fillRect(0, j * 2 + 2.015 - (j * 2 + 2.015 >= h ? h : 0), w, 0.03); }
  for (let i = 0; i < 16; i++) { const x = R() * w, y = Math.floor(R() * h / 2) * 2 + 0.02, l = 0.25 + R() * 0.5; put(x, y, 1, (X, Y) => { const f = g.createLinearGradient(0, Y, 0, Y + l); f.addColorStop(0, 'rgba(190,86,30,0.42)'); f.addColorStop(1, 'rgba(190,86,30,0)'); g.fillStyle = f; F.rr(g, X, Y, 0.07 + 0.05 * R(), l, 0.03); }); } };
const tinRound = (g, put, R, w, h) => { tin(g, put, R, w, h); g.fillStyle = '#2f7a5c'; for (let i = 0; i < 2; i++) g.fillRect(i * w / 2 - 0.0, 0, 0.26, h); g.fillRect(0, 0.2, w, 0.2); };

// ---- models ----
// a skylight in place of one of the roof's plates; some are lit from inside
function skylights(K, G, q, share, g1) { for (const { F: P, R } of F.floorSpots(q, { g: 8 / 7, m: 0.75, share })) { const h = 8 / 14 - 0.03, on = R() < 0.6, c = tone(on ? '#ffc64a' : g1); K.box(P, -h, h, -h, h, -0.02, 0.02, tone(CREAM)); for (const a of [-1, 1]) for (const b of [-1, 1]) (on ? G : K).box(P, a < 0 ? -h + 0.12 : 0.03, a < 0 ? -0.03 : h - 0.12, b < 0 ? -h + 0.12 : 0.03, b < 0 ? -0.03 : h - 0.12, 0, 0.026, a === b ? c : c.map((v) => v * 0.9), { bevel: 0.004 }); } }
function hall(q) {
  const K = new F.Shop(), G = new F.Shop(), e = q.shift.earth, brick = tone('#c9573d', e), light = tone('#dc7354', e), cream = tone(CREAM), stone = tone('#d9b48c'), frame = tone('#2f5a60'), glass = tone('#4b8791'), sky = tone('#79b7b9'), lit = tone('#ffc64a');
  for (const w of F.wallsOf(q, 0.01)) { const { F: P, a, b, y0, y1, H } = w, z = F.fit(q), pw = 0.2 * z ** 0.5, OUT = 0.1; if (H < 0.35) continue; const top = y1 - (w.top ? 0.04 : 0), corn = H > 0.9, cy = corn ? top - 0.3 : top;
    for (const [on, s] of [[w.ca, w.a], [w.cb, w.b]]) if (on) { const sg = s === a ? 1 : -1, c = [0, 0]; c[w.k ? 1 : 0] = s + sg * (pw - OUT); c[w.k ? 0 : 1] = w.plane - w.sg * (pw - OUT); K.post(c[0], c[1], pw, y0, cy + 0.02, brick); if (corn) K.post(c[0], c[1], pw + 0.02, cy, top - 0.01, cream); if (H > 1.4) K.post(c[0], c[1], pw + 0.035, y0 - 0.02, y0 + 0.36, stone); }
    const A = w.ca ? a + 2 * pw - OUT : a, C = w.cb ? b - 2 * pw + OUT : b; if (C - A < 0.15) continue;
    if (corn) { K.box(P, A - 0.02, C + 0.02, cy + 0.08, top - 0.01, -0.1, 0.11, cream); K.box(P, A - 0.02, C + 0.02, cy - 0.04, cy + 0.08, -0.1, 0.06, light); }
    if (H > 1.4) K.box(P, A - 0.02, C + 0.02, y0 - 0.02, y0 + 0.3, -0.1, 0.09, stone);
    const lo = y0 + (H > 1.4 ? 0.3 : 0.05), hi = cy - 0.04, floors = Math.max(1, Math.round((hi - lo) / 2.9)), fh = (hi - lo) / floors, B = F.bays(A, C, 2.35, w.plane, w.k);
    for (const [f, t, i] of B) { if (i && t - f > 1.2) K.box(P, f - 0.17, f + 0.17, lo - 0.1, hi + 0.02, -0.1, 0.085, brick); }
    for (let n = 0; n < floors; n++) { const ya = lo + n * fh; if (n) K.box(P, A - 0.02, C + 0.02, ya - 0.08, ya + 0.08, -0.1, 0.105, cream);
      for (const [f, t, i, R] of B) { const hw = Math.min(0.62, (t - f) / 2 - 0.36), wh = Math.min(2.05, fh - 0.62), s = (f + t) / 2; if (hw < 0.24 || wh < 0.62) continue; const y = ya + (fh - wh) / 2 - 0.02, h2 = Math.max(wh, hw * 1.3);
        K.plate(P, F.arch(s, y, hw + 0.12, h2 + 0.12), -0.05, 0.05, cream, { bevel: 0.025 }); K.plate(P, F.arch(s, y + 0.02, hw, h2 - 0.02), 0, 0.058, frame, { bevel: 0.004, edge: 0.7 }); K.box(P, s - hw - 0.2, s + hw + 0.2, y - 0.1, y + 0.04, -0.05, 0.15, cream);
        const nx = hw > 0.42 ? 3 : 2, ny = Math.max(1, Math.round((h2 - hw) / 0.42)), gy = (h2 - hw - 0.02) / ny, gx = hw * 2 / nx, on = R() < 0.42; // panes, in a warm light where somebody is still at work
        for (let u = 0; u < nx; u++) for (let v = 0; v < ny; v++) { const x0 = s - hw + u * gx + 0.035, x1 = x0 + gx - 0.07, g0 = y + 0.05 + v * gy, l = on ? R() < 0.85 : R() < 0.06; (l ? G : K).box(P, x0, x1, g0, g0 + gy - 0.07, 0.04, 0.07, l ? lit : R() < 0.22 ? sky : glass, { bevel: 0.008, back: true }); }
        const cy2 = y + h2 - hw + 0.0; for (let u = 0; u < nx; u++) { const t0 = Math.PI * u / nx + 0.07, t1 = Math.PI * (u + 1) / nx - 0.07, r = hw - 0.05, pts = [[s + Math.cos((t0 + t1) / 2) * 0.1, cy2 + 0.02 + Math.sin((t0 + t1) / 2) * 0.1]]; for (let m = 0; m <= 3; m++) { const tt = t0 + (t1 - t0) * m / 3; pts.push([s + Math.cos(tt) * r, cy2 + 0.02 + Math.sin(tt) * (r - 0.02)]); } (on ? G : K).plate(P, pts, 0.04, 0.07, on ? lit : glass, { bevel: 0.008 }); }
        K.plate(P, [[s - 0.09, y + h2 - 0.06], [s + 0.09, y + h2 - 0.06], [s + 0.13, y + h2 + 0.19], [s - 0.13, y + h2 + 0.19]], 0, 0.09, cream); } }
  }
  skylights(K, G, q, 0.1, '#79b7b9'); return F.parts(K, G);
}
function shed(q) {
  const K = new F.Shop(), G = new F.Shop(), e = q.shift.earth, green = tone('#2f7d5e'), deep = tone('#23604a'), cream = tone(CREAM), door = tone('#e0563c'), door2 = tone('#3f9b86'), dark = tone('#3c3230'), steel = tone('#efe3c8'), foot = tone('#b9825a');
  for (const w of F.wallsOf(q, 0.01)) { const { F: P, a, b, y0, y1, H } = w, z = F.fit(q), pw = 0.15 * z ** 0.5, OUT = 0.11; if (H < 0.35) continue; const top = y1 - (w.top ? 0.04 : 0);
    for (const [on, s] of [[w.ca, w.a], [w.cb, w.b]]) if (on) { const sg = s === a ? 1 : -1, c = [0, 0]; c[w.k ? 1 : 0] = s + sg * (pw - OUT); c[w.k ? 0 : 1] = w.plane - w.sg * (pw - OUT); K.post(c[0], c[1], pw, y0, top - 0.01, green); }
    const A = w.ca ? a + 2 * pw - OUT : a, C = w.cb ? b - 2 * pw + OUT : b; if (C - A < 0.15) continue;
    if (H > 0.8) { K.box(P, A - 0.02, C + 0.02, top - 0.24, top - 0.01, -0.1, 0.08, green); K.box(P, A - 0.02, C + 0.02, y0 - 0.02, y0 + 0.2, -0.1, 0.07, deep); } else continue;
    const lo = y0 + 0.2, hi = top - 0.24, floors = Math.max(1, Math.round((hi - lo) / 3.1)), fh = (hi - lo) / floors, B = F.bays(A, C, 3.1, w.plane, w.k);
    for (const [f, , i] of B) if (i) { K.box(P, f - 0.09, f + 0.09, lo - 0.1, hi + 0.02, -0.1, 0.075, green); }
    for (let n = 0; n < floors; n++) { const ya = lo + n * fh; if (n) K.box(P, A - 0.02, C + 0.02, ya - 0.08, ya + 0.08, -0.1, 0.07, green);
      for (const [f, t, i, R] of B) { const s = (f + t) / 2, room = t - f, what = (i + n + (R() * 2 | 0)) % 3; if (fh < 1.1 || room < 1.1) continue;
        if (what === 0 && room > 1.7 && n === 0 && fh > 1.5) { // a sliding door on its rail
          const hw = Math.min(0.95, room / 2 - 0.3), h = Math.min(2.2, fh - 0.42), y = ya, c = R() < 0.5 ? door : door2; K.box(P, s - hw - 0.22, s + hw + 0.22, y + h + 0.03, y + h + 0.15, 0, 0.14, dark); for (const x of [-0.6, 0.6]) K.disc(P, s + x * hw, y + h + 0.05, 0.08, 0.02, 0.17, steel, { seg: 8 });
          for (const sg of [-1, 1]) { const x0 = sg < 0 ? s - hw : s + 0.015, x1 = sg < 0 ? s - 0.015 : s + hw; K.box(P, x0, x1, y, y + h, -0.02, 0.07, c.map((v) => v * 0.8)); const m = 0.12; for (const [p, r, u, v] of [[x0, x0 + m, y, y + h], [x1 - m, x1, y, y + h], [x0, x1, y, y + m], [x0, x1, y + h - m, y + h]]) K.box(P, p, r, u, v, 0.02, 0.11, c); K.bar(P, sg < 0 ? [x0 + m * 0.7, y + m * 0.7] : [x1 - m * 0.7, y + m * 0.7], sg < 0 ? [x1 - m * 0.7, y + h - m * 0.7] : [x0 + m * 0.7, y + h - m * 0.7], 0.11, 0.03, 0.1, c); K.box(P, s + sg * 0.075 - 0.03, s + sg * 0.075 + 0.03, y + h * 0.4, y + h * 0.6, 0.06, 0.16, cream); }
        } else if (what === 1) { // a fan in a round cowl
          const r = Math.min(0.58, room / 2 - 0.24, fh / 2 - 0.2), y = ya + fh * 0.56; K.disc(P, s, y, r, -0.02, 0.13, cream, { seg: 18 }); K.disc(P, s, y, r * 0.82, 0.02, 0.137, dark, { seg: 18, bevel: 0.004 }); const t0 = R() * 6; for (let m = 0; m < 5; m++) { const t = t0 + m / 5 * F.TAU, c = Math.cos(t), d = Math.sin(t), l = r * 0.74; K.plate(P, [[s + c * r * 0.1 - d * 0.03, y + d * r * 0.1 + c * 0.03], [s + c * l + d * r * 0.05, y + d * l - c * r * 0.05], [s + c * l * 0.93 - d * r * 0.34, y + d * l * 0.93 + c * r * 0.34]], 0.1, 0.165, steel, { bevel: 0.01 }); } K.disc(P, s, y, r * 0.2, 0.1, 0.2, door, { seg: 10 });
        } else { // a long window, lit
          const hw = Math.min(1.0, room / 2 - 0.26), hh = Math.min(0.42, fh / 2 - 0.25), y = ya + fh * 0.58, on = R() < 0.6; K.box(P, s - hw, s + hw, y - hh, y + hh, -0.02, 0.09, cream); const nx = Math.max(2, Math.round(hw / 0.27)), gx = (hw * 2 - 0.12) / nx; for (let u = 0; u < nx; u++) for (const v of [0, 1]) (on ? G : K).box(P, s - hw + 0.06 + u * gx + 0.02, s - hw + 0.06 + (u + 1) * gx - 0.02, y - hh + 0.08 + v * (hh - 0.07), y - 0.02 + v * (hh - 0.05), 0.05, 0.097, on ? tone('#ffc64a') : tone('#4b8791'), { bevel: 0.006 });
          K.box(P, s - hw - 0.06, s + hw + 0.06, y - hh - 0.08, y - hh + 0.02, 0, 0.15, green); } } }
  }
  skylights(K, G, q, 0.07, '#79b7b9'); return F.parts(K, G);
}
const roofPaint = (key, hex) => F.floorPaint(key, hex, roof(hex), 1.04);
const wall = (key, hex, f, w = 6, h = 3) => F.overlay(key, F.drawn(w, h, 128, f), w, hex, 'wall', 1, h / w);
export default {
  id: 'factory_mill', label: 'Factory: mill', words: { cover: 'Roof', earth: 'Walls' }, design: { cover: ROOF, earth: { v1: TIN, v2: BRICK } }, row: true,
  shape: { overhang: 0.16, capT: 0.36, capR: 0.16, capBevel: 0.12, bodyR: 0.12, bodyBevel: 0.09 }, lipShade: 0.78, sideTop: 1.05, sideBottom: 0.86, curved: {},
  cover: { paint: F.flatPaint(ROOF), patch: 7, glow: '#22201a', tint: { warm: [1.04, 1, 0.95], cool: [0.95, 0.97, 1.0], soft: [0.2, 0.8] }, material: { finish: F.warm(0.6) } },
  sides: { tint: { warm: [1.03, 1, 0.97], cool: [0.95, 0.93, 0.93], freq: [1 / 7, 1 / 3, 1 / 7] }, glow: '#3a1f14', material: { finish: F.warm(0.7) } },
  blades: F.loose(0.035),
  vary: { label: 'Building',
    v2: { label: 'Brick hall', cover: { material: { paint: roofPaint('mill-roof', ROOF) } }, sides: F.both('v2', BRICK, wall('mill-brick', BRICK, brickwork, 6, 3), wall('mill-windows', BRICK, windowed, 8, 4)), dress: hall, landDress: land('hall') },
    v1: { label: 'Tin shed', design: { cover: RED, earth: { v1: TIN, v2: TIN } }, cover: { paint: F.flatPaint(RED), material: { paint: roofPaint('shed-roof', RED) } }, sides: F.both('v1', TIN, wall('shed-tin', TIN, tin, 6, 4), wall('shed-frame', TIN, tinRound, 6, 4)), dress: shed, landDress: land('shed') } },
};
