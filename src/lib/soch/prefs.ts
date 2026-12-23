/**
 * "Show Soch": one switch, kept on this device (Settings, or the small button
 * on his pop-up). On unless the student turns it off. Every read and write is
 * wrapped, like lib/reactions/prefs.
 */
export const SOCH_KEY = "vibha:soch";
const EVENT = "vibha:soch-change";

export function readSochOn(): boolean {
  try {
    return localStorage.getItem(SOCH_KEY) !== "off";
  } catch {
    return true;
  }
}

export function writeSochOn(on: boolean): void {
  try {
    if (on) localStorage.removeItem(SOCH_KEY);
    else localStorage.setItem(SOCH_KEY, "off");
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* blocked storage: he stays as he was */
  }
}

export function subscribeSoch(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
