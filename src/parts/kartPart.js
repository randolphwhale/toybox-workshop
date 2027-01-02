// Kart parts to find: a small glowing version of a kart, wheels, an engine, a nitro, a horn, a trail or a paint. Touching it unlocks it for
// good in ctx.kartShed (systems/kartShed.js), where the garage menu fits it. It is never carried.
import { sensorCyl } from '../collision/shapes.js';
import { Collectible, toWorld, burst, sound, P } from '../gfx/partkit.js';
import { pickupFields } from '../systems/tuning.js';
import { toast } from './mech_util.js';
import { cleanKarts, partName } from '../game/kartParts.js';
import { kartPartMesh } from '../gfx/kartPartModel.js';

const DEFAULT = 'wheels:slicks';
class KartPartEntity extends Collectible {
  constructor(part, ctx) { // a palette shows the colours it has now, not those it had when it was placed (ctx.kartShed comes after the pieces)
    const gives = P(part).gives || DEFAULT, now = gives.startsWith('paint:') ? cleanKarts(ctx.level?.settings?.karts)?.palettes?.[gives.slice(6)]?.colours : null;
    super(now ? { ...part, props: { ...part.props, colours: now } } : part, ctx, { spinRate: 1.3, bobAmp: 0.05, radius: 0.6, centerY: 0.55 }); this.gives = gives;
  }
  onCollect(ctx) {
    const G = ctx.kartShed, key = this.gives, had = G?.owns(key), ok = G?.give(key), name = partName(key, G?.rec), p = toWorld(this, 0, this.centerY, 0);
    toast(ctx, !ok ? 'This paint is no longer in the game' : had ? `${name}: you have this already` : key.startsWith('body:') ? `${name}: unlocked` : `${name}: unlocked for every kart`);
    sound(ctx, 'equip', { pos: p }); burst(ctx, 'sparkle', p, { count: 14, color: 0xfff2a8 });
  }
}
export default [{
  id: 'kart_part', category: 'items', diesAs: 'owned', fitsInside: true, label: 'Kart Part', description: 'Touch it to unlock a kart, wheels, an engine, a nitro, a horn, a trail or a paint', size: [0.9, 1.1, 0.9], scaleMode: 'uniform', scaleLimits: [0.5, 4],
  tags: ['kart', 'garage', 'unlock', 'wheels', 'engine', 'nitro', 'horn', 'trail', 'paint', 'palette', 'brush', 'race'],
  props: { gives: { type: 'text', label: 'Kart part', default: DEFAULT, hidden: true }, colours: { type: 'object', label: 'The palette\u2019s colours', hidden: true }, ...pickupFields() },
  buildMesh: (part) => kartPartMesh(part), colliders: () => [sensorCyl(0.6, 1.1)], create: (part, ctx) => new KartPartEntity(part, ctx),
}];
