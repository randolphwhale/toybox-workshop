// What the void styles share: looking INTO the ground. A void wall is drawn as an opening with something real behind it (stars, hollows), so its
// marks lie at fixed places inside the piece: they stay put on land that moves or turns, and nearer ones pass in front of farther ones as you walk by.
import { canvas, softField, soften } from '../terrainPaint.js';

export const plain = (c) => canvas(8, 8, (g, S) => { g.fillStyle = c; g.fillRect(0, 0, S, S); });
export const quiet = (base, cols, alpha = '38', seed = 5) => () => canvas(512, 512, (g, S) => { g.fillStyle = base; g.fillRect(0, 0, S, S); softField(g, S, seed, 60, 24, 80, cols, alpha); softField(g, S, seed + 1, 300, 2, 5, cols, '40'); soften(g, S, S, 0.8); });
export const grain = quiet('#828288', ['#90909a', '#74747c'], '40', 9);

// voidFinish(p, n, lit, c, facing, r, a): as tbFinish (terrainMaterial.js), and r = the way one looks, in the piece's own frame, a = the size of a pixel (per metre away)
// times its distance. The macro is there because the view is only known where tbFinish is called.
const RAY = /* glsl */`
vec3 tbRay(vec3 p, vec3 q){ vec3 a = dFdx(q) * 64.0, b = dFdy(q) * 64.0, c = cross(a, b), u = dFdx(p) * 64.0, v = dFdy(p) * 64.0; float aa = dot(a, a), ab = dot(a, b), bb = dot(b, b), D = max(aa * bb - ab * ab, 1e-18), x = dot(q, a), y = dot(q, b);
  return normalize((x * bb - y * ab) / D * u + (y * aa - x * ab) / D * v + dot(q, c) / D * cross(u, v)); }
vec3 tbDusk(vec3 c){ return mix(c, mix(c, vec3(dot(c, vec3(0.299, 0.587, 0.114))), tbGrade.w) * tbGrade.rgb, 0.5); } // the sky's colour over what lies inside, as over the rest of the land
vec3 tbLight(vec3 lit, vec3 c){ return clamp(lit / max(c, vec3(0.02)), 0.0, 1.4); } // the light that falls on this spot, without the paint
float tbPx(vec3 q){ return length(q) * length(fwidth(normalize(q))) * 0.6; }
#define tbFinish(p, n, lit, c, f) voidFinish(p, n, lit, c, f, tbRay(p, -vViewPosition), tbPx(vViewPosition))
`;
export const inside = (key, glsl) => ({ key: 'void' + key, glsl: RAY + glsl });

// Stars standing in the land: one in some cells of a grid, met one after another along the line of sight
export const STARS = /* glsl */`
float tbStars(vec3 p, vec3 r, float s, float share, float px){ p /= s; px /= s; vec3 i = floor(p + r * 1e-3), g = sign(r), k = 1.0 / max(abs(r), vec3(1e-4)), t = (g * (i - p) + 0.5 + 0.5 * g) * k; float sum = 0.0;
  for (int q = 0; q < 9; q++) { float h = tbH(i + 0.5);
    if (h < share) { h /= share; vec3 d = i + 0.22 + 0.56 * fract(h * vec3(7.31, 57.17, 113.7)) - p; float z = dot(d, r); if (z > 0.0) { float e = length(d - r * z), w = 0.014 + 0.05 * pow(fract(h * 31.7), 5.0), l = max(w, px * 0.75); sum += (1.0 - smoothstep(l * 0.55, l * 1.15, e)) * min(1.0, w * w / (l * l) * 1.6 + 0.05) * exp(-z * 0.2); sum += 0.22 * step(0.035, w) * exp(-e * e / (w * w * 7.0)) * exp(-z * 0.2); } }
    vec3 m = step(t.xyz, t.yzx) * step(t.xyz, t.zxy); t += m * k; i += m * g; }
  return sum; }
`;
// An edge of the cover, 0..1: where the surface turns from one flat side to the next
export const EDGE = /* glsl */`
float tbRim(vec3 n, float a, float b){ n = abs(n);
#ifdef TB_TRI
  float m = max(n.x, max(n.y, n.z));
#else
  float m = n.y < 0.3 ? 1.0 : max(n.y, 0.7); // land with cover on top only: the rounded corners of its outline are no edge
#endif
  return 1.0 - smoothstep(1.0 - b, 1.0 - a, m); }
`;
