# VIBHA Platform — Feature Audit & Remediation (Dec 2026)

Owner-facing record of the OPD allocation work, the date-selector fix, and the
whole-platform feature audit. Status is kept current; AI/voice areas are out of
scope (per the owner).

## Fixed in this pass

| # | What | Root cause | Fix | Status |
|---|------|-----------|-----|--------|
| 1 | Android APK would not install | Release APK was signed with APK Signature Scheme v2 only (no v1 JAR signature) | `.github/workflows/app-android.yml` now builds unsigned, then signs with `apksigner` using both v1 + v2, and verifies | deployed (build run pending) |
| 2 | Admin could not pick a specific date reliably when moving a student | Both pickers collapsed a slot `(date, batch)` to a bare date; a date has morning + evening, so two options shared one string and the batch was dropped | Carry `date\|batch` through `team-schedule.tsx`, `round-preview.tsx`, the contract, the schemas and `applyEdit`; `applyEdit` now honours the picked batch | done + tested |

## OPD allocation (in progress)

- **Workflow A — student unavailability + replacement**: exists (change requests,
  admin queue, approve/reject with a make-up date or "no replacement"). Gap:
  surfacing the freed slot and an eligible-students picker for it.
- **Workflow B — admin extra/voluntary slots**: not built yet. Policy default to
  confirm: extra slots are **additional**, never counted as mandatory case
  completion; cancelling one never erases logged attendance/cases.

## Findings (route / role / defect / priority)

### Student learning journey (agent 1) — health: strong, no high-severity

| # | Route | Defect | Priority |
|---|-------|--------|----------|
| 1 | `courses/[courseId]/lessons/[lessonId]/complete-button.tsx` | "Course complete" toast shows before the save is confirmed | medium |
| 2 | `…/submission-form.tsx` | `pastDue` computed once at mount, never updates | medium |
| 4 | `api/media/stream/[...lessonId]/route.ts` | legacy MP4 streamed plaintext (no segment encryption) — pre-existing migration window | medium |
| 3 | `submission-form.tsx` | note textarea steals focus on state changes | low |
| 5 | `courses/[courseId]/page.tsx` | blank screen when overview model resolves null | low |
| 6 | `courses/page.tsx` | empty state has no next action | low |
| 7 | `complete-button.tsx` | "Back to my courses" re-runs completion write | low |
| 8 | `study/actions.ts` | module-test double-submit can record two sittings | low |
| 9 | `login/login-form.tsx` | email restoration relies on uncontrolled `defaultValue` | low |
| 10 | `complete-button.tsx` | success toast has an emoji | low |
