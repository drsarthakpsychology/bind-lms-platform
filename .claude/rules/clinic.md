---
paths:
  - "src/lib/clinic/**/*"
  - "src/components/clinic/**/*"
  - "src/app/api/app/v1/clinic/**/*"
  - "apps/mobile/src/clinic/**/*"
---

# OPD, attendance and papers

- OPD attendance is marked by the admin only, never by QR or scan (in code: src/lib/clinic/scan-flow.ts:87).
- Team membership never implies attendance; only assigned students are on a session roster, in every path (manual, bulk, scan, legacy). Check against the newer OPD design before reuse.
- Present and absent are explicit; approved leave is not absence; an absent student cannot log attended cases.
- Schedule changes update the real sessions with no duplicates on repeat or concurrent publish.
- Email resend reports each channel honestly, makes no second in-app notice, and never claims delivery for an in-app notice alone.
- One PDF for each case, picked by the student. No making of a PDF from photos.
- Attendance and patient cases never give leaderboard points.
