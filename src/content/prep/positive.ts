import type { PrepQuestion } from "@/lib/prep/types";
import { PART as p01 } from "./positive-01";
import { PART as p02 } from "./positive-02";
import { PART as p03 } from "./positive-03";
import { PART as p04 } from "./positive-04";
import { PART as p05 } from "./positive-05";
import { PART as p06 } from "./positive-06";
import { PART as p07 } from "./positive-07";
import { PART as sportR6 } from "./positive-sport-r6";
import { PART as posR6 } from "./positive-r6";

/** Question bank · positive. Ordered from foundations (difficulty 1) to entrance-topper level (difficulty 4). Content lives in positive-NN.ts part files. */
export const QUESTIONS: PrepQuestion[] = [...p01, ...p02, ...p03, ...p04, ...p05, ...p06, ...p07, ...sportR6, ...posR6].sort((a, b) => a.difficulty - b.difficulty);
