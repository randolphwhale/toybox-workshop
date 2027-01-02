// A kart part to find: a small glowing version of what it unlocks (w, 30 December 2026). One model file for every part in game/kartParts.js:
//   build({ gives: 'wheels:slicks' })   kinds: body, wheels, engine, nitro, horn, trail, paint
//   paint takes colours { shell, trim, accent, seat } for a maker's palette; the special paints bring their own
// Karts and wheels are the real models made small. Paint is a tin with a brush: the paint is the kart's body colour, the band its trim,
// the bristles its accent and the handle its seat, so the four colours of a palette can be read off it.
import * as K from '../kit.js';
import * as Q from './_karts.js';
import { wheelsFor } from './_wheels.js';
import tin from './garage_paint_lime.js';
import ladmobile from './ladmobile.js';
import lassmobile from './lassmobile.js';
import { SPECIAL, TRAILS } from '../../../game/kartParts.js';
const { V3, TAU, THREE } = K, FLOAT = 0.2, BODIES = { ladmobile, lassmobile };
const STEEL = '#c3ccda', IRON = '#8b94a8', GOLD = '#ffc233', RED = '#e8453c', css = (n) => '#' + n.toString(16).padStart(6, '0');
const steel = () => K.mat(STEEL, { finish: 'metal', env: 0.4, spec: 0.4, sharp: 30 }), iron = () => K.mat(IRON, { finish: 'satin' }), gloss = (c) => K.mat(c, { finish: 'gloss', env: 0.08 }), brass = () => K.mat(GOLD, { finish: 'metal', env: 0.35, spec: 0.6 });

// ---------- shared shapes
const star = (r, d = r * 0.5) => K.extrude(Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8 + TAU / 4, q = i % 2 ? r * 0.42 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), d, { bevel: d * 0.34, bevelSeg: 2 });
const twinkle = (r) => K.merge([star(r, r * 0.4), K.place(star(r, r * 0.4), { r: [0, Math.PI / 2, 0] })]); // a star from every side
const badge = (pts, high, depth) => K.extrude(pts.map(([x, y]) => [(x - 84) / 124 * high, (85 - y) / 124 * high]), depth, { bevel: depth * 0.35 }); // the nitro pictures of the speedometer, as a plate
const BOLT = [[96, 22], [48, 92], [80, 92], [66, 146], [120, 72], [88, 72]], SHIELD = [[84, 20], [136, 38], [131, 92], [84, 150], [37, 92], [32, 38]];
// a cylinder with cooling ribs and a domed head, standing on y = 0
const pot = (r, h, n = 3) => { const p = [[r * 0.8, 0, 1]]; for (let i = 0; i < n; i++) { const y = h * i / n, s = h / n; p.push([r * 0.8, y + s * 0.3, 1], [r, y + s * 0.36, 1], [r, y + s * 0.9, 1], [r * 0.8, y + s * 0.96, 1]); } p.push([r * 0.8, h]); return K.lathe(p, { seg: 14, smoothing: 1 }); };
const cap = (r, h) => K.lathe([[r * 0.95, 0], [r * 0.95, h * 0.45], [r * 0.7, h * 0.85], [0, h]], { seg: 14, smoothing: 2 });

// ---------- the parts. Each adds to the joint 'spin', standing on y = 0 there
const MAKE = {
  body(M, id) {
    const kart = (BODIES[id] || ladmobile).build({}), k = 0.34; kart.updateMatrixWorld(true);
    kart.traverse((o) => { if (o.isMesh) M.add(o.geometry.clone().applyMatrix4(o.matrixWorld), o.material, 'spin', { s: k, p: [0, 0.02, 0] }); });
  },
  wheels(M, id) {
    const q = { r: 0.36, w: 0.3 }, set = wheelsFor(id, { F: q, R: q }, Q.YELLOW) || { wheels: { F: Q.wheelGeo(q) }, pic: Q.wheelPic((g, R) => K.oval(g, 0, 0, R * 0.4, R * 0.4, Q.YELLOW)) }, tyre = K.mat('#ffffff', { finish: 'rubber', map: set.pic }), g = set.wheels.F;
    // the back of a wheel is plain, so two halves stand back to back: it is a good wheel from either side
    for (const s of [0, Math.PI]) M.add(g.clone(), tyre, 'spin', { p: [0, 0.36, 0], r: [0, s + Math.PI / 2, 0] });
  },
  engine(M, id) {
    const c = { sprinter: '#58c04c', longlegs: '#3f8ff0', sparkler: '#a46bff' }[id] || '#aab3c5', paint = gloss(c);
    if (id === 'longlegs') { // four tall cylinders in a row
      M.add(K.rbox(0.78, 0.2, 0.34, 0.05), iron(), 'spin', { p: [0, 0.1, 0] });
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.185; M.add(pot(0.088, 0.34, 4), paint, 'spin', { p: [x, 0.19, 0] }); M.add(cap(0.088, 0.1), steel(), 'spin', { p: [x, 0.53, 0] }); }
    } else if (id === 'sparkler') { // two cylinders in a V, a spark on each
      M.add(K.rbox(0.46, 0.24, 0.36, 0.07), iron(), 'spin', { p: [0, 0.12, 0] });
      for (const s of [-1, 1]) { const at = (y) => ({ p: [s * (0.09 + Math.sin(0.62) * y), 0.17 + Math.cos(0.62) * y, 0], r: [0, 0, -s * 0.62] }); M.add(pot(0.135, 0.27), paint, 'spin', at(0)); M.add(cap(0.135, 0.11), steel(), 'spin', at(0.27)); M.add(twinkle(0.14), K.glow('#ffe14d'), 'spin', at(0.47)); }
    } else { // small and round: two stubby pots and a big air funnel
      M.add(K.rbox(0.6, 0.24, 0.38, 0.08), iron(), 'spin', { p: [0, 0.12, 0] });
      for (const s of [-1, 1]) { M.add(pot(0.135, 0.19, 2), paint, 'spin', { p: [s * 0.15, 0.22, 0] }); M.add(K.lathe([[0.06, 0], [0.06, 0.06], [0.13, 0.17], [0.145, 0.18], [0.12, 0.165], [0, 0.07]], { seg: 14, smoothing: 1 }), steel(), 'spin', { p: [s * 0.15, 0.4, 0] }); }
    }
    const w = { longlegs: 0.11, sparkler: 0.13 }[id] || 0.135; // the pulley wheel, on both faces
    for (const s of [-1, 1]) { const r = [s * Math.PI / 2, 0, 0], z = s * (id === 'longlegs' ? 0.16 : 0.18); M.add(K.lathe([[w, 0], [w, 0.05], [w * 0.8, 0.07, 1], [w * 0.55, 0.045], [0, 0.045]], { seg: 16, smoothing: 1 }), steel(), 'spin', { p: [0, 0.12, z], r }); M.add(K.ball(w * 0.38, 0.05, w * 0.38, 10), paint, 'spin', { p: [0, 0.12, z + s * 0.045], r }); }
  },
  nitro(M, id) {
    const sh = id === 'shield', body = gloss(sh ? '#2f66d0' : RED), mark = gloss(sh ? '#bdeeff' : '#ffd02e'), R = sh ? 0.25 : 0.19, H = sh ? 0.42 : 0.54;
    M.add(K.lathe(sh ? [[0, 0.02], [0.16, 0], [0.235, 0.07], [0.255, 0.21], [0.22, 0.34], [0.12, 0.41], [0.075, 0.44]] : [[0, 0.02], [0.13, 0], [0.19, 0.06], [0.19, 0.2], [0.19, 0.38], [0.16, 0.48], [0.085, 0.54]], { seg: 20 }), body, 'spin');
    M.add(K.lathe([[0.085, 0], [0.1, 0.02], [0.1, 0.07], [0.07, 0.09], [0.07, 0.13], [0, 0.13]], { seg: 14, smoothing: 1 }), steel(), 'spin', { p: [0, H - 0.01, 0] });
    M.add(sh ? K.rbox(0.28, 0.07, 0.1, 0.03) : K.rbox(0.24, 0.07, 0.1, 0.03), mark, 'spin', { p: [0, H + 0.14, 0] });
    for (const s of [-1, 1]) M.add(badge(sh ? SHIELD : BOLT, sh ? 0.3 : 0.34, 0.07), mark, 'spin', { p: [0, sh ? 0.21 : 0.25, s * (R - 0.005)], r: [0, s < 0 ? Math.PI : 0, 0] });
  },
  horn(M, id) {
    const bell = (path, r, open) => { const [pipe, bore] = Q.trumpet(path, r, open); M.add(pipe, brass(), 'spin'); M.add(bore, K.mat('#7a4a12'), 'spin'); };
    if (id === 'duck') {
      const y = gloss('#ffd02e'), o = gloss('#ff8a2b'), k = K.mat('#2c2c38', { finish: 'gloss' });
      M.add(K.sculpt([{ t: 'ball', p: [0, 0.18, 0], r: [0.24, 0.18, 0.28] }, { t: 'ball', p: [0, 0.27, -0.24], r: [0.1, 0.09, 0.1] }, { t: 'ball', p: [0, 0.47, 0.13], r: 0.175 }], { res: 30, color: '#ffd02e', k: 0.07 }), y, 'spin');
      M.each((s) => { M.add(K.ball(0.05, 0.095, 0.15, 12), y, 'spin', { p: [s * 0.225, 0.22, -0.03], r: [-0.25, 0, s * 0.15] }); M.add(K.ball(0.03, 0.042, 0.02, 10), k, 'spin', { p: [s * 0.075, 0.52, 0.283], r: [0, s * 0.4, 0] }); });
      M.add(K.ball(0.1, 0.04, 0.1, 14), o, 'spin', { p: [0, 0.445, 0.31] });
    } else if (id === 'boing') { // a bulb, a spring, a bell
      M.add(K.ball(0.17, 0.17, 0.17, 18), gloss(RED), 'spin', { p: [-0.27, 0.3, 0] }); M.add(K.lathe([[0.1, 0], [0.1, 0.06], [0.07, 0.08]], { seg: 14, smoothing: 1 }), steel(), 'spin', { p: [-0.13, 0.3, 0], r: [0, 0, -Math.PI / 2] });
      M.add(K.tube(Array.from({ length: 33 }, (_, i) => { const a = i / 32 * TAU * 3.5; return V3(-0.1 + i / 32 * 0.27, 0.3 + Math.cos(a) * 0.1, Math.sin(a) * 0.1); }), 0.028, 0.028, { seg: 6, rings: 64, up: V3(1, 0, 0) }), steel(), 'spin');
      M.add(K.lathe([[0.11, 0], [0.12, 0.03], [0.1, 0.07], [0.12, 0.15], [0.19, 0.22], [0.24, 0.245], [0.235, 0.27, 1], [0.19, 0.25], [0.1, 0.2], [0, 0.17]], { seg: 20, smoothing: 2 }), brass(), 'spin', { p: [0.14, 0.3, 0], r: [0, 0, -Math.PI / 2] }); M.add(K.ball(0.06, 0.06, 0.06, 10), K.mat('#7a4a12'), 'spin', { p: [0.33, 0.3, 0] });
    } else { // three trumpets of three lengths from one red bulb
      M.add(K.ball(0.15, 0.15, 0.15, 18), gloss(RED), 'spin', { p: [0, 0.18, -0.27] }); M.add(K.rbox(0.44, 0.13, 0.1, 0.04), steel(), 'spin', { p: [0, 0.2, -0.11] });
      for (const [x, l, y] of [[-0.19, 0.2, 0.2], [0, 0.36, 0.28], [0.19, 0.28, 0.2]]) bell([[x * 0.7, 0.2, -0.1], [x * 0.85, 0.2 + (y - 0.2) * 0.4, l * 0.3], [x, y, l * 0.7], [x * 1.1, y + 0.04, l]], 0.042, 0.125);
    }
  },
  trail(M, id) { // the end of an exhaust, and what comes out of it
    const t = TRAILS[id] || TRAILS.stardust, [pipe, bore] = Q.trumpet([[-0.34, 0.1, 0], [-0.2, 0.09, 0], [-0.09, 0.14, 0], [-0.04, 0.25, 0]], 0.085, 0.14, 0.55); M.add(pipe, steel(), 'spin'); M.add(bore, K.mat('#33323e'), 'spin'); M.add(K.lathe([[0.1, 0], [0.115, 0.015], [0.115, 0.055], [0.1, 0.07]], { seg: 14, smoothing: 1 }), iron(), 'spin', { p: [-0.31, 0.1, 0], r: [0, 0, -Math.PI / 2] });
    if (t.fx === 'bubble') {
      const skin = K.mat(css(t.colours[0]), { finish: 'gloss', transparent: true, opacity: 0.62, spec: 0.9, rim: 0.5 });
      for (const [x, y, z, r] of [[0.0, 0.38, 0.0, 0.09], [0.17, 0.5, 0.04, 0.125], [-0.05, 0.63, -0.03, 0.08], [0.27, 0.72, -0.03, 0.075]]) { M.add(K.ball(r, r, r, 16), skin, 'spin', { p: [x, y, z] }); for (const s of [-1, 1]) M.add(K.ball(r * 0.24, r * 0.17, r * 0.06, 8), K.glow('#ffffff'), 'spin', { p: [x - s * r * 0.4, y + r * 0.45, z + s * r * 0.78], r: [-s * 0.5, -s * 0.5, 0.6] }); }
    } else if (id === 'rainbow') { // a bow of its six colours, out of the pipe and over, with a star where it ends
      const C = [0.26, 0.36], n = 14, arc = (q) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - i / n * 2.75; return [C[0] + Math.cos(a) * q, C[1] + Math.sin(a) * q]; }), bands = K.paint(64, 16, (g, w, h) => t.colours.forEach((c, i) => { g.fillStyle = css(c); g.fillRect(w * i / 6, 0, w / 6 + 1, h); }));
      M.add(K.merge(t.colours.map((c, i) => Q.lay(K.extrude([...arc(0.37 - i * 0.037), ...arc(0.333 - i * 0.037).reverse()], 0.11, { bevel: 0 }), () => [(i + 0.5) / 6, 0.5]))), K.glow('#ffffff', { map: bands }), 'spin'); M.add(twinkle(0.13), K.glow('#ffe66b'), 'spin', { p: [0.49, 0.2, 0] });
    }
    else for (const [x, y, z, r, c] of [[0.0, 0.4, 0, 0.1, 0], [0.16, 0.55, 0.02, 0.17, 0], [-0.07, 0.66, -0.02, 0.09, 1], [0.33, 0.7, 0, 0.085, 1]]) M.add(twinkle(r), K.glow(c ? '#fffbe0' : css(t.colours[0])), 'spin', { p: [x, y, z], r: [0, 0, r * 3] });
  },
  paint(M, id, colours) {
    const S = SPECIAL[id], c = colours || S?.colours || { shell: '#2f86fa', trim: '#fff4de', accent: '#ffc71f', seat: '#9a5b32' }, T = tin.build({ paint: c.shell }), wet = S ? () => Q.coat(c.shell, S.finish) : null;
    for (const n of ['tin', 'paint']) { const o = T.getObjectByName(n), g = o.geometry.clone(); if (n === 'paint' && wet) g.deleteAttribute('color'); M.add(g, n === 'paint' && wet ? wet() : o.material, 'spin', { s: 0.86 }); }
    M.add(K.lathe([[0.392, 0.08], [0.402, 0.09], [0.402, 0.26], [0.392, 0.27]], { seg: 16, smoothing: 1 }), S ? Q.coat(c.trim, S.finish) : gloss(c.trim), 'spin', { s: 0.86, r: [0, 0, 0] });
    // the brush stands in the paint, bristles up, freshly dipped
    const at = (y) => ({ p: [-0.1 - Math.sin(0.42) * y, 0.5 + Math.cos(0.42) * y, -0.06], r: [0, 0, 0.42] }), side = (pts, d) => K.extrude(pts, d, { bevel: 0.022 });
    M.add(side([[-0.045, -0.06], [0.045, -0.06], [0.035, 0.1], [0.06, 0.2], [-0.06, 0.2], [-0.035, 0.1]], 0.085), gloss(c.seat), 'spin', at(0)); M.add(K.rbox(0.19, 0.1, 0.12, 0.02), steel(), 'spin', at(0.24));
    M.add(side([[-0.09, 0], [0.09, 0], [0.105, 0.13], [0.06, 0.21], [0.0, 0.235], [-0.07, 0.19], [-0.105, 0.12]], 0.11), S ? Q.coat(c.accent, S.finish) : gloss(c.accent), 'spin', at(0.28));
  },
};

// ---------- the glow: a soft light behind it, its own colours a little lit from inside, and three small lights that circle it
let haloMap = null; const halo = () => (haloMap ||= K.paint(64, 64, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [t, a] of [[0, 1], [0.45, 0.75], [0.72, 0.26], [1, 0]]) q.addColorStop(t, `rgba(255,255,255,${a})`); g.clearRect(0, 0, w, w); g.fillStyle = q; g.fillRect(0, 0, w, w); }));
function haloMaterial(low) { // measured 0.45 m further off than it is drawn, so the light stays behind the part, and gone before it meets the ground (`low` of its own sizes below its middle)
  const m = new THREE.SpriteMaterial({ map: halo(), color: '#fff3a8', transparent: true, depthWrite: false, opacity: 0.85 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.kLow = { value: low }; sh.vertexShader = 'varying float kUp;\n' + sh.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', `gl_Position = projectionMatrix * mvPosition; { vec4 back = mvPosition; back.z -= 0.45; vec4 far = projectionMatrix * back; gl_Position.z = far.z / far.w * gl_Position.w;
      vec3 up = (modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz; kUp = dot(back.xyz - (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, up) / dot(up, up); }`);
    sh.fragmentShader = 'varying float kUp; uniform float kLow;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a *= smoothstep(-kLow, -kLow * 0.25, kUp);\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => 'kartPartHalo'; return m;
}
const lit = new Map();
function lift(m) { // its own colour or picture, shining a little. Vertex-coloured paint already does
  if (!m.isMeshToonMaterial || m.vertexColors || m.transparent || m.userData.ownShader) return m; if (lit.has(m)) return lit.get(m);
  const u = m.userData; m.userData = {}; const c = m.clone(); m.userData = u; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.userData = { ...m.userData }; c.emissive = m.map ? new THREE.Color('#ffffff') : m.color.clone(); c.emissiveMap = m.map; c.emissiveIntensity = 0.26; lit.set(m, c); return c;
}
function build({ gives = 'wheels:slicks', colours = null } = {}) {
  const [kind, id] = gives.split(':'), M = new K.Model('kart_part'); M.joint('spin', null, [0, FLOAT, 0]); (MAKE[kind] || MAKE.wheels)(M, id, colours);
  M.root.traverse((o) => { if (o.isMesh) o.material = lift(o.material); }); M.bake();
  const box = new THREE.Box3().setFromObject(M.root), mid = (box.min.y + box.max.y) / 2, size = Math.max(box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z);
  const wide = size * 1.3 + 0.5, s = new THREE.Sprite(haloMaterial((mid - 0.03) / wide)); s.name = 'halo'; s.position.y = mid - FLOAT; s.scale.setScalar(wide); s.renderOrder = -1; s.raycast = () => {}; M.J.spin.add(s);
  const ring = []; for (let i = 0; i < 3; i++) { const a = i * TAU / 3, r = Math.max(0.5, size * 0.6); ring.push(K.place(twinkle(0.06), { p: [Math.sin(a) * r, mid - FLOAT + (i - 1) * 0.16, Math.cos(a) * r], r: [0, a, 0] })); } M.add(K.merge(ring), K.glow('#fff6c8'), 'spin', { shadow: false, name: 'lights' });
  return M.root;
}
const one = (gives, label, colours) => ({ label, opts: { gives, ...(colours && { colours }) } });
export default {
  id: 'kart_part', label: 'Kart Part', family: 'Karts', size: [0.9, 1.1, 0.9], build,
  blurb: 'A small glowing kart part. Touch it and it is yours to fit in the garage.',
  animate(g, t) { const J = g.userData.model.rest(); J.spin.rotation.y = 0.5 + t * 1.3; J.spin.position.y += Math.sin(t * 2.4) * 0.05; }, anims: ['idle'],
  variants: [one('body:ladmobile', 'Ladmobile'), one('body:lassmobile', 'Lassmobile'), one('wheels:slicks', 'Slicks'), one('wheels:knobblies', 'Knobblies'), one('wheels:studs', 'Ice Studs'), one('engine:sprinter', 'Sprinter'), one('engine:longlegs', 'Long Legs'), one('engine:sparkler', 'Sparkler'),
    one('nitro:boost', 'Nitro Boost'), one('nitro:shield', 'Nitro Shield'), one('horn:duck', 'Squeaky Duck'), one('horn:fanfare', 'Fanfare'), one('horn:boing', 'Boing'), one('trail:bubbles', 'Bubbles'), one('trail:stardust', 'Stardust'), one('trail:rainbow', 'Rainbow'),
    one('paint:chrome', 'Chrome'), one('paint:gold', 'Gold'), one('paint:seaside', 'A maker’s palette', { shell: '#1fa6a0', trim: '#fff4de', accent: '#ff8a5c', seat: '#7a4a2a' }), one('paint:berry', 'Another palette', { shell: '#8e3bbf', trim: '#ffd1ec', accent: '#ffd02e', seat: '#3a2a5a' })],
  hitbox: [{ type: 'cylinder', size: [0.6, 1.1], sensor: true, note: 'collect it by touching it' }],
  notes: 'Joint "spin" turns and bobs. The glow is one sprite (halo) and one mesh (lights).',
};
