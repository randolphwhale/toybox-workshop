// What shape a piece of water is, for whoever draws it (field.js, meet.js), and the hitboxes of the shapes that only the successor's water has.
//
//   def.waterShape(part) -> { kind, size, ... }        in the piece's own units. kinds: 'outline' (outline, size[1] high), 'slope' | 'hill' | 'ring' (as the land of that name,
//                                                      play/groundShapes.js), 'river' (line, width, depth), 'ball' (radii), 'pill', 'tube' (curve, r, closed)
//   volumesOf(shape, { pos, turn, scale, fill }) -> volumes for field.js, in metres. fill: 0..1, how much of its height is left when the level has sunk
//   groundWater(shape, scale, flags) -> collider       for slope, hill, ring and river
import { landOf, placeLand } from '../terrain/landShapes.js';
import { groundSet } from '../play/groundShapes.js';
import { surface } from '../collision/shapes.js';
import { tubeCurve } from './index.js';
import { tubePoints, tubeClosed } from './presets.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), fin = (v, d) => (v !== '' && v != null && Number.isFinite(+v) ? +v : d);
const LAND = new Set(['slope', 'hill', 'ring']);
export const landWater = (kind, size) => (part) => ({ kind, size, ...groundSet(part?.props) });

// ---- a river: a line on the ground, so wide and so deep. Its points say where its underside is
export const RIVER_PRESETS = ['scurve', 'straight', 'zigzag', 'ring', 'custom'];
const kept = new Map();
export function riverOf(props = {}) {
  const width = clamp(fin(props.width, 4), 0.5, 200), depth = clamp(fin(props.depth, 1.5), 0.1, 100), preset = RIVER_PRESETS.includes(props.preset) ? props.preset : 'scurve', key = JSON.stringify([preset, props.span, props.rise, props.turns, width, depth, preset === 'custom' ? [props.pts, props.closed] : 0]); let r = kept.get(key); if (r) return r;
  const raw = tubePoints({ ...props, preset, radius: 1, rise: fin(props.rise, 0), span: fin(props.span, 16) }), low = Math.min(...raw.map((p) => p[1])), closed = tubeClosed({ ...props, preset }), curve = tubeCurve(raw.map((p) => [p[0], p[1] - low, p[2]]), closed), long = curve.getLength(), n = clamp(Math.ceil(long / Math.max(0.5, width * 0.15)), 12, 180);
  const line = curve.getSpacedPoints(n).map((p) => [p.x, Math.max(0, p.y), p.z]), climb = Math.max(...line.map((p) => p[1])); let x = 0, z = 0; for (const p of line) { x = Math.max(x, Math.abs(p[0])); z = Math.max(z, Math.abs(p[2])); }
  r = { kind: 'river', width, depth, closed, line, long, climb, size: [2 * x + width, climb + depth, 2 * z + width] }; if (kept.size > 60) kept.clear(); kept.set(key, r); return r;
}
const _n = { d: 0, y: 0, x: 0, z: 0, h: 0 };
// the nearest place of the line: d metres away, its height y, and the way the line runs there
function nearLine(line, x, z) {
  let best = Infinity; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], ex = b[0] - a[0], ez = b[2] - a[2], l = ex * ex + ez * ez || 1e-9, t = clamp(((x - a[0]) * ex + (z - a[2]) * ez) / l, 0, 1), d = (x - a[0] - ex * t) ** 2 + (z - a[2] - ez * t) ** 2; if (d < best) { best = d; const s = Math.sqrt(l); _n.y = a[1] + (b[1] - a[1]) * t; _n.x = ex / s; _n.z = ez / s; _n.h = (b[1] - a[1]) / s; } }
  _n.d = Math.sqrt(best); return _n;
}

const boxed = (v, pts, y0, y1) => { const b = [Infinity, y0, Infinity, -Infinity, y1, -Infinity]; for (const [x, z] of pts) { b[0] = Math.min(b[0], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[5] = Math.max(b[5], z); } v.box = b; return v; };

export function volumesOf(shape, { pos: [px, py, pz], turn = 0, scale: [sx, sy, sz], fill = 1, flow = null, along = 0 }) {
  const c = Math.cos(turn), s = Math.sin(turn), out = (x, z) => [px + x * c + z * s, pz - x * s + z * c], here = (x, z) => [(x - px) * c - (z - pz) * s, (x - px) * s + (z - pz) * c]; sx = Math.abs(sx); sy = Math.abs(sy); sz = Math.abs(sz);
  const still = flow && (flow[0] || flow[1]) ? flow : null;
  if (shape.kind === 'outline' || LAND.has(shape.kind)) {
    const size = [shape.size[0] * sx, shape.size[1] * sy * fill, shape.size[2] * sz], land = LAND.has(shape.kind) ? landOf({ size, shape }) : { outline: shape.outline.map(([x, z]) => [x * sx, z * sz]), height: () => size[1], bends: 0 }, p = placeLand(land, [px, py, pz], turn), pts = p.outline.map((q) => [q.x, q.z]);
    const wide = Math.min(size[0], size[2]), thin = shape.kind === 'ring' ? Math.min(shape.band, wide / 2) : shape.kind === 'outline' ? Math.min(wide, 2 * p.area / (size[0] + size[2])) : wide;
    return [boxed({ plan: p.plan, top: p.top, low: p.low, flat: shape.kind === 'outline' || shape.kind === 'ring' && !shape.round, thin, flow: still && (() => still) }, pts, py, py + size[1])];
  }
  if (shape.kind === 'river') {
    const k = sx, line = shape.line.map(([x, y, z]) => { const q = out(x * k, z * k); return [q[0], py + y * k * fill, q[1]]; }), half = shape.width * k / 2, deep = shape.depth * k * fill, long = shape.long * k; let lx = NaN, lz = NaN;
    const near = (x, z) => { if (x !== lx || z !== lz) { nearLine(line, x, z); lx = x; lz = z; near.r = { ..._n }; } return near.r; }, v = { plan: (x, z) => near(x, z).d - half, top: (x, z) => near(x, z).y + deep, low: (x, z) => near(x, z).y, flat: !shape.climb, thin: half * 2, area: 2 * long * (half * 2 + deep), flow: along ? (x, z) => { const r = near(x, z); return [r.x * along, r.z * along]; } : null };
    boxed(v, line.map((p) => [p[0], p[2]]), py, py + shape.climb * k * fill + deep); v.box[0] -= half; v.box[2] -= half; v.box[3] += half; v.box[5] += half; return [v];
  }
  if (shape.kind === 'ball') {
    const R = [shape.r * sx * fill, shape.r * sy * fill, shape.r * sz * fill], cy = py + shape.r * sy, ring = Array.from({ length: 24 }, (_, i) => out(Math.cos(i / 12 * Math.PI) * R[0], Math.sin(i / 12 * Math.PI) * R[2])), q2 = (x, z) => { const [u, w] = here(x, z); return 1 - (u / R[0]) ** 2 - (w / R[2]) ** 2; };
    return [boxed({ sdf: (x, y, z) => { const [u, w] = here(x, z), v = y - cy, a = Math.hypot(u / R[0], v / R[1], w / R[2]), g = Math.hypot(u / R[0] ** 2, v / R[1] ** 2, w / R[2] ** 2); return g > 1e-6 ? a * (a - 1) / g : -Math.min(...R); }, plan: (x, z) => { const q = 1 - q2(x, z); return (Math.sqrt(q) - 1) * Math.min(R[0], R[2]); }, top: (x, z) => cy + R[1] * Math.sqrt(Math.max(0, q2(x, z))), low: (x, z) => cy - R[1] * Math.sqrt(Math.max(0, q2(x, z))) }, ring, cy - R[1], cy + R[1])];
  }
  // a pill or a tube: a chain of short round pieces
  const mid = shape.mid || [0, 0, 0], at = (p) => { const q = out((mid[0] + (p.x - mid[0]) * fill) * sx, (mid[2] + (p.z - mid[2]) * fill) * sz); return [q[0], py + (mid[1] + (p.y - mid[1]) * fill) * sy, q[1]]; };
  const r = shape.r * Math.min(sx, sy, sz) * fill, line = (shape.line || shape.curve.getSpacedPoints(clamp(Math.ceil(shape.curve.getLength() / (shape.r * 0.35)), 8, 240))).map(at), list = [];
  for (let i = 0; i + 1 < line.length; i += 4) { const part = line.slice(i, i + 5), y0 = Math.min(...part.map((p) => p[1])) - r, y1 = Math.max(...part.map((p) => p[1])) + r, near = (x, y, z, flat) => { let best = Infinity, yy = 0, dx = 0, dy = 0, dz = 0; for (let j = 1; j < part.length; j++) { const a = part[j - 1], b = part[j], ex = b[0] - a[0], ey = flat ? 0 : b[1] - a[1], ez = b[2] - a[2], l = ex * ex + ey * ey + ez * ez || 1e-9, t = clamp(((x - a[0]) * ex + (flat ? 0 : (y - a[1]) * ey) + (z - a[2]) * ez) / l, 0, 1), d = (x - a[0] - ex * t) ** 2 + (flat ? 0 : (y - a[1] - ey * t) ** 2) + (z - a[2] - ez * t) ** 2; if (d < best) { best = d; yy = a[1] + (b[1] - a[1]) * t; dx = ex; dy = ey; dz = ez; } } return [Math.sqrt(best), yy, dx, dy, dz]; };
    const dome = (x, z, k) => { const [d, y] = near(x, 0, z, true); return y + k * Math.sqrt(Math.max(0, r * r - d * d)); };
    const v = boxed({ sdf: (x, y, z) => near(x, y, z)[0] - r, plan: (x, z) => near(x, 0, z, true)[0] - r, top: (x, z) => dome(x, z, 1), low: (x, z) => dome(x, z, -1), thin: 2 * r, area: 6.3 * r * part.reduce((a, p, j) => (j ? a + Math.hypot(p[0] - part[j - 1][0], p[1] - part[j - 1][1], p[2] - part[j - 1][2]) : 0), 0), flow: along ? (x, z) => { const n = near(x, 0, z, true), l = Math.hypot(n[2], n[4]) || 1; return [n[2] / l * along, n[4] / l * along]; } : null }, part.map((p) => [p[0], p[2]]), y0, y1); v.box[0] -= r; v.box[2] -= r; v.box[3] += r; v.box[5] += r; list.push(v); }
  return list;
}

// ---- hitboxes. flags.form tells Collider.sdf the true outline, for places in metres from the piece; a height field alone would only know the box round it
export function groundWater(shape, scale, flags, along = 0) {
  const [w, h, d] = shape.size, s = scale.map(Math.abs), v = volumesOf(shape, { pos: [0, 0, 0], scale: s })[0], X = (u) => u * w / 2 * s[0], Z = (q) => q * d / 2 * s[2], H = h * s[1], f = { ...flags, form: { plan: v.plan, top: (x, z) => v.top(x, z) / H, low: (x, z) => v.low(x, z) / H } };
  if (along) f.currentAt = (x, z, o) => { const n = nearLine(shape.line, x / s[0], z / s[0]), l = along / Math.hypot(1, n.h); o[0] += n.x * l; o[1] += n.h * l; o[2] += n.z * l; return o; };
  return surface(w, h, d, (u, q) => (v.plan(X(u), Z(q)) < 1e-3 ? v.top(X(u), Z(q)) / H : -1e6), [0, 0, 0], f, (u, q) => (v.plan(X(u), Z(q)) < 1e-3 ? v.low(X(u), Z(q)) / H : 1e6));
}
