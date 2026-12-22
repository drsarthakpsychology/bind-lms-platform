# Kavya Task List — VIBHA platform

Master list of all findings from the two Dec 2026 audits (whole-system security/data/release + whole-platform UX), plus the in-progress OPD/team work. One line per item, updated as work happens.

**Status legend:** `[ ]` not started · `[~]` in progress · `[x]` done · `[OWNER]` needs Kavya's action · `[SKIP]` not doing.

**Note on scope:** several items were already fixed on this branch in earlier sessions (TLS, migration exit codes, quiz/MSE server scoring, notification honesty, OPD date selector). They are marked done but still need to be merged/deployed.

---

## Batch 0 — Containment + release safety

- [x] **SEC-01** Repo made private + the `books` branch (6 copyrighted PDFs) deleted (2026-12-23). The `BOOKS` branch (uppercase) is unrelated code and was left. PDF blobs remain in git history until GC / a GitHub purge request.
- [x] **REL-01** APK sync now sends a server-side GitHub token (`GITHUB_TOKEN`/`GH_TOKEN`) so it keeps working after the repo goes private. `GITHUB_TOKEN` added to Vercel Production (2026-12-23).
- [x] **REL-03** Live APK publish requires the production signing key (fails if missing) — done.
- [x] **REL-02** APK sync fails (exit 1) when `APP_URL`/`CRON_SECRET` missing — done.
- [ ] **REL-04** Live APK publish is a manual trigger, not per-batch. Add release orchestrator / documented per-batch rule.

## Batch 1 — Authorization safety

- [x] **ACCESS-01** `src/lib/access/blocks.ts` `readBlocks()` returns `[]` on DB error = "no restrictions" (fail-open). Fail closed / typed result + tests.
- [x] **ACCESS-02** `src/lib/cohorts/access.ts` `NO_ACCESS_DATA` → `legacyIds` fallback can widen access on transient error. Split schema-missing / empty / error; fail closed.
- [x] **ACCESS-03** `src/lib/flags.ts` caches a failed flag read as feature-off for 30s. Don't cache failures; show load error.

## Batch 2 — Student work persistence

- [x] **DATA-01** `src/lib/save/apply.ts` pushes `{status:"ok"}` while `answerPractice()` may not have persisted (recordAttempt/history/logEvents swallow `{error}`). Inspect every result; typed persistence; retry on failure; idempotency.
- [x] **DATA-02** `src/lib/save/client.ts` `flushOnExit` `sendBeacon` removes non-idempotent items immediately with no ack. Retain until confirmed; idempotency keys.
- [x] **DATA-03** `src/lib/learn/model/server.ts` turns read/write errors into empty progress. Distinguish optional-schema vs real failure; readiness metadata.

## Batch 3 — Database controls

- [x] **OPS-01** TLS verification in migration runners (done on this branch: `rejectUnauthorized: true`).
- [x] **OPS-02** `apply-pending.ts` non-zero exit on failure (done on this branch).
- [ ] **OPS-03** Migration history split across dirs/ledgers. One canonical ledger + drift report.

## Batch 4 — CI / release confidence

- [ ] **QA-01** CI green while Playwright E2E is skipped (missing `E2E_BASE_URL`). Require it for the gate; report skipped separately.
- [x] **QA-02** E2E mutates the DB and could target production — the admin student-creation test now skips against `vibhapsychology.com`.
- [ ] **QA-03** No native Android emulator E2E. Needs emulator infra; deferred.

## Batch 5 — Whole-platform UX (repo-level + UI/UX audit)

- [ ] **UX (repo)-01** Two navigation models coexist (legacy + V2). Decide canonical; migrate in slices.
- [ ] **UX (repo)-02** Route inventory → task/journey inventory (student/admin/faculty jobs-to-be-done).
- [ ] **UX (repo)-03** Long admin jobs need durable job state + safe retry (bulk email, cert issue, badge award).
- [ ] **UX (repo)-04** Empty vs failed data need distinct UI states (shared loaders return empty on failure).
- [x] **UI UX-01** OPD student page repeats schedule + stacks too many jobs → Plan / Availability / Papers views (agent).
- [x] **UI UX-02** Leave page combines too many tasks → Leave / Attend online / My requests views (agent).
- [ ] **UI UX-03** Public forms up to 60 q one page → optional sections/steps (deferred: form-builder in flight).
- [x] **UI UX-04** Form builder expands every question → collapsible cards (agent).
- [x] **UI UX-05** Mock interview saves only at the end → save each question + resume (agent).
- [ ] **UI UX-06** Timed mock answers client-only until hand-in → persist attempt, restore deadline (deferred: web+mobile, large).
- [x] **UI UX-07** Bulk student paste commits without review → preview + confirm (agent).
- [x] **UI UX-08** Triage uses opaque session IDs, no deep link → human context + direct link (agent).
- [x] **UI UX-09** Timetable stacks weekly pattern + instance generation + sessions → split views (agent).
- [x] **UI UX-10** New lecture exposes full task builder → compact summary, reveal on customise (agent).
- [x] **UI UX-11** Exam Prep 22-subject catalogue hard to scan → search + groups (agent).
- [ ] **UI UX-12** Native Practise hub opens website without explanation → label handoffs + parity map.
- [ ] **UI UX-13** Legacy + V2 nav coexist (dup of repo UX-01) → one source of truth.

## Batch 6 — Clinical content + credentials

- [ ] **CLIN-01** Audit psychopharm/clinical/prep content for source/edition/scope/reviewer/last-reviewed/evidence.
- [ ] **CLIN-02** Ensure only canonical cert issue/revoke flow is exposed.
- [ ] **CLIN-03** Reconcile achievement calc; no silent under-awards on query failure.

## OPD + team features (in progress this session)

- [x] OPD date-selector fix (slot `date+batch` preserved).
- [x] Free-slots allocation ("assign eligible students to free OPD slots by preference") — committed `b1c2b877`.
- [x] **Workflow B** extra/voluntary slots (migration + admin allocate/release + student interest; per-student "cases count together/separate" toggle; admin-chosen) — committed `0f84c06c`.
- [x] Team messaging (in-app + email) + easy add-member — committed.
