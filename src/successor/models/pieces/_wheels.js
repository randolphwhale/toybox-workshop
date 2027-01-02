// Wheels that are unlocked and fitted in the garage. Each fits every successor kart: it takes the kart's own wheel sizes and never grows
// past them by more than 3 cm, so mudguards and the road stay clear. wheelsFor(name) -> { geo(axle), pic(accent) }
import * as K from '../kit.js';
import * as Q from './_karts.js';
const { TAU } = K;
const ring = (g, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
// blocks standing round the tread: n of them in rows across, each [half width across, length round], painted plain tyre colour by their place on the picture
function blocks({ r, w }, { n, rows, size: [a, b], high, slant = 0, at = [0.5, 0.04] }) {
  const list = []; rows.forEach((x, k) => { for (let i = 0; i < n; i++) { const g = K.rbox(a * w, high * 2, b, 0.012, 1), t = (i + (k % 2) / 2) / n * TAU; g.rotateY(slant * (x < 0 ? -1 : 1)); g.translate(0, r + high * 0.1, 0); g.rotateX(t); g.translate(x * w, 0, 0); list.push(Q.lay(g, () => at)); } });
  return K.merge(list);
}
const STYLES = {
  // wide, flat and bare: a yellow ring on the wall, five broad blades
  slicks: { geo: (q) => Q.wheelGeo({ ...q, fat: 1.12 }), pic: (accent) => Q.wheelPic((g, R) => {
    ring(g, R * 0.76, R * 0.1, accent); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); K.poly(g, [[-R * 0.15, -R * 0.5], [R * 0.15, -R * 0.5], [R * 0.05, 0], [-R * 0.05, 0]], '#3d4152'); K.poly(g, [[-R * 0.15, -R * 0.5], [-R * 0.09, -R * 0.5], [-R * 0.02, 0], [-R * 0.05, 0]], '#697087'); g.restore(); }
    K.oval(g, 0, 0, R * 0.15, R * 0.15, accent); }, { wall: '#2a2a34', rim: 0.58 }) },
  // chunky blocks in two slanting rows, a plain steel dish with six bolts
  knobblies: { geo: (q) => K.merge([Q.wheelGeo({ ...q, fat: 0.9 }), blocks(q, { n: 11, rows: [-0.25, 0.25], size: [0.42, q.r * 0.3], high: 0.024, slant: 0.35 })]), pic: () => Q.wheelPic((g, R) => {
    K.oval(g, 0, 0, R * 0.47, R * 0.47, '#c9d0dd'); K.oval(g, 0, 0, R * 0.3, R * 0.3, '#8b94a8'); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; K.oval(g, Math.cos(a) * R * 0.38, Math.sin(a) * R * 0.38, R * 0.045, R * 0.045, '#4d5468'); } K.oval(g, 0, 0, R * 0.15, R * 0.15, '#4d5468'); }, { tyre: '#33302f', wall: '#5a5350' }) },
  // pale studs in three rows, a snow-blue rim with six arms
  studs: { geo: (q) => K.merge([Q.wheelGeo(q), blocks(q, { n: 12, rows: [-0.3, 0, 0.3], size: [0.13, 0.05], high: 0.026, at: [0.5, 0.23] })]), pic: () => Q.wheelPic((g, R) => {
    K.oval(g, 0, 0, R * 0.47, R * 0.47, '#2f6f9f'); for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); K.poly(g, [[-R * 0.045, 0], [-R * 0.045, -R * 0.48], [R * 0.045, -R * 0.48], [R * 0.045, 0]], '#eaf7ff'); K.poly(g, [[0, -R * 0.2], [R * 0.15, -R * 0.36], [R * 0.15, -R * 0.44], [0, -R * 0.29], [-R * 0.15, -R * 0.44], [-R * 0.15, -R * 0.36]], '#eaf7ff'); g.restore(); }
    K.oval(g, 0, 0, R * 0.12, R * 0.12, '#eaf7ff'); }, { rim: 0.58, wall: '#9fdcff' }) },
};
const geos = new Map(), pics = new Map(), once = (m, k, f) => (m.has(k) ? m.get(k) : (m.set(k, f()), m.get(k)));
export function wheelsFor(name, ax, accent) {
  const s = STYLES[name]; if (!s) return null;
  return { wheels: Object.fromEntries(['F', 'R'].map((k) => [k, once(geos, name + JSON.stringify(ax[k]), () => s.geo(ax[k]))])), pic: once(pics, name + accent, () => s.pic(accent)) };
}
