---
paths:
  - "src/content/**/*"
  - "src/lib/meds/**/*"
  - "src/lib/psychopharm/**/*"
  - "src/lib/sim/**/*"
  - "src/lib/ai/**/*"
  - "src/lib/prep/**/*"
  - "src/lib/games/**/*"
  - "content/**/*"
  - "apps/mobile/src/practise/**/*"
---

# Clinical content, medicines and practice patients

- Content that adds or edits patient dialogue, diagnoses, doses, criteria or scoring goes to an independent clinical check, which marks confidence and says "needs a clinician" rather than guessing; respectful, non-stigmatising tone.
- Director and Actor stay separate; fixed safety gates, not the model, decide critical clinical points; the patient never invents history or risk beyond the case.
- A script, fixture or hash fallback is never presented as real AI or real search; fixtures are test only; provider names are not shown to students.
- One score scale everywhere; debrief based on the real transcript; learner can revisit attempts and an instructor can inspect them.
- Medicines: draft, under review, approved, published, retired are separate and enforced by the server; record reviewer, date, version, jurisdiction, sources; coverage is never shown as approval; show "being reviewed" when not ready.
- Never invent exam or academic facts; progress comes from learning results, not from opening a page.
- Never invent doses, bands, onset or criteria. Where sources give one range, keep one range.
- No real patient is ever named. Practice cases use invented people.
- Before such a change is merged, the `patient-safety` agent reviews it.
