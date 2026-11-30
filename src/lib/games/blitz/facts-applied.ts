import type { BlitzFact } from "./facts";
import { FACTS_AP_CAREER } from "./facts-ap-career";
import { FACTS_AP_AGEING } from "./facts-ap-ageing";
import { FACTS_AP_POSITIVE } from "./facts-ap-positive";
import { FACTS_AP_COMMUNITY } from "./facts-ap-community";
import { FACTS_AP_SPORT } from "./facts-ap-sport";
import { FACTS_AP_WORK } from "./facts-ap-work";
import { FACTS_AP_FORENSIC } from "./facts-ap-forensic";
import { FACTS_AP_SCHOOL } from "./facts-ap-school";
import { FACTS_AP_NEURO } from "./facts-ap-neuro";
import { FACTS_AP_HEALTH } from "./facts-ap-health";
import { FACTS_AP_COUNSELLING } from "./facts-ap-counselling";

/** Applied-field fast facts, one file per field (ids f:901 on). */
export const FACTS_APPLIED: BlitzFact[] = [...FACTS_AP_COUNSELLING, ...FACTS_AP_HEALTH, ...FACTS_AP_NEURO, ...FACTS_AP_SCHOOL, ...FACTS_AP_FORENSIC, ...FACTS_AP_WORK, ...FACTS_AP_SPORT, ...FACTS_AP_COMMUNITY, ...FACTS_AP_POSITIVE, ...FACTS_AP_AGEING, ...FACTS_AP_CAREER];
