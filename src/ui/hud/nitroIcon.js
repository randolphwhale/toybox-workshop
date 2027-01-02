// flat drawings in the manner of the menu's own icons: a dark outline, one colour, one light
export const INK = '#4a3044', css = (c) => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c);
export function shape(g, pts, fill, line = 9) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.lineJoin = 'round'; if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } g.fillStyle = fill; g.fill(); }
export const disc = (g, x, y, r, fill, line = 9) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } g.fillStyle = fill; g.fill(); };
const BOLT = [[96, 22], [48, 92], [80, 92], [66, 146], [120, 72], [88, 72]], SHIELD = [[84, 24], [132, 40], [128, 92], [84, 146], [40, 92], [36, 40]];
export const nitroIcon = (g, id) => (id === 'shield' ? (shape(g, SHIELD, '#59c7f2'), shape(g, [[84, 36], [84, 132], [50, 88], [47, 48]], '#b9ecff', 0)) : (shape(g, BOLT, '#ffc21f'), shape(g, [[88, 42], [62, 84], [76, 84], [92, 50]], '#fff0a8', 0)));
