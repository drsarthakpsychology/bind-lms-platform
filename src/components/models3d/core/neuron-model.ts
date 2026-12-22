/**
 * The one neuron: dendrites, cell body with its nucleus, axon with or without
 * myelin, and endings. Not to scale (a real axon is far longer), and pages
 * say so. A fired signal runs down the axon: from gap to gap with myelin,
 * creeping along without it, with sodium flowing in where it passes.
 */
import * as THREE from "three";
import { Many, curve, mat, rnd, smooth, taper, v3 } from "./shapes";
import type { Model, Name, Vec, View, Viewer } from "./viewer";

export type NeuronPart = "dendrites" | "soma" | "hillock" | "axon" | "myelin" | "node" | "endings";
export type NeuronState = {
  myelin: boolean;
  /** Goes up by one each time the student fires it. */
  shot: number;
  /** How many signals one push gives, and the pause between them in ms. Each one is the same size. */
  count?: number;
  gap?: number;
  /** The push was too small: a blip that dies out near the cell body. */
  weak?: boolean;
  pick?: NeuronPart | null;
  names?: boolean;
  view?: "whole" | "body" | "endings";
  /** A page with its own running neuron hands over where the signal is, frame by frame. */
  drive?: () => { fs: number[]; push: number; release: number };
  active?: boolean;
};
export const NEURON_VIEWS: Record<"whole" | "body" | "endings", View> = {
  whole: { id: "whole", name: "Whole cell", pos: [-0.25, 1.3, 7.6], target: [-0.25, 0.02, 0] },
  body: { id: "body", name: "Cell body", pos: [-3.4, 0.9, 3.9], target: [-2.35, 0, 0] },
  endings: { id: "endings", name: "Endings", pos: [3.5, 0.8, 3.6], target: [2.85, 0, 0] },
};

const CELL = "#9db2ee", CORE = "#5a6fc0", MYELIN = "#f7e8c6";
/** Most signals on the axon at once. */
const MOST = 6;
const X0 = -1.62, X1 = 2.35, SEGS = 6;
/** The axon bends a little, as real ones do. */
const AXON = curve([[X0 - 0.3, 0, 0], [-0.6, 0.06, 0.05], [0.6, -0.05, -0.04], [1.6, 0.05, 0.03], [X1, 0, 0]]);
const SOMA: Vec = [-2.4, 0, 0];

export class NeuronModel implements Model<NeuronState> {
  private g = new THREE.Group();
  private sheath = new THREE.Group();
  private cell = mat(CELL, { roughness: 0.42 });
  private parts = new Map<NeuronPart, THREE.MeshStandardMaterial>();
  private sparks: { spark: THREE.Mesh; band: THREE.Mesh }[] = [];
  private ions: Many;
  private drops: Many;
  private bulbs: THREE.Vector3[] = [];
  private twig = new THREE.Vector3();
  private somaMat: THREE.MeshStandardMaterial;
  private endMat: THREE.MeshStandardMaterial;
  private nodeMat: THREE.MeshStandardMaterial;
  private s: NeuronState = { myelin: true, shot: 0 };
  private first = true;
  private run = 0;

  constructor(private v: Viewer) {
    v.fit = 1.95;
    v.root.add(this.g);
    const low = v.level === 0;
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, pick: NeuronPart, at?: Vec) => {
      const o = new THREE.Mesh(geo, m);
      if (at) o.position.set(...at);
      o.userData.pick = pick;
      this.g.add(o);
      return o;
    };
    const own = (p: NeuronPart, color: string, more = {}) => {
      const m = mat(color, { roughness: 0.42, ...more });
      this.parts.set(p, m);
      return m;
    };
    /* dendrites: thick at the body, forking twice, with tiny spines */
    const dend = own("dendrites", CELL);
    const spines: THREE.Vector3[] = [];
    const branch = (from: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number, seed: number) => {
      const side = new THREE.Vector3(-dir.y, dir.x, (rnd(seed, 1) - 0.5) * 1.2).normalize();
      const mid = from.clone().addScaledVector(dir, len * 0.5).addScaledVector(side, (rnd(seed, 2) - 0.5) * len * 0.35);
      const end = from.clone().addScaledVector(dir, len).addScaledVector(side, (rnd(seed, 3) - 0.5) * len * 0.3);
      const c = new THREE.CatmullRomCurve3([from, mid, end]);
      const thin = depth === 0 ? 0.55 : 0.5;
      add(taper(c, (t) => r * (1 - thin * smooth(t)) * (depth === 0 ? 1 + 0.9 * Math.pow(1 - t, 5) : 1), low ? 10 : 18, low ? 6 : 9, 0.09, seed), dend, "dendrites");
      if (!low && depth > 0) for (let i = 0; i < 7; i++) {
        const p = c.getPointAt(0.15 + rnd(seed, 20 + i) * 0.8);
        const o = new THREE.Vector3(rnd(seed, 30 + i) - 0.5, rnd(seed, 40 + i) - 0.5, rnd(seed, 50 + i) - 0.5).normalize();
        spines.push(p.addScaledVector(o, r * 0.75));
      }
      if (seed === 2) this.twig.copy(mid);
      if (depth < 2) for (const s of [-1, 1]) {
        const d = dir.clone().addScaledVector(side, s * (0.55 + rnd(seed, 5 + s) * 0.3)).add(new THREE.Vector3(0, 0, (rnd(seed, 8 + s) - 0.5) * 0.9)).normalize();
        branch(end.clone(), d, len * (0.72 + rnd(seed, 12 + s) * 0.2), r * (1 - thin) * 0.92, depth + 1, seed * 2.3 + s);
      }
      else {
        const tip = new THREE.Mesh(new THREE.SphereGeometry(r * (1 - thin), 8, 6), dend);
        tip.position.copy(end);
        this.g.add(tip);
      }
    };
    const dirs: Vec[] = [[-0.95, 0.35, 0.25], [-0.55, 0.95, -0.2], [0.3, 1, 0.25], [-0.85, -0.45, -0.35], [-0.3, -1, 0.3], [0.4, -0.95, -0.25], [-0.6, 0.1, -0.95]];
    dirs.forEach((d, i) => {
      const dir = v3(d).normalize();
      branch(v3(SOMA).addScaledVector(dir, 0.36), dir, 0.62 + rnd(i, 9) * 0.12, 0.115, 0, i + 1);
    });
    if (spines.length) {
      const m = new Many(new THREE.SphereGeometry(0.028, 6, 5), dend, spines.length);
      spines.forEach((p, i) => m.set(i, p));
      m.done();
      m.mesh.userData.pick = "dendrites";
      this.g.add(m.mesh);
    }
    /* cell body: see-through, so the nucleus shows */
    this.somaMat = own("soma", CELL, { transparent: true, opacity: 0.6, roughness: 0.3 });
    const sg = new THREE.SphereGeometry(0.52, low ? 24 : 44, low ? 18 : 32);
    const p = sg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 1 + 0.05 * Math.sin(x * 6 + 1) * Math.cos(y * 5) + 0.04 * Math.sin(z * 7);
      const pull = x > 0 ? 1 + 0.32 * Math.pow(x / 0.52, 3) * (1 - Math.min(1, Math.hypot(y, z) / 0.5)) : 1;
      p.setXYZ(i, x * k * pull * 1.06, y * k * 0.95, z * k * 0.95);
    }
    sg.computeVertexNormals();
    add(sg, this.somaMat, "soma", SOMA).renderOrder = 3;
    add(new THREE.SphereGeometry(0.21, 24, 18), mat(CORE, { roughness: 0.45 }), "soma", [SOMA[0] - 0.03, 0.02, 0.05]);
    add(new THREE.SphereGeometry(0.07, 14, 10), mat("#33438f"), "soma", [SOMA[0] + 0.05, 0.08, 0.2]);
    /* axon hillock, axon, sheath, gaps */
    add(taper(curve([[SOMA[0] + 0.3, 0, 0], [SOMA[0] + 0.55, 0.01, 0.01], [X0 + 0.12, 0.018, 0.012]]), (t) => 0.3 * Math.pow(1 - t, 1.6) + 0.082, 20, 14), own("hillock", CELL), "hillock");
    add(taper(AXON, () => 0.08, low ? 40 : 80, 10), own("axon", CELL), "axon");
    const my = own("myelin", MYELIN, { roughness: 0.6 });
    this.nodeMat = own("node", CELL);
    for (let i = 0; i < SEGS; i++) {
      const a = this.gap(i) + 0.022, b = this.gap(i + 1) - 0.022;
      const c = curve(Array.from({ length: 5 }, (_, k) => AXON.getPointAt(a + ((b - a) * k) / 4).toArray() as Vec));
      const m = new THREE.Mesh(taper(c, (t) => 0.082 + 0.125 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), 0.34), low ? 14 : 30, low ? 10 : 18), my);
      m.userData.pick = "myelin";
      this.sheath.add(m);
      // the wraps, seen as fine rings at each end
      if (!low) for (const t of [0.07, 0.14, 0.86, 0.93]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.083 + 0.125 * Math.pow(Math.sin(Math.PI * t), 0.34), 0.007, 6, 28), mat("#d9bf86"));
        ring.position.copy(c.getPointAt(t));
        ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), c.getTangentAt(t));
        this.sheath.add(ring);
      }
    }
    for (let i = 1; i < SEGS; i++) {
      const at = AXON.getPointAt(this.gap(i));
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.1, 14), this.nodeMat);
      m.position.copy(at);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), AXON.getTangentAt(this.gap(i)));
      m.userData.pick = "node";
      this.sheath.add(m);
    }
    this.g.add(this.sheath);
    /* endings */
    this.endMat = own("endings", CELL);
    [[0.75, 0.62, 0.1], [0.95, 0.24, 0.42], [1.0, -0.2, -0.34], [0.72, -0.6, 0.18], [0.86, 0.1, -0.5]].forEach((d, i) => {
      const end = new THREE.Vector3(X1 + d[0], d[1], d[2]);
      add(taper(curve([[X1 - 0.04, 0, 0], [X1 + d[0] * 0.4, d[1] * 0.35, d[2] * 0.3], [end.x, end.y, end.z]]), (t) => 0.072 - 0.034 * t, low ? 10 : 18, 8), this.endMat, "endings");
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), this.endMat);
      b.position.copy(end);
      b.scale.set(1.15, 1, 1);
      b.userData.pick = "endings";
      this.g.add(b);
      this.bulbs.push(end);
    });
    /* the signal */
    const lime = v.colors.primary, blue = v.colors.brand;
    for (let i = 0; i < MOST; i++) {
      const spark = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: blue, transparent: true, opacity: 0.4, depthWrite: false }));
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.055, 12, 30), new THREE.MeshStandardMaterial({ color: lime, emissive: lime, emissiveIntensity: 0.5 }));
      spark.visible = band.visible = false;
      this.g.add(spark, band);
      this.sparks.push({ spark, band });
    }
    this.ions = new Many(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: "#f08a24", emissive: "#f08a24", emissiveIntensity: 0.3 }), 14 * MOST);
    this.drops = new Many(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: "#f2a93b", emissive: "#f2a93b", emissiveIntensity: 0.25 }), 30);
    for (const o of [this.ions.mesh, this.drops.mesh]) { o.visible = false; this.g.add(o); }
    v.pickables = [this.g];
  }

  private gap(i: number) { return 0.1 + (0.9 * i) / SEGS; }

  private frame(fs: number[], push: number, release: number, sec: number, myelin: boolean) {
    this.somaMat.emissive.set(this.v.colors.brand);
    this.somaMat.emissiveIntensity = push * 0.75;
    this.ions.mesh.visible = fs.length > 0;
    const each = this.ions.n / MOST, hide = new THREE.Vector3();
    this.sparks.forEach(({ spark, band }, n) => {
      const f = fs[n];
      spark.visible = band.visible = f !== undefined;
      if (f === undefined) {
        for (let i = 0; i < each; i++) this.ions.set(n * each + i, hide, 0);
        return;
      }
      // with myelin the signal shows only at the gaps
      const t = myelin ? this.gap(Math.min(SEGS, Math.floor(f * (SEGS + 0.999)))) : f;
      const k = Math.min(0.999, Math.max(0.001, t));
      const at = AXON.getPointAt(k), dir = AXON.getTangentAt(k);
      band.position.copy(at);
      band.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      spark.position.copy(at);
      const beat = myelin ? 0.75 + 0.4 * Math.sin(Math.PI * ((f * (SEGS + 0.999)) % 1)) : 1;
      spark.scale.setScalar(0.3 * beat);
      band.scale.setScalar(myelin ? 0.85 + 0.25 * beat : 0.85);
      for (let i = 0; i < each; i++) {
        const a = (i / each) * Math.PI * 2, ph = (sec * 2.4 + rnd(i, 3)) % 1;
        const rad = 0.52 - 0.4 * ph;
        this.ions.set(n * each + i, at.clone().add(new THREE.Vector3((rnd(i, 4) - 0.5) * 0.16, Math.cos(a) * rad, Math.sin(a) * rad)), ph > 0.9 ? 0.3 : 1);
      }
    });
    if (fs.length) this.ions.done();
    this.endMat.emissive.set(this.v.colors.brand);
    this.endMat.emissiveIntensity = release > 0 && release < 1 ? 0.5 * Math.sin(Math.PI * release) : 0;
    this.drops.mesh.visible = release > 0 && release < 1;
    if (this.drops.mesh.visible) {
      for (let i = 0; i < this.drops.n; i++) {
        const b = this.bulbs[i % this.bulbs.length];
        const o = new THREE.Vector3(0.7 + rnd(i, 6), rnd(i, 7) - 0.5, rnd(i, 8) - 0.5).normalize();
        this.drops.set(i, b.clone().addScaledVector(o, 0.1 + release * (0.25 + rnd(i, 9) * 0.35)), 1 - release * 0.7);
      }
      this.drops.done();
    }
  }

  show(s: NeuronState) {
    const was = this.s;
    this.s = s;
    this.sheath.visible = s.myelin;
    for (const [id, m] of this.parts) {
      const base = id === "myelin" ? MYELIN : CELL;
      m.color.set(s.pick === id ? this.v.colors.brand : s.pick && id !== "myelin" ? "#c3cef0" : base);
    }
    if (s.pick === "node" && s.myelin) this.nodeMat.color.set(this.v.colors.brand);
    const end = this.bulbs[0];
    const names: Name[] = s.names === false ? [] : ([
      ["dendrites", this.twig, "top"],
      ["cell body", new THREE.Vector3(SOMA[0], -0.3, 0.42), "bottom"],
      s.myelin ? ["myelin", AXON.getPointAt(this.gap(2.5)).add(new THREE.Vector3(0, 0.2, 0)), "top"] : ["axon", AXON.getPointAt(0.5).add(new THREE.Vector3(0, 0.08, 0)), "top"],
      ...(s.myelin ? [["gap", AXON.getPointAt(this.gap(4)).add(new THREE.Vector3(0, -0.08, 0)), "bottom"]] : []),
      ["endings", end, "top"],
    ] as [string, THREE.Vector3, "top" | "bottom"][]).filter(([text]) => !s.view || s.view === "whole" || (s.view === "body" ? ["dendrites", "cell body"] : ["endings"]).includes(text)).map(([text, at, side]) => ({ text, at, side }));
    this.v.setNames(names);
    const view = s.view ?? "whole";
    if (this.first || (was.view ?? "whole") !== view) this.v.go(NEURON_VIEWS[view], this.first ? 0 : 900);
    if (this.first) this.frame([], 0, 0, 0, s.myelin);
    this.first = false;
    if (s.drive) {
      const id = ++this.run;
      this.v.tick((_, now) => {
        if (id !== this.run) return false;
        const d = s.drive!();
        this.frame(d.fs, d.push, d.release, now / 1000, s.myelin);
        return !!s.active;
      });
      return;
    }
    if (s.shot && s.shot !== was.shot) this.fire(s);
    else if (s.myelin !== was.myelin) { this.run++; this.frame([], 0, 0, 0, s.myelin); this.v.invalidate(); }
  }

  /** Plays one shot, then rests. */
  private fire(s: NeuronState) {
    const id = ++this.run;
    const push = 420, go = s.weak ? 700 : s.myelin ? 1500 : 4600, out = s.weak ? 0 : 900;
    const n = s.weak ? 1 : (s.count ?? 1), gap = s.gap ?? 600, last = (n - 1) * gap;
    if (this.v.still) return this.frame(s.weak ? [] : [0.6], 0, 0, 0, s.myelin);
    const t0 = performance.now();
    this.v.tick((_, now) => {
      if (id !== this.run) return false;
      const t = performance.now() - t0;
      const fs: number[] = [];
      let glow = 0, release = 0;
      for (let i = 0; i < n; i++) {
        const mine = t - i * gap;
        if (mine < 0) break;
        const b = (mine - push) / go, c = (mine - push - go) / (out || 1);
        glow = Math.max(glow, b < 0 ? mine / push : 1 - b * (s.weak ? 1.4 : 3));
        if (!s.weak && b >= 0 && b < 1 && fs.length < MOST) fs.push(b);
        if (out && c > 0 && c < 1) release = c;
      }
      this.frame(fs, Math.max(0, s.weak ? glow * 0.4 : glow), release, now / 1000, s.myelin);
      return t < push + go + out + last + 60;
    });
  }

  home() { this.v.go(NEURON_VIEWS[this.s.view ?? "whole"]); }
}
