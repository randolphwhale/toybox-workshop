// Void, blank page: a world nobody has drawn yet. Ground and walls are paper, every edge is a drawn line, and shade is drawn too: wherever the light is weak, strokes appear.
// Ink: white paper with blue-black pen strokes. Chalk: the same turned round, white chalk on dark slate-blue.
import { quiet, grain, inside } from './voidKit.js';

const PAPER = '#f3f1ec', SLATE = '#38466e';
// How much sun falls here, 0.42 in the dark to about 1 on open ground: the strokes go by this and not by how bright the sky happens to be, or night would scribble over everything
const SUNNY = /* glsl */`
float tbSunny = 1.0;
#undef tbFinish
#if NUM_DIR_LIGHTS > 0
#define tbFinish(p, n, lit, c, f) (tbSunny = 0.42 + 0.75 * tbSunVis * saturate(dot(normalize(normal), directionalLights[0].direction)), voidFinish(p, n, lit, c, f, tbRay(p, -vViewPosition), tbPx(vViewPosition)))
#else
#define tbFinish(p, n, lit, c, f) voidFinish(p, n, lit, c, f, tbRay(p, -vViewPosition), tbPx(vViewPosition))
#endif
`;
// pen(p, n, dark): how much line lies here. Strokes lie across the light on every side, in three thicknesses of shade, and break off here and there
const PEN = (rim, top = 0) => inside('Pen' + rim + top, SUNNY + (top ? '\n#ifndef TB_TRI\n#define TB_TOP\n#endif\n' : '') + /* glsl */`
float tbStroke(vec2 q, float s, float wide, float some, float px){ q /= s; q.y += 0.2 * (tbN(vec3(q * vec2(0.12, 0.3), 2.0)) - 0.5); float i = floor(q.y), l = tbN(vec3(q.x * 0.24 + i * 7.3, i * 3.1, 5.0)), w = wide * smoothstep(some, some + 0.22, l) * smoothstep(some - 0.05, some + 0.1, tbN(vec3(q * s * vec2(0.55, 0.42), 11.0))), k = abs(q.y - i - 0.5) * s; px = max(px, 0.004); return (1.0 - smoothstep(w - px * 0.6, w + px * 0.6, k)) * smoothstep(0.0, 0.004, w); }
float tbTurn3(vec3 a){
#ifdef TB_TOP
  return a.y < 0.25 ? 1.0 : max(a.y, 0.75);
#else
  return max(a.x, max(a.y, a.z));
#endif
}
// a few little tufts and ticks drawn on the ground: whoever draws this world made a start
float tbTick(vec2 q, vec2 a, vec2 b, float w, float px){ vec2 d = b - a; float t = clamp(dot(q - a, d) / dot(d, d), 0.0, 1.0); w *= 1.0 - 0.65 * t; return 1.0 - smoothstep(w - px * 0.5, w + px * 0.6, length(q - a - d * t)); }
float tbDoodle(vec2 p, float px){ vec2 q = p / 2.3, i = floor(q); float h = tbH(vec3(i, 6.0)); if (h < 0.55) return 0.0; h = (h - 0.55) / 0.45; vec2 o = (q - i - 0.25 - 0.5 * fract(h * vec2(17.3, 71.9))) * 2.3; float k = 0.75 + 0.5 * fract(h * 7.1), t = 0.0; o /= k; px /= k;
  t = max(tbTick(o, vec2(0.0), vec2(0.03, -0.30), 0.022, px), max(tbTick(o, vec2(-0.07, 0.0), vec2(-0.20, -0.20), 0.02, px), tbTick(o, vec2(0.07, 0.0), vec2(0.22, -0.17), 0.02, px))); return t * min(1.0, 0.03 / px); }
vec3 voidFinish(vec3 p, vec3 n, vec3 lit, vec3 c, float f, vec3 r, float px){ vec3 a = abs(n); float L = tbSunny;
  vec2 q = a.y > max(a.x, a.z) ? p.xz : a.x > a.z ? vec2(p.z * sign(n.x), p.y) : vec2(-p.x * sign(n.z), p.y); vec2 d = mat2(0.819, 0.574, -0.574, 0.819) * q, e = mat2(0.5, -0.866, 0.866, 0.5) * q; float far = 1.0 - smoothstep(0.025, 0.055, px), side = 1.0 - smoothstep(0.5, 0.8, a.y);
  float one = 1.0 - smoothstep(0.78, 0.92, L), two = 1.0 - smoothstep(0.42, 0.56, L), t = one * tbStroke(d, 0.15, 0.013, mix(0.42, 0.10, two), px) + two * tbStroke(e, 0.15, 0.011, 0.24, px); t = mix(one * 0.05 + two * 0.12, t, far);
  float m = tbTurn3(a), w = 0.8 + 0.5 * tbN(p * 1.7); ${rim ? 't = max(t, (1.0 - smoothstep(0.80, 0.93, m + 0.05 * (w - 1.0))) * smoothstep(0.0, 1.0, w));' : ''}
  if (n.y > 0.97) t = max(t, tbDoodle(p.xz, px) * 0.8); t = clamp(t, 0.0, 1.0); float pale = smoothstep(0.13, 0.17, dot(c, vec3(0.3, 0.59, 0.11))), dust = 0.72 + 0.5 * tbN(p * 42.0); // whatever colour the page is given, the line is the one that shows on it
  return mix(c * mix(0.62 + 0.5 * min(L, 1.1), mix(0.80, 1.0, smoothstep(0.3, 0.95, L)), pale), mix(vec3(0.93, 0.96, 1.0), vec3(0.075, 0.085, 0.20), pale), t * mix(dust * 0.92, 0.9, pale)); }`);
const paper = quiet(PAPER, ['#ffffff', '#e4e1da'], '50'), slate = quiet(SLATE, ['#445480', '#2f3b60'], '48');
const look = (label, ground, C) => ({ label, design: { cover: C, earth: { v1: C, v2: C } }, cover: { paint: ground, material: { finish: PEN(1, 1) } },
  sides: { material: { finish: PEN(1) }, v1: { paint: ground, plain: () => ground() }, v2: { paint: quiet('#f4f4f4', ['#ffffff', '#e6e6e6'], '40'), layers: [[2.2, 0, C], [1.5, 0.12, C], [2.8, 0.05, C]] } }, curved: { finish: PEN(0) } });

export default {
  id: 'voidBlank', label: 'Void: Blank Page', words: { cover: 'Paper', earth: 'Page' },
  design: { cover: PAPER, earth: { v1: PAPER, v2: PAPER } },
  shape: { overhang: 0.12, capT: 0.32, capR: 0.2, capBevel: 0.07, bodyR: 0.16, bodyBevel: 0.09 },
  lipShade: 0.7, sideTop: 1, sideBottom: 0.86,
  cover: { paint: paper, patch: 6, tint: { warm: [1.0, 1.0, 1.0], cool: [0.96, 0.97, 1.0], soft: [0.2, 0.8] } },
  sides: { tint: { warm: [1.0, 1.0, 1.0], cool: [0.96, 0.97, 1.0], freq: [1 / 6, 1 / 6, 1 / 6] }, glow: 0x000000, grain, material: {}, v1: { paint: paper }, v2: { paint: paper, layers: [[99, 0, PAPER]] } },
  vary: { label: 'Drawn in', v2: look('Ink', paper, PAPER), v1: look('Chalk', slate, SLATE) },
};
