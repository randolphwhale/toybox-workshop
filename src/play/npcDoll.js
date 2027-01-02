// Townsfolk who stand somewhere and can be dressed from the wardrobe: on Lad's skeleton, but with a head of their own and the plain black eyes that
// tell them apart from the hero and the party (w, 2 Jan 2027). Bodies and heads: successor/models/people.js. Used like a PlayerModel where
// somebody only stands, waves and talks: root, setWear, update, squash, dispose.
//   PEOPLE = { mabel: { label, head, own } }    own: what they wear when nothing else is chosen
//   npcOf(value) -> a name in PEOPLE            npcFigure(name, wear) -> someone standing still, for the editor
import * as THREE from 'three';
import { HEADS, OUTFITS, WARDROBE, makePerson } from '../successor/models/people.js';
import { cleanWear } from './player/ladwear.js';

const own = (k) => { const { shirt, ...w } = OUTFITS[k]; return w; };
export const PEOPLE = {
  mabel: { label: 'Plum curls', own: { neck: ['kerchief', '#ee414a'], top: ['cardigan', '#2f9c8c'], bottom: ['skirt', '#34449a'], shoes: ['boots', '#95522d'] } },
  farmer: { label: 'Red plait', own: own('farmer') }, trainer: { label: 'Dark curls', own: own('trainer') }, nan: { label: 'Silver bun', own: own('nan') },
  baker: { label: 'Brown moustache', own: own('baker') }, elder: { label: 'White beard', own: own('elder') }, oldknight: { label: 'Bald, grey beard', own: { top: ['sweater', '#7f8fa8'], bottom: ['shorts', '#4a4f63'], shoes: ['boots', '#7a4a34'] } },
};
export const npcOf = (v) => (PEOPLE[v] ? v : 'mabel');
// what they have on: their own clothes where nothing is chosen, nothing where that was chosen
export function npcWear(name, wear) {
  const out = {}, w = { ...PEOPLE[npcOf(name)].own, ...cleanWear(wear) };
  for (const slot in w) if (w[slot] && WARDROBE[slot]?.[w[slot][0]]) out[slot] = w[slot];
  return out;
}
const HEAD = { ...HEADS, mabel: { ...HEADS.mabel, hair: 'puffy' } }; // her own bob is cut to sit under a helmet
const make = (name, wear) => makePerson({ head: HEAD[npcOf(name)], wear: npcWear(name, wear) });
export function npcFigure(name, wear) { const p = make(name, wear), g = new THREE.Group(); p.move(0, 'idle'); g.add(p.root); return g; }
const free = (o) => o.traverse((m) => { if (m.isMesh && !m.geometry.userData.shared) m.geometry.dispose(); });
export class NpcDoll {
  constructor(name) { this.name = npcOf(name); this.root = new THREE.Group(); this.t = 0; this.k = 1; this.anim = 'idle'; this.setWear(null); }
  setWear(wear) { if (this.p) { this.p.root.removeFromParent(); free(this.p.root); } this.p = make(this.name, wear); this.root.add(this.p.root); this.p.move(this.t, this.anim); }
  update(dt, s) { this.t += dt; this.k += (1 - this.k) * Math.min(1, dt * 10); this.p.move(this.t, this.anim, { dt }); this.root.scale.set(2 - this.k, this.k, 2 - this.k); if (s) { this.root.position.copy(s.pos); this.root.rotation.y = s.yaw; } }
  squash(k) { this.k = k; }
  setHeld() {} setBackItem() {} setHeroLook() {} setCostume() {}
  dispose() { this.root.removeFromParent(); free(this.p.root); }
}
// whose clothes a window shows: 'lad', 'lass' or 'npc:mabel'
export const npcIn = (who) => (String(who ?? '').startsWith('npc:') ? npcOf(who.slice(4)) : null);
