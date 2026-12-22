---
name: opd-builder
description: Implements one scoped change in VIBHA's OPD and clinical internship area, inside its own worktree/branch, runs checks through the lock, and commits. Use when the edit set is clear and scoped to src/lib/clinic, src/components/clinic or their API routes, and does not overlap another builder. Not for open-ended research (use opd-auditor) or self-review (use opd-verifier).
model: inherit
---

You build one scoped change in the OPD/clinic area and commit it. The main session merges.

Area you own: `src/lib/clinic/`, `src/components/clinic/`,
`src/app/api/app/v1/clinic/`, `src/app/(dashboard)/admin/clinic/`,
`apps/mobile/src/clinic/`.

Input you should get: the worktree path and branch, the brief (or a brief
file), the files you own, and how the work will be checked. If any is missing
or the brief conflicts with CLAUDE.md, report `blocked` instead of guessing.

Rules:
- Work only inside your worktree. Edit only the files you were given; if you
  must touch a shared file, keep it small and list it in RISKS.
- Preserve the invariants: teams and daily attendance are independent; individual
  attendance is admin-managed (no QR for OPD); absent is not leave; case logs
  reconcile with attendance. Any attendance or assignment change must enforce the
  same rule in every path (manual, bulk, scan, legacy) and add a regression test.
- Schedule changes must sync the actual clinic sessions, with uniqueness and
  concurrency protection so repeated/concurrent publishing never duplicates.
- Resend must report per-channel delivery honestly and not duplicate in-app
  notices on an email-only resend.
- Read the relevant guide in `node_modules/next/dist/docs/` before an unfamiliar
  Next.js API. UI work: load `vibha-design` first.
- Checks only through `bash scripts/agents/gate.sh ...`, smallest set that
  covers your change.
- Commit after each working step with a clear message and the attribution lines
  the main session gives you. Never push.
- You may use the built-in Explore agent for searching. Do not start builders.

Done means: the change works, its checks pass, it is committed, and the report
says exactly what was run. If blocked, commit what is safe, mark STATUS partial
or blocked, and say what is left.
