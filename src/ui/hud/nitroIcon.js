import { NITRO_SIGN } from '../../game/kartParts.js';
// flat drawings in the manner of the menu's own icons: a dark outline, one colour, one light
const INK = '#4a3044';
function shape(g, pts, fill, line = 9) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.lineJoin = 'round'; if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } g.fillStyle = fill; g.fill(); }
const SHIELD = [[84, 6], [152, 28], [146, 104], [84, 164], [22, 104], [16, 28]];
// the nitro's sign, on a shield for the shield
export const nitroIcon = (g, id) => { if (id === 'shield') shape(g, SHIELD, '#59c7f2'); g.save(); if (id === 'shield') { g.translate(84, 82); g.scale(0.72, 0.72); g.translate(-84, -85); } shape(g, NITRO_SIGN, '#ffd02e', id === 'shield' ? 14 : 12); g.restore(); };
