import { nowMs } from "@/lib/crm/stages";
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
import { HomeBlocks, HomeBlocksSkeleton, UpdateTile } from "./home-blocks";
import { AssignmentsBlock } from "@/components/assignments/assignments-block";
import { AssignmentsBones } from "@/components/assignments/assignments-list";
import { teamPageAction } from "@/lib/clinic/team-update-actions";
import { loadClinicTiles, type ClinicTiles } from "../_clinic/tiles-data";
import { blocksFor } from "@/lib/ui/look";
import { uiV2For } from "@/lib/ui/v2";
import { HomeBody } from "./home-view";
import { RefreshOnSave } from "@/components/save/refresh-on-save";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { MissedRow, TodayBlock } from "@/components/clinic/sessions";
import { latestMiss } from "@/lib/clinic/missed";
import { loadMyAttendance, loadToday } from "../_clinic/bridge";
import { loadMyRound } from "../_clinic/round-bridge";
import { KeepToday } from "@/components/offline/keep-today";
import { PrefPopup } from "@/components/clinic/pref-popup";
import { OpdHomeCard, homeCardOf } from "@/components/clinic/opd-plan-card";
import { myOpdPlan } from "../opd/actions";
import { myBatchEnded } from "@/lib/cohorts/ended-server";
import { ENDED_STUDENT_LINE } from "@/lib/cohorts/ended";
import { myNextCall } from "@/lib/calls/store";
import { whenWords } from "@/lib/calls/words";
import { clinicDb } from "@/lib/clinic/db";
import { localDate } from "@/lib/clinic/time";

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
  const [{ step, goal, strengths, studyOpen, progress, dateLine, welcomeBack, allDone, upNext, tasksRow }, today, myRound, opd, ended, attended] = await Promise.all([
    loadHomeModel(profile, { preview }),
    loadToday().catch(() => null),
    // The OPD preference popup (invited students with an open, unsaved preference).
    loadMyRound().catch(() => null),
    // My OPD (after the OPD planning update; before it, or with no plan, nothing shows).
    myOpdPlan().catch(() => null),
    // Every batch of theirs has ended: one calm line, and nothing more is asked of them.
    myBatchEnded(),
    // The class they missed this week, if any.
    loadMyAttendance().catch(() => null),
  ]);
  const miss = !ended && today?.ok && attended?.ok ? latestMiss(attended.data.sessions, today.data.date) : null;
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
        {miss && today?.ok ? <MissedRow s={miss} today={today.data.date} /> : null}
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
      strengths={studyOpen ? strengths : null}
      whatsappHref={`https://wa.me/${LEGAL.phone.replace(/[^\d]/g, "")}`}
    />
    </>
  );
}

/** A part of the page that was started earlier. */
async function Arriving({ part }: { part: Promise<React.ReactNode> }) {
  return await part;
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
  // Started with the rest and not waited for. With a clinic it is there before the tiles are; without one (lectures
  // only, an ended batch) it comes a moment later, into the place kept free for it.
  const assignments = AssignmentsBlock({ profile });
  const [home, ended, { clinic, changed, missed, round, keep, today }, team, call] = await Promise.all([
    loadHomeModel(profile, { preview }),
    endedP,
    // Lectures only and ended batches have no clinic to come to: nothing is read for them.
    endedP.then(async (over): Promise<Pick<ClinicTiles, "clinic" | "changed" | "missed" | "round" | "keep" | "today">> => (lecturesOnly || over ? { clinic: null, changed: null, missed: null, round: null, keep: [], today: null } : loadClinicTiles(nowMs()))),
    // My lead's newest message (My team). Nothing shows when there is none, or it did not load.
    endedP.then((over) => (lecturesOnly || over ? null : teamPageAction().catch(() => null))),
    // The call I booked with the admin (Get help). Not switched on yet: no tiles.
    myNextCall(clinicDb(), profile.id, nowMs()),
  ]);
  const message = team?.ok ? team.data.updates[0] : undefined;
  return (
    <>
      <RefreshOnSave kinds={["learn", "complete", "progress"]} />
      <PrefPopup data={round} />
      {preview ? null : <KeepToday lines={keep} />}
      <HomeBlocks
        adminPreview={preview}
        welcomeBack={home.welcomeBack}
        dateLine={home.dateLine}
        step={home.step}
        progress={home.progress}
        allDone={home.allDone}
        goal={home.goal}
        upNext={home.upNext}
        tasksRow={home.tasksRow}
        sectionOff={sectionOff}
        clinic={clinic}
        missed={missed && today ? <MissedRow s={missed} today={today.date} href={`/clinic?day=${missed.date}#clinic-day`} /> : null}
        updates={changed ? <UpdateTile href="/opd" label="Your OPD changed" text={changed} /> : null}
        teamUpdate={message ? <UpdateTile href="/team" label={`From ${message.authorName ?? "your lead"}`} text={message.text} /> : null}
        assignments={
          <React.Suspense fallback={<AssignmentsBones open={(home.input.tasks?.redo ?? 0) + (home.input.tasks?.todo ?? 0)} />}>
            <Arriving part={assignments} />
          </React.Suspense>
        }
        help={call.ready ? { open: call.open, call: call.startsAt ? whenWords(call.startsAt, localDate(nowMs())) : null } : null}
        ended={ended}
        lecturesOnly={lecturesOnly}
      />
    </>
  );
}
