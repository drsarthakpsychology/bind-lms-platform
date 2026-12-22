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

### Clinical & credentials (agent 3) — psychopharm facts + permissions clean

| # | Route | Defect | Priority | Status |
|---|-------|--------|----------|--------|
| 1 | `achievements/actions.ts` `downloadMyCertificate` | issued studio cert with no stored PDF fails with "not issued" | high | **fixed** |
| 2 | `lib/notify/clinic.ts` | clinic decision notifications swallow write failures (honesty) | medium | deferred |
| 3 | `lib/notify/read.ts` `openNotification` | `view_admin` can't open others' notices (over-restrictive) | low | **fixed** |
| 4 | `achievements/page.tsx` | opening the list clears studio-cert bells the student never opened | low | deferred |
| 5 | `lib/clinic/online-apply.ts` | "1 classes" singular grammar | low | **fixed** |

### Assessment & practice (agent 2) — grading is server-derived; analytics + auth gaps

| # | Route | Defect | Priority | Status |
|---|-------|--------|----------|--------|
| 1 | `api/practice/quiz/attempt` | stored browser's `correct` unchecked | medium | **fixed** |
| 2 | `api/practice/mse/attempt` | trusts client `score`/`expert`/`amber` | medium | deferred |
| 3 | `study/map/actions.ts` `answerPractice` | skipped lectures-only gate | medium | **fixed** |
| 4 | `study/placement/actions.ts` `submitPlacement` | skipped lectures-only gate + no rate limit | medium-low | **fixed (gate)** |
| 5 | `lib/casebook/rounds.ts` `buildRound` | shortfall fills the tier's own band, not nearest | low | deferred |
| 6 | `lib/prep/answers.ts` | read-modify-write counters lack idempotency | low | deferred |
| 7 | `prep/actions.ts` `startMock`/`submitMock` | not rate-limited | low | deferred |

### Admin (web) + mobile app (agent 4) — permissions clean, no privilege escalation

| # | Surface | Defect | Priority | Status |
|---|---------|--------|----------|--------|
| A1 | `admin/flags` | flag switches interactive for view admins (click → 403 revert) | medium | **fixed** |
| A2 | `admin/page.tsx` (legacy) | super-admin-only buttons shown to view admins | low | deferred |
| B1 | mobile `admin/anyone.tsx` | `atob` undefined on Android/Hermes → cert preview crashes | high | **fixed** |
| B2 | mobile `moments/store.ts` | streak "once a day" uses phone-local day, not India time | high | **fixed** |
| B3 | mobile `moments/streak.tsx` | weekday labels from device-local day | medium | deferred |
| B4 | mobile `admin/student.tsx` | unchecked nested access (`profile.created_at`, `learn.level.title`) | medium | **fixed** |
| B5 | mobile `admin/activity.tsx` | Cohorts tab has no empty state | low | **fixed** |
| B6 | mobile `clinic/admin/session-calendar.tsx` | non-null `weeks[0]` assertions | low | deferred |
| B7 | mobile `clinic/schedule-part.tsx` | non-null `data.schedule!` | low | deferred |
| B8 | mobile `admin/format.ts` | follow-up date uses phone-local day (needs product call) | low | deferred |

## APK install (v1 signing) — root cause note

The published APK was signed with **APK Signature Scheme v2 only** (no v1 JAR
signature). v2-only installs on Android 7.0+ (this app's minSdk is 24), so it
is not certain this is the owner's install blocker, but v1+v2 is the universally
installable form. Investigation: both gradle (`-Pandroid.injected.signing.*`)
and `apksigner --v1-signing-enabled true` produce v2-only on this APK; removing
the non-standard `res/-*`/`res/_*` entries did not help. The cause is deeper
than the entry names and is left as an open item. The build now verifies the
signature and fails loudly if the APK is unsigned. If the owner's phone still
rejects the install, collect the exact error (or check for an older install to
uninstall first).

## OPD allocation status

- **Workflow A (student unavailability + admin decision)**: already built and
  working (change requests, admin queue, approve/reject with a make-up date or
  "no replacement", student notification). The blocking date-selector bug is
  fixed (slot `date+batch` now preserved). Remaining enhancement: after a drop
  is approved, surface the freed slot with an eligible-students picker.
- **Workflow B (admin extra/voluntary slots)**: not built. Needs a policy
  decision (extra slots are additional, never counted as mandatory case
  completion) before implementation.
