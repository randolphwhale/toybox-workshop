import { M, THREE, lathe, picture } from '../worldkit.js';
import { iron } from './_scenery_craft.js';
// What tells a Waypost that was found from one that was not: every look has the nodes `lit` and `dark`, and exactly one of the two is shown.
export const LIGHT = 0xffc93c, DARK = 0x46566e, hex = (c, d) => new THREE.Color(c ?? d).getHex();
const GLASS = [[0, 0.07], [0.165, 0.07], [0.235, 0.43], [0, 0.43]], six = { seg: 6, fillet: 0, cos: 0.9 };
const halo = () => picture('waypost_halo', 64, 64, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [t, a] of [[0, 0.55], [0.4, 0.24], [0.75, 0.05], [1, 0]]) q.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, w, w); });
export const states = (m, L) => { const on = m.node('lit', [0, 0, 0], L), off = m.node('dark', [0, 0, 0], L); on.userData.oneOf = off.userData.oneOf = true; return { on, off }; }; // oneOf: only one of them ever shows (dev/remodel/flicker.js)
// the six-sided lantern, on the node L
export function lantern(m, L, light) {
  const { on, off } = states(m, L), o = { in: L, ao: false }, metal = iron(0x3d4660);
  m.add(lathe([[0, -0.03], [0.13, -0.03], [0.21, 0.05], [0.21, 0.1], [0, 0.1]], six), metal, o);
  m.add(lathe(GLASS, six), M(DARK, { kind: 'gloss', reflect: 0.2, glow: 0.05 }), { ...o, in: off });
  m.add(lathe(GLASS.map(([r, y]) => [r && r + 0.012, y < 0.2 ? y - 0.015 : y + 0.015]), six), M(light, { kind: 'glow' }), { ...o, in: on, shadow: false, shade: (x, y) => 1.25 - Math.abs(y - 0.2) * 1.1 });
  m.add(lathe([[0, 0.41], [0.31, 0.41], [0.31, 0.47], [0.09, 0.66], [0.09, 0.74], [0, 0.78]], six), metal, o);
}
// after Model.done(): the soft glow round what is lit, and only one of the two states shown
export function glow(g, light, state, [x, y, z], size, opacity = 0.6) {
  const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: light, transparent: true, depthWrite: false, opacity }));
  h.name = 'halo'; h.userData.size = size; h.position.set(x, y, z); h.scale.setScalar(size); g.getObjectByName('lit').add(h); show(g, state === 'lit'); return g;
}
export const show = (g, on) => { g.traverse((o) => { if (o.name === 'lit') o.visible = on; else if (o.name === 'dark') o.visible = !on; }); };
export const breathe = (g, t, found) => { const h = g.getObjectByName('halo'); if (h) h.scale.setScalar(h.userData.size * (1 + Math.sin(t * 1.6) * 0.047 + Math.exp(-3 * found) * 0.8)); };
