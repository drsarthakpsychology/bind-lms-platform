# Facts worth keeping

Pulled out of 114 old documents on 26 December 2026, before they were deleted, and checked against the code that day unless a line says otherwise. File names in brackets that no longer exist are in git history. If a fact and the code disagree, the code wins: fix this file. The design itself is in `VIBHA_BRIEF.md`, and its decisions win over any owner rule here.

## Owner rules

- Only add or fix. Never remove or regress a built feature without asking first. (NIGHT 23 Dec owner correction; WHOLE_PLATFORM_PLAN.md:10)
- OPD: keep the case count. Students upload their own PDF. No photo-to-PDF capture (built, then reverted). (NIGHT 23 Dec; verified src/components/clinic/paper-upload.ts, apps/mobile/src/clinic/pick-pdf.ts)
- OPD attendance is given by the admin only, students never scan for OPD. Teams are never refused for size. (REMEDIATION_LOG.md; verified src/lib/clinic/scan-flow.ts:88, team-plan.ts:17)
- Certificate: pass every module test at 80 percent, any order, retakes allowed. Access to content and certificate eligibility are separate things. (SLP §8; verified src/lib/achievements/certificate.ts:15)
- XP never drops for wrong answers. Ranked rating can drop, and quitting a ranked match counts as a loss. Bad news is batched into the Mon and Thu update, never a ping per loss. (SLP §4.3; Mon/Thu cron verified in vercel.json)
- No public "bottom" lists and no humiliating leaderboards (research showed harm). Everyone sees their own exact percentile privately. Admin-only top 3 / bottom 3 is fine. (SLP §1; docs/GAMIFICATION.md:95)
- Timers only in fast-fact rounds. No hints in Duel or Blitz. Help after a wrong answer is always free. (SLP §1, §9)
- Games are only real games (timed, competitive, animated). Clinical skill work on cases lives under Practice. Each page has one obvious next step, instructions cut to a line or none. (SLP §8)
- Study modules are all open, no level locks (this replaced the earlier "unlock by passing"). Show progress as a percentage, never estimated hours. (SLP §8)
- No week numbers or week timelines, in plans or student text. Teach timings by guess then reveal. (SLP §1 row 17)
- Student view shows typical dose ranges marked educational; clinician view shows full dosing. Indian brand names shown. (SLP §1; not re-checked in every module)
- 3D only where seeing it in space teaches. Patients are illustrated characters, not 3D bodies. (SLP §9)
- One shared exam course: students do not pick an exam. Exam tracks and starting checks are built but switched off. (SLP §7; verified src/lib/prep/catalog.ts:21 `EXAM_TRACKS_ENABLED = false`). Exam names are now banned in student text (src/content/no-exam-names.test.ts), which overrides the older title in the plans.
- Books are never served to students and never committed to GitHub; they belong in a private R2 bucket. (SLP §1 row 9)
- Voice and AI: free options first, not paid ElevenLabs. (NIGHT 14 Aug "USE FREE MODELS")
- Moving or renaming admin items: keep the old address working with a redirect, delete no data. (ARP §4)

Overruled by the brief on 26 December: points for attendance and patient cases, and the two leaderboard ideas of leagues and ranks.

## How things work, and why

- "Still watching?" check: every 12 to 20 minutes of real playback; no tap in 60 s pauses and rewinds, so unattended minutes do not count. Web only: nothing found in the phone app's lecture player. A redesign must give it a home. (ARP D1; verified src/lib/attention/schedule.ts; grep of apps/mobile/src/lecture and app/ found none)
- A new cohort's lectures: the add form asks which cohort; do not auto-share a cohort recording to every cohort (that was the mixing risk). Already documented in docs/COHORTS.md. (COHORT_PROPOSAL.md §10)
- Still-open cohort questions from the proposal: one programme or many, certificate tied to cohort completion, cohort-scoped admin roles, in-browser content editor, how attendance is captured. Some may since be answered by later clinic work: not sure. (COHORT_PROPOSAL.md §9-10)
- Lecture video is HLS in R2 behind an encrypted proxy; `media_assets.bucket` must be the R2 bucket name (its default 'videos' is the Supabase one and gives 404s). (NIGHT 26 Aug; verified scripts/publish-lecture.ts:231-277)
- Large uploads go straight to R2 with a signed PUT because the Supabase Free plan caps any file at 50 MB, whatever the bucket setting says. (NIGHT 27 Aug; plan level today not checked)
- Admin deletes use the service-role client and `.select("id")` on purpose (see Traps). (verified admin/courses/[courseId]/actions.ts:464, src/lib/admin/delete-guard.ts)
- Scripted patient is the fallback when no AI provider works. It is silent to students, so check `/api/sim/health` (admin) after any key change. (NIGHT 16 Aug; verified src/app/api/sim/health/route.ts, src/lib/ai/client.ts:174)
- Voice: Cartesia sonic-2 is the default; Chatterbox only when `TTS_PROVIDER=chatterbox`. (NIGHT 16 Aug; verified livekit-agent/agent.ts:57-90)
- Azure Container Apps GPU stalls while loading Chatterbox weights onto the card. Do not retry it; try another host. (NIGHT 16 Aug "FINAL diagnosis"; not checkable)
- Free AI lanes: Cerebras, SambaNova and OpenCode all asked for a card when tried (14 Aug). Gemini free and NVIDIA free may train on data, so no student text there. (NEEDS; guard verified src/lib/ai/guards.ts:41; prices may have changed)
- Licensed books are ingested by dropping files in a drop folder (`ACQUIRE_DROP_FOLDER`, default /mnt/acquire), then `npm run corpus:licensed`. The rights gate was removed: nothing is excluded on rights status. (PHASE2_READY.md, NIGHT 26 Aug; script name verified in package.json:69)

## Traps

- Delete "comes back": the anon client's delete is filtered by RLS to 0 rows but returns success. Use service role plus `.select("id")`. (NIGHT 27 Aug; verified in actions.ts)
- Supabase query errors become empty lists. Ordering by a column that does not exist (`lessons.created_at`) showed "No lectures yet"; reading `sim_sessions.created_at` broke admin activity. Always check `error`. (NIGHT 26-27 Aug)
- R2 download body must be turned into a web stream (`transformToWebStream()`), else 200/206 with no playable bytes. (NIGHT 27 Aug; verified src/lib/media/proxy-client.ts:262)
- Admin account stamped `lectures_only` caused an endless redirect loop (dashboard to admin and back). Admins must bypass the scope guard. (NIGHT 26 Aug; verified (dashboard)/layout.tsx:75-84)
- Deploy blocked when the git author email is not a real address (`kavya@...local`). docs/PROJECT_SETUP.md:29 still records that bad setting. (NIGHT 27 Aug; grep)
- Vercel free plan allows 100 deployments a day; many small deploys use it up. (NIGHT 27 Aug; plan today not checked)
- `vercel env add` with piped input once saved EMPTY values, and pulled sensitive values show as hidden, so it looked fine. Verify the stored value. (NIGHT 16 Aug; CLI may have changed)
- Spreadsheet exports can shift columns: a roster import once reported 50 empty names that were in another column. Import by header name and strip the BOM. (PLATFORM_FIXES.md; verified src/lib/auth/roster.ts:65-100)
- Migration runner: node-postgres returns `rows`, not `data`; the runner only runs files listed in APPROVED. (PLATFORM_FIXES.md; verified scripts/apply-migrations.ts:77-117)
- Old SQL that would fail on a fresh database: `alter table if not exists` in src/migrations_pending/course_weeks.sql:14, and `add constraint if not exists` in practice_layer_sim.sql:72. (verified in both files)
- Node 22+ leaves `window.localStorage` undefined in tests; vitest.setup.ts has a shim. (INTEGRATION_REPORT.md; verified vitest.setup.ts:17)
- A "done" tick is not proof: two queue items marked done (remove Rights page, automatic calibration) were not done. Check the running screen. (ADMIN_AUDIT.md)
- Lesson rows were deleted by hand with no backup to restore from; three readings had to be rewritten. Backups matter before any bulk admin change. (NIGHT 26 Aug)

## Failed more than once

- Students seeing no lectures (3 causes): no enrolment row 404'd lecture-only users; ordering by a missing column; lesson rows deleted twice by hand. (NIGHT 26 Aug)
- Scripted patient instead of real AI (3 times): no local keys; `AI_ENABLED` unset; no keys on Vercel Production. Repeated lines also came from one shared fallback bank. (FIXED.md, NIGHT 12-16 Aug)
- Login set-up links: redirect stayed on localhost even after the dashboard change, then passwords were tried; final design is one-time setup links with no stored passwords. (NEEDS, NIGHT; verified src/lib/auth/roster.ts:12-14, 169)
- Video upload limit: raising the bucket limit did nothing; cause was the 50 MB free-plan global cap; fixed by direct R2 upload. (NIGHT 27 Aug)
- Deploy of that fix blocked repeatedly: daily cap, then invalid author email. (NIGHT 27 Aug)
- Chatterbox GPU hang: CUDA downgrade and offline settings both failed; platform fault, set aside. (NIGHT 16 Aug)
- Delete buttons: rows reappearing (RLS) and button stuck on "Deleting" (no try/finally). (NIGHT 26-27 Aug)
- Free AI provider hunt: three providers in a row turned out to need payment. (NEEDS)
- OPD paper flow was redesigned against the owner's wish and had to be reverted on web and Android. (NIGHT 23 Dec)

## Faults still open

Website
- Paused page has no Sign out, only "Back to sign in". src/components/site/account-notice.tsx:46, src/app/paused/page.tsx. Loop for a paused student: not sure. Old: same.
- "Course complete!" toast shows before the save is confirmed. complete-button.tsx (src/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/), onClick. Old: docs/QA/FEATURE_AUDIT_2026_12.md.
- Assignment "past due" is worked out once at page load. .../lessons/[lessonId]/submission-form.tsx:117. Old: same.
- Clinic decision notices drop write failures: notifyClinic returns only a count; day-requests.ts:154,169 and change-requests.ts:325 ignore it. src/lib/notify/clinic.ts:75. Old: same.

Phone app
- Streak week row takes the weekday from the phone's clock, not India time. apps/mobile/src/moments/streak.tsx:65. Old: same.
- Admin "follow up" day counts use the phone's local day. apps/mobile/src/admin/format.ts:272-275. Needs a product call. Old: same.

- Browser error reports to Sentry are probably blocked: CSP `connect-src` in next.config.ts:194 lists no Sentry host and no tunnelRoute. (IMPLEMENTATION_SUMMARY.md; verified)
- Content fix for an educator: src/content/study says lithium level 5 to 7 days after a change, the Maudsley note said 7. Probably fine now; confirm. (IMPLEMENTATION_SUMMARY.md; verified stabilisers.ts:427)
- Planned but maybe not built: cursor paging on admin lists (safety caps used instead), patient reply streaming, `signOut` revocation in server components. Status: not sure. (PERFORMANCE_FIXES.md, NIGHT 27 Aug)

## The app still needs from the server

Old sources: apps/mobile/docs/CONNECT*.md and PARITY.md. Each line re-checked.
- Lecture chapters and personal timed notes: no server field or store, and the screens no longer show them (no "chapters" in apps/mobile/src/screens/lecture or src/lib/app-api/contract.ts).
- Student certificate drawing: only a PDF route (src/app/api/app/v1/achievements/[credentialId]/pdf). The phone draws its own preview (apps/mobile/src/screens/me/certificate.tsx:26).
- Name change in app: PATCH /me takes only the mobile number (src/app/api/app/v1/me/route.ts:14-22). Only if the owner wants it.
- Quick reference disorder card slots (threshold, onset, settings, impairment, types, lesson, practice) have no server data. apps/mobile/src/screens/reference/reference.tsx:163.
- Note page "Practise this": only a generic clinical words row, no quiz or scenarios for that note. apps/mobile/src/screens/notes/notes.tsx:309.
- Lab reflection box not drawn; saveReflect exists and nothing calls it. apps/mobile/src/lab/data.ts:70.
- Mock interview has no AI feedback (server switch off, per old CONNECT.md; app stores feedback: null, src/interview/screen.tsx:342).
- Admin leaderboard rows carry no student id, so a row cannot open the student. apps/mobile/src/practise/contract.ts:262.
- List of parts closed to lectures-only accounts is hard-coded in the app. apps/mobile/src/screens/auth/scope.tsx:15.
- Self-checks and Calm are not open to signed-out visitors (apps/mobile/src/nav/guard.ts:6). Calm "bubbles" is not built (none in src/calm).
- Admin answer keys, flag for correction, last reviewed by: need a new table. Supervision sign-offs hidden because supervision is off on the website.
- Not built on purpose: uploading or editing courses and lectures in the app.
- Level check (/study/placement) is off on the website too.

## Medicine and case facts

- "verified" only means "present in the draft files" (src/lib/psychopharm/store.ts:168-175), and those drafts are shown to students. docs/psychopharm/KNOWLEDGE_BASE_GUIDE.md:34 says only published content may be student-visible.
- Two medicine libraries exist: app medicine pages use src/lib/meds, the reference uses src/lib/psychopharm (src/lib/app-api/library.ts). Redesign must not assume they agree; agreement not checked.
- Dose corrections of 28 Nov are in the draft files (e.g. draft-seed.ts:911, draft-fda2.ts:22). The database SQL 2026_11_28_psychopharm_fixes.sql has no "live" mark (supabase/MIGRATIONS.md row 99). Live state: not sure.
- Non-US medicines (e.g. agomelatine, moclobemide, etizolam, zopiclone) got no label data for interactions, monitoring, overdose. Old UPGRADE_PLAN. Show "not covered", never guess.
- Nitrazepam, Etizolam, Methylphenidate (plain), Melatonin, Levodopa, Cyproheptadine are in scripts/psychopharm/drug-catalog.ts but not in KNOWLEDGE_BASE.json. Diphenhydramine has no mechanism row. Checked by script.
- Clinical content rules: never invent doses, bands, equivalences, onset or criteria; where sources give one range keep one range; new or changed content lands as draft. Old UPGRADE_PLAN section 5.
- Cross-source clash (clonazepam panic dose) and "no adversarial re-check yet" are already in docs/psychopharm/CONFLICT_REPORT.md, which stays.
- Kavya: Dr. Sarthak Dave reviewed the medicine reference. The database holds no record of that review yet.

- Ranchi: the European asylum (1918) was for Europeans only; Indians had a separate one nearby (1925). The case file says this today. (src/lib/landmark/cases.ts)
- Stories like Rosenhan, Stanford and Anna O. must be told with their disputed parts. Keep that in any redesign. (docs/research/PRACTICE_TOOLS_REVIEW_2026_11.md, src/lib/landmark/cases.ts)
- Judgment calls no longer invent an "expert panel": only items with a written key are asked and scored. Never show made-up experts again. (src/lib/practice/sct.ts)
- Still true: src/lib/quiz/quiz-bank.ts puts the right answer first far too often (56 of 76 "correct:" lines are option 1), and the shuffle helper is used only by its test. (checked today; docs/item-bank-audit.md)
- "Order the steps" items offered whole sequences, so they test recognition, not ordering (not re-checked). (docs/item-bank-audit.md)
- Diagrams of illusions must measure exactly equal (no hand-wobble strokes) and the Ames room needs exact perspective. A brain scan slice should look like a scan. (docs/design/DIAGRAM_INVENTORY_2026_11.md)
- Rx Detective keeps its own drug list apart from the Medicines pages, so facts can drift. Check brand names against one verified list. (src/lib/games-sims/rx/drugs.ts)
- Owner rule: no book citations in student text. /api/knowledge/ask still tells the AI to cite book, chapter and page; check who can see those answers. (src/app/api/knowledge/ask/route.ts)
- 3D credit: BodyParts3D is CC BY 4.0, not the BY-SA 2.1 the old note says. Credit line must stay visible. (docs/CREDITS_3D_MODELS.md)
- Z-Anatomy is CC BY-SA 4.0 (credit it and BodyParts3D; old notes say some parts are non-commercial). Ready Player Me shut down 31 Jan 2026. https://github.com/Z-Anatomy/Models-of-human-anatomy (PR)

## Checks before release

- Clinic scan needs /clinic/scan/identify and /confirm live on the server, or every scan fails. Both exist in code; deploy state not sure. Old CONNECT.md.
- Database: many files from 15 Nov on have a blank "Live?" cell, including ones that stop paused students writing or reading (2026_11_22_status, 2026_11_28_auth). Confirm in supabase/MIGRATIONS.md.
- Email links opening the app need ANDROID_SHA256_FINGERPRINTS and APPLE_TEAM_ID in Vercel; push needs GOOGLE_SERVICES_JSON and EAS_PROJECT_ID, then a new build. Old CONNECT-bauth.md; steps also in apps/mobile/docs/release.
- Install the signed APK on a real phone. An old audit could not get v1 signing and left the cause open. Old FEATURE_AUDIT_2026_12.md.
- Vercel Skew Protection was recommended so open tabs survive a deploy. Setting today: not sure. Old DATA_SAVING_2026_11.md.
- Keep the web and app copies of Lab scoring and self-check tests in step (apps/mobile/src/lab/scoring*.ts, src/selfcheck/tests.ts). Old CONNECT.md.

## Must not get worse

- WCAG 2.2 AA: text contrast 4.5:1, parts and icons 3:1, colour never the only sign, reflow at 320. (docs/design/RESEARCH_REFERENCES.md, source https://www.w3.org/TR/WCAG22/)
- Also: focus not hidden, targets at least 24px, no drag-only action, no asking the same data twice, status messages announced. (same)
- App rule today is stronger: touch targets 48 or more. Keep it. (apps/mobile/docs/DESIGN.md)
- Text follows the phone's size: reading text up to 2x, other text 1.8x, titles 1.5x. No cut-off words. (apps/mobile/docs/DESIGN.md, src/ds/text.tsx)
- Old floors: text at least 12px, body 16 (17 on iPhone). Never cut off names, due dates, risk flags or errors. (docs/UI_RULES.md, docs/UI_UX_GUIDELINES.md)
- Reduce Motion works on every screen; with it or a screen reader, press-and-hold becomes a normal tap. (apps/mobile/docs/MOTION.md, DESIGN.md)
- Press feedback starts at touch-down, within 100ms. (apps/mobile/docs/MOTION.md)
- No motion while reading, in a mock test or marking attendance; no sound or vibration there either (useQuietFeel). (apps/mobile/docs/MOTION.md)
- Diagrams keep a text description and labels never overlap. 3D models keep a flat drawing and buttons as a fallback. (docs/design/DIAGRAM_INVENTORY_2026_11.md, apps/mobile/src/models3d/model.tsx)
- Self-harm safety stays: Tele-MANAS 14416 (and 112) on self-check and lab screens, and the safety sheet in AI patient. (apps/mobile/src/selfcheck/screens.tsx, src/components/lab/support-line.tsx)
- Drafts survive leaving a screen, Back closes a sheet first, the tab bar hides for the keyboard, inputs do not zoom. (docs/UI_RULES.md, apps/mobile/docs/MOTION.md)
- Saved copy shows at once and refreshes quietly; tabs never wait for the network. Keep this in the new screens. (apps/mobile/docs/PERFORMANCE.md)
- Never saved on the phone: video addresses, test and checkpoint questions, game deals, setup tokens. Study text is not shipped inside the install file. (apps/mobile/docs/PERFORMANCE.md)

## Technical limits

- Lectures are HLS with AES-128, a key per viewer and lecture, a moving name and roll number watermark, and a 1080p to 240/360p ladder. Never weaken it. (docs/app/VIDEO_DELIVERY.md, apps/mobile/docs/PARITY.md)
- Full screen is the app's own, so watermark and controls stay on top; the player must never be moved or remounted. (apps/mobile/src/lecture/player.tsx)
- Screen capture is blocked for everyone except a full admin, and always on lecture video even for admins. Admin Design screenshots need that in mind. (apps/mobile/src/lib/screenshots.ts)
- Offline lecture download would change the protection, so it needs an owner decision. (docs/NATIVE_APP_READINESS.md)
- The old "native blockers" (cookie sessions, server actions, one-device, video key) are solved: the app has bearer routes under /api/app/v1. Drop that list. (apps/mobile/docs/PARITY.md, docs/app/API_CONTRACT.md)
- 3D is in the app now, not only on the web: a local page in a web view, one live model at a time, flat picture first. (apps/mobile/src/models3d/model.tsx)
- Study figures reach the app as SVG built on the server (src/lib/app-api/figure-svg.ts, server only). The app draws the labels itself. A non-finite number in an SVG path can crash it, so use safePath and finite. (apps/mobile/src/lib/svg-safe.ts)
- "Low-end" means Android with about 2GB RAM or less, or Android 10 or older: half the particles, no blur, no page-behind scale, plain fades. (apps/mobile/src/motion/tier.ts)
- Motion budget per screen: 40 animated views, 12 drawing SVG paths, one confetti of 36 pieces; decorative loops stop. No stagger on search results or lists over 40 rows. (apps/mobile/docs/MOTION.md)
- Android: predictive back is on, but inside the app there is no in-finger preview; a careless BackHandler loses the system preview. Edge to edge is forced on Android 16. (apps/mobile/docs/MOTION.md, docs/research/NATIVE_CONVENTIONS_2026_11.md)
- Android bottom sheets differ from iPhone: they must close with system Back, and the in-app sheet is the app's own drag sheet. (docs/research/NATIVE_CONVENTIONS_2026_11.md, apps/mobile/docs/MOTION.md)
- Offline copies are split (1.5 MB everyday, 6 MB reading) as files on Android, because AsyncStorage cannot read back over 2 MB. (apps/mobile/docs/PERFORMANCE.md)
- QR attendance: the code changes every 30s, marking is two steps (identify, then confirm IN or OUT), a retry saves once, OUT needs an IN. Any new design keeps this. (docs/app/API_CONTRACT_CLINIC.md)

## Our users and devices

- About 78% of phones shipped in India in 2025 cost under ₹30,000. https://www.gsmarena.com/counterpoint_1_in_5_smartphones_shipped_in_india_in_2025_were_premium_models-news-71366.php (MUX)
- India median mobile download was about 132 Mbps (Aug 2025), but students live on daily data packs. https://telecomtalk.info/india-sees-median-mobile-download-speed-jump/1000114/ (MUX)
- Most students use Android, about 390 wide. Test 360, 390 and 412; do not break at 320. (MUX, docs/design/RESPONSIVE_CHECKLIST.md)
- Admins use laptop, phone and tablet. The app config has no iPad support today (supportsTablet false). (docs/design/DESIGN_INTELLIGENCE.md, apps/mobile/app.config.ts)
- Cohort planning figure seen in the old files: 300 students. (docs/NATIVE_APP_READINESS.md)
- Exam Prep had 5,047 questions and 259 interview items; study had 3,730 MCQs, 1,578 Q&As, 40 modules, 1,051 sections, 2,649 widgets (7 Nov counts, not re-checked). (docs/research/CONTENT_INVENTORY_2026_11.md)
- Also 52 medicine entries in the app set (152 drugs in the database), 53 disorders, 41 summaries, 71 AI patient cases (7 Nov, not re-checked). (same file)
- The owner once found bottom content hidden under the tab bar. Check this on every screen. (MUX)
- Video progress saving was the busiest app write (78,303 calls in the sample). Do not add chattier saves. (docs/tooling/TOOL_RUNS_2026_11.md)

## Research with sources

Copied from the old files. Open the link before you use one as a reason.

- Fixed key views beat free rotation of a 3D model; free rotation hurt low spatial ability students. https://typeset.io/pdf/virtual-reality-and-brain-anatomy-a-randomised-trial-of-e-2abja9bjmu.pdf (PR)
- A plain on-screen 3D model did worse than a 2D atlas. https://scholarlypublications.universiteitleiden.nl/access/item%3A3147004/view (PR)
- VR felt more present but taught less. https://imotions.com/blog/adding-immersive-virtual-reality-to-a-science-lab-simulation-causes-more-presence-but-less-learning (PR)
- Virtual patients help skills a lot (SMD 0.90) and knowledge little (0.11). https://wrap.warwick.ac.uk/121483 (PR)
- Interesting but off-topic extras lower learning. https://news.wsu.edu/2020/03/19/seductive-details-inhibit-learning/ (PR)
- Students who "game" a system learned about 38% less. https://learninganalytics.upenn.edu/ryanbaker/BRCKAIED2005Final.pdf (PR)
- Streaks: design evidence from Duolingo. https://blog.duolingo.com/improving-the-streak and energy instead of hearts https://blog.duolingo.com/duolingo-energy/ (PR)
- A broken streak changes behaviour, so repair matters. https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions (PR)
- Gamification evidence, general and health professions. https://link.springer.com/article/10.1007/s10648-019-09498-w and https://link.springer.com/content/pdf/10.1007/s10459-020-10000-3.pdf (PR)
- Outside rewards can lower inner motivation (Deci 1999). doi:10.1037/0033-2909.125.6.627 (RR)
- Spaced review scheduler (FSRS) benchmarks. https://expertium.github.io/Benchmark.html (PR)
- Rating questions and students with Elo, allowing for guessing (Pelanek). https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf (PR)
- Practice works well near 75 to 85% success. https://dare.uva.nl/id/789fc422-4935-49ca-bcba-803239522951 and https://doaj.org/article/d1aeacdf1f304a25962f05454cebb437 (PR)
- Mixing topics (interleaving) helps. https://pubmed.ncbi.nlm.nih.gov/31556629/ (PR)
- AI-written MCQs tend to be easier and have more errors, so a person must check them. https://doaj.org/article/de53e05697e64cf089061ab76fe225c3 (PR)
- Item quality thresholds and writing rules. https://link.springer.com/10.1007/s40037-015-0212-x and https://www.nbme.org/educators/item-writing-guide (PR)
- App tutorials do little. https://www.nngroup.com/articles/mobile-tutorials/ Icons need text labels. https://www.nngroup.com/articles/icon-usability/ (PR)
- About half of people use a phone one-handed. https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php (MUX)
- Bottom sheets: a visible Close, Back closes them, never stacked. https://www.nngroup.com/articles/bottom-sheet/ (MUX)
- One-thumb targets need about 9.2 to 9.6 mm. doi:10.1145/1152215.1152260 (RR)
- Working memory holds about 4 things. https://pubmed.ncbi.nlm.nih.gov/11515286/ Old file says do not cite 7±2, 50ms or a 3-click rule. (RR)
- Animation often adds nothing to learning (doi:10.1006/ijhc.2002.1017); transitions can help people follow a change (doi:10.1109/TVCG.2007.70539). (RR)
- Interruptions cost real time, so keep the student's place. doi:10.1145/985692.985715 (RR)
- Reading size and colour vision studies. doi:10.1167/11.5.8 and doi:10.1364/JOSAA.29.000313 (RR)
- Simulations can guide without instructions (PhET "implicit scaffolding"). https://arxiv.org/pdf/1306.6544 (PR)

## Smooth movement on a phone

First decide if it should move at all.
- Things done all day (tabs, scrolling, keyboard, settings switches): do not animate.
- Things done often (press, opening a row): under 150ms or nothing.
- Sheets and toasts: normal motion. Celebration only for rare wins.
- Name the job in one word (feedback, where it came from, state change, explanation, delight). No job, no motion.

Keep it off the JavaScript thread.
- Use Reanimated and Gesture Handler. No core Animated, no PanResponder.
- Never set React state while a finger drags or a list scrolls. Use shared values.
- Call back to JavaScript only when the gesture ends or a threshold is crossed (scheduleOnRN, not every frame).
- Read and write shared values with get and set, never while rendering.
- Screen to screen uses the native stack options. Do not rebuild it in JavaScript.

Move only cheap things.
- Move, scale and fade. Do not animate width, height, margin or top (a small absolute shape with no children is the exception).
- Do not animate Android elevation or blur strength. Fade a ready-made layer instead.
- Never grow from zero size; start near 0.95 and fade in.

Timing and feel.
- A finger on it, or just let go: spring, and pass the finger's speed to it.
- No finger: ease-out curve. Never ease-in.
- Press 100 to 150ms, small change 150 to 200ms, sheet about 300ms. Keep under 300ms.
- A grab during movement continues from where it is. Cancel the old animation first.
- Dismiss by distance or by a quick flick. Resist softly at edges; do not stop dead.

Lists, keyboard, haptics.
- Never put an entering animation on a recycled list row; it replays on every scroll.
- Follow the keyboard from the UI thread, not from a JavaScript event plus a timer.
- One vibration per real event, on the same frame as the picture, and never the only signal.

Care.
- Reduce Motion: keep fades and colour, drop travel, scale and bounce.
- Text can be twice as big: measure heights, do not hard-code them.
- Judge it only on a release build on the slowest supported phone, not Expo Go or a simulator.
