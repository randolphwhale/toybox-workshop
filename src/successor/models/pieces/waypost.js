import { Model, M, TAU, lathe } from '../worldkit.js';
import { wood } from './_scenery_craft.js';
import { sawn, timber } from './wooden_signpost.js';
import { LIGHT, breathe, glow, hex, lantern, show } from './_waypost_light.js';
import { globe } from './_waypost_globe.js';
import { kiosk } from './_waypost_kiosk.js';
import { gargoyle } from './_waypost_gargoyle.js';
// A Waypost in one of four looks. Each is dark until Lad has found the place and lit from then on; that is what they share.
//   signpost (here): a stone foot, one sturdy post with two bare pointed boards that show two ways, and a big lantern on top
//   globe, kiosk, gargoyle: a file each. None has any writing, because the name is on the map
// Nodes: `lit` and `dark`: of these exactly one is shown (show(g, on)). The signpost's stand in `lantern`.
const PAINT = 0xc98542, TIMBER = 0x7a4a2c, STONE = 0xa9a69c, TOP = 1.96, THICK = 0.13;
const FINGERS = [[1.58, 0.3, 1], [1.13, 0.34, -1]]; // height of the middle, how far it turns towards the viewer, right or left
const finger = (s) => { const h = 0.165, P = [[-0.3, -h], [0.66, -h], [0.88, 0], [0.66, h], [-0.27, h]]; return s > 0 ? P : P.map(([x, y]) => [-x, y]).reverse(); };
const signpost = {
  size: [1.65, 2.75, 0.85], lamp: [0, 2.22, 0], bubble: 3,
  build({ state, colors }) {
    const m = new Model(), light = hex(colors.light, LIGHT), boards = wood(hex(colors.paint, PAINT), { grain: 0.3, edge: 0.6 });
    m.add(lathe([[0, 0], [0.4, 0], [0.37, 0.17], [0.27, 0.27], [0, 0.27]], { seg: 8, fillet: 0, cos: 0.9 }), M(hex(colors.stone, STONE), { rim: 0.1 }), { r: [0, TAU / 16, 0] });
    m.add(timber([[0.24, 0.13, 0.13, 0.025], [0.8, 0.105, 0.105, 0.02], [TOP, 0.095, 0.095, 0.02]]), wood(hex(colors.timber, TIMBER), { grain: 0.38, edge: 0.6 }), {});
    FINGERS.forEach(([y, turn, s], i) => { const a = -turn * s; m.add(sawn(finger(s), THICK, { col: [0, 2][i], off: i * 0.37, span: 0.9 }), boards, { p: [Math.sin(a) * 0.15, y, Math.cos(a) * 0.15], r: [0, a, 0] }); });
    lantern(m, m.node('lantern', [0, TOP, 0]), light); return glow(m.done({ ao: 0.45 }), light, state, [0, 0.26, 0], 1.7);
  },
  // found: seconds since it was found. The lantern hops once and settles
  animate(g, t, { found = 9 } = {}) { const L = g.getObjectByName('lantern'), k = Math.exp(-4 * found) * Math.sin(Math.min(found, 2) * 14); if (L) L.scale.set(1 - k * 0.18, 1 + k * 0.3, 1 - k * 0.18); breathe(g, t, found); },
  hitbox: [
    { type: 'cylinder', size: [0.38, 0.25], pos: [0, 0, 0], note: 'stone foot' }, { type: 'cylinder', size: [0.13, 1.8], pos: [0, 0.2, 0], note: 'post' },
    { type: 'cylinder', size: [0.24, 0.6], pos: [0, 1.95, 0], note: 'lantern' },
    ...FINGERS.flatMap(([y, turn, s]) => [-0.1, 0.28, 0.65].map((u) => ({ type: 'box', size: [0.4, 0.33, 0.22], pos: [s * (Math.cos(turn) * u - Math.sin(turn) * 0.15), y - 0.165, Math.cos(turn) * 0.15 + Math.sin(turn) * u], note: 'board, stand on it' }))),
  ],
};
export const LOOKS = { signpost, globe, kiosk, gargoyle };
export const lookOf = (v) => (Object.hasOwn(LOOKS, v) ? v : 'signpost');
export { show };
// the colours each look has, as designed. One key means the same thing in every look that has it
export const DESIGN = {
  light: { signpost: '#ffc93c', globe: '#ffc93c', kiosk: '#ffc93c', gargoyle: '#ff7a2c' }, paint: { signpost: '#c98542' }, timber: { signpost: '#7a4a2c', globe: '#9a5f34', kiosk: '#b0783e' }, stone: { signpost: '#a9a69c', gargoyle: '#7b8194' },
  sea: { globe: '#3b8fe0', kiosk: '#58b4ea' }, land: { globe: '#74c04f', kiosk: '#8fca5c' }, hide: { gargoyle: '#666d86' },
};
const LABELS = { light: 'Light', paint: 'Boards', timber: 'Wood', stone: 'Stone', sea: 'Sea', land: 'Land', hide: 'Beast' };
export default {
  id: 'waypost', old: 'rpg_signpost', label: 'Waypost', family: 'Signs and shops', size: signpost.size,
  palette: Object.entries(LABELS).map(([key, label]) => ({ key, label, design: Object.values(DESIGN[key])[0] })),
  build({ look = 'signpost', state = 'dark', colors = {} } = {}) { return LOOKS[lookOf(look)].build({ state, colors }); },
  animate(g, t, { look = 'signpost', ...o } = {}) { LOOKS[lookOf(look)].animate(g, t, o); },
  variants: Object.entries({ signpost: 'Signpost', globe: 'Globe', kiosk: 'Map stand', gargoyle: 'Gargoyle' }).flatMap(([look, label]) => [{ label: `${label}, found`, opts: { look, state: 'lit' } }, { label: `${label}, not found yet`, opts: { look, state: 'dark' } }]),
  hitbox: ({ look } = {}) => LOOKS[lookOf(look)].hitbox,
  blurb: 'A signpost with a lantern, a classroom globe, a stand where maps are handed out, or a stone beast on a broken pillar. Each lights up when Lad finds it.',
  notes: 'The signpost keeps everything the old one had: the stone foot, the wooden post, two boards that point different ways and a lantern that lights once Lad has been there. Its light is warm instead of pale blue, because a blue lantern vanishes against the sky; the maker can pick any colour. The other three looks say the same thing in other worlds: a globe with a lamp inside, a stand roofed with an unfolded map and someone behind the counter, and a gargoyle that carries Lad to where he is going. No writing: the name shows on the map.',
};
