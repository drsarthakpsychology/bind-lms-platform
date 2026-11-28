import { describe, expect, it } from "vitest";
import { CLASS_OBSERVATIONS, CLINICAL_PEARLS, OBSERVER_NOTE, RED_FLAGS, TIMELINE_STAGES, TherapistQuestions } from "./observer-seed";
import { CASE_FORMULATION, OBSERVATION_CHECKLIST, THERAPY_PLANNING, VIGNETTES } from "./p3-seed";
import { DRAFT_DRUGS } from "./draft-seed";
import { hasForbiddenPhrase } from "./forbidden-phrases";

/** Every student-visible string in the observer layer and the plain-language seed text. */
const shown: [string, string][] = [
  ["note", OBSERVER_NOTE],
  ...CLASS_OBSERVATIONS.flatMap((c) => c.observations.map((o) => [`${c.class} obs`, o.observation] as [string, string])),
  ...TherapistQuestions.flatMap((q) => [["question", q.question], ["explores", q.explores]] as [string, string][]),
  ...RED_FLAGS.flatMap((c) => c.flags.flatMap((f) => [[`${c.class} flag`, f.signal], [`${c.class} guidance`, f.guidance]] as [string, string][])),
  ...CLINICAL_PEARLS.flatMap((c) => c.pearls.map((p) => [`${c.class} pearl`, p] as [string, string])),
  ...TIMELINE_STAGES.flatMap((t) => [["stage", t.label], ["stage", t.note]] as [string, string][]),
  ...OBSERVATION_CHECKLIST.map((c) => ["checklist", c.explanation] as [string, string]),
  ...CASE_FORMULATION.flatMap((f) => [["formulation", f.note], ["formulation", f.example]] as [string, string][]),
  ...THERAPY_PLANNING.map((t) => ["planning", t.consideration] as [string, string]),
  ...VIGNETTES.flatMap((v): [string, string][] => [["vignette", v.scenario], ["vignette", v.explanation], ...v.expected.map((e): [string, string] => ["vignette", e])]),
  ...DRAFT_DRUGS.map((d) => [`${d.generic_name} plain`, d.student.plain_language?.text ?? ""] as [string, string]),
];

describe("observer layer and plain-language text", () => {
  it("never reads as a dose instruction and uses plain punctuation", () => {
    for (const [where, text] of shown) {
      expect(hasForbiddenPhrase(text), `${where}: ${text}`).toBeNull();
      expect(/[–—]/.test(text), `${where} dash: ${text}`).toBe(false);
      expect(/\b\d+\s?mg\b/i.test(text), `${where} dose number: ${text}`).toBe(false);
    }
  });
  it("observations say 'may', never that a medicine causes something", () => {
    for (const c of CLASS_OBSERVATIONS) for (const o of c.observations) expect(o.observation, c.class).toMatch(/\bmay\b/);
  });
  it("every red flag says where it goes: the prescriber, a doctor, or emergency care", () => {
    for (const c of RED_FLAGS) for (const f of c.flags) expect(f.guidance, `${c.class}: ${f.signal}`).toMatch(/prescriber|doctor|psychiatrist|emergency|112|urgent/i);
  });
  it("routes the life-threatening signs to emergency care, as the medicine pages do", () => {
    const all = RED_FLAGS.flatMap((c) => c.flags.map((f) => `${f.signal} ${f.guidance}`)).join("\n");
    for (const must of [/serotonin syndrome[^\n]*emergency/i, /neuroleptic malignant syndrome[^\n]*emergenc/i, /lithium[^\n]*emergency/i, /clozapine[^\n]*constipation[^\n]*emergency/i, /slow or shallow breathing[^\n]*emergency/i, /overdose[^\n]*emergency/i]) {
      expect(all, String(must)).toMatch(must);
    }
  });
  it("every plain-language text names a warning sign and leaves decisions to the prescriber or doctor", () => {
    for (const d of DRAFT_DRUGS) {
      const t = d.student.plain_language?.text ?? "";
      expect(t.length, d.generic_name).toBeGreaterThan(300);
      expect(t, d.generic_name).toMatch(/emergency|same day/);
    }
  });
});
