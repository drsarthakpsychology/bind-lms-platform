import { wk, type Src } from "../build";
import type { Workup } from "../types";
import { withIdeal } from "../ideal/build";
import { IDEALS } from "../ideal";
import { MOOD_1 } from "./mood-1";
import { MOOD_2 } from "./mood-2";
import { MOOD_3 } from "./mood-3";
import { ANXIETY_1 } from "./anxiety-1";
import { OCD_1 } from "./ocd-1";
import { TRAUMA_1 } from "./trauma-1";
import { PSYCHOSIS_1 } from "./psychosis-1";
import { PERSONALITY_1 } from "./personality-1";
import { SUBSTANCE_1 } from "./substance-1";
import { SUBSTANCE_2 } from "./substance-2";
import { NEURO_1 } from "./neuro-1";
import { EATING_SLEEP } from "./eating-sleep";
import { SLEEP_1 } from "./sleep-1";
import { CHILD_1 } from "./child-1";
import { CHILD_2 } from "./child-2";
import { SOMATIC_1 } from "./somatic-1";
import { PERINATAL_SEXUAL } from "./perinatal-sexual";
import { LATE_LIFE } from "./late-life";
import { LIAISON_2 } from "./liaison-2";
import { FAMILY_DEV } from "./family-dev";
import { MORE_1 } from "./more-1";

const SOURCES: Record<string, Src>[] = [MOOD_1, MOOD_2, MOOD_3, ANXIETY_1, OCD_1, TRAUMA_1, PSYCHOSIS_1, PERSONALITY_1, SUBSTANCE_1, SUBSTANCE_2, NEURO_1, EATING_SLEEP, SLEEP_1, CHILD_1, CHILD_2, SOMATIC_1, PERINATAL_SEXUAL, LATE_LIFE, LIAISON_2, FAMILY_DEV, MORE_1];

/** Every written work-up, by case id, with its ideal path and collateral where one is written. */
export const WORKUPS: Record<string, Workup> = Object.fromEntries(
  SOURCES.flatMap((s) => Object.entries(s)).map(([id, src]) => {
    const w = wk(src);
    return [id, IDEALS[id] ? withIdeal(w, IDEALS[id]) : w];
  }),
);
