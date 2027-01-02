// Fish that live in any water: put the piece in a lake, a river, the sea, a floating ball or a tube. Where they swim: water/shoal.js. Catching them: systems/fishing.js.
import * as THREE from 'three';
import { Entity } from '../play/Entity.js';
import { gameMaterial } from '../gfx/modelMaterial.js';
import { pickedColour } from '../gfx/paletteShades.js';
import model, { COLOURS } from '../successor/models/pieces/fish.js';
import { livesInWater } from '../water/look.js';
import { Shoal, lie } from '../water/shoal.js';
const P = (part) => part?.props || {}, num = (v, d, a, b) => (Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d), colour = (part, k) => pickedColour(P(part).$look?.palette?.[k] || COLOURS[k]);
const BIG = 1.25, countOf = (part) => Math.round(num(P(part).count, 3, 1, 12)), made = new Map();
function one(part) {
  const o = { kind: P(part).build || 'round', back: colour(part, 'back'), belly: colour(part, 'belly') }, key = Object.values(o).join(); let m = made.get(key);
  if (!m) { m = model.build(o); m.traverse((x) => { if (x.isMesh) { x.material = livesInWater(gameMaterial(x.material)); x.geometry.userData.shared = true; x.receiveShadow = false; } }); if (made.size > 80) made.clear(); made.set(key, m); } const g = m.clone(); g.name = 'fish'; g.scale.setScalar(BIG); return g;
}
// how they hang in the editor: close together, each turned a little differently
const POSE = (i) => { const a = i * 2.4, r = i ? 0.55 * Math.sqrt(i) : 0; return [Math.sin(a) * r, 0.35 + 0.22 * ((i * 7) % 3 - 1), Math.cos(a) * r, 0.5 + i * 0.35]; };
class FishEntity extends Entity {
  constructor(part, ctx) {
    super(part, ctx); this.size = Math.abs(this.scale.x) || 1; this.models = []; this.object3D.traverse((o) => { if (o.name === 'fish') this.models.push(o); }); this.wait = 0; this.spot = this.pos.clone().add(new THREE.Vector3(0, 0.35 * this.size, 0));
    let s = [...String(this.id || 'fish')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7); const rand = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    this.shoal = new Shoal({ home: this.spot, count: countOf(part), size: this.size, reach: num(P(part).reach, 6, 1, 60), shy: P(part).shy !== false, rand }); this.isFish = true;
  }
  // one of them is out of the water on a line (systems/fishing.js): what it is called and how long it is
  caught(f, rand = Math.random) { const k = P(this.part).build || 'round', [a, b] = { round: [18, 42], long: [38, 88], flat: [24, 60] }[k] || [18, 42]; return { name: String(P(this.part).called || '').trim() || { round: 'Round fish', long: 'Long fish', flat: 'Flat fish' }[k] || 'Fish', cm: Math.round((a + (b - a) * rand() ** 1.6) * this.size) }; }
  update(dt, ctx) {
    const S = this.shoal, cam = ctx.camera?.camera?.position || ctx.camera?.position, far = cam && cam.distanceTo ? cam.distanceTo(this.pos) - S.reach : 0;
    if ((this.wait -= dt) <= 0) { this.wait = far > 40 ? 2 : 0.4; S.home.copy(this.pos).add(_o.set(0, 0.35 * this.size, 0)); S.look(ctx.worldRef?.collision?.all || ctx.world.collision?.all || [], upAt(ctx, S.home)); }
    if (far < 70) { const p = ctx.player; S.step(Math.min(dt, 0.05), p && !p.dead ? { threat: _t.copy(p.pos).addScaledVector(S.up, 0.9), speed: p.vel?.length?.() || 0 } : undefined); }
    this.models.forEach((m, i) => { const f = S.fish[i]; m.visible = !!f && !f.out && !f.gone; if (!m.visible) return; _o.copy(f.pos).sub(this.pos).applyAxisAngle(Y, -this.yaw).divideScalar(this.size); m.position.copy(_o); lie(f, m.quaternion).premultiply(_q.setFromAxisAngle(Y, -this.yaw)); model.animate(m, 0, { go: f.go, phase: f.phase }); });
  }
}
const _o = new THREE.Vector3(), _t = new THREE.Vector3(), _q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), _u = new THREE.Vector3();
export function upAt(ctx, pos) { try { const f = ctx.worldRef?.gravity?.sample?.({ pos, height: 1 }); if (f?.field) return _u.set(0, 1, 0).applyQuaternion(f.q); } catch (e) { /* none there */ } return _u.set(0, 1, 0); }
export default [{
  id: 'fish', category: 'water', label: 'Fish', description: 'Fish that swim round this spot, in any water: a lake, a river, the sea, a floating ball or a tube. They dart away from a swimmer.', tags: ['fishing', 'animal', 'shoal', 'sea', 'pond'],
  size: [1.6, 0.9, 1.6], sizeFor: (part) => { const w = Math.max(1.6, 1.2 + 1.1 * Math.sqrt(countOf(part) - 1)); return [w, 0.9, w]; }, scaleMode: 'uniform', fixedSizes: true, noBatch: true, inside: { when: ['caught'] },
  appearanceOptions: [{ key: 'build', label: 'Shape', options: [['round', 'Round'], ['long', 'Long'], ['flat', 'Flat']] }],
  palette: [{ key: 'back', label: 'Back', design: COLOURS.back }, { key: 'belly', label: 'Belly', design: COLOURS.belly }],
  props: {
    build: { type: 'select', hidden: true, options: ['round', 'long', 'flat'], default: 'round' },
    count: { type: 'number', label: 'How many', default: 3, min: 1, max: 12, step: 1, tip: 'How many fish swim here' },
    reach: { type: 'number', label: 'Swim within (m)', default: 6, min: 1, max: 60, step: 1, tip: 'How far from this spot they swim. They never leave the water' },
    fight: { type: 'select', label: 'On the line', options: [{ value: 'steady', label: 'Pulls now and then' }, { value: 'runs', label: 'Runs sideways' }, { value: 'leaps', label: 'Leaps out' }, { value: 'heavy', label: 'Pulls long and hard' }], default: 'steady', tip: 'How it fights when it is caught with a Fishing Rod' },
    called: { type: 'text', label: 'Name', default: '', tip: 'What is shown when one is caught. Empty: named after its shape' },
    kept: { type: 'bool', label: 'Gone once caught', default: false, tip: 'Off: it is let go and swims on, so there are always fish here' },
    shy: { type: 'bool', label: 'Shy', default: true, tip: 'They dart away when someone swims close' },
  },
  buildMesh: (part) => { const g = new THREE.Group(); for (let i = 0; i < countOf(part); i++) { const m = one(part), [x, y, z, a] = POSE(i); m.position.set(x, y, z); m.rotation.y = a; g.add(m); } return g; },
  colliders: () => [], create: (part, ctx) => new FishEntity(part, ctx),
}];
