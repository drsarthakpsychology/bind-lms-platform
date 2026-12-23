import { createStore } from "./store";
import { prefs } from "./storage";

/** Reads a saved Vibration choice. Older builds kept a strength ("off", "light", "medium", "strong"): anything but off is on. */
export const vibrationOn = (v: unknown): boolean => v !== false && v !== "off";

/** Choices kept on this phone (the server keeps notification choices). */
export type LocalSettings = {
  theme: "system" | "light" | "dark";
  /** Vibration. On unless switched off. */
  haptics: boolean;
  /** Small sounds, with the same moments as vibration. Off unless switched on. */
  sounds: boolean;
  /** Reaction pictures after answers (the web's reactions switch). Off unless the student turns it on. */
  reactions: boolean;
  /** Colour-blind friendly colours (the website's switch): right shows blue, wrong shows orange. Kept on this phone. */
  colourBlind: boolean;
  /** How study text is explained: the website's Student / Clinician switch. */
  readAs: "student" | "clinician";
  /** Reading text size in the reader, notes and quick reference (Aa sheet and Settings, Text size). */
  textSize: "small" | "normal" | "large" | "larger";
  /** Space between lines in the same places. */
  lineSpacing: "normal" | "roomy";
  loaded: boolean;
};

const KEY = "vibha.settings.v1";

export const settingsStore = createStore<LocalSettings>({ theme: "system", haptics: true, sounds: false, reactions: false, colourBlind: false, readAs: "student", textSize: "normal", lineSpacing: "normal", loaded: false });

export async function loadSettings(): Promise<void> {
  try {
    const raw = await prefs.get(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<LocalSettings>;
      settingsStore.set({ ...saved, haptics: vibrationOn(saved.haptics), sounds: saved.sounds === true, loaded: true });
    }
    else settingsStore.set({ loaded: true });
  } catch {
    settingsStore.set({ loaded: true });
  }
}

export function updateSettings(patch: Partial<Omit<LocalSettings, "loaded">>): void {
  settingsStore.set(patch);
  const { loaded: _loaded, ...rest } = settingsStore.get();
  void prefs.set(KEY, JSON.stringify(rest)).catch(() => undefined);
}
