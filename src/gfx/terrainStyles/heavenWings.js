// Heaven, Wings: land that is one great folded wing. Soft down to walk on, and feathers that hang over the edge.
//   Downy    two rows of short feathers with rosy tips over a breast of small down
//   Folded   short feathers over long flight feathers with sky-blue tips, down to the foot of the wall
import * as THREE from 'three';
import { floorPaint, along, colour, DOWN_LIGHT, putUv, rgb } from './heavenKit.js';
import { flatPaint, mix, oneWall, overlay, smooth, soft, template } from './desertKit.js';
import { places } from './edges.js';
import { rng } from '../terrainPaint.js';

const DOWN = '#f7f3f6', ROSY = '#fbdcd6', BLUE = '#cfe3fb', OVER = 0.2, DEEP = 0.26;
// ---- painted feathers: rows that lie over one another like tiles, each feather a little out of line. S metres to a repeat
const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
function plumage(seed, S, { ground, shade, tip, tints, wide, long, rows, count, sway }) {
  if (typeof document === 'undefined') return null; const N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), R = rng(seed), m = N / S, turn = soft(3, 3, seed + 1), list = [];
  g.fillStyle = css(rgb(ground)); g.fillRect(0, 0, N, N); g.lineCap = 'round';
  for (let j = 0; j < rows; j++) for (let i = 0; i < count; i++) list.push({ x: (i + (j % 2) / 2 + (R() - 0.5) * 0.22) / count, y: (j + (R() - 0.5) * 0.2) / rows, k: 0.92 + R() * 0.22, a: (R() - 0.5) * 0.16, tint: tints[Math.floor(R() * tints.length)] });
  list.reverse(); /* the upper rows lie over the lower ones */ for (const up of [1, 0, -1]) for (const q of list) for (const side of [-1, 0, 1]) { const x = (q.x + side) * N, y = (q.y + up) * N, w = wide * m * q.k / 2, l = long * m * q.k; if (x < -w * 2 || x > N + w * 2 || y < -l || y > N + l) continue;
    g.save(); g.translate(x, y); g.rotate(q.a + (turn(q.x, q.y) - 0.5) * sway); const shape = (d) => { g.beginPath(); g.moveTo(-w * 0.8 - d, -l * 0.5); g.bezierCurveTo(-w * 1.12 - d, l * 0.12, -w * 0.72 - d, l * 0.42 + d, 0, l * 0.5 + d); g.bezierCurveTo(w * 0.72 + d, l * 0.42 + d, w * 1.12 + d, l * 0.12, w * 0.8 + d, -l * 0.5); g.closePath(); };
    for (const [d, a] of [[7, 0.1], [4.5, 0.13], [2, 0.2]]) { g.fillStyle = css(rgb(shade), a); shape(d); g.fill(); }
    const f = g.createLinearGradient(0, -l * 0.5, 0, l * 0.5), c = rgb(q.tint); f.addColorStop(0, css(rgb(shade))); f.addColorStop(0.45, css(c)); f.addColorStop(0.8, css(c)); f.addColorStop(1, css(rgb(tip))); g.fillStyle = f; shape(0); g.fill();
    g.strokeStyle = css(rgb('#ffffff'), 0.75); g.lineWidth = m * 0.035; g.beginPath(); g.moveTo(0, -l * 0.2); g.quadraticCurveTo(w * 0.08, l * 0.1, 0, l * 0.36); g.stroke(); g.restore(); }
  return cv;
}
const floor = floorPaint('heavenDown', () => plumage(521, 12, { ground: DOWN, shade: '#c6cdec', tip: '#ffffff', tints: ['#f8f5fa', '#fdf5e6', '#e6f0fd', '#fde9e6'], wide: 1.7, long: 2.3, rows: 9, count: 8, sway: 0.7 }), 12, DOWN);
const breast = overlay('heavenBreast', () => plumage(522, 8, { ground: ROSY, shade: '#ecb4b4', tip: '#fff4ee', tints: ['#fbdcd6', '#fce3da', '#fad5d3'], wide: 0.98, long: 1.35, rows: 10, count: 9, sway: 0.2 }), 8, ROSY, 'wall');
// ---- a feather to hang up: its root at the origin, w wide and l long (metres), down to a round tip. Hollow behind, closed all round
function feather(w, l) { w = Math.round(w * 20) / 20; l = Math.round(l * 10) / 10;
  return template(`heavenFeather${w},${l}`, () => { const round = Math.min(l * 0.7, w * 1.1), ys = [0, (l - round) * 0.5, l - round, l - round * 0.62, l - round * 0.3, l - round * 0.1, l - round * 0.02], across = [-1, -0.5, 0, 0.5, 1], pos = [], idx = [], n = across.length;
    const half = (y) => { const t = Math.max(0, (y - (l - round)) / round); return w / 2 * (0.86 + 0.14 * smooth(0, l * 0.5, y)) * Math.max(0, 1 - t ** 2.1) ** 0.6; }, bow = (y) => 0.11 * Math.min(1.4, l) * (y / l) ** 2.2;
    for (const y of ys) for (const x of across) pos.push(x * half(y), -y, bow(y) + 0.085 * w * (1 - x * x) + (x === 0 ? 0.05 * w : 0)); const tip = pos.push(0, -l, bow(l)) / 3 - 1; // the front
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } const e = (ys.length - 1) * n; for (let i = 0; i < n - 1; i++) idx.push(e + i, tip, e + i + 1);
    const back = pos.length / 3; for (const y of ys) for (const x of [-1, 1]) pos.push(x * half(y), -y, bow(y)); pos.push(0, -l, bow(l)); for (let j = 0; j < ys.length - 1; j++) { const a = back + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const f = back + (ys.length - 1) * 2; idx.push(f, f + 1, f + 2); for (let i = 1; i < n - 1; i++) idx.push(0, i, i + 1); idx.push(0, n - 1, 0); idx.length -= 3; // behind, and across the root
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((v, i) => (i % 3 ? [] : [v / w + 0.5, -pos[i + 1] / 0.9])), 2)); g.userData = { w, l }; return g; }); }
const C = { root: colour('#e9e8f6'), pale: colour('#ffffff'), shaft: colour('#fff3d2'), rose: colour('#f7a9a6'), rosy: colour('#fcd3cb'), sky: colour('#7fb8f2'), blue: colour('#bcdcfb') };
const dye = (g, near, end, from) => { const { w, l } = g.userData; return (x, y) => { const t = -y / l, k = smooth(from, 1, t), r = 1 - smooth(0, 0.3, t), c = C.pale.map((v, i) => mix(mix(v, near[i], smooth(0, 0.5, k)), end[i], smooth(0.45, 1, k))); return Math.abs(x) < 0.02 * w ? c.map((v, i) => mix(v, C.shaft[i], 0.55 * (1 - k))) : c.map((v, i) => mix(v, C.root[i], 0.6 * r)); }; };
const at = (q, back, y, side, lean, twist = 0) => new THREE.Matrix4().makeRotationY(Math.atan2(q.out[0], q.out[2])).setPosition(q.p[0] + q.along[0] * side - q.out[0] * back, y, q.p[2] + q.along[2] * side - q.out[2] * back).multiply(new THREE.Matrix4().makeRotationZ(lean)).multiply(new THREE.Matrix4().makeRotationY(twist));
// one row along an edge. from, long: metres under the lip and of feather; half: moved on by half a feather, so that it shows between those of the row above
function row(B, edge, seed, { every, from, long, back, near, end, dyed = 0.45, half = false, over = 1.45 }) {
  places(edge, every, { margin: 0.12, least: 0.5, max: 150, corners: true }).forEach((q, i) => { const R = rng(seed + i * 7 + from * 31), corner = q.corner, w = (corner ? every : q.w) * over, l = Math.min(long * (0.95 + R() * 0.1), q.drop - from - 0.02); if (q.drop < 0.35 || l < 0.3) return; if (half && q.i === q.n - 1 && q.n > 1) return;
    const g = feather(Math.min(w, l * 1.1), l), low = q.low ?? q.lip; putUv(B.down, g, at(q, Math.min(back + (corner ? 0.05 : 0), q.deep * 0.8), low - from + 0.1, half ? q.w / 2 : 0, (R() - 0.5) * 0.09, corner ? 0 : 0.2), dye(g, near, end, dyed)); });
}
function downy(B, edges, q) { for (const e of edges) { row(B, e, 3, { every: 0.95, from: 0.75, long: 1.05, back: 0.27, near: C.rosy, end: C.rose, half: true }); row(B, e, 5, { every: 0.95, from: 0, long: 1.15, back: 0.12, near: C.rosy, end: C.rose }); } }
function folded(B, edges, q) {
  for (const e of edges) { const drop = Math.max(...e.points.map((v) => v.drop)), rows = Math.max(1, Math.ceil((drop - 0.5) / 2.7)), step = (drop - 0.5) / rows;
    for (let k = rows - 1; k >= 0; k--) row(B, e, 11 + k, { every: 0.66, from: 0.5 + step * k, long: step + (k < rows - 1 ? 0.45 : 0), back: 0.24, near: C.blue, end: C.sky, dyed: 0.62, half: k % 2 === 1, over: 1.4 });
    row(B, e, 5, { every: 1.05, from: 0, long: 1.0, back: 0.08, near: C.pale, end: C.blue, dyed: 0.6 }); }
}
export default {
  id: 'heaven_wings', label: 'Heaven: Wings', words: { cover: 'Down', earth: 'Feathers' }, design: { cover: DOWN, earth: { v1: BLUE, v2: ROSY } },
  shape: { overhang: OVER, capT: 0.4, capR: 0.36, capBevel: 0.19, bodyR: 0.4, bodyBevel: 0.12 }, lipShade: 0.9, sideTop: 1, sideBottom: 0.9, blades: false,
  cover: { paint: flatPaint(DOWN), patch: 7, tint: { warm: [1.01, 1, 0.99], cool: [0.98, 0.99, 1.0], soft: [0.2, 0.8] }, glow: 0x0c0c12, material: { finish: DOWN_LIGHT, paint: floor } },
  sides: { tint: { warm: [1.01, 1, 0.99], cool: [0.98, 0.98, 1.0], freq: [1 / 7, 1 / 4, 1 / 7] }, glow: '#1c1c26', inset: DEEP, material: { finish: DOWN_LIGHT } },
  vary: { label: 'Feathers',
    v2: { label: 'Downy', sides: { ...oneWall(ROSY, breast), crisp: { paint: breast.round(4) }, v2: { paint: flatPaint(ROSY), plain: flatPaint(ROSY), layers: [[999, DEEP, '#ffffff']], material: { paint: breast } } }, ...along(downy) },
    v1: { label: 'Folded', sides: { ...oneWall(BLUE, null) }, ...along(folded) } },
};
