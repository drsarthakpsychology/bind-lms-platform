/**
 * The page the phone app shows inside a web view: the same 3D models as the
 * website, one at a time, with no network. Built into the app by
 * scripts/models/build-app-page.mjs. The app calls window.__vibha.
 */
import { mountModel, type ModelKind } from "./core";
import { Viewer, type Colors, type Model } from "./core/viewer";

type Say = { t: "ready" | "fail" | "turn" } | { t: "pick"; id: string | null };
const w = window as unknown as { ReactNativeWebView?: { postMessage: (s: string) => void }; __vibha?: unknown };
const say = (m: Say) => w.ReactNativeWebView?.postMessage(JSON.stringify(m));

let viewer: Viewer | null = null;
let model: Model<never> | null = null;

function bytesOf(base64: string): ArrayBuffer {
  const s = atob(base64);
  const a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return a.buffer;
}

const api = {
  async start(kind: ModelKind, state: unknown, colors: Colors, low: boolean, still: boolean, brain?: string) {
    try {
      const canvas = document.getElementById("c") as HTMLCanvasElement;
      const overlay = document.getElementById("o") as HTMLElement;
      viewer = new Viewer({ canvas, overlay, colors, level: low ? 0 : undefined, still, onPick: (id) => say({ t: "pick", id }), onLost: () => say({ t: "fail" }), onTurn: () => say({ t: "turn" }) });
      const fit = () => viewer?.size(window.innerWidth, window.innerHeight);
      fit();
      window.addEventListener("resize", fit);
      model = (await mountModel(kind, viewer, brain ? async () => bytesOf(brain) : undefined)) as unknown as Model<never>;
      model.show(state as never);
      requestAnimationFrame(() => requestAnimationFrame(() => say({ t: "ready" })));
    } catch {
      say({ t: "fail" });
    }
  },
  show(state: unknown) { model?.show(state as never); },
  home() { model?.home(); },
  pause(p: boolean) { viewer?.setPaused(p); },
};
w.__vibha = api;
