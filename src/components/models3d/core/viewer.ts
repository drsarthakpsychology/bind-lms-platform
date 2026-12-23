/**
 * The stage every 3D model stands on: one canvas, soft studio light, turning
 * with one finger, tapping a part, numbered dots and one name with a line to
 * its part, named views, and drawing only while something moves. Plain
 * three.js with no React, so the website and the app's model page run the
 * same code.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Vec } from "./states";

/** 2 full, 1 medium, 0 low. */
export type Level = 0 | 1 | 2;
export type Colors = { fg: string; bg: string; brand: string; primary: string; danger: string; card: string };
/** A dot on the model. `front` hides the dot when its spot faces away from the student. */
export type Mark = { id: string; at: THREE.Vector3; text: string; on?: boolean; normal?: THREE.Vector3; /** Hang the number beside the part with a line, so it does not cover a small part. */ away?: boolean };

/** A name beside the model with a line to its part. `big`: the picked part. `hot`: what a medicine changes. */
export type Name = { text: string; at: THREE.Vector3; side?: "left" | "right" | "top" | "bottom"; big?: boolean; hot?: boolean; /** A caption for a whole area, without a line. */ plain?: boolean };

/** What every model offers the page around it. */
export type Model<S> = { show: (state: S) => void; /** Back to the view the page asked for. */ home: () => void };

export type ViewerOptions = {
  canvas: HTMLCanvasElement;
  /** An empty box exactly over the canvas, for the dots and names. */
  overlay: HTMLElement;
  colors: Colors;
  level?: Level;
  still?: boolean;
  onPick?: (id: string | null) => void;
  onLost?: () => void;
  /** The student turned the model by hand. */
  onTurn?: () => void;
};

export function startLevel(): Level {
  if (typeof navigator === "undefined") return 2;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency;
  if ((mem && mem <= 2) || (cores && cores <= 2)) return 0;
  if ((mem && mem <= 4) || (cores && cores <= 4)) return 1;
  return 2;
}

const ease = (f: number) => (f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2);

export class Viewer {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  readonly root = new THREE.Group();
  readonly gl: THREE.WebGLRenderer;
  readonly controls: OrbitControls;
  level: Level;
  colors: Colors;
  still: boolean;
  /** What can be tapped; each has userData.pick, a part's id. */
  pickables: THREE.Object3D[] = [];
  /** Width over height the subject needs; a narrower box steps back to fit. */
  fit = 1.25;
  private marks: { m: Mark; el: HTMLElement }[] = [];
  private names: { n: Name; el: HTMLElement }[] = [];
  private env: THREE.Texture | null = null;
  private entered = false;
  private lines: SVGSVGElement;
  private tickers = new Set<(dt: number, now: number) => boolean>();
  private raf = 0;
  private last = 0;
  private dead = false;
  private paused = false;
  private flight: { t0: number; ms: number; from: THREE.Vector3; fromT: THREE.Vector3; to: THREE.Vector3; toT: THREE.Vector3 } | null = null;
  private slow = { n: 0, bad: 0, warm: 0 };
  private down: [number, number, number] | null = null;
  private opts: ViewerOptions;

  constructor(o: ViewerOptions) {
    this.opts = o;
    this.colors = o.colors;
    this.level = o.level ?? startLevel();
    this.still = o.still ?? false;
    this.gl = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true, powerPreference: "default" });
    this.gl.outputColorSpace = THREE.SRGBColorSpace;
    this.gl.toneMapping = THREE.NoToneMapping;
    this.gl.localClippingEnabled = true;
    this.scene.add(this.root);
    // soft reflections of a bright room give the wet, living look; small phones do without
    if (this.level >= 1) {
      const maker = new THREE.PMREMGenerator(this.gl);
      const room = new RoomEnvironment();
      this.env = maker.fromScene(room, 0.05).texture;
      room.dispose();
      maker.dispose();
      this.scene.environment = this.env;
      this.scene.environmentIntensity = 0.42;
    }
    this.scene.add(new THREE.HemisphereLight("#ffffff", "#8f97b4", this.level >= 1 ? 1.05 : 1.5));
    const key = new THREE.DirectionalLight("#fff6ec", 2.1);
    const rim = new THREE.DirectionalLight("#cfe0ff", 1.1);
    const fill = new THREE.DirectionalLight("#ffffff", 0.45);
    // the lamps ride with the camera, so a part is lit well from every side
    key.position.set(-2.2, 3.4, 3);
    rim.position.set(3, 2.5, -4);
    fill.position.set(3, -1, 3);
    for (const l of [key, rim, fill]) {
      this.camera.add(l);
      this.camera.add(l.target);
    }
    this.scene.add(this.camera);
    this.controls = new OrbitControls(this.camera, o.canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = !this.still;
    this.controls.dampingFactor = 0.14;
    this.controls.rotateSpeed = 0.85;
    this.controls.enableZoom = true;
    // a tap also starts and ends the controls: only a real turn counts as one
    let held = false;
    this.controls.addEventListener("change", () => {
      if (held) { held = false; this.flight = null; o.onTurn?.(); }
      this.invalidate();
    });
    this.controls.addEventListener("start", () => { held = true; });
    this.controls.addEventListener("end", () => { held = false; });
    // the wheel scrolls the page; two fingers, or Ctrl with the wheel, zoom
    o.canvas.addEventListener("wheel", this.onWheel, { capture: true });
    o.canvas.addEventListener("pointerdown", this.onDown);
    o.canvas.addEventListener("pointerup", this.onUp);
    o.canvas.addEventListener("webglcontextlost", this.onLost);
    this.lines = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.lines.setAttribute("style", "position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none");
    o.overlay.appendChild(this.lines);
  }

  private onWheel = (e: WheelEvent) => { if (!e.ctrlKey) e.stopImmediatePropagation(); };
  private onDown = (e: PointerEvent) => { this.down = [e.clientX, e.clientY, performance.now()]; };
  private onUp = (e: PointerEvent) => {
    const d = this.down;
    this.down = null;
    if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 9 || performance.now() - d[2] > 700) return;
    this.opts.onPick?.(this.hit(e.clientX, e.clientY));
  };
  private onLost = (e: Event) => { e.preventDefault(); if (!this.dead) this.opts.onLost?.(); };

  /** The part under a point of the screen. */
  hit(x: number, y: number): string | null {
    const r = this.opts.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.camera);
    for (const h of ray.intersectObjects(this.pickables, true)) {
      let o: THREE.Object3D | null = h.object;
      let seen = true;
      for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) seen = false;
      while (o && !o.userData.pick) o = o.parent;
      if (seen && o && !o.userData.ghost) return o.userData.pick as string;
    }
    return null;
  }

  size(w: number, h: number) {
    if (!w || !h || this.dead) return;
    this.sharp = false;
    this.gl.setPixelRatio(this.ratio(this.level));
    this.gl.setSize(w, h, false);
    const was = this.camera.aspect;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const k = Math.max(1, this.fit / this.camera.aspect) / Math.max(1, this.fit / was);
    if (this.camera.position.lengthSq() > 0 && Math.abs(k - 1) > 0.01) this.camera.position.sub(this.controls.target).multiplyScalar(k).add(this.controls.target);
    this.invalidate();
  }

  /** Moves the camera to a named view, swinging round the model instead of cutting through it. */
  go(v: { pos: Vec; target?: Vec }, ms = 900) {
    const k = Math.max(1, this.fit / this.camera.aspect);
    const toT = new THREE.Vector3(...(v.target ?? [0, 0, 0]));
    const to = new THREE.Vector3(...v.pos).sub(toT).multiplyScalar(k).add(toT);
    if (!this.still && !this.entered && this.scene.children.length) {
      // the first look: the model glides in from a little to the side
      this.entered = true;
      const a = to.clone().sub(toT).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.55).multiplyScalar(1.22).add(toT);
      this.camera.position.copy(a);
      this.controls.target.copy(toT);
      ms = 1150;
    }
    if (this.still || ms <= 0) {
      this.flight = null;
      this.camera.position.copy(to);
      this.controls.target.copy(toT);
      this.controls.update();
      this.invalidate();
      return;
    }
    this.flight = { t0: performance.now(), ms, from: this.camera.position.clone(), fromT: this.controls.target.clone(), to, toT };
    this.invalidate();
  }

  /** Turns the model by hand from the keyboard. */
  turn(az: number, up: number) {
    const s = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
    s.theta -= az;
    s.phi = Math.max(0.12, Math.min(Math.PI - 0.12, s.phi - up));
    this.flight = null;
    this.camera.position.setFromSpherical(s).add(this.controls.target);
    this.controls.update();
    this.invalidate();
  }

  /** Runs `f` on every frame until it returns false. */
  tick(f: (dt: number, now: number) => boolean) {
    this.tickers.add(f);
    this.invalidate();
    return () => { this.tickers.delete(f); };
  }

  setPaused(p: boolean) {
    this.paused = p;
    if (!p) this.invalidate();
  }

  invalidate = () => {
    if (this.dead || this.paused || this.raf) return;
    this.raf = requestAnimationFrame(this.frame);
  };

  private frame = (now: number) => {
    this.raf = 0;
    if (this.dead || this.paused) return;
    clearTimeout(this.rest);
    if (this.sharp) {
      this.sharp = false;
      this.gl.setPixelRatio(this.ratio(this.level));
    }
    const gap = (now - this.last) / 1000;
    const dt = Math.min(0.05, Math.max(0.001, gap));
    this.last = now;
    let busy = false;
    for (const f of [...this.tickers]) {
      if (f(dt, now)) busy = true;
      else this.tickers.delete(f);
    }
    if (this.flight) {
      const { t0, ms, from, fromT, to, toT } = this.flight;
      const f = Math.min(1, Math.max(0, (performance.now() - t0) / ms));
      const e = ease(f);
      const tgt = fromT.clone().lerp(toT, e);
      const a = from.clone().sub(fromT), b = to.clone().sub(toT);
      const la = a.length(), lb = b.length();
      const q = new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
      const dir = a.normalize().applyQuaternion(new THREE.Quaternion().slerp(q, e));
      this.camera.position.copy(tgt).addScaledVector(dir, la + (lb - la) * e);
      this.controls.target.copy(tgt);
      if (f >= 1) this.flight = null;
      else busy = true;
    }
    if (this.controls.update()) busy = true;
    this.gl.render(this.scene, this.camera);
    this.place();
    if (busy) this.watch(gap);
    if (busy || this.tickers.size) this.invalidate();
    else if (this.level < 2 && !this.sharp) this.rest = setTimeout(this.sharpen, 140);
  };

  /** Smaller phones move at a lower sharpness; once the model rests it is drawn once more, full and crisp. */
  private sharp = false;
  private rest: ReturnType<typeof setTimeout> | undefined;
  private ratio(level: Level) { return Math.min([1, 1.5, 2][level], window.devicePixelRatio || 1); }
  private sharpen = () => {
    if (this.dead || this.paused || this.raf || this.ratio(2) === this.ratio(this.level)) return;
    this.sharp = true;
    this.gl.setPixelRatio(this.ratio(2));
    this.gl.render(this.scene, this.camera);
  };

  /** Two seconds of slow drawing lower the sharpness one step. It never goes back up. */
  private watch(gap: number) {
    const s = this.slow;
    if (gap > 0.4) return;
    if (s.warm < 1.5) { s.warm += gap; return; }
    s.n += gap;
    s.bad += gap > 1 / 32 ? gap : 0;
    if (s.n < 2) return;
    if (s.bad / s.n > 0.6 && this.level > 0) {
      this.level = (this.level - 1) as Level;
      this.gl.setPixelRatio(this.ratio(this.level));
      s.warm = 0;
    }
    s.n = 0;
    s.bad = 0;
  }

  /* ------------------------------------------------------- dots and names */

  setMarks(marks: Mark[]) {
    for (const x of this.marks) x.el.remove();
    this.marks = marks.map((m) => {
      const el = document.createElement("span");
      el.textContent = m.text;
      const on = m.on;
      el.setAttribute("style", `position:absolute;left:0;top:0;min-width:24px;height:24px;padding:0 5px;border-radius:12px;display:flex;align-items:center;justify-content:center;font:700 13px/1 inherit;font-size:13px;font-weight:700;border:2px solid ${on ? this.colors.card : "#111111"};background:${on ? this.colors.brand : this.colors.primary};color:${on ? "#ffffff" : "#111111"};pointer-events:none;will-change:transform`);
      this.opts.overlay.appendChild(el);
      return { m, el };
    });
    this.invalidate();
  }

  /** Names on the model, each joined to its part by a line. They stand in a column on the left or right, or on top. */
  setNames(names: Name[]) {
    for (const x of this.names) x.el.remove();
    this.names = names.map((n) => {
      const el = document.createElement("span");
      el.textContent = n.text;
      el.setAttribute("style", n.big
        ? `position:absolute;left:0;top:0;max-width:62%;padding:5px 10px;border-radius:8px;font-size:14px;font-weight:700;line-height:1.2;border:2px solid ${this.colors.fg};background:${this.colors.card};color:${this.colors.fg};pointer-events:none`
        : `position:absolute;left:0;top:0;width:max-content;min-width:min-content;max-width:${n.side === "top" || n.side === "bottom" ? 46 : 28}%;padding:2px 6px;border-radius:6px;font-size:12.5px;font-weight:600;line-height:1.15;background:${n.plain ? "transparent" : this.colors.card};${n.plain ? "opacity:.75;" : ""}color:${n.hot ? this.colors.danger : this.colors.fg};border:1.5px solid ${n.hot ? this.colors.danger : "transparent"};pointer-events:none`);
      this.opts.overlay.appendChild(el);
      // a name on two lines keeps a box as wide as its words, so it covers nothing it need not
      const words = document.createRange();
      words.selectNodeContents(el);
      const wide = Math.ceil(words.getBoundingClientRect().width);
      if (wide && !n.big) { el.style.boxSizing = "content-box"; el.style.maxWidth = "none"; el.style.width = `${wide + 1}px`; }
      return { n, el };
    });
    this.invalidate();
  }

  private place() {
    const w = this.opts.overlay.clientWidth, h = this.opts.overlay.clientHeight;
    if (!w) return;
    const toScreen = (p: THREE.Vector3) => {
      const v = p.clone().applyMatrix4(this.root.matrixWorld).project(this.camera);
      return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h] as [number, number];
    };
    let svg = "";
    const eye = this.camera.position;
    let box: [number, number, number, number] | null = null;
    const line = (x1: number, y1: number, x2: number, y2: number, n: Name) => {
      const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`;
      const c = n.hot ? this.colors.danger : this.colors.fg;
      svg += `<path d="${d}" stroke="${this.colors.card}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${d}" stroke="${c}" stroke-width="${n.big ? 2 : 1.3}" fill="none" stroke-linecap="round"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${n.big ? 4 : 2.6}" fill="${c}" stroke="${this.colors.card}" stroke-width="1"/>`;
    };
    const cols: Record<"left" | "right" | "top" | "bottom", { n: Name; el: HTMLElement; x: number; y: number; h: number; w: number; top: number }[]> = { left: [], right: [], top: [], bottom: [] };
    for (const { n, el } of this.names) {
      const [x, y] = toScreen(n.at);
      const nw = el.offsetWidth, nh = el.offsetHeight;
      if (n.big) {
        // the picked part's name sits in the top corner on its own side, clear of the model
        const left = x < w / 2;
        const nx = left ? 10 : w - nw - 10, ny = 10;
        el.style.transform = `translate(${nx}px,${ny}px)`;
        box = [nx, ny, nx + nw, ny + nh];
        line(left ? nx + Math.min(nw - 14, 40) : nx + Math.max(14, nw - 40), ny + nh, x, y, n);
      } else cols[n.side ?? (x < w / 2 ? "left" : "right")].push({ n, el, x, y, h: nh, w: nw, top: 0 });
    }
    for (const side of ["left", "right"] as const) {
      const c = cols[side].sort((p, q) => p.y - q.y);
      let from = 6;
      for (const i of c) { i.top = Math.max(from, i.y - i.h / 2); from = i.top + i.h + 5; }
      let to = h - 6;
      for (const i of [...c].reverse()) { i.top = Math.min(i.top, to - i.h); to = i.top - 5; }
      for (const i of c) {
        const nx = side === "left" ? 6 : w - i.w - 6;
        i.el.style.transform = `translate(${nx}px,${i.top.toFixed(1)}px)`;
        if (!i.n.plain) line(side === "left" ? nx + i.w : nx, i.top + i.h / 2, i.x, i.y, i.n);
      }
    }
    for (const side of ["top", "bottom"] as const) {
      const c = cols[side].sort((p, q) => p.x - q.x);
      let from = 6;
      for (const i of c) { i.top = Math.max(from, i.x - i.w / 2); from = i.top + i.w + 6; }
      let to = w - 6;
      for (const i of [...c].reverse()) { i.top = Math.min(i.top, to - i.w); to = i.top - 6; }
      for (const i of c) {
        const ny = side === "top" ? 6 : h - i.h - 6;
        i.el.style.transform = `translate(${i.top.toFixed(1)}px,${ny}px)`;
        line(i.top + i.w / 2, side === "top" ? ny + i.h : ny, i.x, i.y, i.n);
      }
    }
    const spots = this.marks.map(({ m, el }) => {
      const facing = !m.normal || m.normal.dot(eye.clone().sub(m.at)) > 0;
      const [x, y] = toScreen(m.at);
      el.style.visibility = facing ? "visible" : "hidden";
      return { el, x, y, ox: x, oy: y, facing, away: m.away };
    });
    const small = spots.filter((s) => s.away);
    if (small.length) {
      const cx = small.reduce((t, s) => t + s.ox, 0) / small.length, cy = small.reduce((t, s) => t + s.oy, 0) / small.length;
      const reach = Math.min(w, h) * 0.2;
      // spread the numbers round the group in the order the parts lie
      const turn = small.map((s) => ({ s, a: Math.atan2(s.oy - cy, s.ox - cx) })).sort((p, q) => p.a - q.a);
      const gap = Math.min(0.75, (Math.PI * 2) / small.length);
      for (let r = 0; r < 12; r++)
        for (let i = 0; i < turn.length && turn.length > 1; i++) {
          const p = turn[i], q = turn[(i + 1) % turn.length];
          const d = (((q.a - p.a) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          if (d < gap) { p.a -= (gap - d) / 2; q.a += (gap - d) / 2; }
        }
      for (const { s, a } of turn) {
        s.x = cx + Math.cos(a) * reach * 1.25;
        s.y = cy + Math.sin(a) * reach;
      }
    }
    // push dots apart so no number covers another
    for (let r = 0; r < 24; r++) {
      let moved = false;
      for (let i = 0; i < spots.length; i++) {
        const a = spots[i];
        if (!a.facing) continue;
        for (let j = i + 1; j < spots.length; j++) {
          const b = spots[j];
          if (!b.facing) continue;
          let dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          if (d >= 28) continue;
          if (d < 0.01) dx = 1;
          const k = (28 - d) / 2 / (d || 1);
          a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
          moved = true;
        }
        if (box && a.x > box[0] - 14 && a.x < box[2] + 14 && a.y < box[3] + 14) a.y = box[3] + 16;
        a.x = Math.max(16, Math.min(w - 16, a.x));
        a.y = Math.max(16, Math.min(h - 16, a.y));
      }
      if (!moved) break;
    }
    for (const s of spots) {
      if (!s.facing) continue;
      s.el.style.transform = `translate(${(s.x - s.el.offsetWidth / 2).toFixed(1)}px,${(s.y - 12).toFixed(1)}px)`;
      if (Math.hypot(s.x - s.ox, s.y - s.oy) > 10) svg += `<path d="M${s.x.toFixed(1)} ${s.y.toFixed(1)} L${s.ox.toFixed(1)} ${s.oy.toFixed(1)}" stroke="${this.colors.fg}" stroke-width="1.5"/>`;
    }
    this.lines.innerHTML = svg;
  }

  /** The last drawn picture, to show while another model is live. */
  snapshot(): string | null {
    try {
      this.gl.render(this.scene, this.camera);
      return this.opts.canvas.toDataURL("image/webp", 0.85);
    } catch {
      return null;
    }
  }

  dispose() {
    this.dead = true;
    if (this.raf) cancelAnimationFrame(this.raf);
    clearTimeout(this.rest);
    const c = this.opts.canvas;
    c.removeEventListener("wheel", this.onWheel, { capture: true });
    c.removeEventListener("pointerdown", this.onDown);
    c.removeEventListener("pointerup", this.onUp);
    this.controls.dispose();
    this.tickers.clear();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry && !m.geometry.userData.shared) m.geometry.dispose();
      for (const x of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) x.dispose();
    });
    this.opts.overlay.replaceChildren();
    this.env?.dispose();
    this.gl.dispose();
    this.gl.forceContextLoss();
    c.removeEventListener("webglcontextlost", this.onLost);
  }
}
