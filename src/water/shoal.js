// Where fish swim: a few of them round a place, in whatever water is there, whatever its shape and whichever way is down.
//   const S = new Shoal({ home, count, size, reach, shy, rand }); S.look(colliders, up); S.step(dt, { threat, speed })
//   S.fish: [{ pos, dir, up, go, mode, phase, out }] in world metres. mode: 'swim' | 'flee' | 'come' (someone else leads it: fish.goal)
// A fish only ever goes where there is water all round it and no land, so it needs no knowledge of pools, balls, tubes or joined waters.
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), UP = new THREE.Vector3(0, 1, 0), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export class Shoal {
  constructor({ home, count = 3, size = 1, reach = 6, shy = true, rand = Math.random }) { Object.assign(this, { home: home.clone(), count, size, reach, shy, rand }); this.waters = []; this.lands = []; this.up = UP.clone(); this.fish = []; }
  // what stands round its home. Called again now and then, since water and land may move
  look(all, up = null) {
    if (up) this.up.copy(up); this.waters.length = this.lands.length = 0; const h = this.home, r = this.reach + 2;
    for (const c of all) { if (c.enabled === false || c.removed || !(c.maxX > h.x - r && c.minX < h.x + r && c.maxY > h.y - r && c.minY < h.y + r && c.maxZ > h.z - r && c.minZ < h.z + r)) continue; if (c.flags?.water) this.waters.push(c); else if (c.solid) this.lands.push(c); }
    if (this.waters.length) for (let i = this.fish.length; i < this.count; i++) { const p = this.place(this.home, 40); if (p) this.fish.push(this.make(p)); }
  }
  make(p) { const a = this.rand() * 6.28, d = this.level(V().set(Math.sin(a), 0.01, Math.cos(a))).normalize(); return { pos: p, dir: d, up: this.up.clone(), go: 0.3, mode: 'swim', goal: null, t: 0, speed: 0, phase: this.rand() * 6.28, pace: 0.45 + this.rand() * 0.4, rest: this.rand() * 2, out: false }; }
  // metres of water round a point: how far it is to the nearest edge or land (negative: not in water)
  room(p) { let w = -1e9; for (const c of this.waters) w = Math.max(w, -c.sdf(p.x, p.y, p.z)); if (w <= 0) return w; for (const c of this.lands) { w = Math.min(w, c.sdf(p.x, p.y, p.z)); if (w <= 0) return w; } return w; }
  get need() { return 0.4 * this.size; }
  level(v) { return v.addScaledVector(this.up, -v.dot(this.up)); }
  free(a, b) { const n = Math.ceil(a.distanceTo(b) / 0.5); for (let i = 1; i <= n; i++) if (this.room(_b.lerpVectors(a, b, i / n)) < this.need * 0.8) return false; return true; }
  // (mostly close under the surface, where they can be seen)
  // a spot with room within reach, in a straight line of water from `from` when that is a fish's own place
  place(from, tries = 8, far = this.reach, clear = false) {
    for (let i = 0; i < tries; i++) { const a = this.rand() * 6.28, r = far * Math.sqrt(this.rand()); _a.set(Math.sin(a) * r, (this.rand() - 0.5) * far, Math.cos(a) * r); const h = _a.dot(this.up); this.level(_a); if (_a.lengthSq() < 1e-6) continue; _a.setLength(r).addScaledVector(this.up, clamp(h, -far / 2, far / 2)).add(from);
      if (_a.distanceTo(this.home) > this.reach || this.room(_a) < this.need) continue; const p = _a.clone();
      if (this.rand() < 0.75) { let n = 0; while (n < 30 && this.room(_b.copy(p).addScaledVector(this.up, 0.3)) >= this.need) { p.copy(_b); n++; } if (n < 30) { _b.copy(p).addScaledVector(this.up, -0.7 * this.rand()); if (this.room(_b) >= this.need) p.copy(_b); } }
      if (!clear || this.free(from, p)) return p; }
    return null;
  }
  scare(at, r) { for (const f of this.fish) if (f.mode !== 'flee' && !f.held && f.pos.distanceTo(at) < r) { f.mode = 'flee'; f.t = 1.1 + this.rand() * 0.5; f.goal = null; f.from = at.clone(); } }
  step(dt, { threat = null, speed = 0 } = {}) {
    if (this.shy && threat && speed > 1.2) this.scare(threat, 1.4 + Math.min(1.8, speed * 0.3));
    for (const f of this.fish) {
      if (f.held) continue; const room = this.room(f.pos); f.out = room < 0; f.t -= dt;
      if (f.out) { const p = this.place(this.home, 6); if (p) { f.pos.copy(p); f.out = false; f.goal = null; } continue; } // its water drained or went away
      if (f.mode === 'flee') { if (f.t <= 0) { f.mode = 'swim'; f.goal = null; } else if (!f.goal) { let best = null, far = -1; for (let i = 0; i < 5; i++) { const p = this.place(f.pos, 3, 4, true), d = p ? p.distanceTo(f.from) : -1; if (d > far) { far = d; best = p; } } f.goal = best; } }
      else if (f.mode === 'swim') { if (f.rest > 0) { f.rest -= dt; } else if (!f.goal) { f.goal = this.place(f.pos, 5, 5, true); if (!f.goal) f.rest = 0.5; } }
      const want = f.mode === 'flee' ? 3.6 : f.mode === 'come' ? f.pace * 1.5 : f.pace, left = f.goal ? f.goal.distanceTo(f.pos) : 0;
      if (f.goal && left < 0.15 + (f.near || 0)) { if (f.mode !== 'come') f.goal = null; if (f.mode === 'swim') f.rest = this.rand() * 2.2; }
      const on = f.goal && left > 0.15 + (f.near || 0), to = on ? want * clamp(left / 0.6, 0.25, 1) : 0; f.speed += (to - f.speed) * Math.min(1, dt * (f.mode === 'flee' ? 9 : 2.5));
      if (f.goal) { _a.subVectors(f.goal, f.pos).normalize(); f.dir.lerp(_a, Math.min(1, dt * (f.mode === 'flee' ? 12 : 3))); if (f.dir.lengthSq() < 1e-4) f.dir.copy(_a); f.dir.normalize(); }
      _b.copy(f.pos).addScaledVector(f.dir, f.speed * dt); if (this.room(_b) >= Math.min(room, this.need * 0.7)) f.pos.copy(_b); else if (f.goal && left > 0.05) { _b.copy(f.pos).addScaledVector(_a, f.speed * dt); if (this.room(_b) >= Math.min(room, this.need * 0.7)) f.pos.copy(_b); else f.goal = null; }
      f.up.lerp(this.up, Math.min(1, dt * 4)).normalize(); f.go += (clamp(f.speed / 2.5, 0.06, 1) - f.go) * Math.min(1, dt * 6); f.phase += dt * (3 + f.go * 15);
    }
  }
}
// the way a fish lies: its nose along dir, its back as far up as that allows, and never standing on its nose
const X = V(), Y = V(), Z = V(), M = new THREE.Matrix4();
export function lie(f, q) { Z.copy(f.dir).addScaledVector(f.up, -0.45 * f.dir.dot(f.up)).normalize(); X.crossVectors(f.up, Z); if (X.lengthSq() < 1e-5) return q; X.normalize(); Y.crossVectors(Z, X); return q.setFromRotationMatrix(M.makeBasis(X, Y, Z)); }
