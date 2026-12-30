// Heaven, Stained light: a floor of pearly coloured glass that turns slowly from one colour to the next, on ivory walls with windows that shine.
//   Lancets  tall pointed windows between slim buttresses
//   Roses    great round windows, with small round ones on low walls
import * as THREE from 'three';
import { floorPaint, along, blend, colour, GLASS_LIGHT, GOLD, picture, printed, putUv, rgb, smooth, soft, cells, STONE_LIGHT } from './heavenKit.js';
import { flatPaint, oneWall, put, standing, template, turned } from './desertKit.js';
import { places, sweep } from './edges.js';

const PEARL = '#f1e6f6', IVORY = '#fbeedb', LILAC = '#ddd3fa', OVER = 0.2, DEEP = 0.2, TAU = Math.PI * 2;
// ---- the floor: 18 m to a repeat. Panes about 1.8 m across, set in ivory
const HUES = ['#bfe6f7', '#c9dcfb', '#ddd0fa', '#f6cfe6', '#fdd3cb', '#fde6b8', '#d5f0d6'].map(rgb);
function panes() {
  const c = cells(10, 10, 641, 0.62, 0.035), field = soft(3, 3, 642), field2 = soft(2, 2, 643), own = soft(10, 10, 644), cloud = soft(20, 20, 645), lead = rgb('#fffaf0'), seam = rgb('#cdb6cf'), white = [255, 255, 255];
  return picture(1536, 1536, (u, v) => { const q = c(u, v), cu = u - q.x / 10, cv = v - q.y / 10, h = ((field(cu, cv) * 1.5 + field2(cu, cv) * 0.9 + own(cu, cv) * 0.22) % 1) * HUES.length, i = Math.floor(h) % HUES.length, a = blend(HUES[i], HUES[(i + 1) % HUES.length], smooth(0, 1, h % 1)), e = q.edge * 1.8;
    let col = blend(a, white, 0.34 * smooth(0.75, 0.0, Math.hypot(q.x + 0.12, q.y + 0.16)) + 0.12 * (cloud(u, v) - 0.4)); col = blend(col, blend(a, seam, 0.45), 0.5 * smooth(0.17, 0.05, e)); return blend(col, lead, smooth(0.062, 0.042, e)); });
}
const floor = floorPaint('heavenPanes', panes, 18, PEARL);
// ---- the windows, painted on one sheet: two lancets 1 m wide and 4 m tall, two roses of 2 m, two small roses of 1 m. Panes with a glow in them, between leads of gold
const JEWEL = { rose: '#ff86a8', amber: '#ffcf5a', aqua: '#66d6e6', violet: '#b796fb', sky: '#77bcff', mint: '#8fe3b4', coral: '#ffa488', cream: '#fff3cf' }, PX = 256;
function sheet() {
  if (typeof document === 'undefined') return null; const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1536; const g = cv.getContext('2d'); g.fillStyle = '#eeb63c'; g.fillRect(0, 0, 1024, 1536); g.lineJoin = 'round';
  const pane = (path, hue, x, y, r) => { const f = g.createRadialGradient(x, y, 0, x, y, r), c = rgb(JEWEL[hue]), to = (k, t) => `rgb(${blend(c, k, t).map(Math.round).join()})`; f.addColorStop(0, to([255, 255, 255], 0.62)); f.addColorStop(0.45, to([255, 255, 255], 0.22)); f.addColorStop(1, to([150, 60, 120], 0.1)); g.save(); g.beginPath(); path(); g.closePath(); g.fillStyle = f; g.fill(); g.strokeStyle = '#eeb63c'; g.lineWidth = 0.05 * PX; g.stroke(); g.restore(); };
  const poly = (ox, oy, pts) => () => pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](ox + x * PX, oy + y * PX)), disc = (x, y, r) => () => g.arc(x, y, r, 0, TAU);
  // lancets: diamonds one under another, each with four corner panes. The first starts under the point of the arch
  [[0, ['rose', 'amber', 'coral', 'violet'], ['violet', 'sky']], [256, ['sky', 'mint', 'aqua', 'amber'], ['aqua', 'rose']]].forEach(([ox, big, small]) => { const step = 0.8; g.save(); g.beginPath(); g.rect(ox, 0, 256, 1024); g.clip();
    for (let k = -1; k < 5; k++) { const y = 0.12 + k * step, m = y + step / 2; for (const s of [0, 1]) for (const [a, b, h] of [[y, m, small[(k + 2) % 2]], [m, y + step, small[(k + 3) % 2]]]) { const corner = a === y ? [[s, a], [0.5, a], [s, b]] : [[s, a], [0.5, b], [s, b]]; pane(poly(ox, 0, corner), h, ox + (s ? 0.82 : 0.18) * PX, (a === y ? a + 0.12 : b - 0.12) * PX, 0.42 * PX); }
      pane(poly(ox, 0, [[0.5, y], [0.98, m], [0.5, y + step], [0.02, m]]), big[(k + 4) % 4], ox + 0.46 * PX, (m - 0.04) * PX, 0.42 * PX); pane(disc(ox + 0.5 * PX, m * PX, 0.13 * PX), 'cream', ox + 0.47 * PX, (m - 0.03) * PX, 0.15 * PX); } g.restore(); });
  const rosette = (x, y, R, n, hues) => { const wedge = (a, b, r0, r1) => () => { g.arc(x, y, r1, a, b); g.arc(x, y, r0, b, a, true); }; for (let i = 0; i < n; i++) { const a = (i - 0.5) / n * TAU, b = (i + 0.5) / n * TAU, m = i / n * TAU; pane(wedge(a, b, R * 0.6, R), hues[1 + i % 2], x + Math.cos(m) * R * 0.82, y + Math.sin(m) * R * 0.82, R * 0.36); }
    for (let i = 0; i < n; i++) { const m = i / n * TAU, px = x + Math.cos(m) * R * 0.56, py = y + Math.sin(m) * R * 0.56; pane(() => g.ellipse(px, py, R * 0.29, R * 0.56 * Math.sin(Math.PI / n) * 0.98, m, 0, TAU), hues[3 + i % 2], px - R * 0.03, py - R * 0.04, R * 0.27); } pane(disc(x, y, R * 0.29), hues[0], x - R * 0.05, y - R * 0.06, R * 0.3); };
  rosette(768, 256, 256, 8, ['cream', 'sky', 'violet', 'rose', 'amber']); rosette(768, 1280, 256, 8, ['cream', 'aqua', 'sky', 'amber', 'violet']); rosette(640, 640, 128, 6, ['cream', 'violet', 'sky', 'amber', 'rose']); rosette(896, 640, 128, 6, ['cream', 'coral', 'amber', 'aqua', 'sky']); return cv;
}
let map = null; const shown = () => { if (!map) { const c = sheet(); if (c) { map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.flipY = false; } } return map; };
let glassMat = null; const windowGlass = () => (glassMat ||= printed('Window', shown, GLASS_LIGHT));
// a flat plate with an outline (metres), its front showing the sheet: at(x, y) -> the place on it in dots. Closed all round
function plate(points, depth, at) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map((p) => new THREE.Vector2(...p))), { depth, bevelEnabled: false }), P = g.attributes.position, uv = []; for (let i = 0; i < P.count; i++) { const [u, v] = at(P.getX(i), P.getY(i)); uv.push(u / 1024, v / 1536); } g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex([...Array(P.count).keys()]); return g; }
// a rim of gold round an outline: r wide on both sides of it, standing depth out
function rim(points, r, depth) { const n = points.length, off = (d) => points.map((p, i) => { const a = points[(i + n - 1) % n], b = points[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), m = [u[1] / lu + v[1] / lv, -u[0] / lu - v[0] / lv], k = 2 / (m[0] ** 2 + m[1] ** 2); return [p[0] + m[0] * d * Math.min(k, 1.6), p[1] + m[1] * d * Math.min(k, 1.6)]; });
  const rows = [[r, 0], [r * 0.75, depth * 0.85], [0, depth], [-r * 0.75, depth * 0.85], [-r, 0]], pos = [], idx = [], m = rows.length; for (const [d, z] of rows) for (const [x, y] of off(d)) pos.push(x, y, z); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, c = ((j + 1) % m) * n + i, e = ((j + 1) % m) * n + (i + 1) % n; idx.push(a, b, c, b, e, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const lancetOutline = (w, h) => { const r = w * 1.05, c = r - w / 2, top = Math.sqrt(r * r - c * c), a1 = Math.acos(c / r), out = [[-w / 2, 0], [w / 2, 0]]; for (let i = 0; i <= 5; i++) { const a = a1 * i / 5; out.push([-c + Math.cos(a) * r, h - top + Math.sin(a) * r]); } for (let i = 4; i >= 0; i--) { const a = a1 * i / 5; out.push([c - Math.cos(a) * r, h - top + Math.sin(a) * r]); } return out; };
const circle = (r, n) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r]);
const lancet = (w, h, k) => template(`heavenLancet${w},${h},${k}`, () => plate(lancetOutline(w, h), 0.08, (x, y) => [k * 256 + (x + 0.5) * 256, (h - y) * 256])), lancetRim = (w, h) => template(`heavenLancetRim${w},${h}`, () => rim(lancetOutline(w, h), 0.055, 0.15));
const rose = (big, k) => template(`heavenRose${big}${k}`, () => plate(circle(1, big ? 20 : 14), 0.08, (x, y) => (big ? [768 + x * 254, 256 + k * 1024 - y * 254] : [640 + k * 256 + x * 127, 640 - y * 127])));
const roseRim = (r) => template('heavenRoseRim' + r, () => rim(circle(r, r > 0.6 ? 20 : 14), r > 0.6 ? 0.075 : 0.055, 0.17));
const facing = (q, back, y, side = 0, k = 1) => new THREE.Matrix4().makeRotationY(Math.atan2(q.out[0], q.out[2])).setPosition(q.p[0] + q.along[0] * side - q.out[0] * back, y, q.p[2] + q.along[2] * side - q.out[2] * back).multiply(new THREE.Matrix4().makeScale(k, k, 1));
const W = [1, 1, 1], S = colour('#fff5e6'), S2 = colour('#f3e2d2'), G = colour(GOLD), BAND = [[-0.55, 0.05], [-0.1, 0.05], [-0.075, -0.05], [-0.14, -0.15], [-0.14, -0.24], [-0.55, -0.24]], LINE = [[-0.22, -0.2], [-0.12, -0.2], [-0.08, -0.25], [-0.12, -0.3], [-0.22, -0.3]], FOOT = [[-0.6, 0.26], [-0.32, 0.26], [-0.2, 0.18], [-0.16, 0.0], [-0.16, -0.05], [-0.6, -0.05]], BACK = OVER + DEEP + 0.02;
const small = (B, q, y, r, k, side = 0) => { put(B.gold, roseRim(0.5), facing(q, BACK, y, side, r / 0.5), G); putUv(B.window, rose(false, k), facing(q, BACK, y, side, r), W); };
function crown(B, e) { sweep(B.stone, e, BAND, S); sweep(B.gold, e, LINE, G); if (e.points.every((v) => v.drop > 1.2)) sweep(B.stone, e, FOOT, S2, { foot: true }); }
const buttress = () => template('heavenButtress', () => turned([[0, -0.02], [0.62, -0.02, 1], [0.62, 0.9, 1], [0.3, 1.0], [0, 1.0]], 4, {}).rotateY(Math.PI / 4));
function lancets(B, edges) {
  for (const e of edges) { crown(B, e); for (const q of places(e, 1.75, { margin: 0.35, least: 1, max: 110 })) { const room = q.room - 0.3 - 0.34; if (q.room < 0.75) continue; if (room < 0.85) { const r = Math.min(0.4, (q.room - 0.36) / 2 - 0.05); if (r > 0.16) small(B, q, q.low - 0.33 - (q.room - 0.36) / 2, r, q.i % 2); continue; }
      const rows = Math.max(1, Math.ceil(room / 4)), h = Math.floor((room / rows - 0.1) * 4) / 4, w = h < 1.3 ? 0.7 : 0.9; for (let k = 0; k < rows; k++) { const y = q.low - 0.36 - (room / rows) * k - h; put(B.gold, lancetRim(w, h), facing(q, BACK, y), G); putUv(B.window, lancet(w, h, (q.i + k) % 2), facing(q, BACK, y), W); }
      if (q.n > 1 && q.i < q.n - 1) { const H = q.room - 0.24 - 0.25 * q.tilt; if (H > 0.4) put(B.stone, buttress(), facing(q, BACK, q.low - q.room, q.w / 2).multiply(new THREE.Matrix4().makeScale(0.34, H, 0.36)), S); } } }
}
function roses(B, edges) {
  for (const e of edges) { crown(B, e); const drop = Math.min(...e.points.map((v) => v.drop)), tall = drop > 2.55, most = Math.min(3.1, drop - 0.7); /* on a high wall they are greater */ for (const q of places(e, tall ? Math.max(2.9, most + 0.75) : 1.5, { margin: tall ? 0.12 : 0.3, least: 0.8, max: 80 })) { if (q.room < 0.72) continue;
      if (!tall || q.room < 2.55 || q.w < 1.1) { const foot = q.room > 1.2 ? 0.26 : 0, r = Math.min(0.42, (q.room - 0.36 - foot) / 2 - 0.05); if (r > 0.16) small(B, q, q.low - 0.33 - (q.room - 0.33 - foot) / 2, r, q.i % 2); continue; }
      const room = q.room - 0.33 - 0.28, size = Math.min(Math.max(2.3, most), q.w + 0.1), rows = Math.max(1, Math.floor(room / size)), h = room / rows, r = Math.min(1.45, size / 2 - 0.12, h / 2 - 0.09); for (let k = 0; k < rows; k++) { const y = q.low - 0.33 - h * (k + 0.5); put(B.gold, roseRim(1), facing(q, BACK, y, 0, r), G); putUv(B.window, rose(true, (q.i + k) % 2), facing(q, BACK, y, 0, r), W);
        if (q.i < q.n - 1 && q.w > 2) for (const up of rows > 1 ? (k ? [0.5] : []) : [0.5, -0.5]) { const yy = y + up * h - Math.sign(up) * (k === 0 && up > 0 || k === rows - 1 && up < 0 ? 0.34 : 0); small(B, q, yy, 0.27 + 0.1 * (r - 1), (q.i + (up > 0 ? 0 : 1)) % 2, q.w / 2); } } } }
}
const wall = (hex) => ({ ...oneWall(hex, null), v2: { paint: flatPaint(hex), plain: flatPaint(hex), layers: [[999, DEEP, '#ffffff']] } });
export default {
  id: 'heaven_glass', label: 'Heaven: Stained light', words: { cover: 'Glass', earth: 'Wall' }, design: { cover: PEARL, earth: { v1: LILAC, v2: IVORY } },
  shape: { overhang: OVER, capT: 0.38, capR: 0.36, capBevel: 0.18, bodyR: 0.4, bodyBevel: 0.12 }, lipShade: 0.9, sideTop: 1, sideBottom: 0.9, blades: false,
  cover: { paint: flatPaint(PEARL), patch: 8, tint: { warm: [1.01, 1, 0.99], cool: [0.99, 0.99, 1.0], soft: [0.2, 0.8] }, glow: 0x0c0c12, material: { finish: GLASS_LIGHT, paint: floor } },
  sides: { tint: { warm: [1.01, 1, 0.99], cool: [0.98, 0.98, 1.0], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: '#241c1c', inset: DEEP, material: { finish: STONE_LIGHT } },
  vary: { label: 'Windows', v2: { label: 'Lancets', sides: wall(IVORY), ...along(lancets, { window: windowGlass }) }, v1: { label: 'Roses', sides: wall(LILAC), ...along(roses, { window: windowGlass }) } },
};
