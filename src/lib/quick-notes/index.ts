/**
 * Quick Notes: the typed notes, in the audit's priority order. Pure data, no
 * server code, so tests and the module pages can import it freely.
 */
import { CRITERIA_A } from "./notes/criteria-a";
import { CRITERIA_B } from "./notes/criteria-b";
import { CRITERIA_C } from "./notes/criteria-c";
import { DIFFERENTIALS, DISTINCTIONS } from "./notes/compare";
import { PHARM } from "./notes/pharm";
import { PHARM_B } from "./notes/pharm-b";
import { ASSESSMENTS } from "./notes/assessment";
import { THERAPIES } from "./notes/therapy";
import { THEORIES } from "./notes/theory";
import { DEEPEN } from "./notes/deepen";
import { DEEPEN_B } from "./notes/deepen-b";
import { SCRIPTS } from "./notes/scripts";
import { SCALES } from "./notes/scales";
import { TESTING } from "./notes/testing";
import { LAW_NOTES } from "./notes/law";
import { CRISIS_CULTURE } from "./notes/crisis-culture";
import { THERAPIES_MORE } from "./notes/therapy-more";
import { CORE_FIELDS } from "./notes/core-fields";
import { APPLIED_NOTES } from "./notes/applied";
import { METHODS_NOTES } from "./notes/methods";
import { QUICK_ID, type QuickNote } from "./types";

export * from "./types";

/** The first 40, ADHD first (the template), then the audit's order. */
const ORDER = [
  "criteria-adhd", "criteria-mdd", "criteria-bipolar", "criteria-schizophrenia", "criteria-gad", "criteria-panic", "criteria-ocd", "criteria-ptsd", "criteria-autism", "criteria-bpd", "criteria-aud", "criteria-eating", "criteria-delirium", "criteria-ncd",
  "compare-psychosis-duration", "compare-delirium-dementia-depression", "compare-bipolar2-bpd-adhd", "compare-grief", "compare-ocd-ocpd-gad", "diff-low-mood", "diff-first-psychosis", "compare-somatic", "compare-personality-clusters",
  "pharm-antipsychotic-movement", "pharm-lithium", "pharm-antidepressants", "pharm-clozapine", "pharm-mood-stabilisers", "pharm-alcohol-withdrawal",
  "assess-mse", "assess-scales", "assess-suicide-risk", "assess-iq-personality",
  "therapy-cbt", "therapy-exposure", "therapy-dbt", "therapy-mi",
  "theory-defences", "theory-development", "theory-learning",
];

/** The bedside library added after the first 40: scripts, scales, testing, law, crisis, culture, therapy skills, more criteria and medicines. */
const MORE: QuickNote[] = [...SCRIPTS, ...SCALES, ...TESTING, ...LAW_NOTES, ...CRISIS_CULTURE, ...THERAPIES_MORE, ...CRITERIA_C, ...PHARM_B, ...METHODS_NOTES, ...APPLIED_NOTES, ...CORE_FIELDS];
export const FIRST_40 = ORDER;

/** The bedside library right after the first 40: each carries the same bedside depth (./notes/deepen-b). */
export const BEDSIDE_LIBRARY: string[] = [...SCRIPTS, ...SCALES, ...TESTING, ...LAW_NOTES, ...CRISIS_CULTURE, ...THERAPIES_MORE].map((n) => n.id);

/** Each note with its bedside depth (./notes/deepen) merged on. */
function deepen(n: QuickNote): QuickNote {
  const d = DEEPEN[n.id] ?? DEEPEN_B[n.id];
  if (!d) return n;
  return { ...n, more: [...(n.more ?? []), ...d.more], example: n.example ?? d.example, keywords: [...(n.keywords ?? []), ...(d.keywords ?? [])] };
}

const ALL: QuickNote[] = [...CRITERIA_A, ...CRITERIA_B, ...DISTINCTIONS, ...DIFFERENTIALS, ...PHARM, ...ASSESSMENTS, ...THERAPIES, ...THEORIES, ...MORE].map(deepen);
const BY_ID = new Map(ALL.map((n) => [n.id, n]));

export const QUICK_NOTES: QuickNote[] = [...ORDER, ...MORE.map((n) => n.id)].map((id) => BY_ID.get(id)).filter((n): n is QuickNote => !!n);

export function quickNoteById(id: string): QuickNote | undefined {
  return QUICK_ID.test(id) ? BY_ID.get(id) : undefined;
}

/** Old Quick reference slug to the typed note that replaced it. */
export const REPLACED_SLUGS: ReadonlyMap<string, string> = new Map(QUICK_NOTES.flatMap((n) => (n.replaces ?? []).map((s) => [s, n.id] as const)));

/** A study module's Quick Notes (the reverse of each note's module link). */
export function quickNotesForModule(moduleId: string): { id: string; title: string; type: QuickNote["type"] }[] {
  return QUICK_NOTES.filter((n) => n.links.moduleId === moduleId).map((n) => ({ id: n.id, title: n.title, type: n.type }));
}
