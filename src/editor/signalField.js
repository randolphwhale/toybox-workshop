// Choosing a signal: the eight letters, and any name besides (w, 2027-01-02: a large world needs more than A to H).
//   signalNames(level) -> the names used in it already     signalField(value, put, { level, none, cls, label }) -> a text field that offers them
//   withNames(select, level, value, say) -> a select that lists the letters, with the level's names and room for a new one
import { CHANNELS } from '../core/constants.js';
import { h } from './dom.js';

const KEYS = /^(channel|lowChannel|winChannel|signal|in|inA|inB|inC|out|output|outA|outB|outC|outD|set|reset|ch)$|Channel$/, LIST = /^[^~]/;
export function signalNames(level) {
  const out = new Set(), take = (v) => { if (typeof v === 'string' && LIST.test(v.trim()) && !CHANNELS.includes(v.trim()) && v.trim().length < 40) out.add(v.trim()); };
  const walk = (o, deep = 0) => { if (!o || typeof o !== 'object' || deep > 9) return; if (Array.isArray(o)) { for (const v of o) walk(v, deep + 1); return; } for (const k in o) { if (/channel$/i.test(k)) take(o[k]); else if (typeof o[k] === 'object') walk(o[k], deep + 1); } };
  for (const p of level?.parts || []) for (const k in p?.props || {}) { if (KEYS.test(k)) take(p.props[k]); else if (k[0] === '$') walk(p.props[k]); }
  walk(level?.ext); walk(level?.settings); return [...out].sort();
}
let n = 0;
export function signalField(value, put, { level, none = '', cls = 'tb-text', label = 'Signal' } = {}) {
  const id = 'tb-signals-' + ++n, list = h('datalist', { id }, [...signalNames(level), ...CHANNELS].map((v) => h('option', { value: v })));
  const t = h('input', { class: cls, type: 'text', value: value || '', list: id, placeholder: none || 'A to H, or a name', 'aria-label': label, spellcheck: 'false' });
  t.addEventListener('change', () => put(t.value.trim())); t.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') t.blur(); });
  return h('span', { class: 'tb-signal' }, t, list);
}
const NEW = '~~new';
export function withNames(sel, level, value = '', say = (v) => v) {
  const add = (v, on) => { const had = [...sel.options].find((o) => o.value === v), o = had || h('option', { value: v }, say(v)); if (!had) sel.insertBefore(o, sel.querySelector('[data-new]')); if (on) sel.value = v; };
  sel.append(h('option', { value: NEW, 'data-new': '' }, 'A name of your own\u2026')); for (const v of signalNames(level)) add(v); if (value) add(value, true); let was = sel.value;
  sel.addEventListener('change', (e) => {
    if (sel.value !== NEW) { was = sel.value; return; } e.stopImmediatePropagation(); sel.value = was; let gone = false;
    const t = h('input', { class: 'tb-text', type: 'text', placeholder: 'Name of the signal', 'aria-label': 'Name of the signal', spellcheck: 'false' }), end = (ok) => { if (gone) return; gone = true; const v = t.value.trim(); t.replaceWith(sel); if (ok && v) { add(v, true); sel.dispatchEvent(new Event('change', { bubbles: true })); } };
    t.addEventListener('keydown', (k) => { k.stopPropagation(); if (k.key === 'Enter') end(true); if (k.key === 'Escape') end(false); }); t.addEventListener('blur', () => end(true)); sel.replaceWith(t); t.focus();
  }, true); return sel;
}
