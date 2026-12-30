// Cave, glowmoss: plump turquoise moss that shines a little in the dark, on smooth violet-blue cave rock.
// Its two sides: Glow-worms (rounded rock, with threads of light hanging from the edge) and Lantern Caps (rock in thick worn ledges, with glowing mushrooms).
import { canvas, rng, softField, soften } from '../terrainPaint.js';
import { relief, spot, wander, drift } from './relief.js';
import * as C from './caveKit.js';
const { lin, TAU, mix, smooth } = C;

const MOSS = '#33bda6', ROCK = '#8592dc';
function moss() { // cushions of moss grown against each other, each lighter on its crown, with specks of light in some
  return canvas(512, 512, (g, S) => { const R = rng(17); g.fillStyle = '#27a493'; g.fillRect(0, 0, S, S); const put = [];
    for (let i = 0; i < 5000 && put.length < 230; i++) { const r = 13 + 15 * R(), x = R() * S, y = R() * S; if (put.some(([a, b, c]) => { let dx = Math.abs(a - x), dy = Math.abs(b - y); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); return Math.hypot(dx, dy) < (c + r) * 0.72; })) continue; put.push([x, y, r, R()]); }
    for (const [x, y, r, t] of put) C.wrapped(S, S, x, y, 40, (X, Y) => { const q = g.createRadialGradient(X - r * 0.15, Y - r * 0.2, r * 0.1, X, Y, r * 1.05); q.addColorStop(0, t < 0.5 ? '#4dcdb1' : '#40c3b0'); q.addColorStop(0.62, '#33b9a4'); q.addColorStop(1, 'rgba(39,164,147,0)'); g.fillStyle = q; g.beginPath(); g.arc(X, Y, r * 1.05, 0, TAU); g.fill(); });
    soften(g, S, S, 1.5);
    for (let i = 0; i < 1500; i++) { const x = R() * S, y = R() * S, a = R() * TAU, l = 3 + R() * 3; g.strokeStyle = R() < 0.5 ? 'rgba(150,240,205,0.20)' : 'rgba(12,110,118,0.16)'; g.lineWidth = 1.5; C.wrapped(S, S, x, y, 8, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); }); }
    for (const [x, y, r, t] of put) if (t > 0.92) for (let k = 0; k < 3; k++) { const a = t * 60 + k * 2.1, u = x + Math.cos(a) * r * 0.45, v = y + Math.sin(a) * r * 0.45; C.wrapped(S, S, u, v, 14, (X, Y) => { const h = g.createRadialGradient(X, Y, 0, X, Y, 9); h.addColorStop(0, 'rgba(190,255,225,0.55)'); h.addColorStop(1, 'rgba(190,255,225,0)'); g.fillStyle = h; g.fillRect(X - 9, Y - 9, 18, 18); g.fillStyle = '#e2fff0'; g.beginPath(); g.arc(X, Y, 2.5, 0, TAU); g.fill(); }); }
  });
}
// Rounded rock: big soft lumps leaning on each other, dark where two meet
const lump = (t, h) => { const x = t / 1.5, y = h / 1.15, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, tone = 0; for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) { const u = i + q, v = j + r, d = Math.hypot(u + 0.5 + 0.62 * (spot(u, v * 7 + 1) - 0.5) + (v & 1) * 0.5 - 0.25 - x, v + 0.5 + 0.55 * (spot(u, v * 7 + 3) - 0.5) - y); if (d < a) { b = a; a = d; tone = spot(u, v * 7 + 5); } else if (d < b) b = d; } return [b - a, tone, a]; };
const lumps = relief({ along: 0.3, up: 0.29, reach: 0.62, mean: 0.15, depth: (t, h) => { const [e, q, c] = lump(t, h), s = 1 - smooth(0, 0.5, e), k = mix(0.5, q, smooth(0, 0.3, e)); return [0.02 + 0.08 * k + 0.15 * c * c + 0.17 * s * s, (0.94 + 0.16 * k) * (1.04 - 0.5 * s * s)]; } });
// Ledges: thick plates of rock, each stands out differently, worn round, with a deep shadow under it
const TALL = 1.12, ledges = relief({ along: 0.8, up: 0.16, reach: 0.62, mean: 0.15, depth: (t, h) => { const y0 = h / TALL + 1.1 * (wander(t * 0.16, 9) - 0.5) + 0.3 * (wander(t * 0.5, 10) - 0.5), y = y0 + 0.16 * Math.sin(y0 * 2.4), j = Math.floor(y), f = y - j, out = drift(t * 0.33, j * 5.3, 4), s = Math.pow(Math.abs(f * 2 - 1), 4); return [0.02 + 0.3 * (1 - out) + 0.13 * s, (1.1 - 0.16 * (1 - out)) * (f < 0.5 ? 1 - 0.42 * s : 1 + 0.02 * s) * (0.9 + 0.1 * smooth(0, 0.6, f))]; } });

// Round land cannot be carved: there the stones are painted, light on their crowns and dark where they meet
const STONES = { key: 'glowStones', glsl: /* glsl */`
vec3 tbCell(vec3 i){ return vec3(tbH(i), tbH(i + 17.3), tbH(i + 41.9)); }
vec3 tbPaint(vec3 p, vec3 n, vec3 c){ if (abs(n.y) > 0.97) return c; vec3 q = p / vec3(1.5, 1.2, 1.5), g = floor(q); float a = 9.0, b = 9.0; vec3 A = g, da = vec3(0.0), db = vec3(0.0); for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 i = g + vec3(x, y, z), d = i + 0.15 + 0.7 * tbCell(i) - q; float l = dot(d, d); if (l < a) { b = a; db = da; a = l; da = d; A = i; } else if (l < b) { b = l; db = d; } }
  float e = dot(0.5 * (da + db), normalize(db - da)), px = fwidth(q.x) + fwidth(q.y) + fwidth(q.z); return c * mix(mix(0.62, 0.98 + 0.16 * tbH(A + 5.0), smoothstep(0.0, 0.2, e)), 0.95, smoothstep(0.3, 1.0, px)); }` };
const LIGHT = [lin('#7df5e0'), lin('#c8fff0'), lin('#fdfff2')], THREAD = lin('#5fc9cf');
const LAMP = { cap: lin('#48c9ff'), rim: lin('#c4f6ff'), under: lin('#e8fff0'), stem: lin('#bfe4f2') }, LAMP2 = { cap: lin('#8f8bff'), rim: lin('#d8d6ff'), under: lin('#fff3e6'), stem: lin('#cfcdf2') };
function dress({ runs, edges, K: size, seed, shift, mode }) {
  const list = C.edges({ runs, edges, K: size }, seed), M = new C.Kit(), L = new C.Kit(); const some = C.share(list, 0.82, 80);
  for (const e of list) { // moss hangs over the edge in plump lobes, some long
    C.along(e, 0.6, 0.24, 5, (s, R) => { if (R() > 0.74 * some) return; const far = R() < 0.24, L1 = Math.min(e.drop * 0.6, far ? 0.45 + 0.45 * R() : 0.12 + 0.2 * R()); C.tongue(M, e, size, s, L1, 0.15 + 0.07 * R(), { fat: 0.13, neck: 0.95, seg: 6, shade: (t) => 0.78 + 0.32 * t }); });
    if (mode === 'v2') C.along(e, 0.62, 0.3, 11, (s, R) => { // threads of light, in loose curtains
      const crowd = 0.5 + 0.5 * Math.sin(s * 0.62 + e.line % 7); if (e.drop < 0.8 || R() > (0.2 + 0.75 * crowd) * Math.min(1, some * 1.5)) return; const len = Math.min(e.drop * 0.8, 0.35 + 1.15 * R() * (0.5 + crowd)), o = size.overhang + 0.02, r = 0.017, n = Math.max(2, Math.round(len / 0.3));
      L.rod([0.1, 0, -len * 0.5, -len].map((y) => e.pt(s, o, e.lip + y)), [r, r, r, r], () => THREAD, { seg: 4 });
      for (let i = 1; i <= n; i++) { const q = i / n, b = i === n ? 0.062 : 0.03 + 0.014 * R(), c = e.pt(s, o, e.lip - len * q); L.stone(c, [b, b * (i === n ? 1.35 : 1.1), b], () => (i === n ? LIGHT[2] : LIGHT[1]), { seg: 6, pw: 2, rows: [-0.6, 0.35] }); } });
    else C.along(e, 2.1, 0.55, 13, (s, R) => { if (e.drop < 0.9 || R() > 0.82 * Math.min(1, some * 1.6)) return; const n = 2 + (R() * 3 | 0), tone = R() < 0.68 ? LAMP : LAMP2, y = e.lip - e.drop * (0.42 + 0.34 * R()), out = e.pt(s, 1, y).map((v, k) => v - e.pt(s, 0, y)[k]);
      for (let i = 0; i < n; i++) { const u = s + [0, 0.3, -0.27, 0.12][i], k = [1.15, 0.7, 0.55, 0.42][i] * (0.85 + 0.4 * R()), p = e.pt(u, 0, y - [0, 0.2, 0.1, 0.4][i]), dir = C.unit([out[0] * 0.8, 1, out[2] * 0.8]), put = C.stand(p, dir, R() * TAU); C.mushroom(L, put, { h: 0.34 * k, r: 0.27 * k, tone, seg: 8 }); } });
  }
  return [M.mesh(C.groundOf('glowmoss', shift.cover, () => ({ color: MOSS, shade: [1, 0.85, 0.75] })), 'moss-lobes'), L.mesh(C.lampMaterial(), 'cave-lights')].filter(Boolean);
}
const sprout = (tone) => (K, put, R) => { const n = 1 + (R() * 3 | 0), g = R() * TAU; for (let i = 0; i < n; i++) { const a = g + i * 2.2, o = i ? 0.15 : 0, k = (i ? 0.6 : 1) * (0.8 + 0.4 * R()); C.mushroom(K, put, { x: Math.cos(a) * o, z: Math.sin(a) * o, h: 0.24 * k, r: 0.13 * k, lean: 0.05, turn: a, tone, seg: 7 }); } };
const bulbs = (K, put, R) => { const n = 3 + (R() * 2 | 0), g = R() * TAU; for (let i = 0; i < n; i++) { const a = g + i / n * TAU, l = (0.2 + 0.14 * R()), o = 0.09; K.rod([put(0, -0.05, 0), put(Math.cos(a) * o * 0.5, l * 0.6, Math.sin(a) * o * 0.5), put(Math.cos(a) * o * 1.5, l, Math.sin(a) * o * 1.5)], [0.02, 0.016, 0.014], () => THREAD, { seg: 4 }); K.stone(put(Math.cos(a) * o * 1.6, l + 0.02, Math.sin(a) * o * 1.6), [0.04, 0.045, 0.04], () => LIGHT[2], { seg: 6, pw: 2, rows: [-0.6, 0.35] }); } };
const small = (list) => ({ ...C.litter(list, { density: 0.075, max: 90, margin: 0.5 }), material: () => C.lampMaterial() });

export default {
  id: 'caveGlow', label: 'Cave: Glowmoss', words: { cover: 'Moss', earth: 'Rock' }, vary: { label: 'Lights', v2: { label: 'Glow-worms', blades: small([[1, bulbs]]) }, v1: { label: 'Lantern Caps', blades: small([[2, sprout(LAMP)], [1, sprout(LAMP2)]]) } },
  design: { cover: MOSS, earth: { v1: ROCK, v2: ROCK } },
  shape: { overhang: 0.18, capT: 0.46, capR: 0.42, capBevel: 0.21, bodyR: 0.4, bodyBevel: 0.13 },
  lipShade: 0.66, sideTop: 1.08, sideBottom: 0.8,
  cover: { paint: moss, patch: 5, tint: { warm: [1.12, 1.06, 0.92], cool: [0.8, 0.92, 1.08], soft: [0.2, 0.8] }, glow: 0x0a3430, material: { finish: C.shining('moss', 0.55, 0.85), shade: [1, 0.85, 0.75] } },
  sides: { tint: { warm: [1.08, 0.98, 1.0], cool: [0.86, 0.98, 1.04], freq: [1 / 6, 1 / 4, 1 / 6] }, glow: 0x15183c, grain: () => C.greyCut(21), material: { shade: [1.15, 1, 0.7] }, curved: { paint: STONES }, crisp: { paint: STONES },
    v2: { paint: () => C.stoneTile('#eceef6', '#ffffff', '#cdd2ea', 23), layers: [[400, 0, ROCK]], ...lumps }, v1: { paint: () => C.stoneTile(ROCK, '#8893d8', '#6470bb', 25), plain: () => C.flat(ROCK), ...ledges } },
  dress, landDress: dress,
};
