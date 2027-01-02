// What the garage has fitted to a kart that the player drives: its looks, its stats, the nitro on D, the horn and the trail behind it.
// The choices are ctx.kartShed's (systems/kartShed.js), by kind of kart, so every Ladmobile in the game is the same.
import * as THREE from 'three';
import { fitted, partOf } from '../../../game/kartParts.js';
import { ownKartMesh } from '../../../gfx/kartModels.js';
import { OWN_KARTS } from '../../../parts/ownKarts.js';

const play = (ctx, n, o) => { try { ctx.audio?.play?.(n, o); } catch (e) { /* */ } }, puff = (ctx, k, p, o) => { try { ctx.particles?.burst?.(k, p, o); } catch (e) { /* */ } };
export const NITRO = { boost: { k: 0.42, t: 1.3 } };
const _p = new THREE.Vector3();
export class Fitted {
  constructor(kart) { this.kart = kart; this.version = -1; this.setup = {}; this.looks = ''; this.wait = 0; this.full = 1; this.ready = true; this.notes = []; this.puffT = 0; this.n = 0; this.drove = false; }
  get kind() { return this.kart.part.type; }
  get nitro() { return this.setup.nitro || null; }
  // called every step; does something only when a choice has changed
  sync(ctx) {
    const shed = ctx.kartShed; if (!shed || !OWN_KARTS[this.kind] || shed.version === this.version) return; this.version = shed.version;
    const was = this.setup; this.setup = shed.setup(this.kind); if (was.nitro !== this.setup.nitro && this.version >= 0) this.ready = !(this.wait > 0);
    this.stats(); this.dress(shed.rec);
  }
  stats() { const e = this.kart, f = fitted(e.base7 || e.kb.seven, this.setup); e.base7 ||= { ...e.kb.seven }; e.kb.help = f.ground; e.stats = { ...e.stats, ...f.seven }; e.kb.setStats(e.stats); }
  dress(rec) {
    const e = this.kart, { wheels, paint } = this.setup, p = paint && partOf('paint', paint, rec), key = [wheels, paint].join(); if (key === this.looks || !e.refs?.vis) { this.looks = key; return; } this.looks = key;
    const g = ownKartMesh(e.part, this.kind, { wheels, colours: p?.colours, finish: p?.finish }), refs = g.userData.refs, old = e.vis;
    e.fx?.dispose(); e.fx = null; refs.vis.position.copy(old.position); refs.vis.quaternion.copy(old.quaternion); refs.vis.visible = old.visible;
    for (const k in e.refs) if (!(k in refs)) { refs[k] = e.refs[k]; if (refs[k]?.parent === old) refs.vis.add(refs[k]); } // its kite, magnet pads and propeller move over
    if (e.pilot) refs.vis.add(e.pilot);
    old.parent.add(refs.vis); old.removeFromParent(); e.object3D.userData.refs = refs; e.refs = refs; e.vis = refs.vis;
  }
  update(dt, ctx) {
    this.sync(ctx); const e = this.kart, k = e.kb, c = e.ridden && !e.aiControl ? ctx.input?.kart : null;
    if (e.ridden && !this.drove) { this.drove = true; ctx.kartShed?.used(this.kind); } if (k.shieldT > 0) k.shieldT -= dt;
    if (this.wait > 0 && !k.frozen && (this.wait -= dt) <= 0) { this.wait = 0; this.ready = true; if (e.ridden && this.nitro) play(ctx, 'ui', { pitch: 1.6, volume: 0.5 }); }
    const press = !!c?.ability; if (press && !this.held) this.use(ctx); this.held = press;
    for (let i = this.notes.length; i--;) { const n = this.notes[i]; if ((n[2] -= dt) <= 0) { this.notes.splice(i, 1); play(ctx, n[0], { pos: e.pos, pitch: n[1] }); } }
    this.trail(dt, ctx); this.bubble(dt);
  }
  use(ctx) {
    const e = this.kart, k = e.kb, N = partOf('nitro', this.nitro); if (!N) return false;
    if (!this.ready || k.frozen || k.hitKind || k.mode === 'crane' || k.mode === 'cannon') { play(ctx, 'ui', { pitch: 0.5, volume: 0.5 }); return false; }
    this.wait = this.full = N.wait; this.ready = false;
    if (this.nitro === 'boost') { k.boost(NITRO.boost.k, NITRO.boost.t, 'nitro'); play(ctx, 'whoosh', { pos: e.pos, pitch: 0.8 }); } else { k.shieldT = this.shieldFull = N.lasts; play(ctx, 'powerup', { pos: e.pos, pitch: 1.5 }); }
    return true;
  }
  // the shield turned something away: a flash, and it stays up
  turned(ctx) { const e = this.kart; this.flash = 1; puff(ctx, 'star', _p.copy(e.pos).addScaledVector(e.kb.up, 0.9).clone(), { count: 8, color: 0x7fe8ff }); play(ctx, 'pop', { pos: e.pos }); }
  honk(ctx) { const h = partOf('horn', this.setup.horn); if (!h) return false; this.notes = h.notes.map((n) => [...n]); return true; }
  trail(dt, ctx) {
    const t = partOf('trail', this.setup.trail), e = this.kart, k = e.kb; if (!t || !e.ridden || Math.abs(k.speed) < 3 || k.mode === 'crane') return; if ((this.puffT -= dt) > 0) return; this.puffT = k.boostT > 0 ? 0.035 : 0.07;
    const at = e.refs?.fx?.pipes || [0.3, 0.5, -1.2]; for (const s of [-1, 1]) puff(ctx, t.fx, _p.set(s * at[0], at[1] + k.lift, at[2] - 0.25).applyQuaternion(k.quat).add(e.pos).clone(), { count: 1, color: t.colours[this.n % t.colours.length], speed: 0.6 }); this.n++;
  }
  bubble(dt) {
    const e = this.kart, t = e.kb.shieldT || 0; if (!(t > 0)) { if (this.shell) this.shell.visible = false; return; }
    if (!this.shell) { this.shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide })); this.shell.renderOrder = 4; }
    if (this.shell.parent !== e.vis) e.vis.add(this.shell); this.flash = Math.max(0, (this.flash || 0) - dt * 4); const up = Math.min(1, (this.shieldFull - t) * 7), end = t < 1 ? 0.55 + 0.45 * Math.sin(t * 26) : 1; // it blinks before it goes
    this.shell.visible = true; this.shell.position.set(0, 0.85, -0.05); this.shell.scale.set(1.5, 1.45, 1.95).multiplyScalar(up * (1 + 0.02 * Math.sin(t * 9))); this.shell.material.opacity = (0.2 + 0.4 * this.flash) * end;
  }
  dispose() { this.shell?.removeFromParent(); this.shell?.geometry.dispose(); this.shell?.material.dispose(); }
}
