# PLMS / VIBHA — Architecture (recovered 2026-12-29)

> Written as part of the platform recovery. Documents the *actual* architecture
> as found, not the blueprint's assumptions. Source of truth for "what is
> deployed where" and the known risk areas.

## 1. What the product is

VIBHA School of Psychology — an invite-only clinical-psychology training
platform. Students take courses/lessons, run simulated-patient sessions, do
practice drills, and earn **credentials/certificates/achievements**. Admins
manage students, courses, media, credentials, and the practice layer.

## 2. Deployment topology (verified live)

| Layer | Where |
| --- | --- |
| Web platform (Next.js) | **Vercel** project `bind-lms-platform` (`prj_dgr1o5JGvm42tMh8vGq6ltAlH4LS`), region `bom1` |
| Production domain | `vibhapsychology.com` (apex + `www`, both Vercel) |
| Database + Auth + Storage | **Supabase** project `plms` (`hojhzwvuccojqkvkkslw`, ap-south-1, ACTIVE_HEALTHY) |
| Staging DB | Supabase `vibha-staging` (`duiqjopwazrewjrbtmwc`, INACTIVE/paused) |
| Media delivery | Supabase Storage `videos` bucket + Cloudflare R2 (`src/lib/media/r2.ts`, `provider.ts`) |
| GitHub remote | `drsarthakpsychology/bind-lms-platform` (public) |

**There is no WordPress anywhere in this infrastructure.** The apex A records
resolve to Vercel IPs (`216.150.16.193`, `216.150.1.193`), `www` is a Vercel CNAME,
and every route serves the Next.js app. The "old website" seen during the outage
was the **pre-achievements build** — an older commit of this same app with the
old landing-page title and `/verify` 404ing.

## 3. The two divergent code lines (the core conflict)

The repo has **two lines of development that were never merged into one branch**:

### Line A — "web achievements" (local `main`, tip `8b5fa822`, 22 commits unpushed)
- Has: achievements, credentials, `/verify` (+ `/verify/demo`), certificates,
  roll numbers, RBAC (Super Admin / View Admin), SEO landing pages, LinkedIn
  sharing, robots/sitemap.
- Does **NOT** have: the mobile app (`apps/mobile/`), the app API (`api/app/v1`),
  OPD clinic, appointment booking.

### Line B — "mobile + OPD" (`worktree-opd-min-seats-fix` `b05c3ecd`, `origin/main` `ca003830`, `origin/feat/opd-complete`)
- Has: `apps/mobile/` (941 files — Android/iOS app), `api/app/v1` (421 files),
  OPD clinic, appointment/call booking, paper-reminder, the Android profile fix.
- Does **NOT** have: the `/verify` index page, credentials, certificates,
  achievements admin, RBAC, SEO pages.

Merge-base of both lines: `036327f1` ("feat(achievements): production demo prep").

### The combined state is NOT committed anywhere
The last-good production deployment (`12z4h5y9r`) served **both** the web
achievements AND the app API. Fingerprint: its `/api/health` returns a
`reminderClock` field that exists in **no git branch and no working tree** —
proof it was deployed from an uncommitted working-tree state that has since been
moved on from. **Risk:** the full-platform source (web + mobile merged) is not
recoverable from git; it lives only as the Vercel deployment artifact.

## 4. The outage / regression (what actually broke)

The overnight "beastmode" session worked on Line B (`worktree-opd-min-seats-fix`).
Its final `npx vercel --prod` deploy (`jrr13rk6d`, ~12:40 IST 2026-12-29) was
built from that branch, which **predates the achievements/verify/RBAC/SEO work**.
Production got overwritten with that older build, so:
- landing title reverted to "VIBHA School of Psychology: Practical Training and Internship"
- `/verify` → 404 (credentials/achievements gone)
- admin/student dashboards looked "old"

Two sub-agents died mid-fix (API 402 Insufficient Balance) while tracing
"students won't load" and "Today not showing" — those were **symptoms of the
stale-branch deploy**, not necessarily bugs on the good line.

### Recovery action (already done)
`vercel promote` of the last-good build `12z4h5y9r` back to production. This is a
Vercel-level rollback — it touched **neither git nor the database**.

## 5. Data integrity (verified)

Supabase `plms`: 152 auth users, 152 profiles, 2 courses, 18 lessons,
1 assignment, 29 submissions. No data modified during recovery. Additive tables
from Line B (`call_bookings`, `app_reminder_log`, `certificates`, `credentials`,
`achievements`, `course_enrollments`, `credential_invites`) all exist in the live
DB — schema is a superset and safe.

## 6. Integrations (from `main` line code)

- **Auth**: Supabase Auth (`@supabase/ssr`); session refresh in `src/proxy.ts`
  (Next.js 16 renamed middleware → proxy; thin optimistic checks only).
- **DB**: Supabase Postgres via `src/lib/supabase/server.ts` / `client.ts`.
- **Media**: Supabase Storage `videos` + Cloudflare R2; signed URLs, HLS streaming.
- **Voice/AI sim**: LiveKit + Cartesia/Kokoro/OpenRouter/Groq (env keys);
  `AI_ENABLED` fixture switch gates real AI vs deterministic fixtures.
- **Email**: Resend.
- **Analytics**: Vercel Analytics + Speed Insights; Sentry (conditional).
- **Scheduling**: Vercel crons (`/api/cron/standing`, `/api/cron/monthly`,
  `/api/cron/doubt-followup`).

## 7. Source-of-truth risks (must be resolved before further dev)

1. **Full-platform source is uncommitted** — web + mobile merged state exists
   only as Vercel artifact `12z4h5y9r`. Reconstruct it or every future deploy
   risks dropping one half.
2. **`main` is 22 commits ahead of `origin/main` and unpushed** — the
   achievements/credentials/verify work would be lost on a fresh clone.
3. **Backup refs created during recovery** (preserve):
   `backup/main-achievements-8b5fa822`, `backup/opd-min-seats-fix`,
   `backup/feat-mobile-design-system`.

## 8. Restored routes (verified live after recovery)

`/` (200), `/login` (200), `/waitlist` (200), `/verify` (200), `/verify/demo` (200),
`/policies/privacy` (200), `/dashboard` (307→auth), `/admin` (307→auth),
`/api/health` (200), `/.well-known/api-catalog` (200), `/openapi.json` (200).

## 9. Reconciliation (2026-12-29) — DONE

The two lines were merged into `reconcile/unified-platform` (base `b05c3ecd`,
the mobile/OPD line; `main` merged in). Resolution rule and outcome:

- **Kept from opd line (newer base):** mobile app (`apps/mobile/`, 941 files),
  app API (`api/app/v1`, 429 files), richer achievements engine (milestones:
  streak/league/duels/daily-cases/module-mastery/xp-total), cert studio
  (`/admin/credentials/studio|issued|types|settings`), dashboard v2, nav redesign,
  OPD clinic, appointment booking.
- **Folded in from `main` (unique production features):** `/verify` index lookup
  page + `verify-lookup.tsx`, the `membership` achievement kind (rules + engine +
  RULE_LABEL + RuleKind + types-ui switch), `linkedin_task_done` session field,
  `cohort` on certificate PDFs, the **Student Credentials register**
  (`listStudentCredentials` + `exportCredentialsCsv` + `CredentialsAdmin`), Bing
  Webmaster verification, sitemap `/verify/:id` DB inclusion, robots AI-crawler
  blocks, `/training` + `/internships` SEO landing pages.
- **Removed:** main's duplicate `achievements/[credentialId]` route (opd's `[id]`
  is richer and self-consistent; the two dynamic segments would have collided).

**Gate after merge:** `tsc --noEmit` clean; `npm run build` green (exit 0).
`membership` no longer treated as an "unknown kind" — engine now returns
"Registered member", tests updated to use a genuinely-unknown kind for the
fallback assertion.

## 10. Feature repairs (2026-12-29)

Two un-applied migrations were the root cause of the "appointment booking broken"
and "pending-paper reminder repeats" symptoms (both built overnight but the
migrations were left "for the owner to paste"):

- `2026_12_29_opd_call_booking.sql` → **applied**: `opd_call_bookings` table +
  indexes + RLS (student booking + admin accept/reject now works).
- `2026_12_29_opd_remind_once.sql` → **applied**: `clinic_opd_assignments.reminded_at`
  column (the "case counts due" reminder now fires once per OPD day, not repeatedly).

Both are additive/idempotent. The code was already wired (help booking panel,
admin appointments, remindLogs claim-first); only the schema was missing.
`pendingCallCount` (the "Today" overview) degrades gracefully on a missing table,
so the "Today not showing" symptom was transient, not a separate bug.

Android admin student profile: fix `38ac1d6f` already present (optional reads
caught so the roster row always answers); a dedicated agent verified the list +
profile flow end-to-end.
