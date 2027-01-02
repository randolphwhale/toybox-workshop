// What can be unlocked for karts, and what a maker says about it. No imports: the game, the editor and the tests read it.
//   A key is 'kind:id', as for clothes: 'wheels:slicks', 'nitro:boost'. Everything here fits every kart (w, 30 December 2026).
//   settings.karts, in a level and for a whole game
//     owns      ['wheels:slicks', ...]      what the player owns from the start
//     byUse     true: driving a kart unlocks its body and its wheels
//     anywhere  true: the garage menu opens from the pause menu, outside a race; otherwise only in a garage
//     palettes  { <id>: { name, colours: { shell, trim, accent, seat } } }   the maker's palettes, found as 'paint:<id>'. A palette has as many
//               colours as the kart with the most, so each fits every kart
// does: steps on the seven stats (kits/kart/drive/stats.js). ground: share of one ground's slowing and slipping that is left
export const WHEELS = {
  slicks: { label: 'Slicks', does: { speed: 1, offroad: -2 }, says: 'Faster on the road, worse off it' },
  knobblies: { label: 'Knobblies', does: { offroad: 3, speed: -1 }, says: 'Made for grass, sand and mud' },
  studs: { label: 'Ice Studs', ground: { ice: 0.25 }, says: 'Much less sliding on ice, and nothing else' },
};
export const ENGINES = { // speed, acceleration and turbo only
  sprinter: { label: 'Sprinter', does: { accel: 2, speed: -1 }, says: 'Quick away from a standstill' },
  longlegs: { label: 'Long Legs', does: { speed: 2, accel: -2 }, says: 'A high top speed that takes a while' },
  sparkler: { label: 'Sparkler', does: { turbo: 2, accel: -1 }, says: 'Stronger boosts from drifting' },
};
export const NITROS = { // wait: seconds until it is ready again
  boost: { label: 'Nitro Boost', wait: 20, says: 'A burst of speed, over rough ground too' },
  shield: { label: 'Nitro Shield', wait: 25, lasts: 4, says: 'Nothing can hit you for four seconds' },
};
// The sign on every nitro, whatever it does (w, 2 January 2027): an N whose two ends are arrows. Points in a square of 168, y downwards
export const NITRO_SIGN = [[44, 28], [67, 28], [101, 92], [101, 62], [86, 62], [113, 26], [140, 62], [125, 62], [125, 142], [102, 142], [67, 78], [67, 108], [82, 108], [55, 144], [28, 108], [44, 108]];
export const HORNS = { // [sound, pitch, after this many seconds]
  duck: { label: 'Duck Horn', notes: [['bounce', 1.9, 0], ['bounce', 2.2, 0.14]] },
  fanfare: { label: 'Fanfare', notes: [['ui', 1, 0], ['ui', 1.26, 0.1], ['ui', 1.5, 0.2], ['ui', 2, 0.32]] },
  boing: { label: 'Boing', notes: [['spring', 1, 0]] },
};
export const TRAILS = { // what the exhaust leaves behind (gfx/particles.js)
  bubbles: { label: 'Bubbles', fx: 'bubble', colours: [0x9ff3ff] },
  stardust: { label: 'Stardust', fx: 'sparkle', colours: [0xffe066, 0xffffff] },
  rainbow: { label: 'Rainbow', fx: 'sparkle', colours: [0xff4d4d, 0xff9a3d, 0xffe14d, 0x5ad85a, 0x4d9dff, 0xa46bff] },
};
export const SPECIAL = { // fixed paints: a finish that catches the light all over the kart (MIRRORS in models/pieces/_karts.js), never only colours
  chrome: { label: 'Chrome', finish: 'chrome', colours: { shell: '#dfe8f5', trim: '#5d6b84', accent: '#c4d0e0', seat: '#3a3a48' }, says: 'A mirror on wheels' },
  gold: { label: 'Gold', finish: 'gold', colours: { shell: '#ffd34d', trim: '#a86a10', accent: '#f0b429', seat: '#5a3a2a' }, says: 'Solid gold, polished until it blinds' },
};
export const COLOURS = ['shell', 'trim', 'accent', 'seat'];
// the kinds, in the order of the garage's tabs. none: what a kart has without one
export const KINDS = {
  wheels: { label: 'Wheels', none: 'Its own wheels' }, engine: { label: 'Engine', none: 'Its own engine' }, nitro: { label: 'Nitro', none: 'No nitro' },
  horn: { label: 'Horn', none: 'Its own horn' }, trail: { label: 'Trail', none: 'No trail' }, paint: { label: 'Paint', none: 'Its own paint' },
};
export const BODIES = { ladmobile: { label: 'Ladmobile' }, lassmobile: { label: 'Lassmobile' } }; // karts that can be unlocked as 'body:<piece id>'
const LISTS = { wheels: WHEELS, engine: ENGINES, nitro: NITROS, horn: HORNS, trail: TRAILS, paint: SPECIAL };
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v), has = (o, k) => !!o && Object.hasOwn(o, k);
const paletteOf = (rec, id) => (has(rec?.palettes, id) ? { label: rec.palettes[id].name, colours: rec.palettes[id].colours } : null);
// one part by kind and id, or null. rec: the maker's settings, for the palettes
export const partOf = (kind, id, rec = null) => (has(LISTS, kind) && has(LISTS[kind], id) ? LISTS[kind][id] : kind === 'paint' ? paletteOf(rec, id) : null);
// its name by key, 'body:ladmobile' included
export const partName = (key, rec = null) => { const [kind, id] = String(key ?? '').split(':'); return (kind === 'body' ? has(BODIES, id) && BODIES[id] : partOf(kind, id, rec))?.label || (kind === 'paint' ? 'A paint that is gone' : 'Kart part'); };
export const idsOf = (kind, rec = null) => [...Object.keys(LISTS[kind] || {}), ...(kind === 'paint' ? Object.keys(rec?.palettes || {}).filter((id) => !has(SPECIAL, id)) : [])];
// a setup as it may be kept: one id for each kind that has something other than the kart's own
export function cleanSetup(s, rec = null) { const o = {}; if (isObj(s)) for (const k in KINDS) if (typeof s[k] === 'string' && partOf(k, s[k], rec)) o[k] = s[k]; return o; }
const hex = (c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
// game, then level, then area: what he owns and the palettes join, a switch is the last one that says anything
export function mergeKarts(...layers) {
  const out = {}; for (const l of layers) if (isObj(l)) for (const [k, v] of Object.entries(l)) if (v != null) out[k] = k === 'owns' ? [...new Set([...(out.owns || []), ...v])] : k === 'palettes' ? { ...out.palettes, ...v } : v;
  return out;
}
export function cleanKarts(r) { // the maker's settings as they may be stored or played; null when nothing is left
  if (!isObj(r)) return null; const out = {};
  if (typeof r.byUse === 'boolean') out.byUse = r.byUse; if (typeof r.anywhere === 'boolean') out.anywhere = r.anywhere;
  for (const [id, p] of Object.entries(isObj(r.palettes) ? r.palettes : {})) if (/^[\w-]{1,40}$/.test(id) && !has(SPECIAL, id) && isObj(p) && COLOURS.every((c) => hex(p.colours?.[c]))) (out.palettes ??= {})[id] = { name: String(p.name || 'Palette').slice(0, 40), colours: Object.fromEntries(COLOURS.map((c) => [c, p.colours[c]])) };
  const owns = [...new Set(Array.isArray(r.owns) ? r.owns : [])].filter((k) => typeof k === 'string' && /^[a-z]+:[\w-]{1,40}$/.test(k) && (k.startsWith('body:') || partOf(...k.split(':'), out))); if (owns.length) out.owns = owns;
  return Object.keys(out).length ? out : null;
}
// what a setup does to a kart: its seven stats, and the grounds that trouble it less
export function fitted(seven, setup = {}) {
  const s = { ...seven }, ground = {}; for (const k of ['wheels', 'engine']) { const p = partOf(k, setup[k]); for (const n in p?.does) s[n] = Math.max(1, Math.min(10, (s[n] ?? 5) + p.does[n])); for (const g in p?.ground) ground[g] = (ground[g] ?? 1) * p.ground[g]; }
  return { seven: s, ground };
}
// Are there kart parts to find, win or buy in this level?
export const findsHere = (level) => (level?.parts || []).some((p) => p?.type === 'kart_part' || p?.props?.contents === 'kart_part' || /\bkart:/.test(p?.props?.stock || ''))
  || (level?.ext?.rules || []).some((r) => r?.enabled !== false && (r.then || []).concat(r.else || []).some((a) => a?.do === 'giveKartPart'));
