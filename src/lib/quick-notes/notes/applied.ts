import type { QuickNote } from "../types";
import { APPLIED_CAREER } from "./applied-career";
import { APPLIED_AGEING } from "./applied-ageing";
import { APPLIED_POSITIVE } from "./applied-positive";
import { APPLIED_COMMUNITY } from "./applied-community";
import { APPLIED_SPORT } from "./applied-sport";
import { APPLIED_WORK } from "./applied-work";
import { APPLIED_FORENSIC } from "./applied-forensic";
import { APPLIED_SCHOOL } from "./applied-school";
import { APPLIED_NEURO } from "./applied-neuro";
import { APPLIED_HEALTH } from "./applied-health";
import { APPLIED_COUNSELLING } from "./applied-counselling";

/** Applied fields: counselling, health, neuropsychology, school, forensic, work, sport, community, positive, ageing and careers. */
export const APPLIED_NOTES: QuickNote[] = [...APPLIED_COUNSELLING, ...APPLIED_HEALTH, ...APPLIED_NEURO, ...APPLIED_SCHOOL, ...APPLIED_FORENSIC, ...APPLIED_WORK, ...APPLIED_SPORT, ...APPLIED_COMMUNITY, ...APPLIED_POSITIVE, ...APPLIED_AGEING, ...APPLIED_CAREER];
