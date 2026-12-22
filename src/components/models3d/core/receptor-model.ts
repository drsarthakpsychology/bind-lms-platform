/**
 * The one receptor, sitting in the cell membrane (a double layer of fat
 * molecules, cut away at the front). Two real builds:
 *   coupled  seven rods through the membrane; when switched on, one rod swings
 *            out inside the cell and a messenger protein is set off
 *            (dopamine, most serotonin, opioid, histamine and similar)
 *   channel  five parts round a pore that opens and lets charged atoms
 *            through (GABA-A, NMDA, nicotinic, 5-HT3)
 */
import * as THREE from "three";
import { Many, curve, mat, rnd, smooth, taper } from "./shapes";
import type { Model, Name, Vec, View, Viewer } from "./viewer";

export type Ligand = "none" | "full" | "partial" | "antagonist" | "inverse";
export type ReceptorBuild = "coupled" | "channel";
export type ReceptorState = { ligand: Ligand; build: ReceptorBuild; /** 0 to 1, how strongly it is switched on. */ signal: number; /** What flows through a channel. */ ion?: string; ionIn?: boolean; ligandName?: string; names?: boolean; view?: "side" | "top" };
export const RECEPTOR_VIEWS: Record<"side" | "top", View> = {
  side: { id: "side", name: "Side", pos: [0.6, 1.0, 7.2], target: [0, -0.12, 0] },
  top: { id: "top", name: "From outside", pos: [0.3, 5.6, 3.6], target: [0, 0.2, 0] },
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ROD = "#a99be6", MOVES = "#7d66d9", TX = "#f39a2b";
/** The seven rods seen from outside, in their order round the pocket. The sixth is the one that swings. */
const RODS: Vec[] = [[-0.5, 0, 0.12], [-0.38, 0, -0.28], [-0.05, 0, -0.42], [0.3, 0, -0.4], [0.5, 0, -0.04], [0.34, 0, 0.3], [-0.12, 0, 0.36]];

function coil(h: number, r: number, turns: number) {
  const c = new (class extends THREE.Curve<THREE.Vector3> {
    getPoint(t: number, out = new THREE.Vector3()) {
      const a = t * turns * Math.PI * 2;
      return out.set(Math.cos(a) * r, h / 2 - t * h, Math.sin(a) * r);
    }
  })();
  return c;
}

export class ReceptorModel implements Model<ReceptorState> {
  private g = new THREE.Group();
  private body = new THREE.Group();
  private build: ReceptorBuild | null = null;
  private swing: THREE.Group | null = null;
  private subs: THREE.Group[] = [];
  private lig = new THREE.Group();
  private visitor: THREE.Mesh;
  private helper = new THREE.Group();
  private alpha: THREE.Mesh | null = null;
  private flow: Many;
  private rods: THREE.MeshStandardMaterial = mat(ROD, { roughness: 0.35 });
  private rodMoves: THREE.MeshStandardMaterial = mat(MOVES, { roughness: 0.35 });
  private on = 0.15;
  private s: ReceptorState | null = null;
  private run = 0;

  constructor(private v: Viewer) {
    v.fit = 1.25;
    v.root.add(this.g);
    const low = v.level === 0;
    /* the membrane: heads and tails, with room for the receptor, cut away in front */
    const spots: THREE.Vector3[] = [];
    const step = low ? 0.27 : 0.21;
    for (let i = -14; i <= 14; i++) for (let j = -9; j <= 6; j++) {
      const x = i * step + (j % 2 ? step / 2 : 0), z = j * step * 0.87;
      if (Math.hypot(x / 2.35, z / 1.45) > 1 || Math.hypot(x, z) < 0.78 || z > 0.42) continue;
      spots.push(V(x + (rnd(i, j) - 0.5) * 0.04, 0, z + (rnd(j, i) - 0.5) * 0.04));
    }
    const heads = new Many(new THREE.SphereGeometry(step * 0.46, low ? 8 : 14, low ? 6 : 10), mat("#f0b98f", { roughness: 0.45 }), spots.length * 2);
    const tails = new Many(new THREE.CylinderGeometry(0.018, 0.014, 0.42, 5), mat("#f4e3b5", { roughness: 0.7 }), spots.length * 4);
    const q = new THREE.Quaternion();
    spots.forEach((p, i) => {
      for (const s of [1, -1]) {
        const y = s * (0.56 + rnd(i, s + 3) * 0.03);
        const h = i * 2 + (s > 0 ? 0 : 1);
        heads.set(h, V(p.x, y, p.z));
        for (const k of [0, 1]) {
          q.setFromEuler(new THREE.Euler((rnd(i, k + 5) - 0.5) * 0.3, 0, (rnd(i, k + 7) - 0.5) * 0.3));
          tails.set(h * 2 + k, V(p.x + (k ? 0.035 : -0.035), y - s * 0.28, p.z), 1, q);
        }
      }
    });
    heads.done();
    tails.done();
    heads.mesh.userData.pick = tails.mesh.userData.pick = "membrane";
    this.g.add(heads.mesh, tails.mesh, this.body, this.lig, this.helper);
    this.visitor = this.molecule("full");
    this.visitor.visible = false;
    this.g.add(this.visitor);
    this.flow = new Many(new THREE.SphereGeometry(0.055, 12, 9), mat(v.colors.brand, { emissive: v.colors.brand, emissiveIntensity: 0.3 }), 16);
    this.g.add(this.flow.mesh);
    v.pickables = [this.g];
  }

  /** What binds. The body's own messenger and full agonists share a shape that fits; blockers have another. */
  private molecule(l: Ligand) {
    const root = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), mat(l === "antagonist" ? "#3a3a3a" : l === "inverse" ? this.v.colors.danger : TX, { roughness: 0.3 }));
    const m = root.material as THREE.MeshStandardMaterial;
    const more: [number, number, number, number][] = l === "antagonist" || l === "inverse" ? [[0.13, 0.08, 0, 0.1], [-0.13, 0.08, 0.02, 0.1], [0, 0.19, 0, 0.12]] : [[0.13, 0.03, 0.02, 0.085], [-0.1, 0.09, 0, 0.075], [0.02, -0.12, 0, 0.07]];
    more.forEach(([x, y, z, r], i) => {
      const half = l === "partial" && i !== 2;
      const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), half ? mat("#ffe1b0", { roughness: 0.3 }) : m);
      b.position.set(x, y, z);
      root.add(b);
    });
    root.userData.pick = "ligand";
    return root;
  }

  private make(build: ReceptorBuild) {
    if (this.build === build) return;
    this.build = build;
    for (const g of [this.body, this.helper]) {
      g.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      g.clear();
    }
    this.swing = null;
    this.subs = [];
    this.alpha = null;
    const low = this.v.level === 0;
    if (build === "coupled") {
      const rod = new THREE.TubeGeometry(coil(1.5, 0.085, 8), low ? 80 : 190, 0.036, low ? 5 : 8);
      const core = new THREE.CylinderGeometry(0.055, 0.055, 1.46, 10);
      RODS.forEach((p, i) => {
        const grp = new THREE.Group();
        const m = i === 5 ? this.rodMoves : this.rods;
        grp.add(new THREE.Mesh(rod, m), new THREE.Mesh(core, m));
        const tilt = 0.1;
        for (const c of grp.children) { c.position.y = -0.75; c.userData.pick = "receptor"; }
        // hung from the top, so the sixth rod swings out at its inner end
        grp.position.set(p[0], 0.77, p[2]);
        grp.rotation.set(p[2] * tilt, 0, -p[0] * tilt);
        this.body.add(grp);
        if (i === 5) this.swing = grp;
      });
      // the loops that join one rod to the next, outside and inside in turn
      for (let i = 0; i < 6; i++) {
        const a = RODS[i], b = RODS[i + 1], y = i % 2 ? 0.8 : -0.74, d = i % 2 ? 0.26 : -0.28;
        const out = 1.18;
        const m = new THREE.Mesh(taper(curve([[a[0], y, a[2]], [((a[0] + b[0]) / 2) * out, y + d, ((a[2] + b[2]) / 2) * out], [b[0], y, b[2]]]), () => 0.034, 18, 7), this.rods);
        m.userData.pick = "receptor";
        this.body.add(m);
      }
      // the helper protein (G protein) waiting inside the cell
      const blob = (r: number, x: number, y: number, z: number, c: string) => {
        const g = new THREE.SphereGeometry(r, low ? 18 : 32, low ? 14 : 24);
        const p = g.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i++) { const k = 1 + 0.06 * Math.sin((p.getX(i) * 4.8) / r) * Math.cos((p.getY(i) * 4.2) / r) + 0.04 * Math.sin((p.getZ(i) * 5.5) / r); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.88, p.getZ(i) * k); }
        g.computeVertexNormals();
        const o = new THREE.Mesh(g, mat(c, { roughness: 0.5 }));
        o.position.set(x, y, z);
        o.userData.pick = "helper";
        this.helper.add(o);
        return o;
      };
      this.alpha = blob(0.34, 0.12, -1.28, 0.05, "#4fae7b");
      blob(0.28, -0.42, -1.32, 0, "#8ccfa6");
      blob(0.13, -0.66, -1.1, 0.12, "#bfe3cc");
    } else {
      for (let k = 0; k < 5; k++) {
        const grp = new THREE.Group();
        const top = new THREE.Mesh(taper(curve([[0, 1.35, 0.36], [0, 1.0, 0.44], [0, 0.55, 0.36], [0, 0.45, 0.3]]), (t) => 0.2 + 0.05 * Math.sin(t * Math.PI), 24, low ? 10 : 18, 0.05, k), k % 2 ? this.rods : this.rodMoves);
        grp.add(top);
        for (const [x, z] of [[0, 0.25], [0.12, 0.36], [-0.12, 0.36], [0, 0.46]]) {
          const r = new THREE.Mesh(new THREE.TubeGeometry(coil(1.25, 0.05, 7), low ? 60 : 120, 0.028, low ? 5 : 7), k % 2 ? this.rods : this.rodMoves);
          r.position.set(x, -0.12, z);
          grp.add(r);
        }
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), k % 2 ? this.rods : this.rodMoves);
        cap.position.set(0, 1.36, 0.36);
        cap.scale.y = 0.7;
        grp.add(cap);
        grp.traverse((o) => { o.userData.pick = "receptor"; });
        grp.rotation.y = (k / 5) * Math.PI * 2 + Math.PI;
        const spin = new THREE.Group();
        spin.add(grp);
        this.body.add(spin);
        this.subs.push(grp);
      }
    }
  }

  private pose(on: number) {
    if (this.swing) {
      const p = RODS[5];
      this.swing.rotation.set(p[2] * 0.1 - on * 0.26, 0, -p[0] * 0.1 + on * 0.24);
    }
    for (const s of this.subs) {
      // the pore widens
      s.position.set(Math.sin(s.rotation.y) * on * 0.13, 0, Math.cos(s.rotation.y) * on * 0.13);
    }
    if (this.alpha) this.alpha.position.set(0.12 + 0.42 * on, -1.28 - 0.12 * on, 0.05 + 0.1 * on);
  }

  show(s: ReceptorState) {
    const was = this.s;
    this.s = s;
    this.make(s.build);
    if (!was || (was.view ?? "side") !== (s.view ?? "side")) this.v.go(RECEPTOR_VIEWS[s.view ?? "side"], was ? 900 : 0);
    const channel = s.build === "channel";
    const seat = channel ? V(0.34, 1.06, 0.62) : V(0, 0.62, 0);
    if (!was || was.ligand !== s.ligand || was.build !== s.build) {
      this.lig.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); });
      this.lig.clear();
      if (s.ligand !== "none") {
        const first = this.molecule(s.ligand);
        this.lig.add(first);
        if (channel) { const two = this.molecule(s.ligand); two.position.set(-0.68, 0, 0); this.lig.add(two); }
      }
      const id = ++this.run;
      const from = this.on, to = s.signal, t0 = performance.now();
      const start = seat.clone().add(V(0.5, 1.25, 0.5));
      const turnAway = s.ligand === "antagonist" || s.ligand === "inverse";
      const near = seat.clone().add(V(0.32, 0.42, 0.1)), far = seat.clone().add(V(1.35, 0.85, 0.35));
      const draw = (t: number) => {
        const f = smooth(Math.min(1, t / 900));
        this.lig.position.lerpVectors(start, seat, f);
        this.on = from + (to - from) * smooth(Math.min(1, Math.max(0, (t - 750) / 900)));
        this.pose(Math.max(0, (this.on - 0.05) / 0.95));
        // the body's own messenger finds the place taken and turns away
        this.visitor.visible = turnAway;
        const c = Math.min(2, Math.max(0, (t - 1400) / 2600));
        const k = c >= 2 ? 0 : 1 - Math.abs((c % 1) * 2 - 1);
        this.visitor.position.lerpVectors(far, near, smooth(k));
        this.stream(t, s);
      };
      this.pose(from);
      if (this.v.still || !was) { draw(99999); this.v.invalidate(); if (this.v.still) { this.labels(s, seat); return; } }
      this.v.tick(() => {
        if (id !== this.run) return false;
        const t = performance.now() - t0;
        draw(was ? t : 99999 + t);
        return t < 9000;
      });
    }
    this.labels(s, seat);
  }

  /** The message inside the cell: more of it, and faster, the more the receptor is on. */
  private stream(t: number, s: ReceptorState) {
    const n = Math.round(this.flow.n * this.on);
    const p = V(0, 0, 0);
    for (let i = 0; i < this.flow.n; i++) {
      const f = (t / (2600 - 900 * this.on) + rnd(i, 31)) % 1;
      if (s.build === "channel") {
        const y = s.ionIn === false ? -1.6 + 3.3 * f : 1.75 - 3.4 * f;
        const spread = Math.min(1, Math.max(0, (Math.abs(y - 0.1) - 0.7) / 0.9));
        p.set((rnd(i, 32) - 0.5) * (0.1 + 1.1 * spread), y, (rnd(i, 33) - 0.5) * (0.1 + 0.9 * spread));
      } else {
        const a = rnd(i, 32) * Math.PI - Math.PI / 2;
        p.set(0.4 + Math.cos(a) * f * 1.5, -1.45 - 0.35 * f + Math.sin(a) * f * 0.45, 0.2 + (rnd(i, 33) - 0.4) * f * 1.1);
      }
      this.flow.set(i, p, i < n ? Math.sin(Math.PI * Math.min(1, f + 0.08)) : 0);
    }
    this.flow.done();
  }

  private labels(s: ReceptorState, seat: THREE.Vector3) {
    if (s.names === false) return this.v.setNames([]);
    const names: Name[] = [
      { text: "outside the cell", at: V(-1.75, 0.66, 0.1), side: "left" },
      { text: "cell membrane", at: V(-1.5, 0.05, 0.36), side: "left" },
      { text: "receptor", at: s.build === "channel" ? V(-0.55, 1.25, 0.2) : V(-0.5, 0.3, 0.2), side: "left" },
    ];
    if (s.ligand !== "none") names.push({ text: s.ligandName ?? s.ligand, at: seat.clone(), side: "right", hot: s.ligand === "antagonist" || s.ligand === "inverse" });
    if (s.build === "channel") names.push({ text: `${s.ion ?? "ions"} through the pore`, at: V(0.05, -0.85, 0.1), side: "right" });
    else names.push({ text: "helper (G protein)", at: V(-0.42, -1.32, 0.2), side: "left" }, { text: "signal", at: V(0.95, -1.62, 0.3), side: "right" });
    this.v.setNames(names);
  }

  home() { this.v.go(RECEPTOR_VIEWS[this.s?.view ?? "side"]); }
}
