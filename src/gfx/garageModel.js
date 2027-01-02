import garage, { COLOURS, HW, WALL, IN, LINT, TOP, FZ, BZ, FLOOR, DOORZ, pose } from '../successor/models/pieces/kart_garage.js';
import { box, cyl, surface } from '../collision/shapes.js';
import { template } from './modelTemplate.js';
import { pickedColour } from './paletteShades.js';
// The Garage you drive a kart into, for the game and the editor (parts/kartGarage.js).
const LABEL = { walls: 'Walls', door: 'Door and inside', roof: 'Roof', tyre: 'Tyre', wheel: 'Wheel', floor: 'Floor' };
export const GARAGE_PALETTE = Object.keys(COLOURS).map((key) => ({ key, label: LABEL[key], design: COLOURS[key] }));
export function garageMesh(part) {
  const p = part?.props?.$look?.palette || {}, o = Object.fromEntries(Object.keys(COLOURS).filter((k) => p[k]).map((k) => [k, pickedColour(p[k])]));
  return template('kart_garage' + JSON.stringify(o), () => { const m = garage.build(o); for (const k of ['gaDoor', 'gaTable']) m.getObjectByName(k).traverse((c) => { c.userData.noBatch = true; }); return m; }).clone();
}
export const garagePose = pose;
// The camera looks in through the door, and stays inside with him when he is turned round. DOOR: the door's place in the list, solid while it is down
export const DOOR = 0;
export function garageShapes() {
  const see = { camIgnore: true }, len = FZ - BZ, bow = (R, r, z, d) => surface(R * 2, R, d, (u) => Math.sqrt(Math.max(0, 1 - u * u)), [0, TOP, z], {}, (u) => (r ? Math.sqrt(Math.max(0, r * r - u * u * R * R)) / R : 0));
  return [
    box(IN * 2, LINT - FLOOR, 0.16, [0, FLOOR, DOORZ], see), box((HW - 0.1) * 2, FLOOR, len - 0.1, [0, 0, 0]), surface((HW - 0.1) * 2, FLOOR, 0.3, (u, v) => (1 - v) / 2, [0, 0, FZ + 0.1]),
    ...[-1, 1].flatMap((s) => [box(WALL, TOP, len, [s * (HW - WALL / 2), 0, 0]), box(HW - IN, TOP, 0.5, [s * (HW + IN) / 2, 0, FZ - 0.25], see)]),
    box(HW * 2, TOP, 0.32, [0, 0, BZ + 0.16]), box(HW * 2, TOP - LINT, 0.5, [0, LINT, FZ - 0.25], see), cyl(0.48, 0.6, [-HW + 0.82, FLOOR, BZ + 0.85], see),
    bow(HW - 0.15, HW - 0.35, -0.35, len - 0.7), bow(HW - 0.1, 0, FZ - 0.3, 0.6),
  ];
}
