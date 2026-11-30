import type { QuickNote } from "../types";
import { PSYCHOMETRIC_NOTES } from "./psychometrics";
import { RESEARCH_NOTES } from "./research-methods";
import { STATS_NOTES } from "./statistics";

/** Research methods, statistics and psychometrics notes, in teaching order. */
export const METHODS_NOTES: QuickNote[] = [...RESEARCH_NOTES, ...STATS_NOTES, ...PSYCHOMETRIC_NOTES];
