// Which pieces can never come apart during play: what moves them, hides them or takes them away does it to all of them at once.
import { partGroups } from '../core/LevelStore.js';
const obj = (v) => (v && typeof v === 'object' ? v : null);

export const rigidName = (p) => { const m = obj(p.props?.$motion); return m?.rigid ? (typeof m.rigid === 'string' ? m.rigid : partGroups(p)[0]) || null : null; };
export const rigidNames = (parts) => { const all = new Set(); for (const p of parts) { const g = rigidName(p); if (g) all.add(g); } return all; };
// -> [the group it rides with, the group it is hidden with, what takes it away (terrain/fates.js)]: pieces with the same answer stay together. null: it can go by itself
export function goesWith(p, rigid, fate) {
  const pr = p.props || {}, own = rigidName(p), ride = own ? [own] : partGroups(p).filter((g) => rigid.has(g));
  if (ride.length > 1 || (obj(pr.$motion) && !own)) return null;
  let hidden = ''; if (pr.$hidden) { hidden = partGroups(p)[0]; if (!hidden) return null; }
  const goes = fate ? fate(p) : ''; if (goes === null) return null; return [ride[0] || '', hidden, goes];
}
