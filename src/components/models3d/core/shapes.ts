/** Small building blocks shared by the neuron, synapse and receptor models. */
import * as THREE from "three";
import type { Vec } from "./states";

/** A repeatable "random" number from 0 to 1. */
export const rnd = (i: number, k = 0) => {
  const x = Math.sin(i * 12.9898 + k * 78.233 + 1.7) * 43758.5453;
  return x - Math.floor(x);
};
export const v3 = (p: Vec) => new THREE.Vector3(...p);
export const curve = (pts: Vec[]) => new THREE.CatmullRomCurve3(pts.map(v3), false, "centripetal");
export const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export function mat(color: string, more: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...more });
}

/** A tube whose thickness changes along the way; `wob` makes it a little uneven, like a living thing. */
export function taper(c: THREE.Curve<THREE.Vector3>, r: (t: number) => number, seg = 32, rad = 10, wob = 0, seed = 0) {
  const g = new THREE.TubeGeometry(c, seg, 1, rad, false);
  const p = g.attributes.position as THREE.BufferAttribute;
  const mid = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    c.getPointAt(i / seg, mid);
    for (let j = 0; j <= rad; j++) {
      const k = i * (rad + 1) + j;
      const a = ((j % rad) / rad) * Math.PI * 2;
      const w = 1 + wob * (Math.sin(i * 1.3 + seed) * 0.6 + Math.sin(a * 2 + i * 0.7 + seed) * 0.4);
      v.fromBufferAttribute(p, k).sub(mid).multiplyScalar(r(i / seg) * w).add(mid);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}

/** Many copies of one shape, each placed and sized on its own. */
export class Many {
  readonly mesh: THREE.InstancedMesh;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3();
  constructor(geo: THREE.BufferGeometry, material: THREE.Material, readonly n: number) {
    this.mesh = new THREE.InstancedMesh(geo, material, n);
    this.mesh.frustumCulled = false;
  }
  set(i: number, p: THREE.Vector3, scale = 1, q?: THREE.Quaternion) {
    this.m.compose(p, q ?? this.q, this.s.setScalar(Math.max(0.0001, scale)));
    this.mesh.setMatrixAt(i, this.m);
  }
  color(i: number, c: THREE.Color) {
    this.mesh.setColorAt(i, c);
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
  done() {
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
