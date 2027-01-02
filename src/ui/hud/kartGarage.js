// The garage menu (ctx.kartShed.open): the kart on a turntable with its seven stats, and what the player has unlocked as pictures, one tab
// for each kind of part. A click or E fits a part at once; pressing it again takes it off. What is chosen holds for that kind of kart everywhere.
import { kartView, kartPicture, findPicture, noPicture } from '../kartView.js';
import { mirror, units } from '../handheld/mirror.js';
import { domNav, hintHTML, registerPanelOpener } from './menunav.js';
import { KINDS, fitted, partOf } from '../../game/kartParts.js';
import { OWN_KARTS } from '../../parts/ownKarts.js';
import { kartStats } from '../../parts/kit_kart_track.js';
import { STATS, sevenOf } from '../../kits/kart/drive/stats.js';

const CSS = `
/* laid out in units (12u), drawn by handheld/mirror.js: --hh names what stands behind an element */
.kg { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; pointer-events: auto; --hh: veil #2a2140 .45; } .kg * { box-sizing: border-box; } .kg button { border: 0; background: none; padding: 0; cursor: pointer; }
.kg-card { width: min(624u, calc(100vw - 10u)); height: min(338u, calc(100vh - 16u)); display: grid; grid-template-columns: 6fr 8fr; gap: 12u; padding: 13u 14u 15u; --hh: cloth main; }
.kg-left { min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 6u; } .kg-view { position: relative; flex: 1; min-height: 0; overflow: hidden; --hh: sunk #bfe8f7 10; } .kg-view canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: grab; touch-action: none; }
.kg-who { flex: none; display: flex; align-items: center; justify-content: center; gap: 6u; font-size: 18u; font-weight: 800; } .kg-who button { width: 24u; height: 24u; color: #fff; font-size: 15u; padding: 0 0 3u !important; --hh: btn teal 7; } .kg-who button.nav-focus { --hh: btn gold 7; }
.kg-stats { flex: none; display: grid; grid-template-columns: auto 1fr 17u; gap: 2u 7u; align-items: center; font-size: 13.5u; line-height: 1.05; } .kg-bar { position: relative; height: 9u; --hh: sunk #ecd8ae 4; } .kg-bar i { position: absolute; left: 0; top: 0; bottom: 0; --hh: plain teal 4; } .kg-bar i.less { --hh: plain red 4; } .kg-bar i.more { --hh: plain leaf 4; } .kg-stats b { text-align: right; font-weight: 800; }
.kg-main { min-width: 0; min-height: 0; display: flex; flex-direction: column; } .kg h2 { margin: 2u 0 0; font-size: 22u; font-weight: 800; }
.kg-tabs { flex: none; display: flex; gap: 3u; margin: 7u 0 6u; --hh: line; } .kg-tabs button { flex: 1 1 0; min-width: 0; height: 27u; padding: 4u 0 0 !important; color: #fff; font-size: 14u; font-weight: 800; --hh: tab teal; } .kg-tabs button.on { padding: 0 !important; --hh: tab orange on; }
.kg-list { flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(66u, 1fr)); grid-auto-rows: max-content; gap: 7u; padding: 4u 14u 7u 4u; margin-right: -9u; }
.kg-it { position: relative; padding: 2u 3u 8u !important; font-size: 13u; line-height: 1; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 1u; color: #5b3a2b; --hh: card #fffaf0 paper 8; } .kg-it canvas { width: 100%; aspect-ratio: 1.25; object-fit: contain; }
.kg-it.on { --hh: card #ffe8a8 paper 8; } .kg-it.nav-focus { --hh: card #fffaf0 paper 8 | chosen gold 8; } .kg-it.on.nav-focus { --hh: card #ffe8a8 paper 8 | chosen red 8; }
.kg-none { grid-column: 1/-1; padding: 10u 4u; font-size: 15u; line-height: 1.2; color: #8f6d5b; }
.kg-info { flex: none; min-height: 25u; padding: 5u 2u 0; font-size: 15u; } .kg-info b { font-weight: 800; margin-right: 5u; }
.kg-foot { flex: none; display: flex; align-items: center; gap: 8u; margin-top: 6u; font-size: 14u; } .kg-go { margin-left: auto; height: 29u; padding: 0 18u 4u !important; color: #fff; font-size: 18u; font-weight: 800; --hh: btn leaf 9; } .kg-go.nav-focus { color: #5b3a2b; --hh: btn gold 9; }
`;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
let cssDone = false;
export function openKartGarage({ ctx, G, kart = null, bodies = [], onClose }) {
  const ids = [...new Set([kart?.part?.type, ...bodies])].filter((id) => OWN_KARTS[id]); if (typeof document === 'undefined' || !ids.length) return null;
  if (!cssDone) { cssDone = true; document.head.append(el('style', '', units(CSS))); }
  const root = el('div', 'kg'), card = el('div', 'kg-card'), left = el('div', 'kg-left'), stage = el('div', 'kg-view'), cv = el('canvas'), who = el('div', 'kg-who'), stats = el('div', 'kg-stats'), main = el('div', 'kg-main'), tabs = el('div', 'kg-tabs'), list = el('div', 'kg-list'), info = el('div', 'kg-info'), foot = el('div', 'kg-foot'), hint = el('span', 'hint'), go = el('button', 'kg-go', 'Done');
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Garage'); stage.append(cv); left.append(stage, who, stats); foot.append(hint, go); main.append(el('h2', '', 'Garage'), tabs, list, info, foot); card.append(left, main); root.append(card); const drawn = mirror(root); (document.getElementById('ui') || document.body).append(root);
  let id = ids[0], tab = 'wheels', nav = null, shut = false; const view = kartView(cv), kinds = Object.keys(KINDS), sound = (n, o) => { try { ctx.audio?.play?.(n, o); } catch (e) { /* */ } }, busy = (f) => { try { f(); } catch (e) { console.error('[garage menu]', e); } };
  const own = () => (kart?.part?.type === id && kart.base7) || sevenOf(kartStats(id)), look = () => (kart?.part?.type === id ? kart.part.props?.$look : null);
  const fitOf = (s) => { const p = s.paint && partOf('paint', s.paint, G.rec); return { wheels: s.wheels, colours: p?.colours, finish: p?.finish }; };
  const show = (hop) => { view.show(id, fitOf(G.setup(id)), look()); if (hop) view.hop(); };
  const bars = STATS.map(([k, label]) => { const bar = el('div', 'kg-bar'), i = el('i'), j = el('i'), n = el('b'); bar.append(j, i); stats.append(el('span', '', label), bar, n); return [k, i, j, n]; });
  // the stats now, and what the part he is looking at would change: green for more, red for less
  function measure(trial = null) { const s = G.setup(id), a = fitted(own(), s).seven, b = trial ? fitted(own(), trial).seven : a; for (const [k, i, j, n] of bars) { const lo = Math.min(a[k], b[k]), hi = Math.max(a[k], b[k]); i.style.width = lo * 10 + '%'; j.style.width = hi * 10 + '%'; j.className = b[k] > a[k] ? 'more' : 'less'; j.style.visibility = hi > lo ? '' : 'hidden'; n.textContent = b[k]; } }
  function tile(pid) {
    const s = G.setup(id), part = pid ? partOf(tab, pid, G.rec) : null, on = (s[tab] || null) === pid, b = el('button', 'kg-it' + (on ? ' on' : '')), c = el('canvas'), trial = { ...s }; if (pid) trial[tab] = pid; else delete trial[tab];
    b.append(c, el('span', '', part?.label || KINDS[tab].none)); b.setAttribute('aria-pressed', on); list.append(b);
    // each part looks the way it does when it is found (w, 2 January 2027)
    if (pid) findPicture(c, { gives: tab + ':' + pid, ...(tab === 'paint' && !part.finish && { colours: part.colours }) }); else if (tab === 'wheels' || tab === 'paint') kartPicture(c, id, {}, tab === 'wheels' ? 'wheels' : 'all'); else if (tab === 'engine' || tab === 'horn') findPicture(c, { gives: tab + ':none' }); else noPicture(c);
    b._look = () => { info.replaceChildren(el('b', '', (part?.label || KINDS[tab].none) + (part?.says ? ':' : '')), document.createTextNode(part?.says || '')); measure(trial); };
    b.onmouseenter = () => b._look(); b.onclick = () => busy(() => { G.fit(id, tab, on ? null : pid); kart?.fitted?.sync(ctx); if (tab === 'horn' && !on && part) part.notes.forEach(([n, pitch, t]) => setTimeout(() => shut || sound(n, { pitch }), t * 1000)); else sound('equip', { volume: 0.5 }); show(true); fill(); });
  }
  function fill() {
    const top = list.scrollTop, keep = list.contains(document.activeElement) ? [...list.children].indexOf(document.activeElement) : -1; list.replaceChildren(); tile(null); const mine = G.choices(tab); for (const p of mine) tile(p);
    if (!mine.length) list.append(el('div', 'kg-none', 'Nothing unlocked here yet.')); list.scrollTop = top; const at = list.children[keep] || list.querySelector('.on') || list.firstElementChild; at?._look?.(); if (keep >= 0) nav?.focus(at);
  }
  function head() {
    tabs.replaceChildren(...kinds.map((k) => { const b = el('button', k === tab ? 'on' : '', KINDS[k].label); b.onclick = () => turn(k); return b; }));
    const arrow = (t, d) => { const b = el('button', '', t); b.setAttribute('aria-label', d < 0 ? 'The kart before' : 'The next kart'); b.onclick = () => { id = ids[(ids.indexOf(id) + d + ids.length) % ids.length]; head(); fill(); show(true); }; return b; };
    who.replaceChildren(...(ids.length > 1 ? [arrow('◀', -1), el('span', '', OWN_KARTS[id].label), arrow('▶', 1)] : [el('span', '', OWN_KARTS[id].label)]));
  }
  function turn(k) { tab = k; list.scrollTop = 0; head(); fill(); }
  const step = (d) => { turn(kinds[(kinds.indexOf(tab) + d + kinds.length) % kinds.length]); nav?.focus(list.querySelector('.on') || list.firstElementChild); };
  const down = (e) => { if (nav?.onKey(e, true)) e.preventDefault(); e.stopImmediatePropagation(); }, up = (e) => { nav?.onKey(e, false); e.stopImmediatePropagation(); };
  function close(silent) { if (shut) return; shut = true; removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); try { nav?.stop(); } catch (e) { /* */ } view.stop(); drawn.stop(); root.remove(); if (!silent) onClose?.(); }
  go.onclick = () => close(); root.addEventListener('pointerdown', (e) => { if (e.target === root) close(); }); root.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true }); addEventListener('keydown', down, true); addEventListener('keyup', up, true);
  head(); fill(); show(false); document.exitPointerLock?.();
  nav = domNav(root, { id: 'kart-garage', pause: true, immediate: true, selector: '.kg-it, .kg-go, .kg-who button', onBack: () => close(), onTab: step, onMove: (e) => e?._look?.() });
  nav?.focus(list.querySelector('.on') || list.firstElementChild); hint.innerHTML = hintHTML([[['up', 'down', 'left', 'right'], 'Look'], ['confirm', 'Fit'], [['tabPrev', 'tabNext'], 'Kind'], ['back', 'Close']]);
  return { close, el: root, turn };
}
registerPanelOpener('kartGarage', () => { const c = globalThis.app?.world?.ctx; return c?.kartShed?.mayOpen() ? c.kartShed.open({ all: true }) : null; });
