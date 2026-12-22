import { it } from "vitest";
import { MEDS } from "@/lib/meds";
it("x", () => {
  const re=/\b(EPS|NMS|QTc?|AIMS|CYP\w*|FBC|ECG|BP|CRP|MAOIs?|GAD|OCD|PTSD|SJS|IM|IV|SNRI|LFTs?|EEG|ARBs?|ACE|NSAIDs?|MDD|DI|CIWA\S*|HbA1c|RBD|REM|ECT|CBT\S*|us|anticholinergic\w*|Anticholinergic\w*|typical|atypical\w*|akathisia|titrat\w*|Titrat\w*|prolactin|myoclonus|HLA\S*|troponin|metabolic|adjunct|augment\w*|serotonergic|Serotonergic|priapism|agonist|antagonist|hypnotic|parkinsonism|dystonia|cataplexy|enuresis|Enuresis|threshold|ILO|leucopenia|marrow|Tardive|ammonia|Metabolic|oestrogen|tyramine)\b/;
  for (const m of MEDS) for (const k of ["uses","standout","checks","interactions","tell"] as const) for (const l of m[k]) if (re.test(l)) process.stdout.write(`${m.id}.${k}: ${l}\n`);
  for (const m of MEDS) for (const g of m.groups) if (re.test(g.text)) process.stdout.write(`${m.id}.groups: ${g.label}: ${g.text}\n`);
});
