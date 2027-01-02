import { nowMs } from "@/lib/crm/stages";
import { loginHref } from "@/lib/auth/return-path";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSession, MASTER_COOKIE } from "@/lib/auth/session";
import { lectureOnlyAllowed } from "@/lib/auth/guards";

// The LMS (student coursework, journals, simulated-patient content) must
// never be indexed. The public site (/, /waitlist) is indexable from the root.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};
import { AppShell } from "@/components/app-shell";
import { blocksFor } from "@/lib/ui/look";
import { uiV2For } from "@/lib/ui/v2";
import { ViewModeToggle } from "./view-mode-toggle";
import { DetailsGate, NumberGate, PhotoAfterThis, PhotoGate } from "@/components/navigation/shell-lazy";
import { BlocksProvider, UiV2Provider } from "@/components/ds/v2";
import { FreshDay } from "@/components/navigation/fresh-day";
import { VisitTracker } from "@/components/analytics/visit-tracker";
import { SaveStatus } from "@/components/save/save-status";
import { KeptWordsCard } from "@/components/live/kept-words";
import { NOT_CHECKED } from "@/lib/auth/session-redirect";
import { ownerTag } from "@/lib/save/owner";
import { blockedBy, FEATURES } from "@/lib/access/features";
import { myBatchEnded } from "@/lib/cohorts/ended-server";
import { waitingUntil } from "@/lib/cohorts/joining";
import { createAdminClient } from "@/lib/supabase/server";
import { StartsOnPage } from "@/components/start/starts-on";
import { ClosedPage } from "@/components/start/closed";
import { LiveRefresh } from "@/components/live/live-refresh";
import { closedNow, isStaff } from "@/lib/ops/closed";
import { nextOpdOf } from "@/lib/ops/next-opd";
import { VIEW_MODE_COOKIE } from "./view-mode-constants";
import { myLecturesHref } from "@/lib/courses/my-courses";
import { loadShellData } from "@/lib/shell/layout-data";
import { TestModeBar, TestModeSwitch } from "@/components/test-mode/test-mode-bar";
import { Suspense } from "react";
import { OpdMustFillGate } from "./_clinic/opd-must-fill-gate";
import { STEP_COOKIE } from "@/lib/profile-photo/rules";
import { numberForPage } from "@/lib/profile-number/store";
import { photoForPage } from "@/lib/profile-photo/store";
import { LEGAL } from "@/lib/legal-constants";

/** Open to a student who has not started yet: their own details, settings and messages. */
const BEFORE_START = /^\/(settings|me|notifications)(\/|$)/;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (session.status === "expired") {
    redirect("/expired");
  }

  if (session.status === "unavailable") throw new Error(NOT_CHECKED);

  if (session.status === "unauthenticated") {
    const h = await headers();
    redirect(loginHref(`${h.get("x-pathname") ?? ""}${h.get("x-search") ?? ""}`));
  }
  // Signed in on another phone or laptop: say so, or it looks like a random logout.
  if (session.status === "session_replaced") {
    redirect("/login?why=elsewhere");
  }

  // Blocked is an unconditional override: the account is cut off on every
  // request regardless of credential/session validity. Redirect to a plain,
  // non-alarming "paused" screen (no specific reason shown to the student).
  if (session.status === "blocked") {
    redirect("/paused");
  }

  // Lecture-only scope: the account may reach only the lecture list + player.
  // Enforced here, server-side, for every route under (dashboard): a direct
  // URL hit to /practice, /reflect, /wall, /tools, etc. redirects to the
  // lecture list rather than rendering (or merely hiding a nav link).
  //
  // ADMINS BYPASS THIS ENTIRELY. `scope` is a STUDENT access axis; an admin
  // whose profile accidentally carries scope=lectures_only (e.g. a test-email
  // account) must still reach /admin. Without this carve-out such an account
  // hits an infinite redirect loop: /dashboard bounces admins → /admin, and
  // this guard bounces /admin → /dashboard: the "continuously refreshing
  // dashboard" bug.
  if (
    session.status === "ok" &&
    session.profile.role !== "admin" &&
    session.profile.role !== "view_admin" &&
    session.profile.scope === "lectures_only"
  ) {
    const pathname = (await headers()).get("x-pathname") ?? "";
    if (!lectureOnlyAllowed(pathname)) {
      redirect("/dashboard");
    }
  }

  // Everything the shell needs, read at the same time (src/lib/shell/layout-data.ts):
  // switched-off sections, the first-login details check, the bell count,
  // feature flags and test mode.
  // Where Lectures opens (the one course, when there is exactly one) is read
  // beside them, only for the student side.
  const [h, jarNow] = await Promise.all([headers(), cookies()]);
  const opened = { pathname: h.get("x-pathname") ?? "", dest: h.get("sec-fetch-dest"), referer: h.get("referer"), stepShown: jarNow.has(STEP_COOKIE) };
  // Added ahead: until their first day a student sees "You start on ...", with only their own details and settings beside it.
  const [startsOn, { blocked: switchedOff, blocksReady, details, unread, flags, testScope }, [cookieStore, lecturesHref], photoAsk, numberAsk] = await Promise.all([
    session.profile.role === "student" ? waitingUntil(createAdminClient(), session.profile.id, nowMs()).catch(() => null) : null,
    loadShellData(session.profile),
    cookies().then(async (jar) => {
      const r = session.profile.role;
      const studentSide = !((r === "admin" || r === "view_admin") && jar.get(VIEW_MODE_COOKIE)?.value !== "student");
      return [jar, studentSide ? await myLecturesHref(session.profile.id, r, session.profile.scope) : "/courses"] as const;
    }),
    photoForPage(session.profile, opened).catch(() => null),
    numberForPage(session.profile, opened).catch(() => null),
  ]);

  const blocked = startsOn ? FEATURES.map((f) => f.key) : switchedOff;
  const startsHere = startsOn && !BEFORE_START.test((await headers()).get("x-pathname") ?? "") ? startsOn : null;

  // Sections the admin switched off for this student (People → Access):
  // hidden from the menu, and their pages send the student home. If the list
  // could not be read (a timeout, not a missing table), don't guess "nothing
  // is off": send the student home.
  if (!blocksReady) {
    const pathname = (await headers()).get("x-pathname") ?? "";
    if (pathname !== "/dashboard") redirect("/dashboard");
  } else if (switchedOff.length && !startsOn) {
    const pathname = (await headers()).get("x-pathname") ?? "";
    // The Doubts pages decide themselves: a student's own private concerns stay open (lib/doubts/gate.ts).
    if (blockedBy(pathname, switchedOff) && !/^\/doubts(\/|$)/.test(pathname)) redirect("/dashboard?off=1");
  }

  const viewingAsStudent = cookieStore.get(VIEW_MODE_COOKIE)?.value === "student";

  const role = session.profile.role;
  // Closed for repairs: students only, and never their own account and notices. Admins always pass.
  const closed = isStaff(role) || BEFORE_START.test(h.get("x-pathname") ?? "") ? null : await closedNow();
  const closedOpd = closed ? await nextOpdOf(session.profile.id, nowMs()) : null;
  // Admin viewing the student side is in "student" mode; everyone else is in
  // their natural mode. `mode` only controls navigation layout, not access.
  // Alumni (A10) render the student shell with read-only access to their record.
  const mode = (role === "admin" || role === "view_admin") && !viewingAsStudent ? "admin" : "student";
  const shellRole = role === "alumni" ? "student" : role === "view_admin" ? "admin" : role;

  // The roster is now `full` (2026_11_all_full_access set every student to
  // full), so an admin previewing the student side sees the full-student nav
  //, matching what the students actually see, not a lectures-only nav.
  const effectiveScope =
    role === "admin" && viewingAsStudent ? "full" : session.profile.scope;

  // Blocks: a student whose every batch has ended has no Clinic place (Doubts takes it).
  const blocks = blocksFor(flags, role);
  const clinic = blocks && role !== "admin" && role !== "view_admin" ? !(await myBatchEnded()) : true;

  // First-login details: a student who hasn't filled, checked and submitted
  // their details sees the form over every page until they do (once only).
  // If the table isn't there yet (database file not run), nobody is asked.
  const gate: React.ReactNode = details ? <DetailsGate opd={effectiveScope !== "lectures_only"} initial={details} draftKey={`details:${session.profile.id}`} /> : null;
  // Then their number: every student has one, and sees once that their OPD team can see it (src/lib/profile-number).
  // The page itself is not sent until Continue. Not for the admin who opened the account, as with the photo.
  const number = gate || testScope || cookieStore.get(MASTER_COOKIE) ? null : numberAsk;
  // Then the profile photo. The page itself is not sent until it is in (src/lib/profile-photo/rules.ts says when a page may
  // stay open). Never for an admin who opened the student's account with the master password.
  const photo = gate || number || testScope || cookieStore.get(MASTER_COOKIE) ? null : photoAsk;
  const whatsappHref = `https://wa.me/${LEGAL.phone.replace(/[^\d]/g, "")}`;
  return (
    <AppShell
      lecturesHref={lecturesHref}
      unread={unread}
      flags={flags}
      v2={uiV2For(flags, role)}
      blocks={blocks}
      clinic={clinic}
      role={shellRole}
      viewOnly={role === "view_admin"}
      mode={mode}
      scope={effectiveScope}
      email={session.profile.email}
      showStudy={flags.learn === "unlocked"}
      blocked={blocked}
      viewModeMenu={
        mode === "admin" ? (
          <>
            <ViewModeToggle menu currentMode="admin" />
            {testScope ? null : <TestModeSwitch menu />}
          </>
        ) : undefined
      }
      viewModeSwitch={
        role === "admin" || role === "view_admin" ? (
          <>
            <ViewModeToggle currentMode={viewingAsStudent ? "student" : "admin"} />
            {testScope ? null : <TestModeSwitch />}
          </>
        ) : undefined
      }
    >
      {/* Tells the shared loading, error and not-found states and the first-login form which design is on. */}
      <BlocksProvider value={blocks}>
      <UiV2Provider value={mode === "student" && uiV2For(flags, role)}>
        {testScope ? <TestModeBar as={testScope.as} /> : null}
        {gate}
        {/* OPD preferences missing: the student's form over every page until saved (after the first-login details). */}
        {!gate && !number && !photo && !startsOn && !closed && role === "student" ? (
          <Suspense fallback={null}>
            <OpdMustFillGate userId={session.profile.id} role={role} />
          </Suspense>
        ) : null}
        {role === "student" ? <VisitTracker /> : null}
        <FreshDay at={nowMs()} />
        {/* Loads a live page afresh when something changed elsewhere. */}
        <LiveRefresh closed={Boolean(closed)} owner={isStaff(role) ? null : session.profile.id} />
        {isStaff(role) ? null : <KeptWordsCard owner={session.profile.id} />}
        {/* Sends queued work to the server and says so when a save keeps failing. */}
        <SaveStatus owner={ownerTag(session.profile.id)} />
        {photo?.wait || number?.wait ? <PhotoAfterThis /> : null}
        {closed ? <ClosedPage closed={closed} nextOpd={closedOpd} /> : number && !number.wait ? <NumberGate why={number.why} hidden={number.hidden} number={session.profile.mobile_number} opd={effectiveScope !== "lectures_only"} whatsappHref={whatsappHref} /> : photo && !photo.wait ? <PhotoGate opd={effectiveScope !== "lectures_only"} userId={session.profile.id} why={photo.ask.why} whatsappHref={whatsappHref} /> : startsHere ? <StartsOnPage day={startsHere} /> : children}
      </UiV2Provider>
      </BlocksProvider>
    </AppShell>
  );
}
