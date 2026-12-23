import * as React from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import { getSession } from "@/lib/auth/session";
import { isAdminLike } from "@/lib/auth/guards";
import { VIEW_MODE_COOKIE } from "../view-mode-constants";

import { readFlags } from "@/lib/flags";
import { loadHomeModel } from "@/lib/home/model";
import { LEGAL } from "@/lib/legal-constants";
import { HomeV2, HomeV2Skeleton } from "./home-v2";
import { HomeBlocks, HomeBlocksSkeleton, UpdateTile, type HomeBlocksProps } from "./home-blocks";
import { casesTile, classTile, nextClass, opdTile, scanTile, teamTile } from "./today-tiles";
import { blocksFor } from "@/lib/ui/look";
import { uiV2For } from "@/lib/ui/v2";
import { HomeBody } from "./home-view";
import { RefreshOnSave } from "@/components/save/refresh-on-save";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { TodayBlock } from "@/components/clinic/sessions";
import { loadToday, loadWeek } from "../_clinic/bridge";
import { loadMyTeam } from "../_clinic/team-bridge";
import { loadMyRound } from "../_clinic/round-bridge";
import { PrefPopup } from "@/components/clinic/pref-popup";
import { OpdHomeCard, homeCardOf, statusLine } from "@/components/clinic/opd-plan-card";
import { addDays } from "@/components/clinic/format";
import { prefCard } from "@/components/clinic/round-format";
import { myOpdPlan } from "../opd/actions";
import { myBatchEnded } from "@/lib/cohorts/ended-server";
import { ENDED_STUDENT_LINE } from "@/lib/cohorts/ended";

/**
 * Home (plan section 8): one Continue card, today's goal, and the three
 * strongest and three weakest topics. Nothing else competes. Everything that
 * used to live here is one tap away in the menu: this week's lectures and
 * assignments in Lectures, practice tools in Practice, level and rank in
 * Leaderboard, help in Doubts.
 */
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ off?: string }> }) {
  const session = await getSession();
  // ?off=1: the layout sent the student here from a section switched off for them.
  const sectionOff = (await searchParams).off === "1";
  if (session.status !== "ok") return leaveWithoutSession(session);
  // New design (ui_v2): its own loading shape (hero and three rows) while the data comes.
  const flags = await readFlags();
  if (blocksFor(flags, session.profile.role)) {
    return (
      <React.Suspense fallback={<HomeBlocksSkeleton />}>
        <TodayData sectionOff={sectionOff} />
      </React.Suspense>
    );
  }
  if (uiV2For(flags, session.profile.role)) {
    return (
      <React.Suspense fallback={<HomeV2Skeleton />}>
        <HomeData v2 sectionOff={sectionOff} />
      </React.Suspense>
    );
  }
  return <HomeData v2={false} />;
}

async function HomeData({ v2, sectionOff = false }: { v2: boolean; sectionOff?: boolean }) {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  const { profile } = session;

  const cookieStore = await cookies();
  const viewingAsStudent = cookieStore.get(VIEW_MODE_COOKIE)?.value === "student";
  // Both admin roles start on the admin side (the shell already shows them the admin menu).
  if (isAdminLike(profile) && !viewingAsStudent) redirect("/admin");

  // An admin previewing the student side sees a full student's Home (the
  // roster is full, and the shell shows the full menu), and every published
  // course, like the Lectures page shows them.
  const preview = profile.role === "admin" && viewingAsStudent;
  // The same model the mobile app's Home is built from (src/lib/home/model.ts).
  // Today's clinic schedule loads beside the Home model; a clinic that is not set up shows nothing.
  const [{ step, goal, quests, strengths, studyOpen, progress, dateLine, welcomeBack, allDone, upNext, tasksRow }, today, myRound, opd, ended] = await Promise.all([
    loadHomeModel(profile, { preview }),
    loadToday().catch(() => null),
    // The OPD preference popup (invited students with an open, unsaved preference).
    loadMyRound().catch(() => null),
    // My OPD (after the OPD planning update; before it, or with no plan, nothing shows).
    myOpdPlan().catch(() => null),
    // Every batch of theirs has ended: one calm line, and nothing more is asked of them.
    myBatchEnded(),
  ]);
  const opdPlan = opd?.ok && opd.data ? homeCardOf(opd.data) : null;
  const clinic =
    ended || today?.ok || opdPlan ? (
      <div className="flex min-w-0 flex-col gap-3">
        {ended ? (
          <p data-batch-ended className="type-small text-muted-foreground">
            {ENDED_STUDENT_LINE}
          </p>
        ) : null}
        {today?.ok ? <TodayBlock today={today.data} /> : null}
        {opdPlan ? <OpdHomeCard plan={opdPlan} /> : null}
      </div>
    ) : null;
  const popup = <PrefPopup data={!ended && myRound?.ok ? myRound.data : null} />;

  if (v2) {
    return (
      <>
        <RefreshOnSave kinds={["learn", "complete", "progress"]} />
        {popup}
        <HomeV2
          adminPreview={viewingAsStudent && profile.role === "admin"}
          welcomeBack={welcomeBack}
          dateLine={dateLine}
          step={step}
          progress={progress}
          allDone={allDone}
          goal={goal}
          quests={quests}
          upNext={upNext}
          tasksRow={tasksRow}
          sectionOff={sectionOff}
          clinic={clinic}
        />
      </>
    );
  }

  return (
    <>
    {/* A mark made just before coming here may still be saving: show it once it lands. */}
    <RefreshOnSave kinds={["learn", "complete", "progress"]} />
    {popup}
    {clinic ? <div className="mx-auto mb-6 w-full max-w-5xl">{clinic}</div> : null}
    <HomeBody
      adminPreview={viewingAsStudent && profile.role === "admin"}
      welcomeBack={welcomeBack}
      step={step}
      goal={goal}
      quests={quests}
      strengths={studyOpen ? strengths : null}
      whatsappHref={`https://wa.me/${LEGAL.phone.replace(/[^\d]/g, "")}`}
    />
    </>
  );
}

/** Today, Blocks: the same loaders as Home, plus my team and this week's classes, as tiles. */
async function TodayData({ sectionOff }: { sectionOff: boolean }) {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  const { profile } = session;
  const viewingAsStudent = (await cookies()).get(VIEW_MODE_COOKIE)?.value === "student";
  if (isAdminLike(profile) && !viewingAsStudent) redirect("/admin");
  const preview = profile.role === "admin" && viewingAsStudent;
  const lecturesOnly = !preview && profile.scope === "lectures_only";
  const endedP = myBatchEnded();
  const [home, ended, { clinic, updates, round }] = await Promise.all([
    loadHomeModel(profile, { preview }),
    endedP,
    // Lectures only and ended batches have no clinic to come to: nothing is read for them.
    endedP.then((over) => (lecturesOnly || over ? { clinic: null, updates: null, round: null } : loadClinicTiles(Date.now()))),
  ]);
  return (
    <>
      <RefreshOnSave kinds={["learn", "complete", "progress"]} />
      <PrefPopup data={round} />
      <HomeBlocks
        adminPreview={preview}
        welcomeBack={home.welcomeBack}
        dateLine={home.dateLine}
        step={home.step}
        progress={home.progress}
        allDone={home.allDone}
        goal={home.goal}
        quests={home.quests}
        upNext={home.upNext}
        tasksRow={home.tasksRow}
        sectionOff={sectionOff}
        clinic={clinic}
        updates={updates}
        ended={ended}
        lecturesOnly={lecturesOnly}
      />
    </>
  );
}

async function loadClinicTiles(now: number) {
  const [todayRes, weekRes, planRes, teamRes, roundRes] = await Promise.all([
    loadToday().catch(() => null),
    loadWeek().catch(() => null),
    myOpdPlan().catch(() => null),
    loadMyTeam().catch(() => null),
    loadMyRound().catch(() => null),
  ]);
  const today = todayRes?.ok ? todayRes.data : null;
  const round = roundRes?.ok ? roundRes.data : null;
  const plan = planRes?.ok ? planRes.data : null;
  const team = teamTile(teamRes?.ok ? teamRes.data : null);
  // "unavailable" is a clinic that is not set up; any other failure is said, not hidden.
  if (!today) return { clinic: todayRes && !todayRes.ok && todayRes.code === "unavailable" ? null : ("failed" as const), updates: null, round };
  let coming = nextClass(weekRes?.ok ? weekRes.data.days.flatMap((d) => d.sessions) : today.sessions, now);
  if (!coming && weekRes?.ok) {
    // The week answer ends on Sunday: look one week further.
    const more = await loadWeek(addDays(weekRes.data.from, 7)).catch(() => null);
    coming = more?.ok ? nextClass(more.data.days.flatMap((d) => d.sessions), now) : null;
  }
  const opd = opdTile(today, plan, team?.title ?? null, plan ? statusLine(plan.status, { startDate: plan.startDate, required: plan.cases.required }) : null);
  const form = today.prefDue && !today.prefDue.filled ? prefCard(today.prefDue, false) : null;
  // In no batch, or a batch with no sessions, OPD or team: this person has no clinic, so no empty tiles.
  if (!today.cohortId || !(coming || opd || team || form || today.sessions.length)) return { clinic: null, updates: null, round };
  const clinic: HomeBlocksProps["clinic"] = {
    opd,
    nextClass: classTile(coming, today.date),
    scan: scanTile(today.sessions, now),
    cases: casesTile(plan),
    team,
    leavesLeft: today.leavesLeft,
    note: today.note,
    form,
    logsDue: today.logsDue,
  };
  const last = plan?.updates[0];
  return { clinic, updates: last ? <UpdateTile href="/opd" label="Changed" text={last.text} /> : null, round };
}
