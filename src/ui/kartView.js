// A kart on a turntable, and small pictures of its parts, for the garage menu (ui/hud/kartGarage.js). Its own small renderers, made on first use.
//   const view = kartView(canvas)   view.show(id, { wheels, colours, finish }, look)   view.hop()  view.stop()
//   findPicture(canvas2d, { gives, colours })   a part as it is found in a level
//   kartPicture(canvas2d, id, fit, 'wheels' | 'all')     partPicture(canvas2d, kind, part)   engines, nitros, horns and trails: drawn, not modelled
import * as THREE from 'three';
import { ownKartMesh } from '../gfx/kartModels.js';
import { kartPartMesh } from '../gfx/kartPartModel.js';
import { INK, css, shape, disc, nitroIcon } from './hud/nitroIcon.js';

const lit = () => { const s = new THREE.Scene(); s.add(new THREE.HemisphereLight(0xffffff, 0xffe0b8, 1.7)); const sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(2.5, 4, 3); s.add(sun); return s; };
export function kartView(canvas) {
  let r; try { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); canvas.dataset.live = '1'; } catch (e) { return { show() {}, hop() {}, stop() {} }; }
  const scene = lit(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50), table = new THREE.Group(), g1 = new THREE.CylinderGeometry(2.05, 2.05, 0.1, 48), g2 = new THREE.CylinderGeometry(2.03, 1.85, 0.22, 48), m1 = new THREE.MeshLambertMaterial({ color: 0xf2e3c2 }), m2 = new THREE.MeshLambertMaterial({ color: 0x3aa7b8 });
  const a = new THREE.Mesh(g1, m1), b = new THREE.Mesh(g2, m2); a.position.y = -0.05; b.position.y = -0.21; table.add(a, b); scene.add(table); cam.position.set(0, 2.9, 7.4); cam.lookAt(0, 0.42, 0);
  let raf = 0, last = 0, w = 0, h = 0, kart = null, refs = null, drag = null, yaw = 0.7, rest = 0, hop = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame); const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) { w = canvas.clientWidth; h = canvas.clientHeight; if (w && h) { r.setPixelRatio(Math.min(2, globalThis.devicePixelRatio || 1)); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = Math.min(60, 2 * Math.atan(Math.tan(0.32) / Math.min(1.25, cam.aspect)) * 180 / Math.PI); cam.updateProjectionMatrix(); } }
    if (!w || !h) return; if (!drag && (rest -= dt) <= 0) yaw += dt * 0.45; table.rotation.y = yaw; hop = Math.max(0, hop - dt / 0.35);
    if (kart) { kart.position.y = Math.sin(hop * Math.PI) * 0.22; for (const q of refs?.wheels || []) q.rotation.x += dt * hop * 14; } r.render(scene, cam);
  };
  const down = (e) => { drag = { x: e.clientX, yaw }; canvas.setPointerCapture?.(e.pointerId); }, move = (e) => { if (drag) yaw = drag.yaw + (e.clientX - drag.x) * 0.012; }, up = () => { if (drag) rest = 2.5; drag = null; };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); raf = requestAnimationFrame(frame);
  return {
    show(id, fit, look) { kart?.removeFromParent(); kart = ownKartMesh({ props: look ? { $look: look } : {} }, id, fit); refs = kart.userData.refs; table.add(kart); }, hop() { hop = 1; },
    stop() { cancelAnimationFrame(raf); for (const x of [g1, g2, m1, m2]) x.dispose(); r.dispose(); r.forceContextLoss?.(); },
  };
}
const N = 168, done = new Map(); let booth = null;
function openBooth() { try { return booth ||= (() => { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(N, N, false); return { r, scene: lit(), cam: new THREE.PerspectiveCamera(20, 1, 0.1, 40) }; })(); } catch (e) { return null; } }
const shown = new Map(); // a kart part to find, as it lies in a level (parts/kartPart.js): its model without the light round it
export function findPicture(to, props) {
  to.width = to.height = N; const key = JSON.stringify(props); let c = shown.get(key);
  if (!c) {
    if (!openBooth()) return to; const { r, scene, cam } = booth, g = kartPartMesh({ props }); for (const n of ['halo', 'lights']) { const o = g.getObjectByName(n); if (o) o.visible = false; }
    const b = new THREE.Box3(), q = new THREE.Box3(); g.updateMatrixWorld(true); g.traverse((o) => { if (o.isMesh && o.visible) b.union(q.setFromObject(o)); }); const m = b.getCenter(new THREE.Vector3()), d = b.getSize(new THREE.Vector3()).length() * 2.9;
    cam.position.set(m.x + d * 0.5, m.y + d * 0.36, m.z + d * 0.79); cam.lookAt(m); scene.add(g); r.render(scene, cam); scene.remove(g); c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').drawImage(r.domElement, 0, 0); shown.set(key, c);
  }
  to.getContext('2d').drawImage(c, 0, 0); return to;
}
export function kartPicture(to, id, fit, shot = 'all') {
  to.width = to.height = N; const key = JSON.stringify([id, fit, shot]); let c = done.get(key);
  if (!c) {
    if (!openBooth()) return to;
    const { r, scene, cam } = booth, g = ownKartMesh({ props: {} }, id, fit), refs = g.userData.refs; scene.add(g);
    if (shot === 'wheels') { const q = refs.wheels[2], s = q.position; for (const o of refs.vis.children) o.visible = false; for (let p = q; p && p !== g; p = p.parent) p.visible = true; refs.vis.traverse((o) => { if (o.isMesh) { let mine = false; for (let p = o; p; p = p.parent) mine ||= p === q; o.visible = mine; } }); const d = s.x < 0 ? -1 : 1; cam.position.set(s.x + d * 2.7, s.y + 0.75, s.z + 1.5); cam.lookAt(s.x, s.y, s.z); } else { cam.position.set(4.6, 3.6, 7.2); cam.lookAt(0, 0.42, 0); }
    g.updateMatrixWorld(true); r.render(scene, cam); scene.remove(g); c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').drawImage(r.domElement, 0, 0); if (done.size > 120) done.clear(); done.set(key, c);
  }
  to.getContext('2d').drawImage(c, 0, 0); return to;
}
const ENGINE = { sprinter: '#58c04c', longlegs: '#3f8ff0', sparkler: '#a46bff', none: '#aab3c5' };
export function partPicture(to, kind, id, part) {
  to.width = to.height = N; const g = to.getContext('2d'); g.clearRect(0, 0, N, N);
  if (!part) { if (kind === 'engine') engine(g, 'none'); else { g.lineWidth = 12; g.strokeStyle = '#c9ac86'; g.beginPath(); g.arc(84, 86, 40, 0, 7); g.moveTo(56, 114); g.lineTo(112, 58); g.stroke(); } return to; }
  if (kind === 'engine') engine(g, id); else if (kind === 'nitro') nitroIcon(g, id);
  else if (kind === 'horn') { shape(g, [[30, 74], [64, 72], [122, 34], [122, 136], [64, 98], [30, 96]], '#ffb52e'); shape(g, [[36, 79], [66, 77], [116, 46], [116, 60], [66, 85], [36, 86]], '#ffe49a', 0); disc(g, 28, 85, 15, '#e2453a'); g.lineWidth = 8; g.strokeStyle = INK; g.lineCap = 'round'; for (const r of [22, 38]) { g.beginPath(); g.arc(118, 85, r, -0.6, 0.6); g.stroke(); } }
  else if (kind === 'trail') { const c = part.colours.map(css), n = Math.max(3, Math.min(6, c.length)); for (let i = 0; i < n; i++) { const q = i / (n - 1), x = 132 - q * 98, y = 86 + Math.sin(i * 1.9) * 20, r = 24 - q * 13; if (part.fx === 'bubble') { disc(g, x, y, r, c[0], 7); disc(g, x - r * 0.35, y - r * 0.35, r * 0.25, '#fff', 0); } else { const p = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, s = k % 2 ? 0.45 : 1.25; p.push([x + Math.cos(a) * r * s, y + Math.sin(a) * r * s]); } shape(g, p, c[i % c.length], 7); } } }
  return to;
}
function engine(g, id) {
  const c = ENGINE[id] || ENGINE.none; shape(g, [[36, 78], [132, 78], [124, 136], [44, 136]], '#8b94a8'); for (const x of [56, 84, 112]) { shape(g, [[x - 11, 38], [x + 11, 38], [x + 11, 80], [x - 11, 80]], c, 8); shape(g, [[x - 7, 42], [x - 1, 42], [x - 1, 76], [x - 7, 76]], '#ffffff88', 0); } shape(g, [[38, 74], [130, 74], [130, 88], [38, 88]], '#dfe5ef', 8); disc(g, 84, 112, 13, c, 7);
}
