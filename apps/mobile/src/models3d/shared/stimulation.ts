/* Copied from src/lib/models/stimulation.ts by scripts/models/build-app-page.mjs. Change it there. */
import type { Vec } from "./states";

/** Where coils and electrodes rest on the head round the 3D brain. Shared by the website and the app. */
export type Placement = "bt" | "bf" | "rul";

/* ---- positions on the real 3D brain (front = -x, up = +y, left = +z) */
export const HEAD_3D = { c: [0, -0.02, 0] as Vec, r: [1.92, 1.5, 1.52] as Vec };
export const PADS_3D: Record<Placement, Vec[]> = {
  // the temple spot: just above the middle of the line from the ear to the corner of the eye
  bt: [[-0.62, -0.2, 1.4], [-0.62, -0.2, -1.4]],
  bf: [[-1.45, 0.42, 0.72], [-1.45, 0.42, -0.72]],
  rul: [[-0.62, -0.2, -1.4], [0.05, 1.4, -0.32]],
};
export const CURRENT_3D: Record<Placement, Vec[]> = {
  bt: [[-0.62, -0.2, 1.42], [-0.5, -0.12, 0.7], [-0.45, -0.1, 0], [-0.5, -0.12, -0.7], [-0.62, -0.2, -1.42]],
  bf: [[-1.42, 0.42, 0.72], [-1.12, 0.36, 0.36], [-1.05, 0.34, 0], [-1.12, 0.36, -0.36], [-1.42, 0.42, -0.72]],
  rul: [[-0.62, -0.2, -1.42], [-0.42, 0.12, -0.92], [-0.2, 0.62, -0.62], [0.05, 1.42, -0.32]],
};

/** Where the student may rest the coil, and what a pulse there does. */
export type Spot = "prefrontal" | "motor" | "broca" | "parietal" | "occipital";
export const SPOTS: Record<Spot, { name: string; at: Vec; text: string }> = {
  prefrontal: { name: "Left front (DLPFC)", at: [-0.92, 0.68, 0.78], text: "This is the usual target for depression. The person feels tapping on the scalp; the effect builds over weeks." },
  motor: { name: "Motor strip", at: [0.12, 0.88, 0.74], text: "One pulse here makes the opposite thumb twitch. That twitch is used to set the right strength for each person (the motor threshold)." },
  broca: { name: "Speech (Broca)", at: [-0.62, 0.22, 1.02], text: "Fast pulses here can stop speech for a moment. This is used to map language before brain surgery." },
  parietal: { name: "Parietal", at: [0.82, 0.72, 0.66], text: "Used in research on attention and touch. It is not a standard treatment." },
  occipital: { name: "Back (vision)", at: [1.55, 0.02, 0.42], text: "A pulse here can make the person see a brief flash of light (a phosphene)." },
};
export const SPOT_IDS = Object.keys(SPOTS) as Spot[];

