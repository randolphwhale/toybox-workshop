// Water of any shape, and waters that touch drawn as one: one closed, smooth skin round everything they fill.
//
//   fieldMesh(volumes, { solids, frame }) -> { geometry, cell } | null       in metres, in the frame the volumes are told in
//     volumes: [{ box: [x0, y0, z0, x1, y1, z1], plan(x, z), top(x, z), low(x, z) }]   water standing on a ground plan: pools, slopes, hills, rings, rivers
//              [{ box, sdf(x, y, z) }]                                                 water all round: balls and tubes
//     solid(x, z) -> [[low, high], ...]: the land there, when it is known. What lies on land or against it runs on a little way into that, out of sight
//
// How: a grid of cells holds how full of water each place is, 0 to 1. Blurred a little, every free edge comes out round and every inner corner soft, while flat faces
// stay where they are. The skin is then laid through the places that are half full.
// Where it lies quite flat, 8 x 8 patches are drawn as one.
// A face is only soft where nothing lies beyond it, so waters side by side leave no groove where they meet.
import * as THREE from 'three';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), PAD = 3, REACH = 3; // cells of air round it; cells that it runs on into the land
const MOST = 4200, COLUMNS = 45000, CELLS = 2.2e6; // patches of skin, columns and cells at most, whatever its size
const half = (d) => clamp(0.5 - d / 2, 0, 1); // how full, d cells outside a face

// metres outside one volume (negative inside), near enough close to its faces
export function outOf(v, x, y, z) {
  if (v.sdf) return v.sdf(x, y, z); const p = v.plan(x, z), d = Math.max(y - v.top(x, z), v.low(x, z) - y); return p > 0 && d > 0 ? Math.hypot(p, d) : Math.max(p, d);
}
export const holds = (v, x, y, z) => (v.sdf ? v.sdf(x, y, z) < 0 : v.plan(x, z) < 0 && y < v.top(x, z) && y > v.low(x, z));
const wide = (v) => [v.box[3] - v.box[0], v.box[4] - v.box[1], v.box[5] - v.box[2]];

// how fine: a good dozen cells across the thinnest of them, and no more than MOST patches in all
export function cellOf(volumes) {
  let thin = Infinity, tall = Infinity, area = 0; const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const v of volumes) { const [w, h, d] = wide(v), t = v.thin ?? Math.min(w, d); thin = Math.min(thin, t); tall = Math.min(tall, v.sdf || v.flat ? h : h * 0.65); area += v.area ?? (v.flat ? 0.3 : 2) * w * d + 2 * h * (w + d); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v.box[k]); hi[k] = Math.max(hi[k], v.box[k + 3]); } }
  const W = hi[0] - lo[0], H = hi[1] - lo[1], D = hi[2] - lo[2]; let cell = Math.max(clamp(thin * 0.11, 0.16, 0.6), Math.sqrt(area / MOST), Math.sqrt(W * D / COLUMNS)), up = Math.min(cell, Math.max(0.08, tall * 0.14));
  for (const many = () => (W / cell + 7) * (D / cell + 7) * (H / up + 7); many() > CELLS;) { if (up < cell) up = Math.min(cell, up * 1.15); else up = cell *= 1.1; } return [cell, up];
}

export function fieldMesh(volumes, { solid = null } = {}) {
  const [C, CY] = cellOf(volumes), box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (const v of volumes) for (let k = 0; k < 3; k++) { box[k] = Math.min(box[k], v.box[k]); box[k + 3] = Math.max(box[k + 3], v.box[k + 3]); }
  const S = [C, CY, C], O = [0, 1, 2].map((k) => box[k] - PAD * S[k] + (k === 1 ? 0 : 0.5 * S[k])), N = [0, 1, 2].map((k) => Math.max(4, Math.ceil((box[k + 3] - box[k]) / S[k]) + 2 * PAD + 1)), [nx, ny, nz] = N, area = nx * nz;
  const X = (i) => O[0] + i * C, Y = (j) => O[1] + j * CY, Z = (k) => O[2] + k * C, V = volumes, M = V.length, EPS = 0.02;
  // where is the land in this column? and how far does it go on from there, going out from the water's edge
  const none = [], landIn = solid ? (x, z) => solid(x, z) : () => none, OUT = [EPS, 0.15 * C, 0.4 * C, 0.8 * C, 1.6 * C, 3 * C], at_ = (list, y) => { for (const t of list) if (y > t[0] - 1e-3 && y < t[1] + 1e-3) return t; return null; };
  const wet = (i, x, y, z) => { for (let m = 0; m < M; m++) if (m !== i && holds(V[m], x, y, z)) return true; return false; };
  const full = new Float32Array(area * ny);
  for (let m = 0; m < M; m++) { const v = V[m], i0 = Math.max(0, Math.floor((v.box[0] - O[0]) / C) - REACH), i1 = Math.min(nx - 1, Math.ceil((v.box[3] - O[0]) / C) + REACH), k0 = Math.max(0, Math.floor((v.box[2] - O[2]) / C) - REACH), k1 = Math.min(nz - 1, Math.ceil((v.box[5] - O[2]) / C) + REACH), j0 = Math.max(0, Math.floor((v.box[1] - O[1]) / CY) - REACH), j1 = Math.min(ny - 1, Math.ceil((v.box[4] - O[1]) / CY) + REACH);
    for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) { const q = k * nx + i, x = X(i), z = Z(k);
      if (v.sdf) { for (let j = j0; j <= j1; j++) { const at = q * ny + j, f = half(v.sdf(x, Y(j), z) / C); if (f > full[at]) full[at] = f; } continue; }
      const p = v.plan(x, z), e = C * 0.25; if (p > C * (solid ? REACH : 1)) continue;
      let px = x, pz = z, banks = null, gx = 0, gz = 0; const near = p > -C; // (px, pz): this place, or the one just inside the edge
      if (near) { gx = v.plan(x + e, z) - v.plan(x - e, z); gz = v.plan(x, z + e) - v.plan(x, z - e); const l = Math.hypot(gx, gz) || 1; gx /= l; gz /= l; if (p > -EPS) { px = x - gx * (p + EPS); pz = z - gz * (p + EPS); } if (solid) { banks = []; for (const o of OUT) { const t = landIn(x + gx * (o - p), z + gz * (o - p)); if (!t.length) break; banks.push(t); } } }
      const T = v.top(px, pz), L = v.low(px, pz); if (T <= L) continue; const steep = v.flat ? 1 : 1 / Math.hypot(1, (v.top(px + e, pz) - v.top(px - e, pz)) / (2 * e), (v.top(px, pz + e) - v.top(px, pz - e)) / (2 * e)), cy = CY / Math.max(0.2, steep); // (along a slope a cell is taller)
      const column = solid ? landIn(px, pz) : none, lies = at_(column, L - EPS), floor = !lies && wet(m, px, L - EPS, pz), under = lies ? Math.min((L - lies[0]) / 2, 1.5 * CY) : floor ? 0 : clamp(1.6 * CY - (T - L), 0, 0.45), roof = wet(m, px, T + EPS, pz), ox = x + gx * (EPS - p), oz = z + gz * (EPS - p); let side = 0, sideAt = NaN; // (the skin of what lies on land or against it runs on a little way into that, out of sight. In the air, what thins out to nothing gets a round rim)
      for (let j = j0; j <= j1; j++) { const y = Y(j), dt = (y - T) / cy, db = (L - under - y) / CY, at = q * ny + j; if (dt > 1 || db > 1 || full[at] >= 1) continue;
        let f = Math.min(roof ? (dt < 0 ? 1 : 0) : half(dt), floor ? (db < 0 ? 1 : 0) : half(db)); if (near && f > 0) { const yy = clamp(y, L + 1e-3, T - 1e-3); // side: how far out the edge lies here, or -1: no edge, water goes on
          if (yy !== sideAt) { sideAt = yy; side = wet(m, ox, yy, oz) ? -1 : 0; if (!side && banks) { const high = Math.min(yy + CY, T - 1e-3); let n = 0; while (n < banks.length && at_(banks[n], yy) && at_(banks[n], high)) n++; if (n) side = Math.min(OUT[n - 1] / 2, 1.5 * C); } }
          f = Math.min(f, side < 0 ? (p < 0 ? 1 : 0) : half((p - side) / C)); }
        if (f > full[at]) full[at] = f; }
    } }
  // ---- soften
  let a = full, b = new Float32Array(full.length); for (const [step, n] of [[1, ny], [ny, nx], [ny * nx, nz]]) { for (let q = 0; q < a.length; q++) { const at = Math.floor(q / step) % n; b[q] = at && at < n - 1 ? (a[q - step] + 2 * a[q] + a[q + step]) / 4 : a[q]; } [a, b] = [b, a]; }
  // ---- the skin: one point in every cell that is crossed, patches across every edge that is
  const G = (i, j, k) => a[(k * nx + i) * ny + j], ids = new Int32Array(a.length).fill(-1), pos = [], nor = [], top = [], ix = [], EDGES = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], c = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) { let on = 0; for (let n = 0; n < 8; n++) { c[n] = G(i + (n & 1), j + (n >> 1 & 1), k + (n >> 2)); if (c[n] > 0.5) on |= 1 << n; } if (!on || on === 255) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [p, q] of EDGES) { if (!((on >> p ^ on >> q) & 1)) continue; const t = (0.5 - c[p]) / (c[q] - c[p]); x += (p & 1) + ((q & 1) - (p & 1)) * t; y += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; z += (p >> 2) + ((q >> 2) - (p >> 2)) * t; n++; } x /= n; y /= n; z /= n;
    const mix = (u, v, w, l) => { let s = 0; for (let m = 0; m < 8; m++) { const A = m & 1, B = m >> 1 & 1, D = m >> 2; s += c[m] * (l === 0 ? (A ? 1 : -1) : A ? u : 1 - u) * (l === 1 ? (B ? 1 : -1) : B ? v : 1 - v) * (l === 2 ? (D ? 1 : -1) : D ? w : 1 - w); } return s; };
    let gx = -mix(x, y, z, 0) / C, gy = -mix(x, y, z, 1) / CY, gz = -mix(x, y, z, 2) / C; const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    let px = X(i) + x * C, py = Y(j) + y * CY, pz = Z(k) + z * C;
    let high = 0; // a surface lies exactly where the water says it is
    if (gy > 0.5) for (const v of V) { if (v.sdf || v.plan(px, pz) > (solid ? 2 * C : 0)) continue; const T = v.top(px, pz), off = T - py; if (Math.abs(off) > CY * 0.9) continue; const e = 0.05, tx = v.flat ? 0 : (v.top(px - e, pz) - v.top(px + e, pz)) / (2 * e), tz = v.flat ? 0 : (v.top(px, pz - e) - v.top(px, pz + e)) / (2 * e), tl = Math.hypot(tx, 1, tz), w = clamp(((gx * tx + gy + gz * tz) / tl - 0.94) / 0.05, 0, 1); if (w > 0) { py += off * w; gx += (tx / tl - gx) * w; gy += (1 / tl - gy) * w; gz += (tz / tl - gz) * w; high = w; break; } }
    ids[(k * nx + i) * ny + j] = pos.length / 3; pos.push(px, py, pz); nor.push(gx, gy, gz); top.push(high); }
  const at = (i, j, k) => ids[(k * nx + i) * ny + j], B = 8, BX = Math.ceil(nx / B), blocks = new Map(), quad = (p, q, r, s, flip) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; if (flip) ix.push(p, r, q, p, s, r); else ix.push(p, q, r, p, r, s); };
  for (let k = 1; k < nz - 1; k++) for (let i = 1; i < nx - 1; i++) for (let j = 1; j < ny - 1; j++) { const here = G(i, j, k) > 0.5;
    if (here !== G(i + 1, j, k) > 0.5) quad(at(i, j - 1, k - 1), at(i, j, k - 1), at(i, j, k), at(i, j - 1, k), !here);
    if (here !== G(i, j + 1, k) > 0.5) { const key = (((((k - 1) / B) | 0) * BX + (((i - 1) / B) | 0)) * ny + j) * 2 + (here ? 1 : 0); let b = blocks.get(key); if (!b) blocks.set(key, b = []); b.push(i, k); }
    if (here !== G(i, j, k + 1) > 0.5) quad(at(i - 1, j - 1, k), at(i, j - 1, k), at(i, j, k), at(i - 1, j, k), !here); }
  // the level ones: a whole block of them that lies flat becomes a fan, with points along a side only where its neighbour has them
  const level = new Set(); for (const [key, b] of blocks) { if (b.length < 2 * B * B) continue; const j = (key >> 1) % ny, q = ((key >> 1) - j) / ny, i0 = (q % BX) * B, k0 = ((q / BX) | 0) * B, one = at(i0, j, k0); let ok = one >= 0; for (let k = k0; ok && k <= k0 + B; k++) for (let i = i0; i <= i0 + B; i++) { const p = at(i, j, k); if (p < 0 || Math.abs(pos[p * 3 + 1] - pos[one * 3 + 1]) > 1e-4 || Math.abs(nor[p * 3 + 1]) < 0.9995) { ok = false; break; } } if (ok) level.add(key); }
  for (const [key, b] of blocks) { const here = key & 1, j = (key >> 1) % ny, q = ((key >> 1) - j) / ny, bi = q % BX, bk = (q / BX) | 0;
    if (!level.has(key)) { for (let n = 0; n < b.length; n += 2) { const i = b[n], k = b[n + 1]; quad(at(i - 1, j, k - 1), at(i - 1, j, k), at(i, j, k), at(i, j, k - 1), !here); } continue; }
    const i0 = bi * B, k0 = bk * B, ring = [], side = (a, c, da, dc, ni, nk) => { const plain = ni >= 0 && nk >= 0 && ni < BX && level.has(((nk * BX + ni) * ny + j) * 2 + here); for (let n = 0; n < B; n += plain ? B : 1) ring.push(at(a + da * n, j, c + dc * n)); };
    side(i0, k0, 0, 1, bi - 1, bk); side(i0, k0 + B, 1, 0, bi, bk + 1); side(i0 + B, k0 + B, 0, -1, bi + 1, bk); side(i0 + B, k0, -1, 0, bi, bk - 1); const m = at(i0 + B / 2, j, k0 + B / 2);
    for (let n = 0; n < ring.length; n++) { const p = ring[n], r = ring[(n + 1) % ring.length]; if (here) ix.push(m, p, r); else ix.push(m, r, p); } }
  // only the points that are used
  const to = new Int32Array(pos.length / 3).fill(-1), P = [], R = [], T = []; for (let q = 0; q < ix.length; q++) { const o = ix[q]; if (to[o] < 0) { to[o] = P.length / 3; P.push(pos[o * 3], pos[o * 3 + 1], pos[o * 3 + 2]); R.push(nor[o * 3], nor[o * 3 + 1], nor[o * 3 + 2]); T.push(top[o]); } ix[q] = to[o]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(R, 3)); g.setAttribute('aTop', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(ix);
  if (V.some((v) => v.flow)) { // which way it runs: the waters' own ways, blended over a metre where they meet
    const run = new Float32Array(P.length / 3 * 2); for (let n = 0; n < run.length / 2; n++) { let w = 0, a = 0, b = 0; const x = P[n * 3], y = P[n * 3 + 1], z = P[n * 3 + 2]; for (const v of V) { const k = clamp(0.5 - outOf(v, x, y, z), 0.001, 1) ** 2, f = v.flow?.(x, z); w += k; if (f) { a += f[0] * k; b += f[1] * k; } } run[n * 2] = a / w; run[n * 2 + 1] = b / w; } g.setAttribute('aRun', new THREE.BufferAttribute(run, 2)); }
  return { geometry: g, cell: C };
}
