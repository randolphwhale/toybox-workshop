// Carried off: a winged beast takes the hero by the arms, flies up with him, and sets him down somewhere else. The gargoyle Waypost
// (parts/waypost.js) travels this way. For as long as it lasts the hero cannot be hurt. Jump or Interact skips to the landing.
//   carryOff(ctx, { colors, from, yaw, go }) -> true when it has begun
//     from: where the beast sits now (world), or null: it only brings him. go(): called in the dark; puts him where he is going and returns
//     { pos, yaw }, or null when that is another level, which then calls bring() itself, or false when he cannot go: he is set down here again
//   bring(ctx, { colors, pos, yaw }): he comes down out of the sky. nextLevel(what) / arriving(): handed from one level to the next
import * as THREE from 'three';
import { beast, pose } from '../successor/models/pieces/_waypost_gargoyle.js';
import { fadeTo } from '../systems/fixtures.js';

const WAKE = 0.8, SWOOP = 0.55, RISE = 1.9, DARK = 1.25, LAND = 1.9, LEAVE = 1.8, HIGH = 11, UP = 1.5, BACK = -0.42; // seconds; metres; the beast's feet over his, and behind him
const ease = (k) => k * k * (3 - 2 * k), cap = (k) => Math.max(0, Math.min(1, k)), V = () => new THREE.Vector3();
let pending = null; export const nextLevel = (what) => { pending = what; }; export const arriving = () => { const p = pending; pending = null; return p; };
const upright = (ctx) => !ctx.worldRef?.gravity?.inFrame;
function flight(ctx, colors, step) {
  const p = ctx.player, root = beast({ colors }), off = { done: false }; ctx.root.add(root); let unhook = null;
  const ride = { // what he hangs from. The hero controller holds him on it as on any ride
    isFlight: true, mountable: true, entity: null, part: null, riderPose: 'stand', canExit: false, seatOffset: [0, 0, 0], colliders: [], vel: V(), pos: p.pos.clone(), yaw: p.yaw, exitHop: 0, skip: false, t: 0, get alive() { return !off.done; },
    rideHint: () => [['jump', 'skip']], seatRider() { p.pos.copy(ride.pos); p.yaw = ride.yaw; }, drive(input, dt) { ride.t += dt; if (ride.t > 0.4 && (input?.jump?.pressed || input?.action?.pressed)) ride.skip = true; p.cutsceneSafe = true; p.iframes = Math.max(p.iframes || 0, 0.2); ride.seatRider(); }, onMount() { ride.seatRider(); }, onDismount() { p.cutsceneSafe = false; p.iframes = 0; },
  };
  const F = { root, ride, p, flap: 0, t: 0, at: (x, y, z, yaw) => { root.position.set(x, y, z); root.rotation.y = yaw; }, over(feet, yaw) { F.at(feet.x + Math.sin(yaw) * BACK, feet.y + UP, feet.z + Math.cos(yaw) * BACK, yaw); },
    wings(dt, fly, reach, speed = 9) { const was = Math.sin(F.flap); F.flap += dt * speed; if (fly > 0.6 && was > 0 && Math.sin(F.flap) <= 0) ctx.audio?.play?.('whoosh', { pitch: 0.55, vol: 0.6 }); pose(root, { fly, flap: F.flap, reach }); },
    free() { if (p.mounted === ride) p.dismount(true); }, end() { if (off.done) return; off.done = true; root.removeFromParent(); try { unhook?.(); } catch (e) { /* the level is gone */ } } };
  const sys = { rewindSkip: true, update(dt) { if (off.done) return; F.t += dt; try { step(F, dt); } catch (e) { console.error('[flight]', e); fadeTo(ctx, 0); F.free(); F.end(); } }, dispose() { off.done = true; root.removeFromParent(); } };
  unhook = ctx.registerSystem?.(sys, { phase: 'post', name: 'flight', builtin: true, pausable: true }); return F;
}
export function carryOff(ctx, { colors, from, yaw = 0, go }) {
  const p = ctx.player; if (!p || p.dead || p.mounted || !upright(ctx) || !ctx.root) return false;
  const start = p.pos.clone(), face = Math.atan2(from.x - start.x, from.z - start.z), way = yaw; let stage = 'wake', fading = false; const a = V(), b = V();
  const F = flight(ctx, colors, (F, dt) => {
    const { ride } = F; if (p.dead) { fadeTo(ctx, 0); F.free(); F.end(); return; }
    if (stage !== 'wake' && p.mounted !== ride) { fadeTo(ctx, 0); F.end(); return; } // something else has him
    if (stage === 'wake') { // it shakes off the dust and opens its wings
      const k = cap(F.t / WAKE), sh = (1 - k) * 0.03 * Math.sin(F.t * 70); F.at(from.x + sh, from.y + ease(k) * 0.35, from.z, yaw); F.wings(dt, ease(k), 0, 11); ride.yaw = face;
      if (k >= 1 || ride.skip) { stage = 'swoop'; F.t = 0; a.copy(F.root.position); }
    } else if (stage === 'swoop') { // over his head, claws first
      const k = cap(F.t / SWOOP), q = ease(k); b.set(start.x + Math.sin(way) * BACK, start.y + UP, start.z + Math.cos(way) * BACK); F.at(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q + Math.sin(Math.PI * k) * 0.5, a.z + (b.z - a.z) * q, yaw); F.wings(dt, 1, q, 7);
      ride.yaw = way; if (k >= 1 || ride.skip) { stage = 'rise'; F.t = 0; ride.riderPose = 'hang'; ctx.audio?.play?.('grab'); ctx.particles?.burst?.('dust', start.clone(), { count: 12 }); }
    } else { // and away
      const k = F.t / RISE, up = k * k * HIGH; ride.pos.set(start.x + Math.sin(way) * k * k * 7, start.y + up, start.z + Math.cos(way) * k * k * 7); ride.vel.set(0, 0, 0); ride.seatRider(); F.over(ride.pos, way); F.wings(dt, 1, 1, 10);
      if (!fading && (F.t > DARK || ride.skip)) { fading = true; fadeTo(ctx, 1); F.dark = F.t; }
      if (fading && F.t > F.dark + 0.6) { F.free(); F.end(); const to = go(); if (to) bring(ctx, { colors, ...to, then: to.then }); else { if (to === false) p.teleport(start, p.yaw); fadeTo(ctx, 0); } }
    }
  });
  if (!p.mount(F.ride)) { F.end(); return false; } ctx.audio?.play?.('crumble'); ctx.audio?.play?.('roar', { pitch: 0.8 }); ctx.particles?.burst?.('dust', from.clone(), { count: 16 }); return true;
}
export function bring(ctx, { colors, pos, yaw = 0, then = null }) {
  const p = ctx.player, to = V().set(pos.x, pos.y, pos.z); if (!p || !ctx.root || !upright(ctx)) { fadeTo(ctx, 0); return false; }
  const at = (k, out) => { const u = (1 - k) ** 2; return out.set(to.x - Math.sin(yaw) * u * 7, to.y + u * HIGH, to.z - Math.cos(yaw) * u * 7); }; // down from behind, slower and slower
  p.teleport(to, yaw); let down = false; const last = V();
  const F = flight(ctx, colors, (F, dt) => {
    const { ride } = F;
    if (!down) {
      const k = cap(F.t / LAND); at(k, ride.pos); ride.yaw = yaw; if (p.mounted === ride) ride.seatRider(); F.over(ride.pos, yaw); F.wings(dt, 1, 1, 10);
      if (k >= 1 || ride.skip || p.mounted !== ride) { down = true; F.t = 0; ride.pos.copy(to); F.over(to, yaw); last.copy(F.root.position); if (p.mounted === ride) { ride.seatRider(); F.free(); p.vel.set(0, 0, 0); } ctx.particles?.burst?.('dust', to.clone(), { count: 10 }); then?.(); }
    } else { const k = F.t / LEAVE; F.at(last.x + Math.sin(yaw) * k * k * 9, last.y + k * 1.2 + k * k * HIGH, last.z + Math.cos(yaw) * k * k * 9, yaw); F.wings(dt, 1, Math.max(0, 1 - k * 3), 12); if (k >= 1) F.end(); }
  });
  F.ride.riderPose = 'hang'; at(0, F.ride.pos); F.ride.yaw = yaw; fadeTo(ctx, 0); if (!p.mount(F.ride)) { F.end(); return false; } return true;
}
