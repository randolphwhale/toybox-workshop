// Choosing a kart part in the editor: pictures in the panel of a Kart Part piece (or one inside another piece), and the list for rules.
import { h } from './dom.js';
import { PatchParts } from './History.js';
import { kartsHere } from './rulesView.js';
import { BODIES, KINDS, idsOf, partName, partOf } from '../game/kartParts.js';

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
}
