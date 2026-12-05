import type { PrepQuestion } from "@/lib/prep/types";
import { PART as p01 } from "./health-01";
import { PART as p02 } from "./health-02";
import { PART as p03 } from "./health-03";
import { PART as p04 } from "./health-04";
import { PART as r6 } from "./health-r6";
import { PART as commR6 } from "./health-community-r6";
import { PART as p05 } from "./health-05";
import { PART as p06 } from "./health-06";
import { PART as p07 } from "./health-07";

/** Question bank · health. Ordered from foundations (difficulty 1) to entrance-topper level (difficulty 4). Content lives in health-NN.ts part files. */
export const QUESTIONS: PrepQuestion[] = [...p01, ...p02, ...p03, ...p04, ...r6, ...commR6, ...p05, ...p06, ...p07].sort((a, b) => a.difficulty - b.difficulty);
