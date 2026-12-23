/* Copied from src/components/study/scenes/brain-paths.ts by scripts/models/build-app-page.mjs. Change it there. */
import type { Vec as V3 } from "./states";

/**
 * Where signals run in the 3D brain, in its own scene units (front = -x,
 * up = +y, left = +z). The key points are the measured middles of the real
 * parts, so a path starts and ends where the part is.
 */
const EYE: V3 = [-1.2, -0.77, 0.5], CHIASM: V3 = [-0.52, -0.43, 0.02], LGN: V3 = [0.17, -0.31, 0.42], V1: V3 = [1.5, -0.24, 0.14];
const THAL: V3 = [0.03, -0.12, 0.22], EAR: V3 = [0.02, -0.66, 1.4], MGN: V3 = [0.2, -0.3, 0.34], A1: V3 = [0.02, 0.0, 1.02];
const WERNICKE: V3 = [0.6, -0.02, 1.06], BROCA: V3 = [-0.62, 0.2, 0.96], MOUTH: V3 = [-0.12, 0.28, 1.04];
const M1: V3 = [0.12, 0.86, 0.72], S1: V3 = [0.36, 0.82, 0.76], SPACE: V3 = [0.98, 0.6, 0.58];
const PFC: V3 = [-1.24, 0.42, 0.45], AMY: V3 = [-0.36, -0.43, 0.47], HYP: V3 = [-0.36, -0.37, 0.05], PIT: V3 = [-0.46, -0.62, 0], HIP: V3 = [0.01, -0.43, 0.5];
const PUT: V3 = [-0.31, -0.06, 0.48], SN: V3 = [-0.09, -0.42, 0.17], PONS: V3 = [-0.12, -0.85, 0.1], CB: V3 = [0.68, -0.9, 0.45];
/** The motor and touch paths cross to the other side low in the brainstem. */
const CROSS: V3 = [0.24, -1.34, 0], CORD_R: V3 = [0.46, -1.76, -0.07];

export const PATHS_3D: Record<string, V3[]> = {
  "eye-v1": [EYE, [-0.8, -0.56, 0.24], CHIASM, [-0.2, -0.4, 0.28], LGN, [0.62, -0.18, 0.6], [1.1, -0.2, 0.4], V1],
  "eye-thal": [EYE, [-0.8, -0.56, 0.24], CHIASM, [-0.2, -0.4, 0.28], LGN],
  "thal-v1": [LGN, [0.62, -0.18, 0.6], [1.1, -0.2, 0.4], V1],
  "ear-aud": [EAR, [0.12, -0.95, 0.6], [0.16, -0.98, 0.16], [0.16, -0.55, 0.16], MGN, [0.1, -0.12, 0.62], A1],
  "aud-wer": [A1, [0.3, 0.02, 1.1], WERNICKE],
  arcuate: [WERNICKE, [0.72, 0.3, 0.92], [0.3, 0.52, 0.84], [-0.2, 0.46, 0.84], BROCA],
  "bro-mouth": [BROCA, [-0.36, 0.3, 1.02], MOUTH],
  "motor-down": [M1, [0.02, 0.4, 0.5], [-0.08, -0.05, 0.36], [-0.16, -0.45, 0.22], PONS, [0.08, -1.12, 0.06], CROSS, CORD_R],
  "cord-thal": [CORD_R, [0.3, -1.3, 0.03], [0.08, -0.85, 0.12], [0.04, -0.46, 0.16], [0.08, -0.16, 0.3]],
  "thal-s1": [[0.08, -0.16, 0.3], [0.14, 0.3, 0.48], S1],
  "s1-space": [S1, [0.68, 0.84, 0.66], SPACE],
  "back-front": [[1.35, 0.1, 0.62], [0.8, 0.72, 0.62], [0, 0.98, 0.55], [-0.75, 0.82, 0.52], PFC],
  "front-amy": [PFC, [-1.0, -0.06, 0.42], [-0.68, -0.3, 0.46], AMY],
  "thal-amy": [LGN, [0.0, -0.36, 0.44], AMY],
  "amy-hyp": [AMY, [-0.34, -0.3, 0.26], HYP],
  "hyp-body": [HYP, [-0.05, -0.55, 0.1], [0.06, -1.0, 0.08], [0.24, -1.4, 0.04], [0.46, -1.76, 0.05]],
  "hyp-pit": [HYP, [-0.44, -0.48, 0.02], PIT],
  "pit-blood": [PIT, [-0.52, -0.95, 0.12], [-0.4, -1.5, 0.22]],
  "cx-hip": [[0.95, 0.5, 0.72], [0.6, -0.1, 0.8], [0.28, -0.48, 0.58], HIP],
  "hip-cx": [HIP, [0.32, -0.3, 0.5], [0.4, 0.25, 0.6], [0.1, 0.8, 0.6], [-0.7, 0.72, 0.6]],
  "m1-bg": [M1, [0.0, 0.42, 0.56], PUT],
  "bg-thal": [PUT, [-0.28, -0.15, 0.38], [-0.1, -0.14, 0.27], THAL],
  "thal-m1": [THAL, [0.02, 0.36, 0.42], M1],
  "sn-bg": [SN, [-0.16, -0.26, 0.32], PUT],
  "m1-pons": [M1, [0.0, 0.3, 0.46], [-0.12, -0.35, 0.26], PONS],
  "pons-cb": [PONS, [0.3, -0.86, 0.36], CB],
  "cb-thal": [CB, [0.34, -0.62, 0.18], [0.06, -0.42, 0.08], THAL],
  "med-cord": [[0.16, -1.18, 0.05], [0.3, -1.5, 0.03], [0.46, -1.76, 0.02]],
  "bs-wake": [[0.1, -1.0, 0.06], [0.0, -0.5, 0.1], THAL, [-0.2, 0.5, 0.4], [-0.75, 0.75, 0.45]],
  "cc-cross": [[0, 0.82, 0.55], [-0.05, 0.42, 0.22], [-0.05, 0.34, 0], [-0.05, 0.42, -0.22], [0, 0.82, -0.55]],
};

/** The four dopamine tracts, from where the cells sit to where they end. */
export const DOPAMINE_3D: Record<"mesolimbic" | "mesocortical" | "nigrostriatal" | "tuberoinfundibular", V3[]> = {
  mesolimbic: [[-0.13, -0.41, 0.055], [-0.38, -0.42, 0.13], [-0.63, -0.24, 0.17]],
  mesocortical: [[-0.13, -0.4, 0.04], [-0.45, -0.28, 0.06], [-0.9, -0.16, 0.14], [-1.28, 0.26, 0.3]],
  nigrostriatal: [[-0.09, -0.42, 0.18], [-0.12, -0.24, 0.32], [-0.27, -0.02, 0.45]],
  tuberoinfundibular: [[-0.38, -0.38, 0.03], [-0.44, -0.48, 0.015], [-0.46, -0.6, 0]],
};
