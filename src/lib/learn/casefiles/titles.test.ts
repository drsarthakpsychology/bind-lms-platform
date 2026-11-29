import { describe, expect, it } from "vitest";
import { CASE_FILES } from "./index";
import { viewOf } from "./engine";

/** Words that name a diagnosis or a symptom area; a start-view title must not carry them. */
const DX_WORDS = ["depress", "anxi", "ocd", "obsess", "autis", "adhd", "trauma", "ptsd", "grief", "mood", "eating", "panic", "agoraphob", "gambl", "sleep", "psychos", "manic", "mania", "bipolar", "dementia", "memory", "reading", "spelling", "intellig", "adaptive", "postnatal", "withdrawal", "alcohol", "cannabis", "opioid", "tic", "seizure", "epilep", "delusion", "schizo", "personality", "jealous", "hoard", "insomnia", "somatic", "mutism", "separation", "dhat"];
const STOP = new Set(["disorder", "after", "with", "from", "episode", "current", "type", "presentation", "cause", "causing", "early", "long", "standing", "first", "their", "about", "still", "under", "only", "problem", "normal", "symptoms", "small", "frequent", "child", "childhood", "adult", "onset", "late", "older", "night", "school", "house", "medical", "underlying", "brain", "medicine", "months", "blood", "class", "tests", "notes", "history", "ward", "report", "health"]);
const words = (s: string) => s.toLowerCase().match(/[a-z']+/g) ?? [];

describe("case files: the start view gives nothing away", () => {
  for (const f of CASE_FILES)
    it(`${f.id}: document titles and sources name no diagnosis or option`, () => {
      const v = viewOf(f);
      const optionWords = new Set(f.options.flatMap((o) => words(o.label)).filter((w) => w.length >= 5 && !STOP.has(w)));
      for (const d of v.docs) {
        const text = `${d.title} ${d.from}`.toLowerCase();
        for (const w of DX_WORDS) expect(new RegExp(`\\b${w}`).test(text), `${f.id} ${d.id}: "${d.title} | ${d.from}" has "${w}"`).toBe(false);
        for (const w of words(text)) expect(optionWords.has(w), `${f.id} ${d.id}: "${d.title} | ${d.from}" has option word "${w}"`).toBe(false);
      }
    });
});
