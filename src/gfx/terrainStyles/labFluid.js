// Lab, fluid works: everything stands on tanks of bright liquid. A cobalt deck with round windows down into the green, and glass all round.
//   tanks   the walls are the tanks: pink liquid behind glass, with bubbles on their way up
//   tubes   the walls are dark, and fat glass tubes of liquid run round them
import { V, paint, paintTop, wall, LIT, even, mould, bar, pipe, all, solids, lights, glass, newBatch, colour, posts, block } from './labKit.js';
import { ALONG } from './iceKit.js';

const DECK = '#3d63e0', PINK = '#f04fb0', NAVY = '#39408f', OVER = 0.3;
// rising bubbles in columns s wide: how much of a bubble is here, and how near its bright rim
const BUBBLES = /* glsl */`
vec2 tbBubbles(vec2 q, float s, float seed, float w){ vec2 best = vec2(0.0); float i = floor(q.x / s); for (int k = 0; k < 2; k++) { float r1 = tbR(vec2(i, seed + float(k))), sp = 1.5 + r1 * 1.4, y = (q.y - tbTime * (0.28 + 0.22 * r1)) / sp + r1 * 9.0 + float(k) * 0.43, j = floor(y), h = tbR(vec2(i + 5.0, j + seed * 3.0 + float(k) * 17.0));
  float r = s * (0.09 + 0.2 * h * h), dx = q.x - (i + 0.5 + 0.42 * (tbR(vec2(i, j + seed + 40.0)) - 0.5)) * s - 0.03 * sin(q.y * 5.0 + r1 * 6.0), dy = (y - j - 0.5) * sp, l = length(vec2(dx, dy)); best = max(best, vec2(tbIn(l - r, w), tbLine(l - r * 0.86, r * 0.13 + 0.004, w) + tbIn(length(vec2(dx + r * 0.35, dy - r * 0.35)) - r * 0.2, w))); } return best; }`;
const GREEN = /* glsl */`vec3 liquid(vec2 q, float w){ vec2 b = tbBubbles(q, 0.55, 3.0, w); return mix(mix(${V('#4fdc3c')}, ${V('#b4f53e')}, 0.5 + 0.5 * sin(q.x * 2.1 + sin(q.y * 1.7 + tbTime * 0.4) * 1.2)), ${V('#eaffb0')}, 0.35 * b.x + 0.6 * min(1.0, b.y)); }`;
const DECKING = /* glsl */`
  float d = tbRect(f, vec2(1.47), 0.2), h = tbR(i); vec3 o = mix(${V('#3d63e0')}, ${V('#4a74ee')}, tbR(i + 4.0)); o = mix(o, ${V('#7fa0ff')}, 0.8 * tbLine(d + 0.09, 0.035, w));
  if (h > 0.66) { float r = length(f); o = mix(o, ${V('#2b46ad')}, tbIn(r - 1.08, w)); o = mix(o, ${V('#eef3ff')}, tbIn(r - 1.0, w)); float g = tbIn(r - 0.82, w); o = mix(o, liquid(f + i * 3.0, w) * (0.72 + 0.28 * smoothstep(0.9, 0.55, r)), g); tbGlow = g * 0.8; }
  else { vec2 s = mod(f + 0.25, 0.5) - 0.25; float r = length(s); if (d < -0.24) { o *= 1.0 + 0.16 * tbIn(r - 0.12, w) - 0.2 * tbLine(length(s + vec2(0.0, -0.02)) - 0.135, 0.018, w); } }
  return mix(${V('#24398f')}, o, tbIn(d, w)); `;
const floor = paintTop('fluidDeck', DECK, '#5a80f2', `
  vec2 q = tbFace(p, n) / 3.0, i = floor(q), f = (q - i - 0.5) * 3.0; ${DECKING}`, { before: BUBBLES + GREEN });
const bent = paint('fluidBent', DECK, /* glsl */`vec4 t = tbCell(p, n, 3.0); float h = tbH(t.yzw + 2.0); vec3 o = mix(${V('#3d63e0')}, ${V('#4a74ee')}, h); o = mix(o, ${V('#7fa0ff')}, 0.8 * tbLine(t.x - 0.12, 0.035, w)); if (h > 0.6) { o = mix(o, ${V('#eef3ff')}, 1.0 - tbIn(t.x - 0.3, w)); float g = 1.0 - tbIn(t.x - 0.42, w); o = mix(o, mix(${V('#4fdc3c')}, ${V('#b4f53e')}, tbN(p * 1.3)), g); tbGlow = g * 0.8; } return mix(${V('#24398f')}, o, 1.0 - tbIn(t.x - 0.03, w)); `);
const tank = paint('fluidTank', PINK, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#c93a95')}; vec2 q = vec2(tbAlong(p, n), p.y); float a = tbN(vec3(q * vec2(0.35, 0.5), tbTime * 0.12)), b = tbN(vec3(q * vec2(0.8, 1.3) + 5.0, tbTime * 0.2)); vec3 o = mix(${V('#e23aa6')}, ${V('#ff86cc')}, smoothstep(0.3, 0.75, 0.6 * a + 0.4 * b));
  vec2 u = tbBubbles(q, 0.75, 1.0, w); o = mix(o, ${V('#ffd3ee')}, 0.3 * u.x + 0.65 * min(1.0, u.y)); float g = fract((q.x * 0.8 + q.y) / 5.5), s = tbLine(g - 0.3, 0.05, 0.004 + w) + 0.7 * tbLine(g - 0.385, 0.014, 0.004 + w); tbGlow = 0.72; return mix(o, ${V('#ffe6f6')}, 0.32 * s); `, ALONG + BUBBLES);
const dark = paint('fluidDark', NAVY, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#2f3580')}; float x = tbAlong(p, n) / 3.0, i = floor(x), f = (x - i - 0.5) * 3.0, d = abs(f) - 1.47; vec3 o = ${V(NAVY)} * (0.93 + 0.14 * tbH1(i * 3.0)); o = mix(o, ${V('#5a63bd')}, 0.8 * tbLine(d + 0.06, 0.03, w)); return mix(${V('#262b68')}, o, tbIn(d, w)); `, ALONG);
// The same with the tubes painted on, for land that has no models in front of its walls (hills, rings, blocks that a hill leans on)
const piped = paint('fluidPiped', NAVY, /* glsl */`
  if (abs(n.y) > 0.8) return ${V('#2f3580')}; float x = tbAlong(p, n) / 3.0, i = floor(x), f = (x - i - 0.5) * 3.0, y = p.y / 2.37, r = floor(y), h = (y - r) * 2.37 - 0.4, k = clamp(floor(h / 0.56 + 0.5), 0.0, 2.0), a = h - k * 0.56, c = mod(k + r * 3.0, 4.0);
  vec3 o = mix(${V('#262b68')}, ${V(NAVY)}, tbIn(abs(f) - 1.47, w)); o *= 1.0 - 0.4 * tbIn(abs(a + 0.1) - 0.24, 0.05 + w); vec3 q = c < 0.5 ? ${V('#a6f23a')} : c < 1.5 ? ${V('#ff66bd')} : c < 2.5 ? ${V('#ffc93c')} : ${V('#4fe0ff')};
  q *= 0.62 + 0.38 * smoothstep(-0.2, 0.06, a); q = mix(q, vec3(1.0), 0.65 * tbLine(a - 0.09, 0.025, w)); float t = tbIn(abs(a) - 0.2, w); tbGlow = 0.45 * t; o = mix(o, q, t);
  float m = tbRect(vec2(f, a), vec2(0.13, 0.25), 0.05), b = tbIn(m, w); tbGlow *= 1.0 - b; return mix(o, ${V('#eef3ff')} * (0.8 + 0.2 * smoothstep(-0.2, 0.05, a)), b); `, ALONG);
const WHITE = '#eef3ff';
function tanks(q) { // white frames round the glass
  const S = newBatch(); mould(S, q.runs, colour(WHITE), bar(-0.06, 0.15, -0.34, -0.0, 0.05), { over: OVER }); mould(S, q.runs, colour('#c8d4f6'), bar(-0.06, 0.17, 0, 0.32, 0.06), { over: OVER, from: 'foot', least: 1.1 });
  for (const s of posts(q.runs, { every: 4, over: OVER, ends: 0.6, least: 1.1 })) block(S, s, 0, -s.high / 2 - 0.02, 0.3, s.high - 0.3, 0.13, colour(WHITE));
  return solids(S);
}
const JUICE = ['#a6f23a', '#ff66bd', '#ffc93c', '#4fe0ff'];
function tubes(q) {
  const S = newBatch(), G = newBatch(), R = 0.2; mould(S, q.runs, colour('#8f9be8'), bar(-0.06, 0.1, -0.2, 0, 0.03), { over: OVER });
  const deepest = Math.max(0, ...q.runs.filter((r) => r.face === 'top' && r.kind === 'free').map((r) => r.drop));
  for (let k = 0, y = 0.55; y < Math.min(deepest, 40) - 0.25; k++, y += k % 3 === 2 ? 1.25 : 0.56) { mould(G, q.runs, colour(JUICE[k % 4]), pipe(R * 0.55, 0, R), { over: OVER, down: y, soft: true, least: y + R + 0.05 }); }
  for (const s of posts(q.runs, { every: 3, over: OVER, ends: 0.5, least: 0.85 })) for (let k = 0, y = 0.55; y < s.high - 0.25; k++, y += k % 3 === 2 ? 1.25 : 0.56) block(S, s, 0, -y, 0.24, R * 2 + 0.1, R * 1.55 + 0.05, colour(WHITE));
  return all(solids(S), glass(G));
}
export default {
  id: 'labFluid', label: 'Lab: fluid works', words: { cover: 'Deck', earth: 'Tanks' }, design: { cover: DECK, earth: { v1: NAVY, v2: PINK } },
  shape: { overhang: OVER, capT: 0.4, capR: 0.34, capBevel: 0.17, bodyR: 0.34, bodyBevel: 0.12 }, lipShade: 0.76, sideTop: 1.04, sideBottom: 0.82,
  cover: { paint: even(DECK), patch: 8, tint: { warm: [1.05, 1.02, 1], cool: [0.9, 0.93, 1], soft: [0.2, 0.8] }, material: { finish: LIT(0.3), shade: [1, 0.95, 0.75], paint: floor } }, curved: { paint: bent },
  sides: { tint: { warm: [1.02, 1.02, 1], cool: [0.92, 0.92, 1], freq: [1 / 7, 1 / 4, 1 / 7] } },
  vary: { label: 'Liquid', v2: { label: 'Tanks', sides: wall(PINK, tank, tank, { material: { finish: LIT(0.4) } }), dress: tanks }, v1: { label: 'Tubes', sides: wall(NAVY, dark, piped), dress: tubes } },
};
