/**
 * Two switches kept on this device (Settings): vibration, on until turned off,
 * and sounds, off until turned on. The study scenes use the same sound switch.
 * Every read and write is wrapped: a private window simply uses the defaults.
 */
export type FeelPref = "sound" | "vibration";
export const FEEL_KEY: Record<FeelPref, string> = { sound: "vibha-scene-sound", vibration: "vibha:vibration" };
const EVENT = "vibha:feel-change";
/** What was chosen on this page, for browsers that block storage. */
const now: Partial<Record<FeelPref, boolean>> = {};

export function readFeel(p: FeelPref): boolean {
  try {
    const v = localStorage.getItem(FEEL_KEY[p]);
    if (v !== null) return v === "1";
  } catch {
    /* blocked storage */
  }
  return now[p] ?? p === "vibration";
}

export function writeFeel(p: FeelPref, on: boolean): void {
  now[p] = on;
  try {
    localStorage.setItem(FEEL_KEY[p], on ? "1" : "0");
  } catch {
    /* works for this page only */
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

export function subscribeFeel(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
