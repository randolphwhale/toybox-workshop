import * as THREE from 'three';
import model, { DESIGN, LOOKS, lookOf, show } from '../successor/models/pieces/waypost.js';
import { fromHitbox } from '../collision/shapes.js';
import { template } from '../gfx/modelTemplate.js';
import { pickedColour } from '../gfx/paletteShades.js';
import { memberOf } from '../core/party.js';
import { PlayerModel } from '../play/PlayerModel.js';
import { arriving, bring, carryOff, nextLevel } from '../play/flight.js';
import { standingLad } from '../play/player/ladStand.js';
// The remade Waypost. What it does is class Waypost in kit_rpg.js, which the legacy one (rpg_signpost) uses as it is. In the editor it is
// lit, so that a maker sees what it is; in play it is dark until the hero has come by. It has four looks (successor/models/pieces/waypost.js).
// Behind the counter of the map stand is someone in clothes of the maker's choice; the gargoyle carries the hero off (play/flight.js).
const look = (part) => lookOf(part?.props?.look), kiosk = (part) => look(part) === 'kiosk', staffed = (part) => kiosk(part) && part?.props?.staffed !== false;
const coloursOf = (part) => { const picked = part?.props?.$look?.palette || {}, c = {}; for (const { key } of model.palette) if (picked[key]) c[key] = pickedColour(picked[key]); return c; };
const MOVING = { signpost: ['lantern'], globe: ['globe'], kiosk: ['lantern'], gargoyle: ['lit', 'dark', 'beast'] }, HELLO = 'Where to?';
const keeperOf = (part, outfits) => memberOf({ props: { ...part?.props, name: 'Keeper' } }, outfits);
const stand = (o) => { o.name = 'keeper'; o.position.set(...LOOKS.kiosk.keeper); return o; };
export const waypost = (Base) => {
  class Waypost extends Base {
    constructor(part, ctx) {
      super(part, ctx); const L = LOOKS[look(part)]; this.look = look(part); this.found = 9; this.busy = 0; this.lamp = L.lamp; this.bubbleY = L.bubble; this.glow = coloursOf(part).light ?? DESIGN.light[this.look];
      this.unbatchedNodes = new Set(MOVING[this.look].map((n) => this.object3D.getObjectByName(n)).filter(Boolean)); this.show(false); this.home = null; this.beast = this.look === 'gargoyle' ? this.object3D.getObjectByName('beast') : null;
      this.doll = null; if (staffed(part) && typeof document !== 'undefined') try { // the still figure of the editor makes way for one that breathes
        const m = keeperOf(part, ctx.level?.settings?.wardrobe?.outfits), d = new PlayerModel(ctx.kit, {}, m.who); d.setWear(Object.keys(m.wear).length ? m.wear : null); this.object3D.getObjectByName('keeper')?.removeFromParent();
        const at = new THREE.Group(); at.add(d.root); this.object3D.add(stand(at)); this.unbatchedNodes.add(at); this.doll = d; this.puppet = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, state: 'idle', stateTime: 0, grounded: true, scale: 1, iframes: 0, model: null };
      } catch (e) { console.error('[waypost]', e); } this.waveT = 9; this.near = false;
    }
    // colours of the beast that flies with him, for a gargoyle only
    get wings() { return this.look === 'gargoyle' ? coloursOf(this.part) : null; }
    show(on) { show(this.object3D, on); }
    step(dt, ctx) {
      this.found += dt; super.step(dt, ctx); this.busy = Math.max(0, this.busy - dt);
      model.animate(this.object3D, this.t, { look: this.look, found: this.found, busy: this.busy, away: !!this.home }); if (this.home) this.comeHome(dt);
      if (this.doll) this.keep(dt); if (!this.looked) { this.looked = true; const a = arriving(); if (a && this.player) { const pos = a.pos; if (this.player.pos.distanceTo(pos) < 6) bring(ctx, { ...a, then: () => this.comeBack() }); } }
    }
    // the beast is out flying with him: its perch is empty, and a while later it comes down out of the sky and sits again
    leave(wait = 4) { if (this.beast) { this.home = { t: -wait }; this.beast.visible = false; } }
    comeHome(dt) {
      const T = 1.7, h = this.home, b = this.beast, L = LOOKS.gargoyle; h.t += dt; if (h.t < 0) return; const k = Math.min(1, h.t / T), up = (1 - k) ** 2; b.visible = true;
      b.position.set(0, L.top + up * 9, 0.12 - up * 7); L.pose(b, { fly: Math.min(1, (1 - k) * 2.6), flap: h.t * 13 }); if (k >= 1) { this.home = null; b.position.set(0, L.top, 0.12); this.sfx('land'); this.burst('dust', this.world(0, L.top, 0), { count: 8 }); }
    }
    // whoever stands behind the counter: waves when he walks up, and has a word for him
    keep(dt) {
      const d = this.doll, p = this.player, near = !!p && p.pos.distanceTo(this.pos) < 4.2; this.puppet.stateTime += dt; this.waveT += dt;
      if (near !== this.near) { this.near = near; if (near && !p.dead) { this.waveT = 0; const t = String(this.part.props?.hello ?? HELLO).trim(); if (t && !this.bubble) { this.bubble = t; this.bubbleT = 2.5; } } }
      try { d.update(dt, this.puppet); if (this.waveT < 1.5) d.arms[1]?.rotation.set(-0.15, 0, (2.3 + 0.3 * Math.sin(this.waveT * 13)) * Math.min(1, this.waveT * 6, (1.5 - this.waveT) * 6)); } catch (e) { console.error('[waypost]', e); this.doll = null; }
    }
    // the map asks the Waypost he stands at, or the one he is going to, whether it has a way of its own. False: he is simply there
    carry(post, { spot, yaw, leave, told }) {
      const C = this.ctx, to = post.entity, own = this.wings, colors = own || to?.wings || (post.wings && coloursOf(post.wings)); if (!colors) return false;
      const land = { colors, pos: spot, yaw, then: () => { if (to && to !== this) to.comeBack?.(); } };
      if (!own || to === this) { if (post.level) { nextLevel(land); if (leave()) return true; nextLevel(null); return false; } to?.leave?.(99); told(); return bring(C, land); }
      const go = () => { if (!post.level) { to?.leave?.(99); told(); return land; } nextLevel(land); if (leave()) return null; nextLevel(null); return false; };
      if (!carryOff(C, { colors, from: this.world(0, LOOKS.gargoyle.top, 0.12), yaw: this.yaw, go })) return false; this.leave(7); return true;
    }
    comeBack() { if (this.home) this.home.t = -1.2; }
    interact() { this.busy = 0.6; this.waveT = Math.min(this.waveT, 9); super.interact(); }
    activate() { const was = this.ctx.map?.lit(this); super.activate(); if (!was && this.ctx.map?.lit(this)) this.found = 0; }
    dispose() { this.doll?.dispose(); super.dispose(); }
  }
  const atStand = { showIf: (p) => staffed(p) };
  return {
    id: 'waypost', kit: 'rpg', category: 'items', tier: 0, diesAs: 'props', inside: { when: ['hit'] }, label: 'Waypost', size: model.size, sizeFor: (part) => LOOKS[look(part)].size, scaleMode: 'uniform', nameIsGroup: true,
    tags: ['waypost', 'way post', 'signpost', 'waypoint', 'fast travel', 'teleport', 'map', 'lantern', 'globe', 'kiosk', 'map stand', 'gargoyle', 'griffin'],
    description: 'It lights up when the hero comes by. From then on the map can take them there',
    props: { name: { type: 'text', label: 'Name', default: 'Village Square', tip: 'Shown on the map' },
      network: { type: 'text', label: 'Network', default: '', tip: 'Wayposts with the same network name lead only to each other. Empty: the common network' },
      look: { type: 'select', label: 'Look', hidden: true, default: 'signpost', options: Object.keys(LOOKS) },
      staffed: { type: 'bool', label: 'Someone at the counter', default: true, tip: 'Off: an empty stand', showIf: (p) => kiosk(p) },
      who: { type: 'select', label: 'Built like', options: [{ value: 'lass', label: 'Lass' }, { value: 'lad', label: 'Lad' }], default: 'lass', ...atStand },
      hello: { type: 'text', label: 'Says', default: HELLO, tip: 'When the hero walks up. Empty: nothing', ...atStand } },
    appearanceOptions: [{ key: 'look', label: 'Look', options: [['signpost', 'Signpost'], ['globe', 'Globe'], ['kiosk', 'Map stand'], ['gargoyle', 'Gargoyle']], tip: 'The gargoyle carries the hero off when they travel' }],
    palette: model.palette.map((s) => ({ ...s, design: (part) => DESIGN[s.key][look(part)] || s.design, when: (part) => !!DESIGN[s.key][look(part)] })), hideWash: true,
    buildMesh: (part, kit) => {
      const o = { look: look(part), state: 'lit', colors: coloursOf(part) }, g = template('waypost' + JSON.stringify(o), () => model.build(o)).clone();
      if (staffed(part)) { const m = keeperOf(part); g.add(stand(standingLad(kit, Object.keys(m.wear).length ? m.wear : null, m.who))); } return g;
    },
    colliders: (part) => { const at = LOOKS.kiosk.keeper; return fromHitbox([...LOOKS[look(part)].hitbox, ...(staffed(part) ? [{ type: 'cylinder', size: [0.34, 1.75], pos: at }] : [])]); }, create: (part, ctx) => new Waypost(part, ctx),
  };
};
