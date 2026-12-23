/**
 * Builds public/models/brain-*.bin from the BodyParts3D anatomy meshes.
 *
 * Source: BodyParts3D 4.0, (c) The Database Center for Life Science, licensed
 * under CC Attribution 4.0 International (docs/CREDITS_3D_MODELS.md). The OBJ files are not in the repo: put the FJ*.obj
 * files named below in one folder and run
 *   node scripts/models/build-brain.mjs <folder with FJ*.obj>
 *
 * What it does: turns millimetres into scene units (front = -x, up = +y,
 * left = +z), joins the gyri of the left hemisphere into one surface so their
 * borders shade smoothly, thins the meshes, bakes soft shade into the grooves
 * (one byte per vertex), and packs everything as small whole numbers, gzipped.
 * The right side is the mirror image of the left, so only the left is stored.
 * Browsers keep these files for a year: after a rebuild, raise the number in
 * the file names here and in core/brain-model.ts.
 * File layout: see src/components/models3d/core/brain-file.ts.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { MeshoptSimplifier } from "three/examples/jsm/libs/meshopt_simplifier.module.js";

const src = process.argv[2];
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../public/models");
if (!src) throw new Error("usage: node scripts/models/build-brain.mjs <folder with FJ*.obj>");
await MeshoptSimplifier.ready;

/** Centre of the model in the source (mm), and mm per scene unit. The middle of the head is x = -0.656. */
const MID = -0.656, CY = -80, CZ = 1562, MM = 55;

/** side "L": stored once, mirrored for the right. "mid": one piece on the midline. keep = share of triangles kept in the full file. */
const PARTS = [
  // cortex, one joined surface
  ...[["sfg", 1833], ["mfg", 1787], ["ifg", 1744], ["orbital", 1793], ["precentral", 1800], ["postcentral", 1797], ["spl", 1835], ["supramarginal", 1841], ["angular", 1732], ["stg-front", 1837], ["stg-back", 1839], ["mtg", 1789], ["itg", 1746], ["fusiform", 1783], ["parahippocampal", 1785], ["occipital", 1791], ["cingulate", 1739], ["insula", 1748]].map(([id, f]) => ({ id, files: [f], group: "cortex", side: "L", keep: 0.8 })),
  { id: "white", files: [1758], group: "white", side: "L", keep: 0.3 },
  { id: "capsule", files: [1750], group: "white", side: "L", keep: 0.22 },
  { id: "cerebellum", files: [1781], group: "hind", side: "L", keep: 0.45 },
  { id: "pons", files: [1775], group: "hind", side: "L", keep: 0.35 },
  { id: "medulla", files: [1769], group: "hind", side: "L", keep: 0.4 },
  { id: "midbrain", files: [1770, 1774, 1762, 1779], group: "hind", side: "L", keep: 0.35 },
  { id: "thalamus", files: [1782], group: "deep", side: "L", keep: 1 },
  { id: "hypothalamus", files: [1760, 1780, 1768], group: "deep", side: "L", keep: 0.6 },
  { id: "caudate", files: [1754], group: "deep", side: "L", keep: 0.8 },
  { id: "putamen", files: [1776], group: "deep", side: "L", keep: 0.35 },
  { id: "pallidum", files: [1757], group: "deep", side: "L", keep: 0.3 },
  { id: "amygdala", files: [1753], group: "deep", side: "L", keep: 1 },
  { id: "hippocampus", files: [1759], group: "deep", side: "L", keep: 1 },
  { id: "fornix", files: [1756], group: "deep", side: "L", keep: 0.35 },
  { id: "ventricle", files: [1767], group: "vent", side: "L", keep: 0.2 },
  { id: "ventricle-3", files: [1730], group: "vent", side: "mid", keep: 0.4 },
  { id: "ventricle-4", files: [1731], group: "vent", side: "mid", keep: 0.25 },
  { id: "callosum", files: [1742], group: "deep", side: "mid", keep: 0.25 },
  { id: "pituitary", files: [1796], group: "deep", side: "mid", keep: 0.8 },
  { id: "pineal", files: [1795], group: "deep", side: "mid", keep: 1 },
  { id: "optic", files: [1772, 1773, 1771], group: "deep", side: "L", keep: 0.35 },
  { id: "eye", files: [1317], group: "eye", side: "L", keep: 0.04 },
];

function readObj(n) {
  const p = [], idx = [];
  for (const l of fs.readFileSync(path.join(src, `FJ${n}.obj`), "utf8").split("\n")) {
    if (l.startsWith("v ")) {
      const [, x, y, z] = l.trim().split(/\s+/).map(Number);
      p.push((y - CY) / MM, (z - CZ) / MM, (x - MID) / MM);
    } else if (l.startsWith("f ")) {
      const v = l.trim().split(/\s+/).slice(1).map((s) => parseInt(s, 10) - 1);
      for (let i = 2; i < v.length; i++) idx.push(v[0], v[i - 1], v[i]);
    }
  }
  return { p, idx };
}

/** Joins vertices that sit in the same place, so faces share them. */
function weld(p, idx, tol) {
  const seen = new Map(), map = [], q = [];
  for (let i = 0; i < p.length; i += 3) {
    const k = `${Math.round(p[i] / tol)},${Math.round(p[i + 1] / tol)},${Math.round(p[i + 2] / tol)}`;
    let j = seen.get(k);
    if (j === undefined) { j = q.length / 3; seen.set(k, j); q.push(p[i], p[i + 1], p[i + 2]); }
    map.push(j);
  }
  const f = [];
  for (let t = 0; t < idx.length; t += 3) {
    const a = map[idx[t]], b = map[idx[t + 1]], c = map[idx[t + 2]];
    if (a !== b && b !== c && a !== c) f.push(a, b, c);
  }
  return { p: q, idx: f };
}

const groups = new Map();
for (const part of PARTS) {
  const p = [], idx = [];
  for (const f of part.files) {
    const m = readObj(f), base = p.length / 3;
    for (const v of m.p) p.push(v);
    for (const i of m.idx) idx.push(i + base);
  }
  const key = part.group === "cortex" ? "cortex" : part.id;
  if (!groups.has(key)) groups.set(key, { key, ao: part.group, side: part.side, p: [], parts: [] });
  const g = groups.get(key), base = g.p.length / 3;
  for (const v of p) g.p.push(v);
  g.parts.push({ ...part, idx: idx.map((i) => i + base) });
}

/* ---- soft shade in the grooves: how much of the outside each point can see, on a 1 mm grid */
const VOX = 1 / MM, N = 256;
const cell = (v) => Math.floor(v / VOX) + N / 2;
function occupancy(list) {
  const o = new Uint8Array(N * N * N);
  for (const g of list) for (const part of g.parts) for (let t = 0; t < part.idx.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => part.idx[t + k] * 3);
    const L = Math.max(...[[a, b], [b, c], [a, c]].map(([u, v]) => Math.hypot(g.p[u] - g.p[v], g.p[u + 1] - g.p[v + 1], g.p[u + 2] - g.p[v + 2])));
    const n = Math.max(1, Math.ceil(L / VOX / 0.8));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const u = i / n, v = j / n, w = 1 - u - v;
      const x = cell(g.p[a] * w + g.p[b] * u + g.p[c] * v), y = cell(g.p[a + 1] * w + g.p[b + 1] * u + g.p[c + 1] * v), z = cell(g.p[a + 2] * w + g.p[b + 2] * u + g.p[c + 2] * v);
      o[(x * N + y) * N + z] = 1;
    }
  }
  return o;
}
const DIRS = Array.from({ length: 96 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 96, r = Math.sqrt(1 - y * y), a = i * 2.399963;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});
function normals(p, idx) {
  const n = new Float32Array(p.length);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const k of [a, b, c]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
  }
  return n;
}
function shade(p, n, occ, reach) {
  const ao = new Uint8Array(p.length / 3);
  for (let i = 0; i < ao.length; i++) {
    let open = 0, all = 0;
    for (const d of DIRS) {
      const c = d[0] * n[i * 3] + d[1] * n[i * 3 + 1] + d[2] * n[i * 3 + 2];
      if (c <= 0.05) continue;
      all += c;
      let free = 1;
      for (let s = 3; s <= reach; s++) {
        const x = cell(p[i * 3] + d[0] * s * VOX), y = cell(p[i * 3 + 1] + d[1] * s * VOX), z = cell(p[i * 3 + 2] + d[2] * s * VOX);
        if (occ[(x * N + y) * N + z]) { free = Math.min(1, s / reach) * 0.6; break; }
      }
      open += c * free;
    }
    ao[i] = Math.round((255 * open) / (all || 1));
  }
  return ao;
}

/* ---- packing */
const Q = 8192; // steps per scene unit: 0.007 mm
class Writer {
  constructor() { this.b = []; }
  u(v) { while (v > 127) { this.b.push((v & 127) | 128); v >>>= 7; } this.b.push(v); }
  s(v) { this.u(v < 0 ? -2 * v - 1 : 2 * v); }
}

function build(name, factor) {
  const all = [...groups.values()];
  const byAo = new Map();
  for (const g of all) byAo.set(g.ao, [...(byAo.get(g.ao) ?? []), g]);
  const head = { v: 1, q: Q, meshes: [] };
  const pos = new Writer(), ind = new Writer(), aos = [];
  let tris = 0;
  for (const g of all) {
    // the shade is worked out on the full mesh, then read back at the kept points
    const w0 = weld(g.p, g.parts.flatMap((x) => x.idx), 1e-5);
    // corner -> welded index, part by part
    let at = 0;
    const seen = new Map();
    for (let i = 0; i < w0.p.length; i += 3) seen.set(`${Math.round(w0.p[i] / 1e-5)},${Math.round(w0.p[i + 1] / 1e-5)},${Math.round(w0.p[i + 2] / 1e-5)}`, i / 3);
    const find = (i) => seen.get(`${Math.round(g.p[i * 3] / 1e-5)},${Math.round(g.p[i * 3 + 1] / 1e-5)},${Math.round(g.p[i * 3 + 2] / 1e-5)}`);
    const P = new Float32Array(w0.p);
    const n = normals(P, w0.idx);
    g.occ ??= occupancy(byAo.get(g.ao));
    const ao = shade(P, n, g.occ, g.ao === "cortex" || g.ao === "white" ? 14 : 9);
    const parts = g.parts.map((part) => {
      let idx = new Uint32Array(part.idx.map(find));
      const f = [];
      for (let t = 0; t < idx.length; t += 3) if (idx[t] !== idx[t + 1] && idx[t + 1] !== idx[t + 2] && idx[t] !== idx[t + 2]) f.push(idx[t], idx[t + 1], idx[t + 2]);
      idx = new Uint32Array(f);
      const want = Math.floor((idx.length * Math.min(1, part.keep * factor)) / 3) * 3;
      // borders are locked so neighbouring gyri never pull apart
      const flags = g.key === "cortex" ? ["LockBorder"] : [];
      if (want < idx.length) [idx] = MeshoptSimplifier.simplify(idx, P, 3, want, 0.05, flags);
      return { id: part.id, idx };
    });
    // renumber in order of first use: small steps pack well
    const re = new Map(), order = [];
    for (const x of parts) for (const i of x.idx) if (!re.has(i)) { re.set(i, order.length); order.push(i); }
    let l = [0, 0, 0];
    for (const i of order) for (let k = 0; k < 3; k++) { const v = Math.round(P[i * 3 + k] * Q); pos.s(v - l[k]); l[k] = v; }
    for (const i of order) aos.push(ao[i]);
    let hi = 0;
    const meta = { id: g.key, side: g.side, verts: order.length, parts: [] };
    for (const x of parts) {
      for (const i of x.idx) { const v = re.get(i); ind.u(hi - v); if (v === hi) hi++; }
      meta.parts.push([x.id, x.idx.length]);
      tris += x.idx.length / 3;
      at += x.idx.length;
    }
    meta.indices = at;
    head.meshes.push(meta);
  }
  head.pos = pos.b.length; head.ind = ind.b.length;
  const h = Buffer.from(JSON.stringify(head));
  const len = Buffer.alloc(4); len.writeUInt32LE(h.length);
  const raw = Buffer.concat([len, h, Buffer.from(pos.b), Buffer.from(ind.b), Buffer.from(aos)]);
  const gz = zlib.gzipSync(raw, { level: 9 });
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, name), gz);
  console.log(name, "stored triangles", tris, "verts", aos.length, "KB", (gz.length / 1024).toFixed(0));
  for (const m of head.meshes) console.log("  ", m.id, m.side, m.verts, m.indices / 3);
}
build("brain-full-1.bin", 1);
build("brain-light-1.bin", 0.4);
