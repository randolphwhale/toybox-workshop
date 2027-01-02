// Fishing: the rod runs its own buttons (weapon record `control`, like the Discus), in any level, in any water and any gravity.
//   hold attack     a ring on the water goes out and in; it shows where the float will land. The stick turns him
//   let go          he casts. A fish that lives near enough (parts/fish.js) comes to look, nibbles a time or two, and bites: the float goes under
//   attack          on the bite: it is hooked. Before it: the fish takes fright and the line comes in
//   hold attack     reels in. When it pulls hard the line turns red: let go until it tires. A line held red for a second snaps
// How a fish fights (the piece's `fight`): 'steady' as above; 'runs' sideways as it pulls, and holding the stick the other way tires it; 'leaps'
// out of the water, and attack while it is in the air wins a lot of line; 'heavy' pulls for longer, and comes fast while it rests.
// The Line lives in world metres with an up of its own, so none of this knows about gravity. What Lad's body needs to know: p.model.rodLive.
import * as THREE from 'three';
import { Shoal } from '../water/shoal.js';
import { dip } from '../water/look.js';
import { addTick } from './fixtures.js';
import { registerTriggers } from '../logic/vocab.js';
import { bend, float } from '../successor/models/pieces/gear_fishing_rod.js';
import { gameMaterial } from '../gfx/modelMaterial.js';

registerTriggers({ fishCaught: { fam: 'Story', label: 'the hero catches a fish of GROUP', slots: ['group'] } }, ['fishCaught']);
export const FISHING = {
  near: 2.4, far: 10, sweep: 1.5,    // metres the cast reaches, and seconds from one end to the other
  hears: 11,                         // how far off a fish notices the float
  bite: 0.9, strain: 1.05, rest: 1.6, // seconds: to answer a bite, until a red line snaps, to get over it
  leave: 18, land: 0.75, show: 1.5,
};
// calm and pull: seconds of each; reel: seconds of reeling the whole way takes; drag: what it takes back while it pulls
export const FIGHTS = {
  steady: { calm: [1.3, 1.9], pull: [0.7, 1], reel: 2.9, drag: 0.1 }, runs: { calm: [1.1, 1.6], pull: [1, 1.5], reel: 2.9, drag: 0.12 },
  leaps: { calm: [1.2, 1.7], pull: [0.85, 0.85], reel: 3.2, drag: 0.03 }, heavy: { calm: [1.1, 1.5], pull: [1.3, 1.8], reel: 2.5, drag: 0.07 },
};
const F = FISHING, V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), { clamp, lerp } = THREE.MathUtils;
const play = (ctx, name, o) => { try { ctx.audio?.play(name, o); } catch (e) { /* no sound */ } }, say = (ctx, t) => { try { ctx.game?.toast?.(t); } catch (e) { /* no screen */ } };
const fx = (ctx, kind, at, o) => { try { ctx.particles?.burst(kind, at, o); } catch (e) { /* no particles */ } };
const collidersOf = (ctx) => ctx.worldRef?.collision?.all || ctx.world?.collision?.all || [];
const turned = (p, v) => (p.gravityFrame ? v.applyQuaternion(p.gravityFrame.q) : v); // from his own axes into the world's
const BUSY = new Set(['dive', 'pound', 'poundLand', 'poundjump', 'hurt', 'bonk', 'held', 'launched', 'dead', 'slide', 'roll', 'swim', 'spin']);

// ------------------------------------------------------------------ in his hands
export class Rod {
  constructor(lo) { this.lo = lo; this.line = null; this.wait = 0; }
  get out() { return !!this.line?.live; }
  step(dt, input) {
    const lo = this.lo, p = lo.player, k = input.attack || {}; lo.holding = false; lo.charge = 0; this.wait = Math.max(0, this.wait - dt);
    if (!this.out) {
      this.line = null; if (!k.pressed || this.wait > 0 || !p.grounded || p.mounted || BUSY.has(p.state)) return;
      k.pressed = false; this.line = new Line(this, lo.ctx, p);
    }
    const L = this.line, w = p._wish?.(input) || { x: 0, z: 0, mag: 0 }, o = input.spin || {}; L.seen = 0; // with a line out, Spin does what Attack does: on the mouse it is the other button
    if (L.mode !== 'aim') L.pressed ||= !!(k.pressed || o.pressed); L.held = !!(k.held || L.mode !== 'aim' && o.held); k.pressed = false; if (L.mode !== 'aim') o.pressed = o.held = false;
    L.stick.set(w.x, 0, w.z).multiplyScalar(w.mag); const still = L.mode !== 'wait' && L.mode !== 'nibble' && L.mode !== 'fly';
    if (BUSY.has(p.state) || L.mode === 'aim' && !p.grounded) { L.end(); return; }
    if (L.mode === 'aim' && w.mag > 0.15) turn(p, Math.atan2(w.x, w.z), dt * 4);
    else if (still && L.face) { _a.copy(L.face); if (p.gravityFrame) _a.applyQuaternion(p.gravityFrame.inv); if (_a.x * _a.x + _a.z * _a.z > 0.01) turn(p, Math.atan2(_a.x, _a.z), dt * 7); }
    turned(p, L.stick);
    if (still) { if (input.move) { input.move.x = 0; input.move.z = 0; } for (const n of ['jump', 'crouch', 'spin', 'dive']) if (input[n]) input[n].pressed = input[n].held = false; }
  }
}
const turn = (p, yaw, most) => { const d = Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)); p.yaw += clamp(d, -most, most); };
export const controlRod = (lo, dt, input) => (lo._rod ||= new Rod(lo)).step(dt, input);

// ------------------------------------------------------------------ the line and what is on it
const BITS = 18;
let ringGeo = null, ringMat = null;
export class Line {
  constructor(rod, ctx, p) {
    Object.assign(this, { rod, ctx, p, mode: 'aim', t: 0, seen: 0, held: true, pressed: false, live: true, strain: 0, got: 0, fish: null, home: null, side: 1, dark: 0, reeled: 0, alone: 0 });
    this.stick = V(); this.at = V(); this.to = V(); this.tip = V(); this.up = V().copy(UP); this.normal = V().copy(UP); this.end_ = V(); this.face = null; this.from = V(); this.water = new Shoal({ home: p.pos, count: 0, reach: 16 });
    this.rand = ctx.rng || Math.random; this.tick = addTick(ctx, (dt) => this.update(dt)); this.build(); this.group.visible = false;
  }
  // (never from Rod.step: there the world may stand turned to his own gravity)
  look() { this.up.copy(turned(this.p, _a.set(0, 1, 0))); this.water.home.copy(this.p.pos); this.water.look(collidersOf(this.ctx), this.up); }
  dir(out) { return turned(this.p, out.set(Math.sin(this.p.yaw), 0, Math.cos(this.p.yaw))); }
  // metres under the surface of any water there; negative above it. Land does not count
  wet(p) { let w = -1e9; for (const c of this.water.waters) w = Math.max(w, -c.sdf(p.x, p.y, p.z)); return w; }
  dry(p) { for (const c of this.water.lands) if (c.sdf(p.x, p.y, p.z) < 0.04) return true; return false; }
  out(p, n) { const e = 0.06, o = this.wet(p); n.set(this.wet(_e.copy(p).setX(p.x + e)) - o, this.wet(_e.copy(p).setY(p.y + e)) - o, this.wet(_e.copy(p).setZ(p.z + e)) - o).negate(); return n.lengthSq() > 1e-9 ? n.normalize() : n.copy(this.up); }
  tipAt(out) {
    const m = this.p.model, n = m?.held?.getObjectByName?.('rodTip'); if (n && m.held.visible !== false && m.root?.parent) { n.updateWorldMatrix(true, false); return out.setFromMatrixPosition(n.matrixWorld); }
    return out.copy(this.p.pos).addScaledVector(this.up, 1.9).add(this.dir(_d).multiplyScalar(0.8));
  }
  // where a cast of d metres comes down: on the first water or land in its way
  throwTo(d) {
    const o = this.start ||= V(), T = 0.5 + d * 0.035, h = 1.9, vy = 3.4, g = 2 * (vy * T + h) / (T * T); o.copy(this.p.pos).addScaledVector(this.up, h); this.dir(_c);
    const spot = (t, out) => out.copy(o).addScaledVector(_c, d / T * t).addScaledVector(this.up, vy * t - g * t * t / 2); let was = 0;
    for (let t = 0.04; t < 1.9; t += 0.03) {
      spot(t, _a); const wet = this.wet(_a) > 0;
      if (wet) { let a = was, b = t; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (this.wet(spot(m, _a)) > 0) b = m; else a = m; } spot(b, this.to); this.out(this.to, this.normal); return this.good = was > 0 || this.wet(o) < 0; }
      if (t > 0.1 && this.dry(_a)) { this.to.copy(_a); this.normal.copy(this.up); return this.good = false; } was = t;
    }
    spot(1.9, this.to); this.normal.copy(this.up); return this.good = false;
  }
  go(mode) { this.mode = mode; this.t = 0; }
  // right behind him, his own back hides the float: as he takes aim the camera swings a little to the side and up, once. It is the player's again at once
  glimpse(dt) {
    const c = this.ctx.camera, T = 0.7; if (!c || this.ctx.cutscene || (this.seenT = this.seenT || 0) >= T || !Number.isFinite(c.yaw)) return;
    if (!this.seenT) { const off = Math.atan2(Math.sin(c.yaw - this.p.yaw), Math.cos(c.yaw - this.p.yaw)), want = Math.abs(off) > 0.5 ? off : (off > 0.25 ? 1 : -1) * 0.6; this.nudge = [want - off, Math.max(0, 0.5 - c.pitch)]; }
    const e = (t) => { const q = Math.min(1, t / T); return q * q * (3 - 2 * q); }, k = e(this.seenT + dt) - e(this.seenT); this.seenT += dt; c.yaw += this.nudge[0] * k; c.pitch += this.nudge[1] * k;
  }

  update(dt) {
    if (!this.live) return; const { ctx, p } = this; this.t += dt; this.seen += dt; const press = this.pressed; this.pressed = false;
    if (this.seen > 0.3 || p.dead) { this.end(); return; } // he is riding, hurt, or has something else in his hand
    this.tipAt(this.tip); this.group.visible = true;
    this.glimpse(dt);
    if (this.mode === 'aim') {
      if ((this.again = (this.again || 0) - dt) <= 0) { this.again = 0.4; this.look(); }
      const k = this.t / F.sweep % 2, s = k > 1 ? 2 - k : k; this.throwTo(lerp(F.near, F.far, s * s * (3 - 2 * s)));
      if (!this.held) { this.from.copy(this.tip); this.go('fly'); this.len = this.from.distanceTo(this.to); play(ctx, 'rod_cast', { pos: p.pos }); p.model?.throwAnim?.(); }
    } else if (this.mode === 'fly') {
      const T = 0.3 + this.len * 0.035, k = Math.min(1, this.t / T); this.at.lerpVectors(this.from, this.to, k).addScaledVector(this.up, Math.sin(k * Math.PI) * this.len * 0.16);
      if (k >= 1) { this.at.copy(this.to); if (!this.good) { fx(ctx, 'dust', this.at.clone(), { count: 4, size: 0.5 }); play(ctx, 'rod_tick', { pos: this.at }); this.go('in'); this.from.copy(this.at); } else { this.water.home.copy(this.at); this.water.look(collidersOf(ctx), this.up); this.splash(0.45, 1.5); this.go('wait'); this.next = 0.7 + this.rand() * 1.2; } }
    } else if (this.mode === 'wait' || this.mode === 'nibble') this.waiting(dt, press);
    else if (this.mode === 'bite') {
      this.dark = Math.min(1, this.t / 0.08);
      if (press) this.hook(); else if (this.t > F.bite) { say(ctx, 'It got away'); this.letGo(true); this.dark = 0; this.go('wait'); this.next = 1.5 + this.rand(); }
    } else if (this.mode === 'fight') this.fight(dt, press);
    else if (this.mode === 'land') this.landing();
    else if (this.mode === 'back') { const f = this.fish.f, k = Math.min(1, this.t / F.land); this.leap(f, this.from, this.end_, k); if (k >= 1) { fx(ctx, 'splash', f.pos.clone(), { count: 6, size: 0.7 }); play(ctx, 'splash', { pos: f.pos, pitch: 1.4, volume: 0.5 }); this.letGo(false); this.end(); return; } }
    else if (this.mode === 'in') { const k = Math.min(1, this.t / 0.35); this.at.lerpVectors(this.from, this.tip, k); if (k >= 1) { this.end(); return; } }
    if (this.live) { this.tell(); this.place(); }
  }

  // ---- the float lies on the water
  waiting(dt, press) {
    const { ctx, p } = this; if (this.fish && (this.fish.f.mode !== 'come' || this.fish.f.gone || this.fish.f.out || this.fish.e.alive === false)) { this.fish = null; this.go('wait'); this.next = 1.5; }
    this.dark = Math.max(0, this.dark - dt * 5);
    if (press || p.pos.distanceTo(this.at) > F.leave) { if (press && this.mode === 'nibble') say(ctx, 'Too early'); this.letGo(true); this.from.copy(this.at); this.go('in'); play(ctx, 'rod_reel', { pos: p.pos }); return; }
    if (this.mode === 'wait' && !this.fish) {
      if (this.t < this.next) return; this.next = this.t + 0.8; const got = this.nearest(); if (got) { this.fish = got; got.f.mode = 'come'; got.f.goal = null; this.came = this.t; } else if ((this.alone += 0.8) > 4 && !this.told) { this.told = true; say(ctx, 'No fish near here'); } return;
    }
    const f = this.fish.f, size = this.fish.e.size || 1; f.near = 0.3 * size; (f.goal ||= V()).copy(this.at).addScaledVector(this.normal, -0.5 * size);
    if (this.mode === 'wait') { if (f.pos.distanceTo(this.at) < 1.05 * size) { this.go('nibble'); this.left = Math.floor(this.rand() * 3); this.next = 0.5 + this.rand() * 0.5; } else if (this.t - this.came > 9) { this.letGo(false); this.next = this.t + 1; } return; }
    if (this.t < this.next) return; this.next = this.t + 0.45 + this.rand() * 0.6;
    if (this.left-- > 0) { this.dark = 0.4; play(ctx, 'rod_nibble', { pos: this.at }); this.ripple(0.3); } else { this.go('bite'); this.splash(1, 1); ctx.haptics?.(0.3); }
  }
  nearest() {
    let best = null, far = F.hears; for (const e of this.ctx.entities || []) if (e.isFish && e.alive !== false && !e.inactive) for (const f of e.shoal.fish) {
      if (f.held || f.out || f.gone || f.mode !== 'swim') continue; const d = f.pos.distanceTo(this.at); if (d < far && this.clear(f.pos, this.at)) { far = d; best = { e, f }; }
    } return best;
  }
  clear(a, b) { const n = Math.ceil(a.distanceTo(b) / 0.6); for (let i = 1; i < n; i++) { _b.lerpVectors(a, b, i / n); if (this.wet(_b.addScaledVector(this.normal, -0.3 * i / n)) < 0 || this.dry(_b)) return false; } return true; }
  letGo(scared) { const g = this.fish; this.fish = null; if (!g) return; const f = g.f; f.held = false; f.near = 0; f.goal = null; f.mode = 'swim'; f.rest = 0.3; if (scared) { f.mode = 'flee'; f.t = 1.4; f.from = this.at.clone(); } }

  // ---- hooked
  hook() {
    const { f, e } = this.fish, ctx = this.ctx; f.held = true; f.mode = 'come'; this.go('fight'); this.got = 0; this.strain = 0; this.rule = FIGHTS[e.part?.props?.fight] ? e.part.props.fight : 'steady'; this.calm = true; this.next = 0.9; this.side = this.rand() < 0.5 ? -1 : 1; this.swing = 0; this.swim = null;
    this.a = f.pos.clone(); // it comes along a straight line towards him, as far as there is water for it
    const flat = _a.copy(this.p.pos).sub(this.a); flat.addScaledVector(this.up, -flat.dot(this.up)); const far = flat.length(), need = Math.min(0.3 * (e.size || 1), Math.max(0.05, this.water.room(this.a) * 0.8)); flat.normalize(); this.b = this.a.clone();
    for (let d = 0.2; d < far - 0.8; d += 0.2) { _b.copy(this.a).addScaledVector(flat, d); if (this.water.room(_b) < need) break; this.b.copy(_b); }
    this.across = V().crossVectors(this.up, flat).normalize(); this.toward = flat.clone(); this.face = flat.clone().negate(); this.jumped = 0; play(ctx, 'rod_hook', { pos: this.p.pos }); this.splash(0.8, 1.1);
  }
  fight(dt, press) {
    const { f, e } = this.fish, ctx = this.ctx, R = FIGHTS[this.rule]; if (e.alive === false || f.gone) { this.end(); return; }
    if ((this.next -= dt) <= 0) { this.calm = !this.calm; const [a, b] = this.calm ? R.calm : R.pull; this.next = lerp(a, b, this.rand()); this.span = this.next; this.won = false; if (!this.calm) { this.side = -this.side; this.splash(this.rule === 'leaps' ? 0.8 : 0.5, 1.15); } }
    const against = this.stick.dot(this.across) * -this.side, leaping = this.rule === 'leaps' && !this.calm; let pull = this.calm ? 0 : 1; if (this.rule === 'runs' && !this.calm) pull = clamp(1 - against * 0.85, 0.15, 1.3);
    if (leaping) { if (press && !this.won) { this.won = true; this.got += 0.22; play(ctx, 'rod_hook', { pos: this.p.pos, pitch: 1.2 }); } pull = this.held && !this.won ? 0.7 : 0.1; }
    if (this.held) { this.got += dt / R.reel * (pull > 0.5 ? 0.12 : 1 - pull * 0.6); this.strain += dt / F.strain * (pull > 0.2 ? pull : -0.7); this.reeled += dt; if (this.reeled > 0.13) { this.reeled = 0; play(ctx, 'rod_reel', { pos: this.p.pos, pitch: 1 + this.strain * 0.35 }); } }
    else { this.strain -= dt / F.rest * 2; this.got -= dt * R.drag * (this.calm ? 0.35 : pull); }
    this.strain = Math.max(0, this.strain); this.got = Math.max(0, this.got);
    if (this.strain >= 1) { play(ctx, 'rod_snap', { pos: this.p.pos }); say(ctx, 'The line snapped'); this.letGo(true); this.end(); return; }
    // where it is: along its line, swinging from side to side, never out of its water
    const k = Math.min(1, this.got), wide = (this.calm ? 0.35 : this.rule === 'runs' ? 1.9 : 0.8) * this.side; this.swing += (wide - this.swing) * Math.min(1, dt * (this.calm ? 2 : 3.5)); const to = _a.lerpVectors(this.a, this.b, k); _b.copy(to).addScaledVector(this.across, this.swing);
    const need = Math.min(0.25, this.water.room(to) * 0.9); for (let i = 0; i < 5 && this.water.room(_b) < need; i++) _b.lerp(to, 0.35); (this.swim ||= f.pos.clone()).lerp(_b, Math.min(1, dt * 7)); f.pos.copy(this.swim);
    if (leaping) { const u = clamp(1 - this.next / this.span, 0, 1); f.hop = Math.sin(u * Math.PI); } else f.hop = 0;
    _d.copy(this.toward).multiplyScalar(this.calm ? 0.5 : -1).addScaledVector(this.across, this.side * (this.calm ? 0.5 : 1.1)).normalize(); f.dir.lerp(_d, Math.min(1, dt * 6)).normalize(); f.up.copy(this.up); f.go = this.calm ? 0.35 : 1; f.phase += dt * (3 + f.go * 15);
    if (f.hop) { _b.copy(to); let n = 0; while (n++ < 20 && this.wet(_b) > 0) _b.addScaledVector(this.up, 0.15); f.pos.lerpVectors(this.swim, _b.addScaledVector(this.up, 1.1), f.hop); if (this.next < dt * 1.5) this.splash(0.7, 1.1); }
    if (!this.calm && (this.spray = (this.spray || 0) - dt) < 0) { this.spray = 0.16; this.ripple(0.25, f.pos); }
    if (this.got >= 1) this.landed();
  }
  landed() {
    const { f, e } = this.fish, ctx = this.ctx, p = this.p; this.go('land'); this.from.copy(f.pos); this.end_.copy(p.pos).addScaledVector(this.up, 2.6 * (p.scale || 1)).addScaledVector(this.dir(_a), 0.25); this.strain = 0; f.hop = 0; this.splash(1.1, 0.95, f.pos); play(ctx, 'rod_land', { pos: p.pos });
    const c = e.caught?.(f, this.rand) || {}; this.told = c; try { ctx.events?.emit?.('fishCaught', { entity: e, name: c.name, cm: c.cm }); ctx.rules?.fire?.('fishCaught', { entity: e }); } catch (err) { console.error('[fishing]', err); }
  }
  leap(f, a, b, k) { f.pos.lerpVectors(a, b, k).addScaledVector(this.up, Math.sin(k * Math.PI) * 1.3); _a.subVectors(b, a); _a.addScaledVector(this.up, -_a.dot(this.up)).normalize().addScaledVector(this.up, Math.cos(k * Math.PI) * 1.2).normalize(); f.dir.copy(_a); f.up.copy(this.up); f.go = 1; f.phase += 0.3; }
  landing() {
    const { f, e } = this.fish, ctx = this.ctx, k = this.t / F.land; if (k < 1) { this.leap(f, this.from, this.end_, k); return; }
    if (!this.shown) { this.shown = true; const c = this.told || {}; say(ctx, c.cm ? `${c.name}, ${c.cm} cm` : 'Caught a fish'); fx(ctx, 'sparkle', this.end_.clone(), { count: 8, size: 0.6 }); ctx.inside?.fire?.(e, 'caught', this.p.pos.clone().addScaledVector(this.dir(_a), 1.3)); }
    f.pos.copy(this.end_).addScaledVector(this.up, Math.abs(Math.sin(this.t * 9)) * 0.05); f.dir.copy(this.dir(_a).cross(this.up)); f.up.copy(this.up); f.go = 0.5; f.phase += 0.16; // over his head, seen from the side
    if (this.t < F.land + F.show) return;
    if (e.part?.props?.kept) { f.gone = true; f.held = false; fx(ctx, 'sparkle', f.pos.clone(), { count: 8, size: 0.6 }); this.fish = null; this.end(); return; }
    this.from.copy(f.pos); this.end_.copy(this.b); this.go('back');
  }

  // ---- how it ends, whatever happened. A fish in the air goes home
  end() {
    if (!this.live) return; this.live = false; if (this.fish) { const f = this.fish.f; if (this.a) f.pos.copy(this.a); f.hop = 0; this.letGo(true); } this.tick.remove(); this.rod.wait = 0.25; this.bent(0);
    this.group?.removeFromParent(); this.ribbon?.geometry.dispose(); this.ribbon?.material.dispose(); const L = this.p.model?.rodLive; if (L) L.mode = null;
  }

  // ---- what is seen
  build() {
    const g = this.group = new THREE.Group(); g.name = 'fishingLine'; const geo = new THREE.BufferGeometry(), idx = []; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BITS * 6), 3)); for (let i = 1; i < BITS; i++) { const q = i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } geo.setIndex(idx);
    this.ribbon = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); this.bob = float({ palette: this.p.model?.heldRec ? this.rod.lo.eq?.lookOf?.('fishing_rod')?.palette : null }); this.bob.scale.setScalar(1.5); this.bob.traverse((o) => { if (o.isMesh) o.material = gameMaterial(o.material); });
    ringGeo ||= new THREE.TorusGeometry(0.42, 0.05, 5, 28).rotateX(Math.PI / 2); ringMat ||= [0xffffff, 0xff7a5c].map((c) => new THREE.MeshBasicMaterial({ color: c })); this.ring = new THREE.Mesh(ringGeo, ringMat[0]);
    for (const o of [this.ribbon, this.bob, this.ring]) { o.traverse((q) => { q.frustumCulled = false; q.userData.noBatch = true; }); g.add(o); } this.ribbon.castShadow = this.ring.castShadow = false; (this.ctx.root || this.ctx.scene)?.add?.(g);
  }
  place() {
    const aim = this.mode === 'aim', f = this.fish?.f, on = f?.held && ['fight', 'land'].includes(this.mode); this.ring.visible = aim; this.ribbon.visible = !aim && this.mode !== 'back'; this.bob.visible = this.ribbon.visible && !on;
    if (aim) { this.ring.material = ringMat[this.good ? 0 : 1]; this.ring.position.copy(this.to).addScaledVector(this.normal, 0.07); this.ring.quaternion.setFromUnitVectors(UP, this.normal); this.ring.scale.setScalar(1 + Math.sin(this.t * 7) * 0.05); this.bent(-0.25); return; }
    const a = this.tip, b = on ? _b.copy(f.pos).addScaledVector(f.dir, 0.42 * (this.fish.e.size || 1)) : _b.copy(this.at).addScaledVector(this.normal, 0.38 - this.dark * 0.45), L = a.distanceTo(b), taut = on ? 1 : 0;
    if (!on) { const w = this.mode === 'wait' || this.mode === 'nibble' ? Math.sin(this.t * 2.2) * 0.025 : 0; this.bob.position.copy(this.at).addScaledVector(this.normal, w - this.dark * 0.5); this.bob.quaternion.setFromUnitVectors(UP, this.normal.dot(this.up) > 0.3 ? this.up : this.normal); }
    const sag = taut ? 0 : Math.min(0.35, L * 0.05), eye = this.ctx.camera?.camera?.position || this.ctx.camera?.position || _c.copy(a).addScaledVector(this.up, 5), P = this.ribbon.geometry.attributes.position, hum = taut && this.held ? this.strain * 0.03 : 0;
    for (let i = 0; i < BITS; i++) {
      const u = i / (BITS - 1); _a.lerpVectors(a, b, u).addScaledVector(this.up, -Math.sin(u * Math.PI) * sag + Math.sin(u * 19 + this.t * 60) * hum); _d.subVectors(b, a).cross(_e.subVectors(eye, _a)); const w = Math.max(0.012, _e.length() * 0.0019); if (_d.lengthSq() < 1e-9) _d.copy(this.up); _d.setLength(w);
      P.setXYZ(i * 2, _a.x - _d.x, _a.y - _d.y, _a.z - _d.z); P.setXYZ(i * 2 + 1, _a.x + _d.x, _a.y + _d.y, _a.z + _d.z);
    }
    P.needsUpdate = true; const red = clamp((this.strain - 0.12) / 0.6, 0, 1); this.ribbon.material.color.setRGB(1, 1 - red * 0.9, 1 - red * 0.93); this.bent(on && this.mode === 'fight' ? 0.4 + (this.held ? 0.25 : 0) + this.strain * 0.45 : this.mode === 'bite' ? 0.35 : 0.05, b);
  }
  bent(k, to = null) {
    const m = this.p.model, h = m?.held; if (!h?.getObjectByName?.('rodTip')) return; this.bow = lerp(this.bow || 0, k, this.live ? 0.22 : 1); _e.set(0, 0, 1); if (to) { h.updateWorldMatrix(true, false); _e.copy(to); h.worldToLocal(_e); _e.y = 0; if (_e.lengthSq() < 1e-6) _e.set(0, 0, 1); _e.normalize(); this.lean = this.lean ? this.lean.lerp(_e, 0.2).normalize() : _e.clone(); _e.copy(this.lean); }
    bend(h, this.live ? this.bow : 0, _e.x, _e.z); const c = h.getObjectByName('crank'); if (c && this.held && (this.mode === 'fight')) c.rotation.x = this.t * 11; else if (c && this.mode === 'in') c.rotation.x = this.t * 16;
  }
  // for his body: { mode, t, strain, reeling, bend } (the Heroes' animation reads it; without one he just holds the rod)
  tell() { const m = this.p.model; if (!m) return; const L = m.rodLive ||= {}; L.mode = this.mode; L.t = this.t; L.strain = this.strain; L.reeling = this.mode === 'fight' && this.held; L.to = this.fish?.f.held ? this.fish.f.pos : this.at; }
  splash(k, pitch, at = this.at) { const ctx = this.ctx; play(ctx, 'splash', { pos: at, pitch, volume: 0.35 + k * 0.4 }); fx(ctx, 'splash', at.clone(), { count: Math.round(3 + k * 8), size: 0.5 + k * 0.4, dir: this.normal }); this.ripple(k, at); }
  ripple(k, at = this.at) { dip(at, k); }
}
