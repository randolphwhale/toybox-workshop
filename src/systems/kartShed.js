// ctx.kartShed: what the player has unlocked for karts, and how each kind of kart is set up. The parts are in game/kartParts.js, the karts put
// them on themselves (kits/kart/physics), and the menu is ui/hud/kartGarage.js.
//   owns(key)  give(key)  take(key)        key = 'wheels:slicks', or 'body:ladmobile'. Owned for good and never used up
//   setup(body)  fit(body, kind, id|null)  how every kart of that body is set up: a kart stands for its kind (w, 30 December 2026)
//   choices(kind) -> ids owned             bodies() -> bodies owned
//   used(body, wheels)                     someone drove it: unlocks it where the maker wants that
//   mayOpen()                              may he open the menu right here? (the pause menu asks)
//   open({ kart, all, onClose })           the menu, for the kart he sits in, or with `all` for every kart he owns
// Saved with the game (save.data.karts). Found things follow the collectibles when he dies, by the checkpoint rewind. Event: 'kartPart' { key, how: 'own' | 'lost' | 'fit' }
import { cleanKarts, cleanSetup, findsHere, idsOf, KINDS, partOf } from '../game/kartParts.js';

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v), BODY = /^[a-z0-9_]{1,40}$/;
export function createKartShed(ctx, before = null) { // before: the shed of the run that is started again
  const rec = cleanKarts(ctx.level?.settings?.karts) || {}, saved = ctx.save?.data?.karts, now = isObj(saved) ? saved : {};
  const real = (key) => { const [kind, id] = String(key).split(':'); return kind === 'body' ? BODY.test(id || '') : !!partOf(kind, id, rec); };
  const S = { own: {}, fit: {} };
  // started again from the beginning: the things found since lie there again
  for (const k in before ? before.first : now.own || {}) if (/^[a-z]+:[\w-]{1,40}$/.test(k)) S.own[k] = 1; // a palette another level made stays his
  for (const [b, s] of Object.entries(isObj(now.fit) ? now.fit : {})) if (BODY.test(b) && isObj(s)) S.fit[b] = { ...s };
  const first = { ...S.own }; for (const k of rec.owns || []) S.own[k] = 1;
  const store = () => { if (ctx.save?.data) ctx.save.data.karts = structuredClone(S); G.version++; };
  const tell = (key, how) => { try { ctx.events?.emit('kartPart', { key, how }); } catch (e) { /* */ } };
  let way = null; // kart parts to find always come with a way to fit them: without a garage in the game, the menu opens anywhere
  const anywhere = () => (way ??= !!rec.anywhere || (findsHere(ctx.level) && !ctx.level?.ext?.gameWays?.garages && !(ctx.level?.parts || []).some((p) => p?.type === 'kart_garage')));
  const G = {
    version: 0, rec, first, rewindSkip: true,
    owns: (key) => !!S.own[key],
    give(key) { if (!real(key)) return false; if (S.own[key]) return true; S.own[key] = 1; store(); tell(key, 'own'); return true; },
    take(key) { if (!S.own[key]) return false; delete S.own[key]; store(); tell(key, 'lost'); return true; },
    setup(body) { const s = cleanSetup(S.fit[body], rec); for (const k in s) if (!S.own[k + ':' + s[k]]) delete s[k]; return s; }, // only what is still his
    fit(body, kind, id = null) {
      if (!KINDS[kind] || !BODY.test(body) || (id && (!partOf(kind, id, rec) || !S.own[kind + ':' + id]))) return false;
      const s = { ...S.fit[body] }; if (id) s[kind] = id; else delete s[kind]; S.fit[body] = s; store(); tell(kind + ':' + (id || 'own'), 'fit'); return true;
    },
    choices: (kind) => idsOf(kind, rec).filter((id) => S.own[kind + ':' + id]),
    bodies: () => Object.keys(S.own).filter((k) => k.startsWith('body:')).map((k) => k.slice(5)),
    used(body, wheels = null) { if (!rec.byUse) return; G.give('body:' + body); if (wheels) G.give('wheels:' + wheels); },
    racing: () => { const R = ctx.kits?.kart?.race; return !!(R?.ctrl && ['grid', 'intro', 'countdown', 'racing'].includes(R.state)); },
    something: () => Object.keys(S.own).some((k) => k.startsWith('body:')) || !!ctx.player?.mounted?.fitted,
    mayOpen: () => anywhere() && G.something() && !G.racing() && !ctx.game?.finished && !ctx.player?.dead,
    open(o = {}) {
      if (G.menu) return G.menu; const was = ctx.paused, kart = o.kart || (ctx.player?.mounted?.isKart ? ctx.player.mounted : null), mine = o.all ? G.bodies() : []; if (!kart && !mine.length) return null;
      ctx.paused = true; const done = () => { G.menu = null; ctx.paused = was; try { o.onClose?.(); } catch (e) { console.error(e); } }; G.menu = { close: done };
      import('../ui/hud/kartGarage.js').then((m) => { if (!G.menu || G.disposed) return; G.menu = m.openKartGarage({ ctx, G, kart, bodies: mine, onClose: done }) || (done(), null); }).catch((e) => { console.error('[garage menu]', e); done(); });
      return G.menu;
    },
    dispose() { G.disposed = true; try { G.menu?.close(true); } catch (e) { /* */ } },
  };
  ctx.rewind?.add({ name: 'kartShed', get: () => structuredClone(S.own), set: (v) => { S.own = structuredClone(v); }, after: () => store() }); // how a kart is set up is a choice, not a find: it stays
  return G;
}
