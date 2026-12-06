import type { InterviewQuestion } from "@/lib/prep/types";
import { ACADEMIC_1 } from "./academic-1";
import { ACADEMIC_2 } from "./academic-2";
import { ACADEMIC_3 } from "./academic-3";

/** Mock interview bank · academic. Ordered from foundation (1) to advanced (4). */
export const INTERVIEWS: InterviewQuestion[] = [...ACADEMIC_1, ...ACADEMIC_2, ...ACADEMIC_3].sort((a, b) => a.difficulty - b.difficulty);
