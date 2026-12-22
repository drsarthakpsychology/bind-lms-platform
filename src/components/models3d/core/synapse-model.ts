/**
 * The one synapse, cut open at the front: a nerve ending with its vesicles,
 * calcium channels, transporter pump and a mitochondrion that carries the MAO
 * enzyme; the gap; and the next cell with its receptors. The gap is drawn
 * wider than life so the messenger can be seen crossing it.
 */
import * as THREE from "three";
import { Many, mat, rnd, smooth } from "./shapes";
import type { Model, Name, View, Viewer } from "./viewer";

export type SynapseStep = "rest" | "signal" | "calcium" | "release" | "bind" | "reuptake" | "breakdown";
export type SynapseDrug = "none" | "ssri" | "maoi" | "amph" | "botox" | "antag";
export type SynapseState = {
  step: SynapseStep;
  drug: SynapseDrug;
  /** Goes up when the same step should play again. */
  run?: number;
  /** A steady picture instead of a step: how full the gap is (0 to 1) and how many receptors are on the next cell. */
  steady?: { gap: number; receptors: number };
  tx?: string;
  /** This messenger is broken down by MAO inside the ending. */
  mao?: boolean;
  /** A second messenger with its own pump (an SNRI blocks both). */
  tx2?: string;
  names?: boolean;
  view?: "whole" | "gap";
};
export const SYNAPSE_VIEWS: Record<"whole" | "gap", View> = {
  whole: { id: "whole", name: "Whole synapse", pos: [1.1, 1.9, 7.6], target: [0, 0.34, 0] },
  gap: { id: "gap", name: "Close to the gap", pos: [0.7, 1.0, 5.2], target: [0.05, 0.1, 0.1] },
};

const TX = "#f39a2b", TX2 = "#1f9e94", PRE = "#a9bbf0", POST = "#f3c9ad", CUT = 2.5;
const FLOOR = 0.3, TOP = -0.24, NV = 9, PER = 4, NM = NV * PER, NR = 7;
const DOCKED = 4;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const HOME = Array.from({ length: NV }, (_, k) => (k < DOCKED ? V(-0.72 + k * 0.48, 0.66 + 0.05 * (k % 2), 0.05 + 0.22 * (k % 2)) : V([-0.62, -0.12, 0.42, -0.36, 0.2][k - DOCKED], [1.08, 1.14, 1.1, 1.52, 1.56][k - DOCKED], [0, 0.2, 0.02, 0.1, -0.05][k - DOCKED])));
const RECEPT = Array.from({ length: NR }, (_, k) => V(-0.93 + k * 0.31, TOP + 0.09, k % 2 ? -0.02 : 0.34));
const PUMP = V(1.16, 0.62, 0.5), PUMP2 = V(-1.16, 0.74, 0.5), CHANNEL = [V(-1.12, 0.5, 0.36), V(0.96, 0.36, 0.05)];
const MITO = V(0.78, 1.5, -0.1);

/** A membrane bag seen cut open at the front, with a visible cut edge. */
function shell(outer: [number, number][], thick: number, seg: number) {
  const inner = outer.map(([r, y], i) => {
    const a = outer[Math.max(0, i - 1)], b = outer[Math.min(outer.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [Math.max(0, r + (dy / l) * thick), y - (dx / l) * thick] as [number, number];
  });
  const pts = (l: [number, number][]) => l.map(([r, y]) => new THREE.Vector2(r, y));
  const a0 = CUT / 2, len = Math.PI * 2 - CUT;
  const out = new THREE.LatheGeometry(pts(outer), seg, a0, len);
  const inn = new THREE.LatheGeometry(pts(inner), seg, a0, len);
  const face = new THREE.Shape([...pts(outer), ...pts(inner).reverse()]);
  const edges = [a0, a0 + len].map((a) => new THREE.ShapeGeometry(face).rotateY(a - Math.PI / 2));
  return { out, inn, edges };
}

type Mol = { path: THREE.Vector3[]; t0: number; ms: number; at: THREE.Vector3; size: number; toSize: number; fromSize: number; float: boolean };

export class SynapseModel implements Model<SynapseState> {
  private g = new THREE.Group();
  private mol: Many;
  private mols: Mol[];
  private ves: THREE.Mesh[] = [];
  private vesAt: { from: THREE.Vector3; to: THREE.Vector3; a: number; b: number }[];
  private rec: THREE.Mesh[] = [];
  private blocks: THREE.Mesh[] = [];
  private chan: THREE.MeshStandardMaterial;
  private pump: THREE.Mesh;
  private pumpStop: THREE.Mesh;
  private pump2: THREE.Mesh;
  private pumpStop2: THREE.Mesh;
  private maoStop: THREE.Mesh;
  private snips: THREE.Mesh;
  private amph: Many;
  private ca: Many;
  private ring: THREE.Mesh;
  private postMat: THREE.MeshStandardMaterial;
  private s: SynapseState | null = null;
  private run = 0;

  constructor(private v: Viewer) {
    v.fit = 1.3;
    v.root.add(this.g);
    const low = v.level === 0, seg = low ? 28 : 56;
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, pick?: string) => {
      const o = new THREE.Mesh(geo, m);
      if (pick) o.userData.pick = pick;
      this.g.add(o);
      return o;
    };
    const bag = (outer: [number, number][], color: string, edge: string, pick: string) => {
      const s = shell(outer, 0.07, seg);
      const m = mat(color, { side: THREE.DoubleSide, roughness: 0.55 });
      const e = mat(edge, { side: THREE.DoubleSide, roughness: 0.7 });
      add(s.out, m, pick);
      add(s.inn, m, pick);
      for (const x of s.edges) add(x, e, pick);
      return m;
    };
    // the nerve ending: axon on top, swelling into the button, flat where it faces the gap
    const ending = new THREE.SplineCurve([[0.3, 2.75], [0.31, 2.4], [0.44, 2.12], [0.98, 1.85], [1.34, 1.35], [1.36, 0.85], [1.18, 0.46], [0.92, FLOOR + 0.015], [0.5, FLOOR], [0, FLOOR]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(low ? 26 : 48).map((p) => [Math.max(0, p.x), p.y] as [number, number]);
    bag(ending, PRE, "#6f86d6", "ending");
    const next = new THREE.SplineCurve([[0, TOP], [0.7, TOP], [1.08, TOP - 0.03], [1.36, TOP - 0.24], [1.28, TOP - 0.6], [0.86, TOP - 0.88], [0.5, TOP - 1.05], [0.44, TOP - 1.35]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(low ? 24 : 44).map((p) => [Math.max(0, p.x), p.y] as [number, number]).reverse();
    this.postMat = bag(next, POST, "#d99a73", "next");
    // the thick, busy patch of wall that holds the receptors
    const pad = add(new THREE.CylinderGeometry(1.0, 0.94, 0.07, seg, 1, false, CUT / 2, Math.PI * 2 - CUT), mat("#e2a37e", { side: THREE.DoubleSide }), "next");
    pad.position.y = TOP - 0.11;
    // receptors: five parts round a middle hole
    const one = (() => {
      const g = new THREE.CapsuleGeometry(0.036, 0.17, 4, 8);
      const pos: number[] = [], nor: number[] = [], idx: number[] = [];
      for (let k = 0; k < 5; k++) {
        const c = g.clone().rotateX(0.16).translate(0, 0, 0.056).rotateY((k / 5) * Math.PI * 2);
        const base = pos.length / 3;
        pos.push(...(c.attributes.position.array as unknown as number[]));
        nor.push(...(c.attributes.normal.array as unknown as number[]));
        for (const i of c.index!.array) idx.push(i + base);
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
      out.setIndex(idx);
      return out;
    })();
    for (const p of RECEPT) {
      const r = add(one, mat("#8f78d8", { roughness: 0.35 }), "receptor");
      r.position.copy(p);
      this.rec.push(r);
      const b = add(new THREE.BoxGeometry(0.1, 0.09, 0.1), mat("#2b2b2b"), "receptor");
      b.position.copy(p).add(V(0, 0.15, 0));
      this.blocks.push(b);
    }
    // calcium channels, the pump and the mitochondrion
    this.chan = mat("#e9e9e9", { roughness: 0.35 });
    for (const c of CHANNEL) for (const x of [-0.055, 0.055]) {
      const m = add(new THREE.CapsuleGeometry(0.045, 0.16, 4, 10), this.chan, "channel");
      m.position.copy(c).add(V(x, 0, 0));
    }
    this.pump = add(new THREE.CapsuleGeometry(0.1, 0.16, 6, 16), mat("#4fae7b", { roughness: 0.35 }), "pump");
    this.pump.position.copy(PUMP);
    this.pump.rotation.z = 0.9;
    this.pumpStop = add(new THREE.BoxGeometry(0.17, 0.17, 0.17), mat(v.colors.danger), "pump");
    this.pumpStop.position.copy(PUMP).add(V(0.16, -0.13, 0.04));
    this.pump2 = add(new THREE.CapsuleGeometry(0.1, 0.16, 6, 16), mat(TX2, { roughness: 0.35 }), "pump");
    this.pump2.position.copy(PUMP2);
    this.pump2.rotation.z = -0.9;
    this.pumpStop2 = add(new THREE.BoxGeometry(0.17, 0.17, 0.17), mat(v.colors.danger), "pump");
    this.pumpStop2.position.copy(PUMP2).add(V(-0.16, -0.13, 0.04));
    const mito = add(new THREE.CapsuleGeometry(0.17, 0.36, 8, 20), mat("#e58d78", { roughness: 0.45 }), "mao");
    mito.position.copy(MITO);
    mito.rotation.z = 1.15;
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.012, 6, 24), mat("#c46b57"));
      b.position.y = -0.17 + i * 0.113;
      b.rotation.x = Math.PI / 2;
      mito.add(b);
    }
    this.maoStop = add(new THREE.BoxGeometry(0.15, 0.15, 0.15), mat(v.colors.danger), "mao");
    this.maoStop.position.copy(MITO).add(V(-0.1, 0.02, 0.22));
    // botulinum toxin: the pieces that would pull the vesicles open are cut
    this.snips = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.025, 40, 1, false, CUT / 2, Math.PI * 2 - CUT), mat(v.colors.danger, { transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
    this.snips.position.y = FLOOR + 0.1;
    this.g.add(this.snips);
    /* vesicles and messenger */
    const bubble = mat("#ffffff", { transparent: true, opacity: 0.42, roughness: 0.15, depthWrite: false });
    this.vesAt = HOME.map((p) => ({ from: p.clone(), to: p.clone(), a: 1, b: 1 }));
    for (const p of HOME) {
      const m = add(new THREE.SphereGeometry(0.17, low ? 14 : 24, low ? 10 : 18), bubble, "vesicle");
      m.renderOrder = 4;
      m.position.copy(p);
      this.ves.push(m);
    }
    this.mol = new Many(new THREE.IcosahedronGeometry(0.052, low ? 1 : 2), mat("#ffffff", { roughness: 0.3 }), NM);
    for (let i = 0; i < NM; i++) this.mol.color(i, new THREE.Color(TX));
    this.mol.mesh.userData.pick = "messenger";
    this.g.add(this.mol.mesh);
    this.mols = Array.from({ length: NM }, (_, i) => {
      const p = this.inside(i);
      return { path: [p, p], t0: 0, ms: 1, at: p.clone(), size: 1, toSize: 1, fromSize: 1, float: false };
    });
    this.amph = new Many(new THREE.OctahedronGeometry(0.07), mat(v.colors.danger), 5);
    this.g.add(this.amph.mesh);
    this.ca = new Many(new THREE.SphereGeometry(0.036, 10, 8), mat("#2f7fd6", { emissive: "#2f7fd6", emissiveIntensity: 0.3 }), 16);
    this.g.add(this.ca.mesh);
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.055, 12, 36), new THREE.MeshStandardMaterial({ color: v.colors.primary, emissive: v.colors.primary, emissiveIntensity: 0.5 }));
    this.ring.rotation.x = Math.PI / 2;
    this.g.add(this.ring);
    v.pickables = [this.g];
  }

  /** Where molecule i sits inside its vesicle. */
  private inside(i: number, k = i % NV) {
    const j = Math.floor(i / NV);
    const a = (j / PER) * Math.PI * 2 + k;
    return HOME[k].clone().add(V(Math.cos(a) * 0.075, Math.sin(a) * 0.075, (j % 2 ? 0.05 : -0.04)));
  }
  private inGap(i: number) {
    return V(-1.0 + rnd(i, 8) * 2.0, TOP + 0.2 + rnd(i, 9) * 0.26, -0.15 + rnd(i, 10) * 0.75);
  }

  /** Where every molecule belongs in a state, and the way there. */
  private plan(s: SynapseState) {
    const out: { path: THREE.Vector3[]; size: number; float: boolean; wait: number }[] = [];
    const docked = this.mols.map((_, i) => i).filter((i) => i % NV < DOCKED);
    const freed = s.drug === "maoi" ? NM * 0.62 : docked.length;
    const free = (i: number) => (s.drug === "maoi" ? i < freed : i % NV < DOCKED);
    const gap = s.steady ? Math.round(s.steady.gap * NM) : 0;
    let seat = 0;
    for (let i = 0; i < NM; i++) {
      const now = this.mols[i].at.clone();
      const go = (p: THREE.Vector3, size = 1, float = false, via: THREE.Vector3[] = [], wait = rnd(i, 14) * 350) => out.push({ path: [now, ...via, p], size, float, wait });
      const home = this.inside(i);
      // a vesicle that has come down to the wall brings its messenger along
      if (!s.steady && i % NV < DOCKED && (s.step === "calcium" || (s.drug === "botox" && ["release", "bind", "reuptake"].includes(s.step)))) home.y += FLOOR + 0.19 - HOME[i % NV].y;
      const door = V(home.x, FLOOR - 0.02, home.z);
      const inEnd = now.y > FLOOR;
      const out2 = inEnd ? [door] : [];
      if (s.steady) {
        if (i < gap) {
          const bind = s.drug !== "antag" && seat < Math.min(s.steady.receptors, Math.ceil(gap / 4));
          go(bind ? this.seatAt(seat++, s.steady.receptors) : this.inGap(i), 1, !bind, out2);
        } else go(home, 1, false, inEnd ? [] : [PUMP.clone()]);
        continue;
      }
      const early = s.step === "rest" || s.step === "signal" || s.step === "calcium";
      if (s.drug === "amph" && !(s.step === "rest" || s.step === "signal")) {
        // pushed out backwards through the pump, with no signal needed
        const leak = i % 2 === 0;
        if (!leak) go(home);
        else if (s.step !== "calcium" && s.step !== "release" && seat < NR) go(RECEPT[seat++].clone().add(V(0, 0.15, 0)), 1, false, inEnd ? [PUMP.clone()] : []);
        else go(this.inGap(i), 1, true, inEnd ? [PUMP.clone()] : []);
        continue;
      }
      if (early || s.drug === "botox" || !free(i)) { go(home, 1, false, now.y < FLOOR ? [PUMP.clone()] : []); continue; }
      if (s.step === "release") { go(this.inGap(i), 1, true, out2); continue; }
      const stays = s.drug === "ssri" || s.drug === "antag";
      if (s.step === "bind" || (s.drug === "ssri" && s.step !== "breakdown") || (stays && s.step === "breakdown")) {
        if (s.drug !== "antag" && seat < NR) go(RECEPT[seat++].clone().add(V(0, 0.15, 0)), 1, false, out2);
        else go(this.inGap(i), 1, true, out2);
        continue;
      }
      // back through the pump; then some meets MAO, the rest is packed again
      const back = inEnd ? [] : [PUMP.clone().add(V(0.12, -0.14, 0)), PUMP.clone()];
      const wait = (i % 8) * 170;
      if (s.step === "reuptake") { go(V(0.72 + rnd(i, 15) * 0.36, 0.72 + rnd(i, 16) * 0.4, 0.12 + rnd(i, 17) * 0.4), 1, false, back, wait); continue; }
      if (s.drug !== "maoi" && i % 3 === 0) go(MITO.clone().add(V(-0.05, -0.05, 0.2)), 0, false, back, wait);
      else go(home, 1, false, back, wait);
    }
    return out;
  }
  private seatAt(k: number, count: number) {
    const on = this.seats(count);
    return RECEPT[on[k % on.length]].clone().add(V(0, 0.15, 0));
  }
  /** Which receptors are present when the next cell has fewer of them. */
  private seats(count: number) {
    const all = [3, 1, 5, 0, 6, 2, 4];
    return all.slice(0, Math.max(1, Math.min(NR, count)));
  }

  show(s: SynapseState) {
    const was = this.s;
    this.s = s;
    const same = was && was.step === s.step && was.drug === s.drug && was.run === s.run && JSON.stringify(was.steady) === JSON.stringify(s.steady);
    if (!was || (was.view ?? "whole") !== (s.view ?? "whole")) this.v.go(SYNAPSE_VIEWS[s.view ?? "whole"], was ? 900 : 0);
    this.labels(s);
    if (same) return;
    const id = ++this.run;
    const t0 = performance.now();
    const order = ["rest", "signal", "calcium", "release", "bind", "reuptake", "breakdown"].indexOf(s.step);
    const flowing = s.drug !== "botox" && order >= 3;
    // vesicles: the ones at the wall open and flatten into it; new ones form once the messenger is packed again
    const open = !s.steady && flowing && s.drug !== "amph" && order < 6;
    this.vesAt = this.vesAt.map((_, k) => {
      const m = this.ves[k], dock = k < DOCKED || (s.drug === "maoi" && k < DOCKED + 2);
      const to = HOME[k].clone();
      if (dock && !s.steady && order >= 2 && order < 6) to.y = FLOOR + 0.19;
      if (open && dock) to.y = FLOOR + 0.03;
      return { from: m.position.clone(), to, a: m.scale.x, b: open && dock ? 0.02 : 1 };
    });
    this.plan(s).forEach((p, i) => {
      const m = this.mols[i];
      const len = p.path.reduce((t, q, k) => (k ? t + q.distanceTo(p.path[k - 1]) : 0), 0);
      Object.assign(m, { path: p.path, t0: t0 + p.wait + (open && s.step === "release" ? 420 : 0), ms: 450 + len * 620, fromSize: m.size, toSize: p.size, float: p.float });
    });
    const present = new Set(s.steady ? this.seats(s.steady.receptors) : RECEPT.map((_, k) => k));
    const got = s.steady ? Math.min(1, s.steady.gap * 1.6) : s.drug === "antag" || s.drug === "botox" ? 0 : s.drug === "amph" ? (order >= 4 ? 1 : 0) : s.step === "bind" ? 1 : s.drug === "ssri" && order >= 4 ? 1 : 0;
    const blocked = s.drug === "ssri";
    this.pumpStop.visible = blocked;
    this.pump2.visible = !!s.tx2;
    this.pumpStop2.visible = !!s.tx2 && blocked;
    if (!was || was.tx2 !== s.tx2) for (let i = 0; i < NM; i++) this.mol.color(i, new THREE.Color(s.tx2 && Math.floor(i / 2) % 2 ? TX2 : TX));
    this.maoStop.visible = s.drug === "maoi";
    this.snips.visible = s.drug === "botox" && (order >= 2 || !!s.steady);
    this.amph.mesh.visible = s.drug === "amph";
    this.blocks.forEach((b, k) => { b.visible = s.drug === "antag" && present.has(k); });
    const caOn = s.step === "calcium" || s.step === "release";
    this.chan.color.set(caOn ? this.v.colors.primary : "#e9e9e9");
    const off = new THREE.Color("#8f78d8"), on = new THREE.Color(this.v.colors.brand);
    const from = this.rec.map((r) => (r.material as THREE.MeshStandardMaterial).color.clone());
    const at = V(0, 0, 0);
    const draw = (t: number) => {
      const f = smooth(Math.min(1, t / 650));
      this.vesAt.forEach((x, k) => {
        this.ves[k].position.lerpVectors(x.from, x.to, f);
        const g = smooth(Math.min(1, Math.max(0, (t - (x.b < x.a ? 380 : 0)) / 520)));
        const sc = Math.max(0.001, x.a + (x.b - x.a) * g);
        this.ves[k].scale.set(sc, x.b < x.a ? Math.max(0.001, sc * (1 - 0.4 * g)) : sc, sc);
        this.ves[k].visible = sc > 0.03;
      });
      let moving = false;
      this.mols.forEach((m, i) => {
        const k = Math.min(1, Math.max(0, (t0 + t - m.t0) / m.ms));
        if (k < 1) moving = true;
        along(m.path, smooth(k), at);
        const w = m.float ? smooth(k) : 0;
        if (w) at.add(V(Math.sin(t / 420 + i) * 0.05, Math.cos(t / 360 + i * 1.7) * 0.035, Math.sin(t / 500 + i * 0.6) * 0.05).multiplyScalar(w));
        m.at.copy(at);
        m.size = m.fromSize + (m.toSize - m.fromSize) * smooth(Math.max(0, (k - 0.75) * 4));
        this.mol.set(i, at, m.size);
      });
      this.mol.done();
      const lit = smooth(Math.min(1, Math.max(0, (t - 700) / 700)));
      this.rec.forEach((r, k) => {
        const m = r.material as THREE.MeshStandardMaterial;
        m.color.copy(from[k]).lerp(got > 0.3 ? on : off, lit);
        const sc = present.has(k) ? 1 : 0.001;
        r.scale.setScalar(r.scale.x + (sc - r.scale.x) * f);
      });
      this.postMat.emissive.set(this.v.colors.brand);
      this.postMat.emissiveIntensity = got * 0.2 * lit;
      this.ring.visible = s.step === "signal" && !s.steady && t < 1100;
      this.ring.position.y = 2.75 - 0.95 * Math.min(1, t / 1000);
      this.ring.scale.setScalar(1 + 1.1 * smooth(Math.max(0, t / 1000 - 0.55) * 2));
      this.ca.mesh.visible = s.step === "calcium" && !s.steady;
      if (this.ca.mesh.visible) {
        for (let i = 0; i < this.ca.n; i++) {
          const c = CHANNEL[i % 2];
          const k = Math.min(1, Math.max(0, (t - rnd(i, 21) * 1600) / 1500));
          at.set(c.x + (rnd(i, 22) - 0.5) * 0.3 * Math.abs(k - 0.45) * 2.2 + (c.x < 0 ? -0.12 : 0.1) * (1 - k), c.y - 0.42 + k * 0.85, c.z + 0.16 * (1 - k) + (rnd(i, 23) - 0.5) * 0.2);
          this.ca.set(i, at, k <= 0 ? 0.6 : 1);
        }
        this.ca.done();
      }
      if (this.amph.mesh.visible) {
        for (let i = 0; i < this.amph.n; i++) {
          const k = order >= 1 ? smooth(Math.min(1, t / 900)) : 0;
          at.set(1.45 + i * 0.08, 0.1 + 0.09 * (i % 2), 0.55).lerp(V(0.75 - i * 0.12, 0.92 + 0.12 * (i % 3), 0.3), was?.drug === "amph" && order > 1 ? 1 : k);
          this.amph.set(i, at);
        }
        this.amph.done();
      }
      return moving;
    };
    if (this.v.still || !was) { draw(60000); if (this.v.still) return this.v.invalidate(); }
    const floats = this.mols.some((m) => m.float);
    this.v.tick(() => {
      if (id !== this.run) return false;
      const t = performance.now() - t0;
      const moving = draw(was ? t : 60000 + t);
      return moving || t < 1500 || (s.step === "calcium" && t < 3300) || (floats && t < 9000);
    });
  }

  private labels(s: SynapseState) {
    if (s.names === false) return this.v.setNames([]);
    const tx = s.tx ?? "messenger";
    const blocked = s.drug === "ssri";
    const free = !!s.steady || (["release", "bind"].includes(s.step) && s.drug !== "botox");
    const names: Name[] = [
      { text: "nerve ending", at: V(-0.95, 1.86, -0.3), side: "left" },
      { text: "vesicle", at: HOME[DOCKED].clone(), side: "left" },
      ...(s.tx2 ? [{ text: `${s.tx2} pump${blocked ? " blocked" : ""}`, at: PUMP2.clone(), side: "left" as const, hot: blocked }] : [{ text: "calcium channel", at: CHANNEL[0].clone(), side: "left" as const }]),
      { text: free ? (s.tx2 ? "both in the gap" : `${tx} in the gap`) : "gap", at: V(-0.98, 0.04, 0.3), side: "left" },
      { text: "next cell", at: V(-1.2, TOP - 0.42, 0.2), side: "left" },
      { text: s.drug === "maoi" ? "MAO blocked" : "MAO enzyme", at: MITO.clone(), side: "right", hot: s.drug === "maoi" },
      { text: s.tx2 ? `${tx} pump${blocked ? " blocked" : ""}` : blocked ? "pump blocked" : s.drug === "amph" ? "pump runs backwards" : "pump", at: PUMP.clone(), side: "right", hot: s.drug === "ssri" || s.drug === "amph" },
      { text: s.drug === "antag" ? "receptors blocked" : "receptors", at: RECEPT[6].clone(), side: "right", hot: s.drug === "antag" },
    ];
    const noMao = s.mao === false;
    const close = s.view === "gap";
    this.v.setNames(names.filter((n) => !(noMao && /MAO/.test(n.text)) && !(s.steady && (/calcium/.test(n.text) || (s.drug !== "maoi" && /MAO/.test(n.text)))) && !(close && /ending|vesicle|calcium|MAO/.test(n.text))));
  }

  home() { this.v.go(SYNAPSE_VIEWS[this.s?.view ?? "whole"]); }
}

/** A point a share of the way along straight pieces, by length. */
function along(path: THREE.Vector3[], f: number, out: THREE.Vector3) {
  let total = 0;
  for (let i = 1; i < path.length; i++) total += path[i].distanceTo(path[i - 1]);
  let want = total * f;
  for (let i = 1; i < path.length; i++) {
    const d = path[i].distanceTo(path[i - 1]);
    if (want <= d || i === path.length - 1) return out.lerpVectors(path[i - 1], path[i], d ? Math.min(1, want / d) : 1);
    want -= d;
  }
  return out.copy(path[path.length - 1]);
}

