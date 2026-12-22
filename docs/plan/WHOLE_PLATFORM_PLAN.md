# VIBHA — Whole-Platform Product Completion & Workflow Plan

Discovery snapshot 2026-12-23. Sources: four read-only audits (student journeys,
admin journeys, Android parity, UX-01..13 re-verification) run against the
current worktree. File:line evidence below is from `worktree-opd-min-seats-fix`.

**Owner corrections (2026-12-23):** keep the OPD case-count tracking (do not drop
it); the case-paper upload is a plain PDF upload (no photo capture — that addition
was reverted). Programme constraint: only additive improvements and bug/security
fixes — never remove or regress an existing feature without asking first.

## Repository / branch / worktree state

- Repo: `drsarthakpsychology/bind-lms-platform` (now **PUBLIC** again, per Kavya's
  "don't make github private yet"; the `books` branch with 6 copyrighted PDFs was
  already deleted).
- Default branch `main`. Current worktree `worktree-opd-min-seats-fix` @ `51f3ffdf`.
- 14 worktrees; several agent/feature worktrees exist but no open PRs. ~30 local
  branches. The `worktree-opd-min-seats-fix` branch holds all recent OPD/UX/access
  work; it is not on `main`.
- Agent system: `auditor` (read-only), `builder` (worktree), `verifier`, plus
  `worktree-workflow`. Heavy checks via `scripts/agents/gate.sh`.

## A. Completion reconciliation (prior requirements vs real code)

**Security/access/data/release (audit 1 + KAVYA_TASK_LIST):**

| ID | Status | Evidence |
|---|---|---|
| ACCESS-01 blocks fail-closed | **DONE** | `src/lib/access/blocks.ts` `BlocksRead`/`blocksUnavailable` |
| ACCESS-02 cohorts fail-closed | **DONE** | `src/lib/cohorts/rules.ts:22-28` status split |
| ACCESS-03 flags no-fail-cache | **DONE** | `src/lib/flags.ts` |
| DATA-01 save apply typed/idempotent | **DONE** | `src/lib/save/apply.ts:94` `answerPractice(p, item.id)` |
| DATA-02 client retain-until-ack | **DONE** | `src/lib/save/client.ts` |
| DATA-03 learn model readiness | **DONE** | `src/lib/learn/model/server.ts` |
| REL-01 GITHUB_TOKEN | **DONE (code + env)** | `src/lib/app-download/android.ts`; token in Vercel |
| REL-02/03 APK sync/publish gates | **DONE** | workflows |
| QA-02 e2e prod-guard | **DONE** | `e2e/critical-paths.spec.ts` |
| OPD extra/voluntary days (Workflow B) | **DONE + SQL applied** | `src/lib/clinic/extras.ts`; migration applied to `plms` |
| OPD photo→PDF case papers | **REVERTED** (owner: keep plain PDF upload, no photo) | `d238fd5a`, `4fddf628` |

**UX-01..13 (re-verified in source):**

| ID | Classification | Evidence |
|---|---|---|
| UX-01 OPD student 3 views | COMPLETE | `opd/page.tsx:28-32` |
| UX-02 Leave 3 tabs | COMPLETE | `leave/page.tsx:18` |
| UX-03 public form sections | **ABSENT** | `public-form.tsx:54` flat 60q |
| UX-04 form builder collapsible | COMPLETE | `form-builder.tsx:38` |
| UX-05 mock interview save/resume | COMPLETE | `interview/panel.tsx:215-229` |
| UX-06 timed mock durable save | **ABSENT** | `prep/mock/exam.tsx:42-44` browser-only |
| UX-07 bulk paste preview | COMPLETE | `cohorts-ui.tsx:163-175` |
| UX-08 triage deep-link | COMPLETE | `admin/_v2/review.tsx:35-49` |
| UX-09 timetable split views | COMPLETE | `_ui/timetable.tsx:145/320` |
| UX-10 lesson default path | COMPLETE | `lesson-form.tsx:20-24` |
| UX-11 prep search/grouping | PARTIAL (v2 only) | `prep/page.tsx:32-75` vs `:77-139` legacy flat |
| UX-12 mobile practise handoff | PARTIAL | `hub.tsx:77-92` icon+label, no "why" |
| UX-13 legacy+V2 nav | PARTIAL | `ui/v2.ts` flag-gated rollout |

## B. Current workflow inventory (condensed)

- **Student:** Home/Today, Learn/courses/lessons/assignments, Study modules/maps/
  checkpoints, Exam Prep (bank/long/mock/interview/smart), Practice hub + games +
  psychopharm, OPD (schedule/availability/case-papers/extras), Leave/online,
  Doubts, Notifications, Profile/Settings, Wall, Achievements, Journal.
- **Admin:** Home/todo, Inbox, Triage, People/CRM, Students (bulk add + 360),
  Cohorts, Courses, Submissions, Forms, Emails/notifications, Credentials, OPD
  (7-step rail), Analytics, Psychopharm/content, Access/flags/tools/infra.
- **Android:** native for most student flows; phone-specific (QR scan, PIN/
  biometric, one-device). Gaps: Journal, some practice tools, long-tail admin
  content/review screens, Testing Lab/Consulting Room are web handoffs.

## C. UX & product gap register (prioritised)

**P0 defects (correctness/privacy):**
1. `/practice/role-play` leaks a raw peer email into student copy — `role-play/page.tsx:95-98`.
2. Wall read access not gated (page only `requireSession`, blocked/lectures-only
   students can view) — `wall/page.tsx:19-20` vs `lib/access/features.ts:18`.
3. View-admin gating holes: psychopharm v1 editor always editable, PUT route only
   `requireSession` — `psychopharm/document/route.ts:53-55`; `cards-admin.tsx:53-72`
   silent 401s; `api-gate.ts:87` denies view_admin on student API.
4. OPD must-fill gate can be unsatisfiable (`mustFillOf` needs duration fields the
   form never collects) and swallows errors — `prefs-refill.ts:37-47`,
   `opd-form-logic.ts:89-109`.

**P1 product gaps:**
5. Three OPD scheduling engines (round / auto-planner / legacy) with unreconciled
   publish semantics — `round-make.tsx:124-139`, `opd-steps-logic.ts:69-79`.
6. Publish/Undo is a fragile half-state (undo only behind `&undo=<ts>` param) —
   `round-logic.ts:193-198`, `schedule/page.tsx:87`.
7. No review/confirm on most go-live actions (course publish, medicine publish,
   card actions, access reset, pulse nudge, submission accept) — `course-actions.tsx:40-51`.
8. Timed mock has no durable save (UX-06) — `prep/mock/exam.tsx:42-44`.
9. Public forms have no respondent sections (UX-03) — `public-form.tsx:54`.
10. Inconsistent save/submit semantics across surfaces (auto-save vs submit vs
    device-local) — `study/actions.ts:34-38` swallow errors; `prep/long-practice.tsx:98`.
11. Dual UI v1/v2 on nearly every page doubles maintenance and diverges empty/
    error states — `prep/page.tsx:32/77`, `practice/page.tsx:41-61`.
12. Study has no auth/scope gate (signed-out users see the hub) — `study/page.tsx:15`.
13. Insecure checkpoint grading (answers sent to browser) — `study/[module]/checkpoint/[n]/page.tsx:33`.
14. Hidden DB-migration states read as "feature off" with no single readiness view
    (redo/reject disabled, task partial-save, attendance controls missing) —
    `submissions/actions.ts:30`, `attendance-tools.tsx:108,378`.
15. Certificate studio (5 steps) has no resume; New-course wizard only screen 1 —
    `studio.tsx:76-100`, `steps.tsx:3`.
16. Silent email-allowance queue, no single "sent vs queued vs bounced" view —
    `emails/actions.ts:226-229`.

**P2 parity/platform gaps:**
17. Journal `/reflect` missing on Android.
18. Secondary mobile contract files not drift-tested (`src/{clinic,practise,admin,search}/contract.ts`).
19. `PathwaysData.start?` drift (app ahead) — `apps/mobile/src/api/contract.ts:818`.
20. Admin content/review tools (AI cases, psychopharm editor, idioms/cards/corpus/
    modules, supervision, calibration, checkins) have no Android route.
21. Testing Lab + Consulting Room are web handoffs — `src/practise/mock/routes.ts:39-40`.

## D. Proposed future flows (highest priority)

**D1 — OPD case-paper submission (unchanged).**
`Attendance (admin) → student logs case count → upload a PDF → admin review`.
Students produce their own PDF (their own scanner app) and upload it directly.
Case count stays. (Owner: no photo capture, no tracking drop.)

**D2 — OPD publish lifecycle (single source of truth).**
`Plan → Preview (hard problems) → Review summary (what changes, who is told) →
Publish → Undo (visible, not a hidden query param)`. Collapse the three engines to
one entry, or state clearly which engine a cohort is on.

**D3 — Timed mock recovery.**
`Start → answer (autosave each answer to server, stable attempt id) → resume →
Review → Submit (hand-in, locks)` — mirror the interview save/resume (UX-05).

**D4 — Public form respondent sections.**
`Section 1..n (optional) → Review → Send` — builder gains optional sections; the
public form paginates by section instead of one 60-question page.

**D5 — Go-live confirm pattern.**
One reusable confirm component: "This will <effect>. <N> students/rows affected."
applied to course publish, medicine publish, card actions, access reset, pulse
nudge, submission accept.

## E. Prioritised implementation roadmap (small batches)

- **Batch 0 (done):** discovery + plan; OPD photo→PDF (web+Android).
- **Batch 1 — P0 defects:** role-play email leak; wall gate; view-admin gating
  holes; OPD must-fill gate satisfiability. (Correctness, low risk, no migration.)
- **Batch 2 — OPD publish clarity (additive only):** add a review/confirm summary
  and a visible Undo to the schedule/publish flow. Do NOT remove any scheduling
  engine or the case-count step without the owner's say-so.
- **Batch 3 — Learning continuity:** timed-mock autosave/resume; checkpoint
  server-grading parity; study auth gate.
- **Batch 4 — Forms + confirm pattern:** public-form sections; reusable go-live
  confirm component rolled across admin surfaces.
- **Batch 5 — Admin resume/progress + migration readiness:** certificate studio
  resume; New-course wizard completion; a single "pending SQL" readiness panel
  with copyable SQL.
- **Batch 6 — Android parity + build:** Journal, missing practice/admin screens,
  secondary contract drift test; then the final signed APK build + install verify.

## F. Decisions needed (product semantics only)

1. **OPD tracking stays** — owner confirmed: keep the case-count step, do not drop
   it. Resolved.
2. **Which OPD scheduling engine is canonical** — round (`/admin/clinic/schedule`),
   auto-planner (`/admin/clinic/opd-board`), or legacy (`/admin/clinic/opd`). I'll
   treat the round flow as canonical and de-emphasise the legacy planner unless
   told otherwise.
3. **Public-form sections** — are sections optional (a respondent can skip) or
   required-but-paginated? I'll assume optional by default.

(These are logged in NIGHT_LOG; beast-mode default proceeds without waiting.)

## G. Approval

Beast-mode: proceeding batch-by-batch, logging decisions, no stop-and-approve.
Hard limits respected: no push to main, no destructive prod SQL (migrations staged
for owner), no secrets, branch stays buildable.
