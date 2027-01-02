// Choosing a kart part in the editor: pictures in the panel of a Kart Part piece (or one inside another piece), and the list for rules.
import { h } from './dom.js';
import { Batch, PatchParts, SetSettings } from './History.js';
import { kartsHere } from './rulesView.js';
import { BODIES, COLOURS, KINDS, SPECIAL, idsOf, partName, partOf } from '../game/kartParts.js';

const TABS = { body: 'Karts', ...Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.label])) };
const ids = (kind) => (kind === 'body' ? Object.keys(BODIES) : idsOf(kind, kartsHere())), name = (key) => partName(key, kartsHere());
export const kartPartOptions = () => Object.entries(TABS).map(([k, label]) => [label, ids(k).map((id) => [`${k}:${id}`, name(`${k}:${id}`)])]);
const now = (c) => c.parts[0].props?.gives || 'wheels:slicks';
export const kartPartSummary = (c) => name(now(c));

let tab = null; // the kind shown; null: the one of what is chosen
export function kartPartSection(el, c) {
  const gives = now(c), show = tab || gives.split(':')[0];
  const put = c.put || ((next, label) => c.ed.history.push(new PatchParts(c.parts.map((x) => ({ id: x.id, patch: { props: x.props || {} } })), c.parts.map((x) => { const props = { ...x.props, ...next }; for (const k in props) if (props[k] == null) delete props[k]; return { id: x.id, patch: { props } }; }), label)));
  const tile = (id) => {
    const key = `${show}:${id}`, colours = kartsHere().palettes?.[show === 'paint' ? id : '']?.colours || null, cv = h('canvas', {}), says = partOf(show, id, kartsHere())?.says;
    import('../ui/kartView.js').then((m) => m.findPicture(cv, { gives: key, ...(colours && { colours }) })).catch((e) => console.error('[kart part]', e));
    return h('button', { class: 'we-tile' + (key === gives ? ' on' : ''), 'aria-pressed': String(key === gives), 'data-part': key, ...(says && { 'data-tip': name(key), 'data-sub': says }), onclick: () => put({ gives: key, colours: colours && structuredClone(colours) }, 'Kart part: ' + name(key)) }, cv, h('span', {}, name(key)));
  };
  el.append(h('div', { class: 'kp-tabs', role: 'tablist' }, Object.entries(TABS).map(([k, label]) => h('button', { class: k === show ? 'on' : '', role: 'tab', 'aria-selected': String(k === show), onclick: () => { tab = k; c.ui.schedulePanel(true); } }, label))),
    h('div', { class: 'we-tiles small' }, ids(show).map(tile)));
  if (show === 'paint') paletteRows(el, c, gives, put);
}

// ---------- the maker's own palettes: a name and four colours, kept in the level (settings.karts.palettes) and found as 'paint:<id>'
const PART = { shell: 'Body', trim: 'Stripe', accent: 'Wing', seat: 'Seat' }, FIRST = [{ shell: '#2f9fe0', trim: '#fff6df', accent: '#ff7a59', seat: '#f4c95d' }, { shell: '#8e3bbf', trim: '#ffd1ec', accent: '#ffd02e', seat: '#3a2a5a' }, { shell: '#3fa64a', trim: '#fff4de', accent: '#ffb21a', seat: '#7a4a2a' }];
function paletteRows(el, c, gives, put) {
  const ed = c.ed, level = ed.store.getLevel(), karts = level.settings.karts || {}, own = karts.palettes || {}, id = gives.startsWith('paint:') ? gives.slice(6) : '', all = kartsHere().palettes || {};
  // write the palettes; tins already standing in the level take the new colours with them
  const save = (palettes, label, more = []) => { const now = id && palettes[id]?.colours, tins = now ? ed.store.parts.filter((p) => p.type === 'kart_part' && p.props?.gives === gives) : [];
    ed.history.push(new Batch([new SetSettings({ karts: level.settings.karts }, { karts: { ...karts, palettes } }), tins.length && new PatchParts(tins.map((p) => ({ id: p.id, patch: { props: p.props } })), tins.map((p) => ({ id: p.id, patch: { props: { ...p.props, colours: { ...now } } } }))), ...more], label)); c.ui.schedulePanel(true); };
  const fresh = (from) => { const n = Object.keys(all).length; let k = 1; while (all['p' + k] || SPECIAL['p' + k]) k++; const key = `p${k}-${Math.random().toString(36).slice(2, 6)}`, pal = { name: from ? `${from.name} 2` : `Palette ${n + 1}`, colours: { ...(from?.colours || FIRST[n % FIRST.length]) } };
    save({ ...own, [key]: pal }, 'New palette'); put({ gives: 'paint:' + key, colours: { ...pal.colours } }, 'Kart part: ' + pal.name); };
  const add = h('button', { class: 'tb-act', 'data-palette': 'new', style: { width: '100%', marginTop: '6px' }, onclick: () => fresh(null) }, '+ New palette');
  if (!id || SPECIAL[id] || !all[id]) { el.append(add); return; }
  const pal = all[id], row = (label, ctl) => h('div', { class: 'tb-row' }, h('label', {}, label), h('div', { class: 'tb-ctl' }, ctl));
  if (!own[id]) { el.append(h('p', { class: 'tb-row-note' }, `${pal.name} belongs to another level or area of this game. Change it there, or make a copy here.`), h('button', { class: 'tb-act', style: { width: '100%' }, onclick: () => fresh(pal) }, 'Make a copy'), add); return; }
  const name = h('input', { class: 'tb-text', type: 'text', value: pal.name, maxlength: 40, 'data-palette': 'name', onchange: (e) => { const v = e.target.value.trim(); if (v && v !== pal.name) save({ ...own, [id]: { ...pal, name: v } }, 'Palette name'); }, onkeydown: (e) => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); } });
  const shots = ['ladmobile', 'lassmobile'].map((body) => h('canvas', { 'data-body': body, style: { width: '50%' } })), draw = (colours) => import('../ui/kartView.js').then((m) => shots.forEach((cv) => m.kartPicture(cv, cv.dataset.body, { colours }))).catch((e) => console.error('[palette]', e)); draw(pal.colours);
  el.append(h('div', { style: { display: 'flex' } }, shots), row('Name', name), ...COLOURS.map((k) => { const i = h('input', { class: 'tb-color', type: 'color', value: pal.colours[k], 'data-palette': k, 'aria-label': PART[k] }); i.oninput = () => draw({ ...pal.colours, [k]: i.value }); i.onchange = () => save({ ...own, [id]: { ...pal, colours: { ...pal.colours, [k]: i.value } } }, 'Palette colour'); return row(PART[k], i); }),
    h('p', { class: 'tb-row-note' }, 'Every spray can and every kart with this palette follows'),
    h('div', { style: { display: 'flex', gap: '6px' } }, h('button', { class: 'tb-act', onclick: () => fresh(pal) }, 'Copy'), h('button', { class: 'tb-act', 'data-palette': 'remove', onclick: () => { const rest = { ...own }; delete rest[id]; const tins = ed.store.parts.filter((p) => p.type === 'kart_part' && p.props?.gives === gives), to = tins.map((p) => { const { colours, ...props } = p.props; return { id: p.id, patch: { props: { ...props, gives: 'paint:chrome' } } }; });
      save(rest, 'Remove palette', [tins.length && new PatchParts(tins.map((p) => ({ id: p.id, patch: { props: p.props } })), to)]); ed.ui?.toast?.('Palette removed. Its spray cans hold Chrome now. Ctrl+Z brings it back', 'info', 3200); } }, 'Remove')), add);
}
