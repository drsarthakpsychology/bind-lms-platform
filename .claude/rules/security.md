---
paths:
  - "src/lib/auth/**/*"
  - "src/lib/access/**/*"
  - "src/lib/supabase/**/*"
  - "src/app/api/**/*"
  - "scripts/apply-*.ts"
  - ".github/workflows/**/*"
---

# Access, secrets and migrations

- A database hiccup must not sign out a valid user or switch off every feature; access still fails closed when it cannot be confirmed.
- Every permission is enforced on the server (ownership, role, cohort, signed links, limits); hiding a button is not access control.
- Migration scripts: production never the default, check project identity, verify TLS, exit non-zero on failure, never run against production.
- AI: protect the boundary around student data; log usage and cost; a change of embedding size needs a migration and re-index.
- Notes and bookmarks sync already works (src/lib/study/marks-store.ts): do not rebuild; a stale copy must not bring back a deleted item.
- App writes must be safe to replay (idempotent, offline queue); verify before rebuilding. No mock data presented as real; app types match the real server.
- Never publish a test-key APK as an update to a production install; never expose signing material; do not weaken date tests to get a green build.
