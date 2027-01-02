// A kart on a turntable, and small pictures of its parts, for the garage menu (ui/hud/kartGarage.js). Its own small renderers, made on first use.
//   const view = kartView(canvas)   view.show(id, { wheels, colours, finish }, look)   view.hop()  view.stop()
//   findPicture(canvas2d, { gives, colours })   a part as it is found in a level
//   kartPicture(canvas2d, id, fit, 'wheels' | 'all')     noPicture(canvas2d)   nothing fitted
import * as THREE from 'three';
import { ownKartMesh } from '../gfx/kartModels.js';
import { kartPartMesh } from '../gfx/kartPartModel.js';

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
export function noPicture(to) { // nothing fitted
  to.width = to.height = N; const g = to.getContext('2d'); g.lineWidth = 12; g.strokeStyle = '#c9ac86'; g.beginPath(); g.arc(84, 86, 40, 0, 7); g.moveTo(56, 114); g.lineTo(112, 58); g.stroke(); return to;
}
