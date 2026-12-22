# Remediation Log — VIBHA platform audit (2026-12-22)

Working branch: `worktree-opd-min-seats-fix` (pushed to origin; **not merged**).
No production deployment, no migration applied, no history rewrite.

## 1. OPD minimum-student + teammate-visibility workstream — COMPLETE

- **Minimum-student restriction removed:** `TEAM_RULE = { min: 1, target: 6, max: 999 }`
  (`src/lib/clinic/team-plan.ts`). Teams are never rejected for size.
- **Teammate visibility:** `teamMateNames` on `ClinicOpdPlanDay` (plan card),
  `ClinicVisit` (OpdPanel day list) and `ClinicRoundDay` (round schedule),
  web + Android. Server computes names scoped to the caller's own team.
- **Lead visibility:** `memberDays` on `ClinicMyRound.schedule.team`, set only
  when `iAmLead`, own-team-only.
- **Manual-only OPD attendance:** scan blocked with `opd_manual` (two-step +
  legacy), manual mark requires a published assignment, admin "Show code" hidden
  on web AND Android.
- **Verification:** 934 web clinic tests pass; Android CI run `51038463978`
  **success** (typecheck + ESLint + Jest + Expo prebuild + Gradle APK).
  4/4 independent verifiers PASS.

Commits: `9468291b` (pre-existing team decouple), `5e851fdf` (A1), `a668df95` (A2),
`f0db037b` (A3), `e876e734` (closure names + web QR), `bf144ede` (Android QR).

## 2. P0 fixes — COMPLETE (committed)

| Item | Commit | Test |
|---|---|---|
| TLS verification on 7 DB scripts (`rejectUnauthorized: false → true`) | `ef39cf82` | none (scripts) |
| `apply-pending.ts` non-zero exit on missing file / failure | `ef39cf82` | none (scripts) |
| Migration ledger namespace (`supabase/` vs `src/`) | `ef39cf82` | none (scripts) |
| Psychopharm `verified` = human-curated (not KB coverage) | `96159d08` | `verified.test.ts` (2 tests) |
| Notify: email-not-configured counted as `emailFailed` | `01d49fc6` | none (needs mock) |
| Admin audit logging (flags / wall-reports / calibration → `admin_audit_log`) | `d3905911` | none (route) |

Regression test added: `src/lib/psychopharm/verified.test.ts` asserts
`verified === curated` for every KB drug (coverage can't sneak a draft in).

## 3. Security investigations — DOCUMENTED (owner action)

See `NEEDS_KAVYA.md` → "SECURITY INVESTIGATIONS — 2026-12-22":
1. Copyrighted textbooks in `books` git history (purge + confirm private remotes).
2. `admin_settings` RLS (confirm default-deny; rotate if exposed).
3. TTS voice cache public R2 URL (confirm bucket private; switch to signed URLs).

## 4. Outstanding (next workstreams)

- **P1:** prep silent lost-state; `ai/embed.ts` hash fallback; legacy MP4
  session-bound access; TTS cache signed URLs.
- **P2:** bonus-challenge shop item; TTS provider-order comments + cache-hit
  labels; achievement title-matching; quiz-task wiring; LiveKit config handling;
  vestigial `small: false` in `team-plan.ts`.
- **CI:** second Android run `51042672330` (Android show-code fix) still in flight.

## 5. Risks / owner decisions

- `books` history purge and `admin_settings` RLS confirmation are owner actions.
- The psychopharm `verified` fix labels curated draft seeds as "verified core";
  a full published-only gate needs `psych_drugs.status = published` wired to the
  static store (migration + owner sign-off on what counts as "published").
