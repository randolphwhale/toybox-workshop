import marker, { pose } from '../successor/models/pieces/map_marker.js';
import gate, { NEEDS, lamps, lift } from '../successor/models/pieces/level_gate.js';
import camp, { layout, room } from '../successor/models/pieces/campsite.js';
import { fromHitbox, hazardVolume, surface } from '../collision/shapes.js';
import { own, template } from '../gfx/modelTemplate.js';
import { pickedColour } from '../gfx/paletteShades.js';
import { sleepOn } from '../systems/fixtures.js';
// The remade Map Marker, Level Gate and Campsite. What they do is in kit_rpg.js, which the legacy ones use as it is; each maker here takes
// that class and gives it the new model. The Level Zone cannot be seen in play and is the same piece in both.
const coloursOf = (model, part) => { const picked = part?.props?.$look?.palette || {}, c = {}; for (const { key } of model.palette) if (picked[key]) c[key] = pickedColour(picked[key]); return c; };
const T = (label, dflt, tip) => ({ type: 'text', label, default: dflt, tip }), B = (label, dflt, tip) => ({ type: 'bool', label, default: dflt, tip });
const meshOf = (model, opts = () => ({})) => (part) => { const o = { ...opts(part), colors: coloursOf(model, part) }; return template(model.id + JSON.stringify(o), () => model.build(o)).clone(); };
const common = { kit: 'rpg', tier: 0, diesAs: 'props', hideWash: true };

export const mapMarker = (Base) => {
  class MapMarker extends Base {
    constructor(part, ctx) {
      super(part, ctx); this.cloth = null; this.label = part.props?.label || part.props?.name || 'Old Well'; if (part.props?.flag === false) { this.object3D.visible = false; return; }
      const n = this.object3D.getObjectByName('pennant'), m = n?.children[0]; if (!m) return; // it waves by itself, so its cloth is its own
      m.geometry = this.cloth = m.geometry.clone(); own(m.geometry, false); this.unbatchedNodes = new Set([n]);
    }
    step(dt, ctx) { super.step(dt, ctx); if (this.cloth) pose(this.object3D, this.t); }
    dispose() { this.cloth?.dispose(); super.dispose(); }
  }
  return {
    ...common, id: 'map_marker', category: 'logic', label: 'Map Marker', size: marker.size, scaleMode: 'uniform', nameIsGroup: true, palette: marker.palette, inside: false,
    tags: ['map marker', 'marker', 'pin', 'place', 'spot', 'flag', 'quest', 'goal', 'map'],
    description: 'A place with a name, for goals and quests: go there, lead someone there or use something there. It has a pin on the map',
    props: {
      name: T('Name', 'Old Well', 'Goals and quests call the place by this name, and the map shows it'), label: T('Another name on the map', '', 'Empty: the same name'),
      pin: B('Pin on the map', true, 'Off: only goals and quests know the place'), flag: B('Stands there in play', true, 'Off: nothing stands there in play. The place still works'),
      radius: { type: 'number', label: 'Reach (m)', default: 2, min: 1, max: 6, step: 0.5, tip: 'How close the hero has to be to use something here' },
    },
    buildMesh: meshOf(marker), colliders: (part) => (part?.props?.flag === false ? [] : fromHitbox(marker.hitbox)), create: (part, ctx) => new MapMarker(part, ctx),
  };
};

export const levelGate = (Base) => {
  const optsOf = (part) => { const p = part?.props || {}, need = NEEDS[p.need] ? p.need : 'level'; return ['level', 'stat'].includes(need) ? { need, value: Math.round(+p.value || 5) } : { need }; };
  class LevelGate extends Base {
    constructor(part, ctx) { super(part, ctx); const g = this.object3D; this.unbatchedNodes = new Set(['tier0', 'tier1', 'tier2', 'lamps'].map((n) => g.getObjectByName(n)).filter(Boolean)); this.shown = 0; }
    step(dt, ctx) {
      super.step(dt, ctx); lamps(this.object3D, this.open); const to = this.open ? 1 : 0; if (this.shown === to) return;
      this.shown = Math.min(1, this.shown + dt / 1.3); const k = this.shown; lift(this.object3D, k * k * (3 - 2 * k));
    }
  }
  const when = (...needs) => (p) => needs.includes(p.props?.need ?? 'level');
  return {
    ...common, id: 'level_gate', category: 'items', label: 'Level Gate', size: gate.size, scaleMode: 'uniform', palette: gate.palette.map((s) => (s.key === 'shield' ? { ...s, design: (part) => NEEDS[part?.props?.need] || NEEDS.level } : s)), inside: false,
    tags: ['level gate', 'gate', 'portcullis', 'door', 'level', 'stat', 'quest', 'goal', 'lock', 'requirement'],
    description: 'Its bars rise once the hero has a level, enough of a stat, a finished quest, a goal or something in the bag. The shield shows what it asks for',
    props: {
      need: { type: 'select', label: 'Opens when', default: 'level', options: [['level', 'the hero has a level'], ['stat', 'a stat is high enough'], ['quest', 'a quest is finished'], ['goal', 'a goal is reached'], ['item', 'something is in the bag']].map(([value, label]) => ({ value, label })), tip: 'What it takes to get through' },
      value: { type: 'number', label: 'At least', default: 5, min: 1, max: 99, step: 1, tip: 'The level, or how high the stat has to be', showIf: when('level', 'stat') },
      stat: { type: 'select', label: 'Stat', default: 'might', options: ['might', 'aim', 'spark', 'grit', 'zip', 'luck'], stats: true, tip: 'Which stat', showIf: when('stat') },
      quest: { type: 'select', options: [], label: 'Quest', default: '', from: 'quests', tip: 'The quest that has to be finished', showIf: when('quest') },
      goal: { type: 'select', options: [], label: 'Goal', default: '', from: 'goals', tip: 'Reaching it earlier in the game counts too', showIf: when('goal') },
      item: { type: 'select', options: [], label: 'Thing', default: 'old_key', from: 'bag', tip: 'It stays in the bag', showIf: when('item') },
      openText: T('Message when it opens', 'The gate rumbles open!', 'Shown when the hero is near'),
    },
    buildMesh: meshOf(gate, optsOf), colliders: () => fromHitbox(gate.hitbox), create: (part, ctx) => new LevelGate(part, ctx),
  };
};

export const campsite = (Base) => {
  const on = (e, k, d = true) => e.part.props?.[k] ?? d, optsOf = (part) => { const p = part?.props || {}; const bag = p.bag !== false, tent = p.tent === true; return { bag, fire: p.fire !== false || !(bag || tent), tent }; /* never nothing at all */ };
  const sleeps = (part) => { const o = optsOf(part); return (o.bag || o.tent) && part?.props?.works !== false; }, asleep = { showIf: (p) => sleeps(p) };
  class Campsite extends Base {
    constructor(part, ctx) { super(part, ctx); this.flare = 9; const at = layout(optsOf(part)); this._bed = { x: at.bx, z: at.bz + 0.1, yaw: at.tent ? 1e-4 : 0 /* out through the flaps, not through the wall */, y: at.bag ? 0.27 : 0.06 }; this.unbatchedNodes = new Set([this.object3D.getObjectByName('flame')].filter(Boolean)); }
    canInteract() { return sleeps(this.part) && super.canInteract(); }
    step(dt) { this.hub.tick(dt); if (this.cool > 0) this.cool -= dt; this.flare += dt; camp.animate(this.object3D, this.t, { flare: this.flare }); }
    interact() { if (sleepOn(this, this.ctx, { asleep: () => this.rest() })) this.cool = 3; }
    rest() {
      const C = this.ctx, g = C.game, name = this.part.props?.name || 'Campsite'; this.flare = 0;
      if (on(this, 'heals')) { g?.heal?.(g.maxHearts); C.pals?.healAll?.(); this.sfx('heal'); }
      if (on(this, 'morning', false)) C.sky?.sleep?.({ part: this.part });
      if (on(this, 'checkpoint')) g?.setCheckpoint?.(this.world(0, 0.2, 1.6), this.yaw);
      g?.toast?.(on(this, 'checkpoint') ? `${name}: rested. You will start here if you fall.` : `${name}: rested.`); C.rules?.fire?.('slept', { entity: this });
    }
  }
  return {
    ...common, id: 'campsite', category: 'items', label: 'Campsite', size: camp.size, sizeFor: (part) => room(optsOf(part)), scaleMode: 'uniform', palette: camp.palette, inside: false,
    tags: ['campsite', 'camp', 'campfire', 'fire', 'bedroll', 'tent', 'sleeping bag', 'rest', 'sleep', 'heal', 'checkpoint'],
    description: 'A sleeping bag, a campfire and a tent, each there or not. With a bag or a tent the hero can sleep here, and wakes up with full health',
    props: {
      name: T('Name', 'Campsite', 'Shown when the hero rests'),
      bag: B('Sleeping bag', true, 'The hero can sleep in it'), fire: { ...B('Campfire', true, 'A small fire in a ring of stones'), showIf: (p) => { const o = optsOf(p); return o.bag || o.tent; } }, tent: B('Tent', false, 'The hero can sleep in it, with a bag or without'),
      works: { ...B('Can be slept in', true, 'Off: it is only there to look at'), showIf: (p) => { const o = optsOf(p); return o.bag || o.tent; } }, burns: { ...B('The fire burns', false, 'It hurts whoever steps into it'), showIf: (p) => optsOf(p).fire },
      heals: { ...B('Resting heals', true, 'The hero, and everyone with them'), ...asleep },
      checkpoint: { ...B('Becomes the checkpoint', true, 'The hero starts here after a fall'), ...asleep }, morning: { ...B('Sleep until morning', false, 'Time passes, if the level has a day and night'), ...asleep },
    },
    buildMesh: meshOf(camp, optsOf), colliders: (part) => {
      const o = optsOf(part), at = layout(o), list = camp.hitbox(o), tent = list.find((b) => b.type === 'tent');
      return [...fromHitbox(list.filter((b) => b !== tent)), ...(tent ? [surface(...tent.size, (u) => 1 - Math.abs(u), tent.pos)] : []), ...(o.fire && part?.props?.burns === true ? [hazardVolume(0.84, 0.95, 0.84, 'fire', [at.fx, 0.12, 0])] : [])];
    }, create: (part, ctx) => new Campsite(part, ctx),
  };
};
