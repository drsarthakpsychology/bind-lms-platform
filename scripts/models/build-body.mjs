/**
 * Builds public/models/body-1.bin: the clear body of the nervous system scene.
 * Our own shape, made from smooth joined volumes in the scene's coordinates
 * (src/components/study/scenes/nervous-system-data.ts). Same file format as
 * the brain (src/components/models3d/core/brain-file.ts).
 *   node scripts/models/build-body.mjs
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
/** A blob: middle and half sizes. */
const blob = (c, r) => (x, y, z) => {
  const a = [(x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]];
  const k0 = len(...a), k1 = len(a[0] / r[0], a[1] / r[1], a[2] / r[2]);
  return k1 ? (k0 * (k0 - 1)) / k1 : -Math.min(...r);
};
/** A limb from a to b, thicker at one end. */
const limb = (a, b, ra, rb) => (x, y, z) => {
  const d = b.map((v, i) => v - a[i]), p = [x - a[0], y - a[1], z - a[2]];
  const t = Math.max(0, Math.min(1, (p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)));
  return len(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t) - (ra + (rb - ra) * t);
};
const sides = [1, -1];
const PARTS = [
  [blob([0, 1.67, -0.01], [0.235, 0.27, 0.265]), 0.05],
  [blob([0, 1.47, 0.07], [0.15, 0.13, 0.15]), 0.08],
  [limb([0, 1.42, -0.04], [0, 1.14, -0.05], 0.105, 0.12), 0.06],
  [blob([0, 0.86, -0.01], [0.42, 0.34, 0.235]), 0.12],
  [blob([0, 0.42, 0.0], [0.33, 0.4, 0.2]), 0.12],
  [blob([0, 0.02, -0.01], [0.37, 0.25, 0.225]), 0.12],
  ...sides.flatMap((s) => [
    [limb([s * 0.1, 1.14, -0.03], [s * 0.47, 1.05, -0.01], 0.09, 0.105), 0.1],
    [limb([s * 0.5, 1.04, 0], [s * 0.66, 0.48, 0.03], 0.105, 0.075), 0.07],
    [limb([s * 0.66, 0.48, 0.03], [s * 0.76, -0.04, 0.1], 0.078, 0.047), 0.03],
    [blob([s * 0.785, -0.15, 0.115], [0.045, 0.095, 0.06]), 0.04],
    [limb([s * 0.79, -0.18, 0.12], [s * 0.8, -0.29, 0.14], 0.035, 0.022), 0.03],
    [limb([s * 0.755, -0.09, 0.14], [s * 0.735, -0.19, 0.19], 0.024, 0.018), 0.02],
    [limb([s * 0.2, -0.08, 0], [s * 0.23, -0.95, 0.03], 0.175, 0.1), 0.09],
    [limb([s * 0.23, -0.95, 0.03], [s * 0.245, -1.3, -0.02], 0.098, 0.1), 0.05],
    [limb([s * 0.245, -1.3, -0.02], [s * 0.25, -1.8, -0.01], 0.1, 0.058), 0.05],
    [limb([s * 0.25, -1.87, -0.02], [s * 0.275, -1.9, 0.2], 0.06, 0.045), 0.05],
  ]),
];
function field(x, y, z) {
  let d = 9;
  for (const [f, k] of PARTS) {
    const e = f(x, y, z);
    const h = Math.max(k - Math.abs(d - e), 0) / k;
    d = Math.min(d, e) - (h * h * k) / 4;
  }
  return d;
}

/* one point in every cell the surface crosses, joined into squares */
const STEP = 0.026, LO = [-0.95, -2.02, -0.42], N = [74, 156, 34];
const at = (i, a) => LO[a] + i * STEP;
const id = (i, j, k) => (i * N[1] + j) * N[2] + k;
const v = new Float32Array(N[0] * N[1] * N[2]);
for (let i = 0; i < N[0]; i++) for (let j = 0; j < N[1]; j++) for (let k = 0; k < N[2]; k++) v[id(i, j, k)] = field(at(i, 0), at(j, 1), at(k, 2));
const cell = new Map(), pos = [], idx = [];
for (let i = 0; i < N[0] - 1; i++) for (let j = 0; j < N[1] - 1; j++) for (let k = 0; k < N[2] - 1; k++) {
  const c = [];
  for (let n = 0; n < 8; n++) c.push(v[id(i + (n & 1), j + ((n >> 1) & 1), k + ((n >> 2) & 1))]);
  if (c.every((x) => x > 0) || c.every((x) => x <= 0)) continue;
  const s = [0, 0, 0];
  let n = 0;
  for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) {
    const b = a | bit;
    if (b === a || c[a] > 0 === c[b] > 0) continue;
    const t = c[a] / (c[a] - c[b]);
    for (let q = 0; q < 3; q++) s[q] += ((a >> q) & 1) + (((b >> q) & 1) - ((a >> q) & 1)) * t;
    n++;
  }
  cell.set(id(i, j, k), pos.length / 3);
  pos.push(at(i + s[0] / n, 0), at(j + s[1] / n, 1), at(k + s[2] / n, 2));
}
const E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
for (let i = 1; i < N[0] - 1; i++) for (let j = 1; j < N[1] - 1; j++) for (let k = 1; k < N[2] - 1; k++) for (let a = 0; a < 3; a++) {
  const p = v[id(i, j, k)], q = v[id(i + E[a][0], j + E[a][1], k + E[a][2])];
  if (p > 0 === q > 0) continue;
  const b = E[(a + 1) % 3], c = E[(a + 2) % 3];
  const w = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => cell.get(id(i - b[0] * x - c[0] * y, j - b[1] * x - c[1] * y, k - b[2] * x - c[2] * y)));
  if (w.some((x) => x === undefined)) continue;
  if (p <= 0) idx.push(w[0], w[1], w[2], w[0], w[2], w[3]);
  else idx.push(w[0], w[2], w[1], w[0], w[3], w[2]);
}

/* pack, as in build-brain.mjs */
const Q = 4096, P = [], I = [];
const u = (o, x) => { while (x > 127) { o.push((x & 127) | 128); x >>>= 7; } o.push(x); };
const re = new Map(), order = [];
for (const i of idx) if (!re.has(i)) { re.set(i, order.length); order.push(i); }
const last = [0, 0, 0];
for (const i of order) for (let q = 0; q < 3; q++) { const x = Math.round(pos[i * 3 + q] * Q), d = x - last[q]; last[q] = x; u(P, d < 0 ? -2 * d - 1 : 2 * d); }
let hi = 0;
for (const i of idx) { const x = re.get(i); u(I, hi - x); if (x === hi) hi++; }
const head = Buffer.from(JSON.stringify({ v: 1, q: Q, pos: P.length, ind: I.length, meshes: [{ id: "body", side: "mid", verts: order.length, parts: [["body", idx.length]] }] }));
const n = Buffer.alloc(4);
n.writeUInt32LE(head.length);
const gz = zlib.gzipSync(Buffer.concat([n, head, Buffer.from(P), Buffer.from(I), Buffer.alloc(order.length, 255)]), { level: 9 });
fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../../public/models/body-1.bin"), gz);
console.log("body triangles", idx.length / 3, "KB", Math.round(gz.length / 1024));
