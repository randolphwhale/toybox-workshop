// The Garage: drive a kart in, the door comes down, and the garage menu opens (ctx.kartShed, ui/hud/kartGarage.js). Behind the
// door he is turned round, so he drives straight out when it goes up. What is fitted holds for every kart of that kind. Karts only: rides have nothing to change (w).
import { Mech, str } from './mech_util.js';
import { lockInput } from '../systems/npc.js';
import { garageMesh, garagePose, garageShapes, GARAGE_PALETTE, DOOR } from '../gfx/garageModel.js';

const SHUT = 0.55, FLOOR = 0.1;
class GarageEntity extends Mech {
  constructor(part, ctx) {
    super(part, ctx); this.any = str(part, 'karts', 'one') === 'any'; this.phase = 'idle'; this.k = 0; this.left = true; this.kart = null; this.wait = 0;
    this.lock = { name: 'kartGarage', update: () => { if (this.phase !== 'idle') lockInput(ctx.input); } }; this.unlock = ctx.registerSystem?.(this.lock, { phase: 'pre', name: 'kartGarage' });
  }
  dispose() { this.free(); this.unlock?.(); super.dispose?.(); }
  free() { if (this.kart) { this.kart.freeze?.(false); this.kart = null; } this.phase = 'idle'; }
  inside(l) { return !!l && Math.abs(l.x) < 1.5 && Math.abs(l.z) < 1.3 && l.y > -0.3 && l.y < 1.4; }
  outside(l) { return !l || Math.abs(l.x) > 2.8 || l.z > 3.7 || l.z < -3.5 || l.y < -1 || l.y > 3; }
  // may it start? -> true, or the words that say why not
  why(ctx, ride) {
    const G = ctx.kartShed; if (!G || G.racing()) return ''; if (ride && !ride.fitted) return 'Only karts can be changed here';
    return ride || (this.any && G.bodies().length) ? true : this.any ? 'No kart unlocked yet: drive one in' : 'Drive a kart in to change it';
  }
  step(dt, ctx) {
    const p = this.player, ride = p?.mounted || null, l = this.playerLocal();
    if (this.phase === 'idle') {
      if (this.outside(l)) this.left = true;
      else if (this.left && this.inside(l) && (ride ? !ride.airborne : p.grounded)) {
        this.left = false; const y = this.why(ctx, ride);
        if (y === true) { this.phase = 'close'; this.kart = ride; ride?.freeze(true); this.sfx('door', { pitch: 0.9 }); } else if (y) try { ctx.game?.toast?.(y); } catch (e) { /* */ }
      }
      if (this.phase === 'idle') this.k = Math.max(0, this.k - dt / SHUT);
    } else if (!p || p.mounted !== this.kart || this.outside(l)) this.free(); // he was taken out of it: a crane, a door, a new life
    if (this.phase !== 'idle') {
      const on = this.kart || p, to = this.world(0, FLOOR, this.phase === 'close' ? 0 : 1.05), n = this.phase === 'close' ? 1 - Math.exp(-dt * 9) : 1; on.pos.x += (to.x - on.pos.x) * n; on.pos.z += (to.z - on.pos.z) * n; if (!this.kart) { p.vel.x = p.vel.z = 0; p._apiMoved = true; }
      if (this.phase === 'close' && (this.k = Math.min(1, this.k + dt / SHUT)) === 1) { this.phase = 'round'; this.wait = 0.1; this.face(this.yaw); }
      else if (this.phase === 'round' && (this.wait -= dt) <= 0) { this.phase = 'menu'; if (!ctx.kartShed.open({ kart: this.kart, all: this.any, onClose: () => this.done() })) this.done(); }
      else if (this.phase === 'open' && (this.k = Math.max(0, this.k - dt / SHUT)) < 0.25) this.free();
    }
    this.setColEnabled(DOOR, this.k > 0.9); garagePose(this.object3D, { shut: this.k });
  }
  // behind the shut door he is turned to face the way out, and the camera goes inside with him
  face(a) {
    const k = this.kart?.kb; if (k) { k.fwd.set(Math.sin(a), 0, Math.cos(a)); k._orient(); this.kart.yaw = k.yaw; } else if (this.player) this.player.yaw = a;
    try { this.ctx.camera?.snapBehind?.(); } catch (e) { /* */ }
  }
  done() { if (this.phase !== 'menu') return; this.phase = 'open'; this.sfx('door', { pitch: 1.1 }); this.burst('sparkle', this.world(0, 1.2, 1.4), { count: 14, color: 0xfff2a8 }); }
}
export default [{
  id: 'kart_garage', category: 'vehicles', label: 'Garage', description: 'Drive a kart in to change its wheels, engine, nitro, horn, trail and paint', size: [5.5, 6.5, 6.95], scaleMode: 'uniform', scaleLimits: [0.9, 2.5], noTempo: true,
  tags: ['garage', 'kart', 'tune', 'paint', 'custom', 'wheels', 'engine', 'workshop', 'upgrade', 'race'],
  props: { karts: { type: 'select', label: 'Karts to change', options: [{ value: 'one', label: 'Driven in' }, { value: 'any', label: 'Any unlocked' }], default: 'one', tip: 'Only the kart he drives in, or any kart he has unlocked as well. What is fitted holds for every kart of that kind, here and everywhere else in the game.' } },
  palette: GARAGE_PALETTE, paletteKeeps: ['#c4cfe8'], buildMesh: (part) => garageMesh(part), colliders: () => garageShapes(), create: (part, ctx) => new GarageEntity(part, ctx),
}];
