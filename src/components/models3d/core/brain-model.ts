/**
 * The one brain. Real anatomy (BodyParts3D meshes), the same for every page:
 * pages only choose which parts are in play, which one is picked and from
 * where to look. Scene units: front = -x, up = +y, left = +z; 1 unit = 55 mm.
 */
import * as THREE from "three";
import { gunzip, readBrain, type BrainMesh } from "./brain-file";
import { BRAIN_VIEWS, REGION_COLOR, isInside, type BrainViewId, type RegionId } from "./brain-info";
import { scan, type ScanPlane } from "./scan";
import type { BrainLook, Tract, Vec } from "./states";
import { type Mark, type Model, type Name, type Viewer } from "./viewer";

export type Side = "L" | "R" | "mid";
export type { BrainLook, BrainViewId, RegionId, Tract };

/* ---------------------------------------------------------------- loading */

/** The smallest shapes: one surface patch that never splits further. */
type Piece = { id: string; mesh: string; side: Side; geo: { position: Float32Array; normal: Float32Array; color: Float32Array; index: Uint32Array }; centre: THREE.Vector3 };
export type BrainData = { pieces: Piece[]; light: boolean };

/** Smooth directions for a joined surface. */
function normalsOf(p: Float32Array, parts: Uint32Array[]) {
  const n = new Float32Array(p.length);
  for (const idx of parts)
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
      const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b, c]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; }
    }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
  }
  return n;
}

/** Cuts a gyrus in two where a named area ends inside it (x = front to back, front is -x). */
const CUTS: Record<string, { to: string; side: (x: number, y: number) => number }[]> = {
  // Broca's area is the back part of the inferior frontal gyrus. The front tip is not, and
  // the tongue that runs up beside the motor strip belongs to the planning strip above
  ifg: [
    { to: "ifg-front", side: (x, y) => -0.98 - x + (y + 0.1) * 0.25 },
    { to: "mfg-back", side: (x, y) => y - 0.38 - (x + 1) * 0.16 },
  ],
  // the strip just in front of the motor strip plans movement; ahead of it is the prefrontal cortex
  sfg: [{ to: "sfg-back", side: (x) => x + 0.42 }],
  mfg: [{ to: "mfg-back", side: (x, y) => x + 0.42 + (0.6 - y) * 0.35 }],
  // Wernicke's area is the back third of the upper temporal gyrus; ahead of it lies the hearing area
  "stg-back": [{ to: "stg-mid", side: (x) => 0.3 - x }],
};

/** Splits triangles along the cut, so the border is a clean line. Adds the new points to the mesh. */
function cutPart(m: BrainMesh, index: Uint32Array, side: (x: number, y: number) => number) {
  const pos = Array.from(m.positions), shade = Array.from(m.shade);
  const made = new Map<string, number>();
  const at = (i: number) => side(pos[i * 3], pos[i * 3 + 1]);
  const mid = (a: number, b: number) => {
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    let v = made.get(key);
    if (v === undefined) {
      const t = at(a) / (at(a) - at(b));
      v = shade.length;
      for (let k = 0; k < 3; k++) pos.push(pos[a * 3 + k] + (pos[b * 3 + k] - pos[a * 3 + k]) * t);
      shade.push(shade[a] + (shade[b] - shade[a]) * t);
      made.set(key, v);
    }
    return v;
  };
  const near: number[] = [], far: number[] = [];
  for (let t = 0; t < index.length; t += 3) {
    let v = [index[t], index[t + 1], index[t + 2]];
    const s = v.map((i) => at(i) > 0);
    const n = s.filter(Boolean).length;
    if (n === 0 || n === 3) { (n ? far : near).push(...v); continue; }
    // turn it so the corner that is alone comes first
    const lone = s.findIndex((x) => x === (n === 1));
    v = [v[lone], v[(lone + 1) % 3], v[(lone + 2) % 3]];
    const ab = mid(v[0], v[1]), ac = mid(v[0], v[2]);
    const [one, two] = n === 1 ? [far, near] : [near, far];
    one.push(v[0], ab, ac);
    two.push(ab, v[1], v[2], ab, v[2], ac);
  }
  m.positions = new Float32Array(pos);
  m.shade = new Uint8Array(shade);
  return { near: new Uint32Array(near), far: new Uint32Array(far) };
}

function unpack(meshes: BrainMesh[], light: boolean): BrainData {
  const pieces: Piece[] = [];
  for (const m of meshes) {
    const parts = m.parts.flatMap(({ id, index }) => {
      const out: { id: string; index: Uint32Array }[] = [];
      let rest = index as Uint32Array;
      for (const cut of CUTS[id] ?? []) {
        const { near, far } = cutPart(m, rest, cut.side);
        out.push({ id: cut.to, index: far });
        rest = near;
      }
      return [{ id, index: rest }, ...out];
    });
    const normal = normalsOf(m.positions, parts.map((p) => p.index));
    const color = new Float32Array(m.positions.length);
    for (let i = 0; i < m.shade.length; i++) {
      const s = 0.34 + 0.66 * Math.min(1, Math.pow(m.shade[i] / 235, 0.9));
      color[i * 3] = s; color[i * 3 + 1] = s; color[i * 3 + 2] = s;
    }
    const sides: Side[] = m.side === "mid" ? ["mid"] : ["L", "R"];
    for (const side of sides) {
      let position = m.positions, nn = normal;
      if (side === "R") {
        position = m.positions.slice();
        nn = normal.slice();
        for (let i = 2; i < position.length; i += 3) { position[i] = -position[i]; nn[i] = -nn[i]; }
      }
      for (const p of parts) {
        let index = p.index;
        if (side === "R") {
          index = p.index.slice();
          for (let t = 0; t < index.length; t += 3) { const x = index[t + 1]; index[t + 1] = index[t + 2]; index[t + 2] = x; }
        }
        const c = new THREE.Vector3();
        for (const i of index) c.add(new THREE.Vector3(position[i * 3], position[i * 3 + 1], position[i * 3 + 2]));
        pieces.push({ id: p.id, mesh: m.id, side, geo: { position, normal: nn, color, index }, centre: c.divideScalar(Math.max(1, index.length)) });
      }
    }
  }
  return { pieces, light };
}

/** Loads any packed shape (the clear body) as ready pieces. */
export async function loadShape(url: string): Promise<BrainData> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`model ${r.status}`);
  return unpack(readBrain(await gunzip(new Uint8Array(await r.arrayBuffer()))), true);
}

const cache = new Map<string, Promise<BrainData>>();
/** Loads the brain once per page; `bytes` lets the app hand over its own copy. */
export function loadBrain(light: boolean, bytes?: () => Promise<ArrayBuffer>): Promise<BrainData> {
  const url = `/models/brain-${light ? "light" : "full"}-1.bin`;
  let p = cache.get(url);
  if (!p) {
    p = (bytes ? bytes() : fetch(url).then((r) => { if (!r.ok) throw new Error(`model ${r.status}`); return r.arrayBuffer(); }))
      .then((b) => gunzip(new Uint8Array(b)))
      .then((b) => unpack(readBrain(b), light));
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p;
}

/* ------------------------------------------------------------- what is what */

const CORTEX_PIECES = ["sfg", "sfg-back", "mfg", "mfg-back", "ifg", "ifg-front", "orbital", "precentral", "postcentral", "spl", "supramarginal", "angular", "stg-front", "stg-mid", "stg-back", "mtg", "itg", "fusiform", "parahippocampal", "occipital", "cingulate", "insula"];
const HIND = ["cerebellum", "pons", "medulla", "midbrain"];

/** Which pieces make up each part. `left` parts live in the left half only. */
export const REGION_PIECES: Record<RegionId, { pieces: string[]; left?: boolean }> = {
  frontal: { pieces: ["sfg", "sfg-back", "mfg", "mfg-back", "ifg", "ifg-front", "orbital"] },
  prefrontal: { pieces: ["sfg", "mfg", "orbital", "ifg-front"] },
  motor: { pieces: ["precentral"] },
  sensory: { pieces: ["postcentral"] },
  parietal: { pieces: ["postcentral", "spl", "supramarginal", "angular"] },
  occipital: { pieces: ["occipital"] },
  temporal: { pieces: ["stg-front", "stg-mid", "stg-back", "mtg", "itg", "fusiform", "parahippocampal"] },
  broca: { pieces: ["ifg"], left: true },
  wernicke: { pieces: ["stg-back"], left: true },
  cingulate: { pieces: ["cingulate"] },
  insula: { pieces: ["insula"] },
  cerebellum: { pieces: ["cerebellum"] },
  brainstem: { pieces: ["midbrain", "pons", "medulla"] },
  midbrain: { pieces: ["midbrain"] },
  pons: { pieces: ["pons"] },
  medulla: { pieces: ["medulla"] },
  thalamus: { pieces: ["thalamus"] },
  hypothalamus: { pieces: ["hypothalamus"] },
  amygdala: { pieces: ["amygdala"] },
  hippocampus: { pieces: ["hippocampus"] },
  "basal-ganglia": { pieces: ["caudate", "putamen", "pallidum"] },
  accumbens: { pieces: ["accumbens"] },
  vta: { pieces: ["vta"] },
  nigra: { pieces: ["nigra"] },
  "corpus-callosum": { pieces: ["callosum"] },
  pituitary: { pieces: ["pituitary"] },
  pineal: { pieces: ["pineal"] },
  ventricles: { pieces: ["ventricle", "ventricle-3", "ventricle-4"] },
};
export const isRegion = (id: string): id is RegionId => id in REGION_PIECES;

/** Small parts the source has no shape for, placed by known anatomy: [middle, half sizes], left side. */
const ADDED: { id: string; c: Vec; r: Vec }[] = [
  // where the head of the caudate meets the putamen, below the front of the internal capsule
  { id: "accumbens", c: [-0.66, -0.2, 0.17], r: [0.09, 0.065, 0.075] },
  // midline floor of the midbrain, with the black strip of the substantia nigra to its side
  { id: "vta", c: [-0.13, -0.41, 0.055], r: [0.05, 0.04, 0.035] },
  { id: "nigra", c: [-0.09, -0.42, 0.17], r: [0.1, 0.035, 0.075] },
];

/* --------------------------------------------------------------- materials */

/** Colours of the whole, unpicked brain. */
export const TISSUE = { cortex: "#efd3c6", hind: "#ecc9b4", deep: "#e7b9a6", white: "#f6efe3", vent: "#a9cdea", eye: "#fbfbfb" };

type Glass = THREE.ShaderMaterial;
/** Clear glass that shows its edges: strong where the surface turns away from the eye. */
export function glass(color: string): Glass {
  return new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, o: { value: 0 } },
    vertexShader: "varying vec3 n; varying vec3 v; attribute vec3 color; varying float s; void main(){ n = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.0); v = normalize(-p.xyz); s = color.r; gl_Position = projectionMatrix*p; }",
    fragmentShader: "uniform vec3 c; uniform float o; varying vec3 n; varying vec3 v; varying float s; void main(){ float e = 1.0 - abs(dot(normalize(n), normalize(v))); float a = 0.035 + 0.5*pow(e, 2.2) + 0.10*(1.0-s); gl_FragColor = vec4(c, a*o);\n#include <colorspace_fragment>\n}",
    transparent: true,
    depthWrite: false,
    vertexColors: false,
  });
}

/* ------------------------------------------------------------------ model */



type Item = { piece: Piece | null; id: string; side: Side; mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; ghost: THREE.Mesh | null; veil: THREE.Mesh | null; gmat: Glass | null; color: THREE.Color; alpha: number; glow: number; to: { color: THREE.Color; alpha: number; ghost: number; glow: number }; ghostNow: number };

export class BrainModel implements Model<BrainLook> {
  readonly group = new THREE.Group();
  private items: Item[] = [];
  private look: BrainLook = { focus: [], pick: null, view: "side" };
  private first = true;
  private veilMat = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });

  constructor(private viewer: Viewer, private data: BrainData) {
    viewer.fit = 1.14;
    const dark = new THREE.Color(viewer.colors.bg).getHSL({ h: 0, s: 0, l: 0 }).l < 0.35;
    viewer.root.add(this.group);
    const add = (id: string, side: Side, geometry: THREE.BufferGeometry, piece: Piece | null, base: string, canGhost: boolean) => {
      const mat = new THREE.MeshStandardMaterial({ color: base, vertexColors: true, roughness: canGhost ? 0.4 : 0.46, metalness: 0 });
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.userData.piece = id;
      let ghost: THREE.Mesh | null = null, veil: THREE.Mesh | null = null, gmat: Glass | null = null;
      if (canGhost) {
        gmat = glass(dark ? "#e3cfc4" : "#8f7468");
        ghost = new THREE.Mesh(geometry, gmat);
        ghost.renderOrder = 5;
        ghost.userData.ghost = true;
        ghost.visible = false;
        // first only the depth, so the glass shows its nearest skin and not every fold behind it
        veil = new THREE.Mesh(geometry, this.veilMat);
        veil.renderOrder = 4;
        veil.userData.ghost = true;
        veil.visible = false;
      }
      const parent = this.group;
      parent.add(mesh);
      if (ghost && veil) parent.add(ghost, veil);
      const color = new THREE.Color(base);
      mat.onBeforeCompile = (sh) => {
        // where a cut opens a part, its inside shows as one flat, solid colour
        sh.fragmentShader = sh.fragmentShader.replace("#include <colorspace_fragment>", "if (!gl_FrontFacing) gl_FragColor.rgb = diffuse;\n#include <colorspace_fragment>");
      };
      this.items.push({ piece, id, side, mesh, mat, ghost, veil, gmat, color: color.clone(), alpha: 1, glow: 0, ghostNow: 0, to: { color, alpha: 1, ghost: 0, glow: 0 } });
    };
    const attrs = new Map<Float32Array, THREE.BufferAttribute>();
    const attr = (a: Float32Array) => {
      if (!attrs.has(a)) attrs.set(a, new THREE.BufferAttribute(a, 3));
      return attrs.get(a)!;
    };
    for (const p of data.pieces) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", attr(p.geo.position));
      g.setAttribute("normal", attr(p.geo.normal));
      g.setAttribute("color", attr(p.geo.color));
      g.setIndex(new THREE.BufferAttribute(p.geo.index, 1));
      add(p.id, p.side, g, p, this.base(p.id), p.mesh === "cortex" || HIND.includes(p.id));
    }
    for (const a of ADDED)
      for (const side of ["L", "R"] as const) {
        const g = new THREE.SphereGeometry(1, 20, 14);
        g.scale(...a.r);
        g.translate(a.c[0], a.c[1], a.c[2] * (side === "L" ? 1 : -1));
        g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
        add(a.id, side, g, null, a.id === "nigra" ? "#3b3436" : TISSUE.deep, false);
      }
    viewer.pickables = [this.group];
  }

  private base(piece: string) {
    if (CORTEX_PIECES.includes(piece)) return TISSUE.cortex;
    if (HIND.includes(piece)) return TISSUE.hind;
    if (piece === "white" || piece === "capsule" || piece === "callosum" || piece === "optic" || piece === "fornix") return TISSUE.white;
    if (piece.startsWith("ventricle")) return TISSUE.vent;
    if (piece === "eye") return TISSUE.eye;
    if (piece === "nigra") return "#3b3436";
    return TISSUE.deep;
  }

  /** The part a piece stands for right now: the smallest one in play that holds it. */
  private owner(it: Item, list: RegionId[]): RegionId | null {
    let best: RegionId | null = null;
    for (const r of list) {
      const def = REGION_PIECES[r];
      if (!def.pieces.includes(it.id) || (def.left && it.side === "R")) continue;
      if (!best || def.pieces.length < REGION_PIECES[best].pieces.length) best = r;
    }
    return best;
  }

  show(look: BrainLook, fly = true) {
    const prev = this.look;
    this.look = look;
    const { focus, pick, view } = look;
    const half = view === "middle";
    const clear = look.clear || view === "inside" || view === "paths";
    const list = pick && !focus.includes(pick) ? [...focus, pick] : focus;
    const cutting = !!look.cut || view === "cut";
    this.setCut(look.cut ?? (view === "cut" ? { plane: "coronal", at: 0.05 } : null));
    this.setHead();
    const deepPlay = new Set(list.filter(isInside).flatMap((r) => REGION_PIECES[r].pieces));
    for (const it of this.items) {
      const cortex = CORTEX_PIECES.includes(it.id);
      const hind = HIND.includes(it.id);
      const picked = !!pick && REGION_PIECES[pick].pieces.includes(it.id) && !(REGION_PIECES[pick].left && it.side === "R");
      const own = picked ? pick : this.owner(it, list);
      let color = this.base(it.id);
      if (own) {
        color = look.hurt && picked ? "#8a7f7f" : picked && !look.ownColor ? this.viewer.colors.brand : REGION_COLOR[own];
      }
      it.to.color.set(color);
      it.to.glow = picked && look.ownColor ? (look.hurt ? 0.3 : 0.16) : 0;
      // a newly picked part lights up for a moment, so the tap is answered at once
      if (picked && prev.pick !== pick && !this.first && !this.viewer.still) it.glow = 0.75;
      let solid = true, ghost = false;
      const inner = !cortex && !hind;
      if (cortex) {
        // the surface: solid from outside; glass when looking in, except a picked outer part
        if (clear) { ghost = !(picked && it.side !== "R"); solid = !ghost; }
        if (half && it.side === "L") { solid = false; ghost = false; }
      } else if ((it.id === "white" || it.id === "capsule")) {
        solid = !clear && !(half && it.side === "L");
        // cut in half, the white core would hide the deep parts of the right side
        if (half) solid = false;
      } else if (hind) {
        const stemPlay = list.some((r) => (r === "nigra" || r === "vta")) || look.clear;
        if (clear && !picked && (it.id !== "cerebellum" || !own) && (stemPlay || !own)) { ghost = true; solid = false; }
        if (half && it.side === "L" && !picked) solid = false;
      } else if (inner) {
        const wanted = deepPlay.has(it.id) || picked;
        solid = (clear || half) && (wanted || ["callosum"].includes(it.id) && half || (half && ["thalamus", "hypothalamus", "fornix", "pituitary", "pineal"].includes(it.id)));
        if (half && it.side === "L" && !["callosum"].includes(it.id)) solid = wanted && !["optic", "eye"].includes(it.id) && it.id !== "ventricle";
        if (it.id === "eye" || it.id === "optic") solid = !!look.eyes;
      }
      if (cutting) { solid = it.id !== "eye" && it.id !== "optic"; ghost = false; }
      // a picked deep part shows through the deep parts lying over it
      const dim = solid && inner && clear && !picked && ((!!pick && isInside(pick)) || !!look.tracts);
      it.to.alpha = solid ? (dim ? 0.26 : 1) : 0;
      it.to.ghost = ghost ? 1 : 0;
      it.mesh.userData.pick = solid && (own ?? (look.tapAll ? this.owner(it, Object.keys(REGION_PIECES) as RegionId[]) : null));
    }
    if (fly && (this.first || prev.view !== view)) this.viewer.go(BRAIN_VIEWS[view], this.first ? 0 : 900);
    this.setMarks();
    this.setTracts();
    this.setTrip();
    if (this.first || this.viewer.still) this.step(10);
    this.first = false;
    this.viewer.tick((dt) => this.step(dt));
  }

  private planes: THREE.Plane[] = [];
  private frame: THREE.Object3D | null = null;
  private cutAxis = "";
  private setCut(cut: { plane: "axial" | "coronal" | "sagittal"; at: number } | null) {
    const axis = cut?.plane ?? "";
    if (axis !== this.cutAxis) {
      this.cutAxis = axis;
      const n = axis === "axial" ? new THREE.Vector3(0, -1, 0) : axis === "coronal" ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, -1);
      this.planes = cut ? [new THREE.Plane(n, 0)] : [];
      for (const it of this.items) {
        it.mat.clippingPlanes = cut ? this.planes : null;
        it.mat.side = cut ? THREE.DoubleSide : THREE.FrontSide;
        it.mat.needsUpdate = true;
      }
      if (this.frame) drop(this.frame);
      this.frame = null;
      if (cut && this.look.cut) {
        const [w, h] = axis === "axial" ? [3.9, 3.1] : axis === "coronal" ? [3.1, 3.3] : [3.9, 3.3];
        const f = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h)), new THREE.LineBasicMaterial({ color: this.viewer.colors.brand }));
        const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: this.viewer.colors.brand, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }));
        f.add(face);
        if (axis === "axial") f.rotation.x = -Math.PI / 2;
        if (axis === "coronal") f.rotation.y = Math.PI / 2;
        this.group.add(f);
        this.frame = f;
      }
    }
    this.setFace(cut);
    // coronal positions count towards the front, which is -x
    if (cut) this.planes[0].constant = cut.at;
    if (cut && this.frame) this.frame.position.set(axis === "coronal" ? -cut.at : 0, axis === "axial" ? cut.at : 0, axis === "sagittal" ? cut.at : 0);
  }

  private face: { mesh: THREE.Mesh; plane: ScanPlane; at: number } | null = null;
  private faceWait = 0;
  /** The exact slice, laid on the cut like a photograph. Worked out at most once a frame while a slider moves. */
  private setFace(cut: { plane: ScanPlane; at: number } | null) {
    cancelAnimationFrame(this.faceWait);
    if (!cut) {
      if (this.face) drop(this.face.mesh);
      this.face = null;
      return;
    }
    if (this.face && this.face.plane === cut.plane && this.face.at === cut.at) return;
    const E = { axial: { s: [-1.4, 1.4], t: [-1.75, 1.75] }, coronal: { s: [-1.4, 1.4], t: [-1.85, 1.35] }, sagittal: { s: [-1.75, 1.75], t: [-1.85, 1.35] } } as const;
    const ext = E[cut.plane];
    const paint = () => {
      const pic = scan(this.data, cut.plane, cut.at, this.data.light ? 180 : 256, true, ext as unknown as { s: [number, number]; t: [number, number] }, null);
      const map = new THREE.DataTexture(new Uint8Array(pic.px.buffer), pic.w, pic.h, THREE.RGBAFormat);
      map.flipY = false;
      map.colorSpace = THREE.SRGBColorSpace;
      map.minFilter = map.magFilter = THREE.LinearFilter;
      map.needsUpdate = true;
      const at = (s: number, t: number): Vec => (cut.plane === "axial" ? [-t, cut.at, s] : cut.plane === "coronal" ? [-cut.at, t, s] : [s, t, cut.at]);
      const g = new THREE.BufferGeometry();
      const c = [at(ext.s[0], ext.t[1]), at(ext.s[1], ext.t[1]), at(ext.s[1], ext.t[0]), at(ext.s[0], ext.t[0])];
      g.setAttribute("position", new THREE.Float32BufferAttribute(c.flat(), 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
      g.setIndex([0, 2, 1, 0, 3, 2]);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      m.userData.ghost = true;
      if (this.face) drop(this.face.mesh);
      this.group.add(m);
      this.face = { mesh: m, plane: cut.plane, at: cut.at };
      this.viewer.invalidate();
    };
    if (this.face) this.faceWait = requestAnimationFrame(paint);
    else paint();
  }

  private headKey = "";
  private headGroup: THREE.Group | null = null;
  private setHead() {
    const hd = this.look.head;
    const key = hd ? JSON.stringify([hd.coil, hd.pads]) : "";
    const pulse = hd?.pulse ?? 0;
    if (key !== this.headKey) {
      this.headKey = key;
      if (this.headGroup) drop(this.headGroup);
      this.headGroup = null;
      if (hd) {
        const g = new THREE.Group();
        const c = new THREE.Vector3(...hd.c), r = new THREE.Vector3(...hd.r);
        const shell = new THREE.SphereGeometry(1, 48, 32);
        shell.setAttribute("color", new THREE.BufferAttribute(new Float32Array(shell.attributes.position.count * 3).fill(1), 3));
        const skin = glass(new THREE.Color(this.viewer.colors.bg).getHSL({ h: 0, s: 0, l: 0 }).l < 0.35 ? "#e6c3ab" : "#a9795a");
        skin.uniforms.o.value = 0.55;
        const m = new THREE.Mesh(shell, skin);
        m.position.copy(c);
        m.scale.copy(r);
        m.renderOrder = 7;
        m.userData.ghost = true;
        g.add(m);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.42, 18), skin);
        nose.position.set(c.x - r.x * 0.98, c.y - 0.62, 0);
        nose.rotation.z = 0.5;
        nose.geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(nose.geometry.attributes.position.count * 3).fill(1), 3));
        nose.userData.ghost = true;
        g.add(nose);
        const out = (p: Vec) => {
          const d = new THREE.Vector3(...p).sub(c);
          const k = 1 / Math.sqrt((d.x / r.x) ** 2 + (d.y / r.y) ** 2 + (d.z / r.z) ** 2);
          const at = c.clone().addScaledVector(d, k * 1.03);
          const n = new THREE.Vector3(((at.x - c.x) / r.x ** 2), ((at.y - c.y) / r.y ** 2), ((at.z - c.z) / r.z ** 2)).normalize();
          return { at, n };
        };
        if (hd.coil) {
          const { at, n } = out(hd.coil);
          const coil = new THREE.Group();
          const m2 = new THREE.MeshStandardMaterial({ color: this.viewer.colors.brand, roughness: 0.35 });
          for (const x of [-0.27, 0.27]) for (const rr of [0.25, 0.17]) {
            const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.035, 10, 40), m2);
            t.position.x = x;
            coil.add(t);
          }
          const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.9, 12), m2);
          arm.position.set(0, 0.45, 0.12);
          coil.add(arm);
          coil.position.copy(at);
          coil.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
          g.add(coil);
        }
        for (const p of hd.pads ?? []) {
          const { at, n } = out(p);
          const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 32), new THREE.MeshStandardMaterial({ color: this.viewer.colors.danger, roughness: 0.35 }));
          pad.position.copy(at);
          pad.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
          g.add(pad);
        }
        this.group.add(g);
        this.headGroup = g;
      }
    }
    if (hd?.coil && pulse && pulse !== this.lastPulse && !this.viewer.still) {
      // rings run from the coil into the cortex just under it
      const from = new THREE.Vector3(...hd.coil).multiplyScalar(1.32), to = new THREE.Vector3(...hd.coil).multiplyScalar(0.92);
      const rings = new THREE.Group();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), from.clone().normalize());
      for (let i = 0; i < 3; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 36), new THREE.MeshBasicMaterial({ color: this.viewer.colors.primary, transparent: true, depthTest: false }));
        t.quaternion.copy(q);
        t.renderOrder = 9;
        rings.add(t);
      }
      this.group.add(rings);
      const t0 = performance.now();
      this.viewer.tick(() => {
        const t = (performance.now() - t0) / 1000;
        rings.children.forEach((o, i) => {
          const f = (t * 2.2 + i / 3) % 1;
          o.position.lerpVectors(from, to, f);
          o.scale.setScalar(1.25 - 0.8 * f);
          ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.sin(Math.PI * f);
        });
        if (t < 3) return true;
        drop(rings);
        return false;
      });
    }
    this.lastPulse = pulse;
  }
  private lastPulse = 0;

  home() {
    this.viewer.go(BRAIN_VIEWS[this.look.view]);
  }

  /* ------------------------------------------------------ tracts and trips */

  private tracts: { key: string; group: THREE.Group; beads: { curve: THREE.CatmullRomCurve3; mesh: THREE.InstancedMesh; n: number; speed: number }[] } | null = null;
  private setTracts() {
    const list = this.look.tracts ?? [];
    const key = JSON.stringify(list.map((t) => [t.id, t.color, t.on, t.flow, t.bar]));
    if (this.tracts?.key === key) return;
    if (this.tracts) drop(this.tracts.group);
    this.tracts = null;
    if (!list.length) return;
    const group = new THREE.Group();
    const beads: { curve: THREE.CatmullRomCurve3; mesh: THREE.InstancedMesh; n: number; speed: number }[] = [];
    for (const t of list) {
      const curve = new THREE.CatmullRomCurve3(t.pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
      const r = t.on ? 0.036 : 0.018;
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, r, 8), new THREE.MeshStandardMaterial({ color: t.color, roughness: 0.5, transparent: !t.on, opacity: t.on ? 1 : 0.4 }));
      tube.userData.pick = t.id;
      group.add(tube);
      // an arrow head where the tract ends
      const end = curve.getPointAt(1), dir = curve.getTangentAt(1);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(r * 2.8, r * 6, 14), tube.material);
      tip.position.copy(end);
      tip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      group.add(tip);
      if (t.bar) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 20), new THREE.MeshStandardMaterial({ color: t.bar, roughness: 0.5 }));
        bar.position.copy(curve.getPointAt(0.8));
        bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangentAt(0.8));
        group.add(bar);
      }
      // only the picked tract flows, so the eye knows where to look
      if (!t.on) continue;
      const n = Math.max(1, Math.round(6.5 * t.flow * (curve.getLength() / 1.2 + 0.3)));
      const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(r * 1.5, 14, 10), new THREE.MeshStandardMaterial({ color: this.viewer.colors.primary, emissive: this.viewer.colors.primary, emissiveIntensity: 0.35 }), n);
      mesh.frustumCulled = false;
      group.add(mesh);
      beads.push({ curve, mesh, n, speed: 0.12 + 0.2 * t.flow });
    }
    this.group.add(group);
    const mine = { key, group, beads };
    this.tracts = mine;
    const t0 = performance.now();
    const m = new THREE.Matrix4();
    const place = (sec: number) => {
      for (const b of beads) {
        for (let i = 0; i < b.n; i++) {
          const p = b.curve.getPointAt((i / b.n + sec * b.speed) % 1);
          b.mesh.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z));
        }
        b.mesh.instanceMatrix.needsUpdate = true;
      }
    };
    place(0);
    if (!this.viewer.still)
      this.viewer.tick((_, now) => {
        if (this.tracts !== mine) return false;
        const sec = Math.max(0, now - t0) / 1000;
        place(sec);
        return sec < 9; // flows for a while, then rests until the student acts
      });
  }

  private trip: { key: string; group: THREE.Group } | null = null;
  private setTrip() {
    const { trip, trail } = this.look;
    const key = `${trip?.key ?? ""}|${trail?.length ?? 0}`;
    if (this.trip?.key === key) return;
    if (this.trip) drop(this.trip.group);
    this.trip = null;
    if (!trip && !trail?.length) return;
    const group = new THREE.Group();
    const line = (pts: Vec[], color: string, r: number) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
      const geo = new THREE.TubeGeometry(curve, 60, r, 6);
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.92 }));
      mesh.renderOrder = 10;
      group.add(mesh);
      return { curve, geo };
    };
    for (const t of trail ?? []) line(t.pts, t.color, 0.022);
    this.group.add(group);
    const mine = { key, group };
    this.trip = mine;
    if (!trip) return;
    const { curve, geo } = line(trip.pts, trip.color, 0.026);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: this.viewer.colors.primary, depthTest: false, transparent: true }));
    const ring = new THREE.Mesh(new THREE.SphereGeometry(0.098, 16, 12), new THREE.MeshBasicMaterial({ color: trip.color, depthTest: false, transparent: true }));
    ring.renderOrder = 11;
    head.renderOrder = 12;
    group.add(ring, head);
    const all = geo.index!.count;
    const at = (f: number) => {
      const p = curve.getPointAt(f);
      head.position.copy(p);
      ring.position.copy(p);
      geo.setDrawRange(0, Math.floor((all * f) / 36) * 36);
    };
    if (this.viewer.still) return at(1);
    const t0 = performance.now();
    at(0);
    this.viewer.tick(() => {
      if (this.trip !== mine) return false;
      const f = Math.min(1, (performance.now() - t0) / (trip.ms * 0.92));
      at(f);
      return f < 1;
    });
  }

  private step(dt: number): boolean {
    let busy = false;
    const k = Math.min(1, dt * 7);
    for (const it of this.items) {
      it.color.lerp(it.to.color, k);
      it.alpha += (it.to.alpha - it.alpha) * k;
      it.ghostNow += (it.to.ghost - it.ghostNow) * k;
      it.glow += (it.to.glow - it.glow) * k * 0.45;
      if (Math.abs(it.glow - it.to.glow) > 0.01) busy = true;
      if (Math.abs(it.alpha - it.to.alpha) < 0.015) it.alpha = it.to.alpha;
      else busy = true;
      if (Math.abs(it.ghostNow - it.to.ghost) < 0.015) it.ghostNow = it.to.ghost;
      else busy = true;
      if (Math.abs(it.color.r - it.to.color.r) + Math.abs(it.color.g - it.to.color.g) + Math.abs(it.color.b - it.to.color.b) > 0.01) busy = true;
      else it.color.copy(it.to.color);
      it.mat.color.copy(it.color);
      it.mat.emissive.copy(it.color);
      it.mat.emissiveIntensity = it.glow;
      const tr = it.alpha < 0.99;
      if (it.mat.transparent !== tr) { it.mat.transparent = tr; it.mat.needsUpdate = true; }
      it.mat.opacity = it.alpha;
      it.mat.depthWrite = it.alpha > 0.5;
      it.mesh.visible = it.alpha > 0.01;
      if (it.ghost && it.gmat) {
        it.ghost.visible = it.ghostNow > 0.01;
        if (it.veil) it.veil.visible = it.ghostNow > 0.6;
        it.gmat.uniforms.o.value = it.ghostNow;
      }
    }
    return busy;
  }

  /** A point on (or in) a part to hang its number or name on. */
  spot(r: RegionId): { at: THREE.Vector3; normal?: THREE.Vector3; away?: boolean } {
    const def = REGION_PIECES[r];
    const all = this.items.filter((i) => def.pieces.includes(i.id) && i.side !== (this.look.view === "middle" ? "L" : "R"));
    const its = all.length ? all : this.items.filter((i) => def.pieces.includes(i.id));
    const c = new THREE.Vector3();
    let n = 0;
    for (const it of its) {
      const p = it.mesh.geometry.attributes.position, ix = it.mesh.geometry.index!;
      for (let k = 0; k < ix.count; k += 3) { const i = ix.getX(k); c.x += p.getX(i); c.y += p.getY(i); c.z += p.getZ(i); n++; }
    }
    c.divideScalar(Math.max(1, n));
    if (isInside(r)) {
      // the point of the part nearest its middle, so a curved part is touched and not missed
      let best = Infinity;
      const on = c.clone();
      for (const it of its) {
        const p = it.mesh.geometry.attributes.position, ix = it.mesh.geometry.index!;
        for (let k = 0; k < ix.count; k += 3) {
          const i = ix.getX(k), d = (p.getX(i) - c.x) ** 2 + (p.getY(i) - c.y) ** 2 + (p.getZ(i) - c.z) ** 2;
          if (d < best) { best = d; on.set(p.getX(i), p.getY(i), p.getZ(i)); }
        }
      }
      return { at: on, away: true };
    }
    // the surface point nearest to a spot pushed outwards from the middle of the part
    const flip = this.look.view === "middle" ? -1 : 1;
    const dir = this.look.view === "middle" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(c.x * 0.3, c.y * 0.3, flip * Math.max(0.6, c.z)).normalize();
    const want = c.clone().addScaledVector(dir, 0.6);
    let best = Infinity;
    const at = new THREE.Vector3(), normal = new THREE.Vector3();
    for (const it of its) {
      const p = it.mesh.geometry.attributes.position, nn = it.mesh.geometry.attributes.normal, ix = it.mesh.geometry.index!;
      for (let k = 0; k < ix.count; k++) {
        const i = ix.getX(k);
        const d = (p.getX(i) - want.x) ** 2 + (p.getY(i) - want.y) ** 2 + (p.getZ(i) - want.z) ** 2;
        if (d < best) { best = d; at.set(p.getX(i), p.getY(i), p.getZ(i)); normal.set(nn.getX(i), nn.getY(i), nn.getZ(i)); }
      }
    }
    return { at, normal: at.clone().sub(new THREE.Vector3(0, -0.1, 0)).normalize().add(normal.multiplyScalar(0.3)) };
  }

  private setMarks() {
    const { focus, pick, marks, name, tracts } = this.look;
    const names: Name[] = [];
    const coil = this.look.head?.coil;
    // with a coil on the head the name points at the brain right under it
    if (pick && name) names.push({ text: name, at: coil ? new THREE.Vector3(...coil) : this.spot(pick).at, big: true });
    for (const t of tracts ?? []) if (t.name) {
      names.push({ text: t.name, at: new THREE.Vector3(...t.pts[t.pts.length - 1]), big: t.on });
      if (t.start) names.push({ text: t.start, at: new THREE.Vector3(...t.pts[0]), side: "bottom" });
    }
    this.viewer.setNames(names);
    if (!marks) return this.viewer.setMarks([]);
    // a number over a solid brain would say "it is here" about a part that lies deep inside
    const sees = this.look.clear || ["inside", "middle", "paths"].includes(this.look.view);
    this.viewer.setMarks(focus.flatMap((id, k): Mark[] => (isInside(id) && !sees ? [] : [{ id, text: String(k + 1), on: id === pick, ...this.spot(id) }])));
  }

  /** Middle of a piece, for drawing paths between parts. */
  centre(piece: string, side: Side = "L"): THREE.Vector3 {
    const it = this.items.find((i) => i.id === piece && (i.side === side || i.side === "mid"));
    if (!it) return new THREE.Vector3();
    if (it.piece) return it.piece.centre.clone();
    it.mesh.geometry.computeBoundingSphere();
    return it.mesh.geometry.boundingSphere!.center.clone();
  }
}

/** Takes a group off the model and frees it. */
function drop(g: THREE.Object3D) {
  g.removeFromParent();
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const x of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) {
      (x as THREE.MeshBasicMaterial).map?.dispose();
      x.dispose();
    }
  });
}

export async function mountBrain(viewer: Viewer, bytes?: () => Promise<ArrayBuffer>): Promise<Model<BrainLook>> {
  const slow = typeof navigator !== "undefined" && !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return new BrainModel(viewer, await loadBrain(viewer.level === 0 || slow, bytes));
}
