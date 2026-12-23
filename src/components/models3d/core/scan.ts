/**
 * Scan pictures cut from the 3D brain itself: every part is a closed solid,
 * so a slice is worked out exactly, line by line, and shaded like a T1 MRI.
 * Plain numbers in, plain pixels out: works on devices without 3D too.
 */
import { REGION_COLOR, type RegionId } from "./brain-info";
import type { BrainData } from "./brain-model";

export type ScanPlane = "axial" | "coronal" | "sagittal";
export type Scan = { w: number; h: number; px: Uint8ClampedArray<ArrayBuffer>; counts: Map<string, number> };

/** Which part of the explorer a piece belongs to, for colours and for naming what is on the slice. */
const PART: Record<string, RegionId | "ventricle" | null> = {
  sfg: "frontal", "sfg-back": "frontal", mfg: "frontal", "mfg-back": "frontal", ifg: "frontal", "ifg-front": "frontal", orbital: "frontal", precentral: "motor",
  postcentral: "parietal", spl: "parietal", supramarginal: "parietal", angular: "parietal",
  "stg-front": "temporal", "stg-mid": "temporal", "stg-back": "temporal", mtg: "temporal", itg: "temporal", fusiform: "temporal", parahippocampal: "temporal", occipital: "occipital",
  cingulate: null, insula: null, white: null, capsule: null, cerebellum: "cerebellum", pons: "brainstem", medulla: "brainstem", midbrain: "brainstem", thalamus: "thalamus", hypothalamus: "hypothalamus", caudate: "basal-ganglia", putamen: "basal-ganglia", pallidum: "basal-ganglia",
  amygdala: "amygdala", hippocampus: "hippocampus", fornix: null, callosum: "corpus-callosum", pituitary: null, pineal: null, ventricle: "ventricle", "ventricle-3": "ventricle", "ventricle-4": "ventricle",
};
/** T1 grey levels, and the order the parts are laid down (later covers earlier). */
const LAYER: [RegExp, number, number][] = [
  [/^(white|capsule)$/, 206, 1],
  [/^(cerebellum)$/, 132, 2],
  [/^(pons|medulla|midbrain)$/, 178, 3],
  [/^(callosum|fornix)$/, 218, 4],
  [/^(caudate|putamen|thalamus|amygdala|hippocampus|hypothalamus|pituitary|pineal)$/, 138, 5],
  [/^(pallidum)$/, 168, 6],
  [/^ventricle/, 34, 7],
];
const toneOf = (id: string): [number, number] => {
  for (const [re, g, o] of LAYER) if (re.test(id)) return [g, o];
  return [124, 0];
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** `ext`: the picture's edges [left, right] and [bottom, top]; `head`: middle and half sizes of the skull, front = +a; without it only the brain is drawn, on clear ground. */
export function scan(data: BrainData, plane: ScanPlane, u: number, w: number, tint: boolean, ext: { s: [number, number]; t: [number, number] }, head: { c: [number, number, number]; r: [number, number, number] } | null, colors: Record<string, string> = REGION_COLOR): Scan {
  const h = Math.round((w * (ext.t[1] - ext.t[0])) / (ext.s[1] - ext.s[0]));
  const px = new Uint8ClampedArray(w * h * 4);
  const counts = new Map<string, number>();
  const S = (s: number) => ((s - ext.s[0]) / (ext.s[1] - ext.s[0])) * w - 0.5;
  const Tn = (t: number) => ((ext.t[1] - t) / (ext.t[1] - ext.t[0])) * h - 0.5;
  // scene axis that is cut, and where the other two go on the picture
  const cut = plane === "axial" ? 1 : plane === "coronal" ? 0 : 2;
  const at = plane === "coronal" ? -u : u;
  /* head: scalp, skull, then the fluid round the brain */
  const grain = (i: number, j: number) => ((Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1) * 5;
  if (head) {
  const [ha, hy, hz] = head.r;
  const off = plane === "axial" ? (u - head.c[1]) / hy : plane === "coronal" ? (u - head.c[0]) / ha : (u - head.c[2]) / hz;
  const [rs, rt] = plane === "axial" ? [hz, ha] : plane === "coronal" ? [hz, hy] : [ha, hy];
  const [cs, ct] = plane === "axial" ? [head.c[2], head.c[0]] : plane === "coronal" ? [head.c[2], head.c[1]] : [-head.c[0], head.c[1]];
  for (let j = 0; j < h; j++) {
    const t = ext.t[1] - ((j + 0.5) / h) * (ext.t[1] - ext.t[0]);
    for (let i = 0; i < w; i++) {
      const s = ext.s[0] + ((i + 0.5) / w) * (ext.s[1] - ext.s[0]);
      const m = Math.sqrt(((s - cs) / rs) ** 2 + ((t - ct) / rt) ** 2 + off * off);
      let g = 6;
      if (m < 1) g = m > 0.965 ? 208 : m > 0.925 ? 26 : 42;
      // face and neck below the brain are left plain: this is a model of the brain, not of the face
      if (plane !== "axial" && t < -0.95 && m > 0.6 && m < 1) g = 58;
      const k = (j * w + i) * 4;
      px[k] = px[k + 1] = px[k + 2] = g + grain(i, j);
      px[k + 3] = 255;
    }
  }
  }
  const pieces = data.pieces.filter((p) => p.id !== "eye" && p.id !== "optic").map((p) => ({ p, tone: toneOf(p.id) })).sort((a, b) => a.tone[1] - b.tone[1]);
  for (const { p, tone } of pieces) {
    const pos = p.geo.position, ix = p.geo.index;
    const rows: number[][] = [];
    let any = false;
    for (let n = 0; n < ix.length; n += 3) {
      const v = [ix[n] * 3, ix[n + 1] * 3, ix[n + 2] * 3];
      const d = v.map((q) => pos[q + cut] - at);
      if ((d[0] > 0 && d[1] > 0 && d[2] > 0) || (d[0] <= 0 && d[1] <= 0 && d[2] <= 0)) continue;
      const pts: [number, number][] = [];
      for (let e = 0; e < 3; e++) {
        const a = e, b = (e + 1) % 3;
        if (d[a] > 0 === d[b] > 0) continue;
        const f = d[a] / (d[a] - d[b]);
        const c = [0, 1, 2].map((k) => pos[v[a] + k] + (pos[v[b] + k] - pos[v[a] + k]) * f);
        pts.push(plane === "axial" ? [S(c[2]), Tn(-c[0])] : plane === "coronal" ? [S(c[2]), Tn(c[1])] : [S(c[0]), Tn(c[1])]);
      }
      if (pts.length < 2) continue;
      any = true;
      const [[x0, y0], [x1, y1]] = pts[0][1] <= pts[1][1] ? pts : [pts[1], pts[0]];
      for (let y = Math.max(0, Math.ceil(y0)); y < Math.min(h, y1); y++) (rows[y] ??= []).push(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0));
    }
    if (!any) continue;
    let part = PART[p.id];
    if (p.side === "L" && p.id === "ifg") part = "broca";
    if (p.side === "L" && p.id === "stg-back") part = "wernicke";
    const c = tint && part && part !== "ventricle" ? rgb(colors[part] ?? REGION_COLOR[part]) : null;
    let n = 0;
    rows.forEach((r, y) => {
      r.sort((a, b) => a - b);
      for (let k = 0; k + 1 < r.length; k += 2)
        for (let x = Math.max(0, Math.ceil(r[k])); x <= Math.min(w - 1, r[k + 1]); x++) {
          const q = (y * w + x) * 4;
          // the cerebellum's pale core and dark leaf-like folds
          const g = tone[0] + grain(x, y);
          for (let z = 0; z < 3; z++) px[q + z] = c ? g * 0.4 + c[z] * 0.6 : g;
          px[q + 3] = 255;
          n++;
        }
    });
    if (part) counts.set(part, (counts.get(part) ?? 0) + n);
  }
  return { w, h, px, counts };
}
