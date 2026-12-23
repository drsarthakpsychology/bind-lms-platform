import { ANTIDEPRESSANTS } from "./antidepressants";
import { ANTIPSYCHOTICS } from "./antipsychotics";
import { MORE } from "./more";
import { OTHERS, SLEEP_ANXIETY, STABILISERS } from "./others";
import type { MedFacts, MedGroup } from "./types";

export const GROUPS: MedGroup[] = ["Antidepressants", "Antipsychotics", "Mood stabilisers", "Anxiety and sleep", "ADHD, dementia and addiction", "Side-effect medicines"];

const ALL: MedFacts[] = [...ANTIDEPRESSANTS, ...ANTIPSYCHOTICS, ...STABILISERS, ...SLEEP_ANXIETY, ...OTHERS, ...MORE];

/** Every medicine's facts, family by family. */
export const FACTS: MedFacts[] = GROUPS.flatMap((g) => ALL.filter((m) => m.group === g));
