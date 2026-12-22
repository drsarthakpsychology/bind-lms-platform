/** Right answers that used to be marked wrong (the December answer check). */
import { describe, expect, it } from "vitest";
import { MULTI_TERM_DRILLS } from "@/lib/mse/confusable";
import { typedMatches } from "@/lib/learn/adaptive";
import { ALL_TERMS } from "@/lib/learn/notes";
import { SAY_IT } from "@/lib/decode/say-it";
import { ALL_CONCEPTS } from "@/lib/learn/concepts";
import { SEED_MSE_STIMULI, MSE_VOCAB, authoredCoding } from "./mse";
import { missedExpert, mseLevel2Right, scoreMseLevel2Attempt } from "./mse-attempt";

const tags = (id: string) => {
  const c = authoredCoding(id)!;
  return [c.expertTags, c.amberTags] as [string[], string[]];
};

describe("MSE trainer, Level 2", () => {
  it("the expert's own words always score full marks", () => {
    for (const s of SEED_MSE_STIMULI) {
      expect(scoreMseLevel2Attempt(s.expertTags, s.expertTags, s.amberTags ?? []), s.id).toBe(1);
      expect(mseLevel2Right(s.expertTags, s.expertTags, s.amberTags ?? []), s.id).toBe(true);
    }
  });
  it("every key word can be picked", () => {
    for (const s of SEED_MSE_STIMULI) for (const t of [...s.expertTags, ...(s.amberTags ?? [])]) expect(MSE_VOCAB[s.domain], `${s.id} ${t}`).toContain(t);
  });
  it("a more exact word, or the other name for the same finding, is fully right", () => {
    for (const [id, word] of [["mse-1", "auditory hallucinations"], ["mse-7", "persecutory delusion"], ["mse-af13", "constricted"], ["mse-af20", "restricted"], ["mse-ju08", "poor"], ["mse-ju39", "poor"]] as const) {
      const [e, a] = tags(id);
      expect(scoreMseLevel2Attempt([word], e, a), id).toBe(1);
      expect(missedExpert([word], e, a), id).toEqual([]);
      expect(a, id).toContain(word);
    }
  });
  it("a fair word on its own counts as right; a wrong word beside it does not", () => {
    const [e, a] = tags("mse-pe18");
    expect(mseLevel2Right(["auditory hallucinations"], e, a)).toBe(true);
    expect(mseLevel2Right(["auditory hallucinations", "illusions"], e, a)).toBe(false);
    expect(mseLevel2Right(["illusions"], e, a)).toBe(false);
  });
  it("a delusion named exactly does not need the general word too", () => {
    const [e, a] = tags("mse-tc01");
    expect(scoreMseLevel2Attempt(["persecutory delusion"], e, a)).toBe(1);
  });
});

describe("other tools", () => {
  it("no poverty question is keyed to a term its own text rules out", () => {
    const d = MULTI_TERM_DRILLS.find((x) => x.id === "poverty-speech-vs-content")!;
    for (const i of d.items) expect(i.prompt).not.toMatch(/no poverty|not by poverty/i);
  });
  it("typed short names and full names both match", () => {
    for (const [typed, term] of [["GAD", "Generalised anxiety disorder"], ["OCD", "Obsessive-compulsive disorder"], ["MDD", "Major depressive disorder"], ["cognitive behavioural therapy", "CBT"], ["post-traumatic stress disorder", "PTSD"]]) expect(typedMatches(typed, term), typed).toBe(true);
    expect(typedMatches("OCD", "Obsessive-compulsive personality disorder")).toBe(false);
  });
  it("a short name belongs to one concept only", () => {
    for (const t of ["GAD", "OCD", "PTSD", "BPD", "MDD", "NMS", "TD", "ACT", "MI", "SAD", "BED"]) expect(ALL_CONCEPTS.filter((c) => typedMatches(t, c.term)).length, t).toBeLessThanOrEqual(1);
  });
  it("each note term has three written wrong options, never the term itself", () => {
    for (const t of ALL_TERMS) {
      expect(new Set(t.wrong).size, t.term).toBe(3);
      expect(t.wrong).not.toContain(t.term);
    }
    expect(SAY_IT.length).toBeGreaterThan(0);
  });
});
