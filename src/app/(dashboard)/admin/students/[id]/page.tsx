import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Award, CheckCircle2, ChevronLeft, Circle, Clock, Mail, MessageCircleQuestion, MessageSquare, PlayCircle, ShieldAlert, Sparkles, Upload } from "lucide-react";
import { requireAdmin, isSuperAdmin, requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { loadStudentMessages } from "@/lib/people/student-messages";
import { loadRoster } from "@/lib/people/roster-data";
import { loadStudentDetail } from "@/lib/analytics/activity";
import { agoLabel, buildTimeline, daysAgoIso, type TimelineEvent } from "@/lib/analytics/timeline";
import { loadCohortSummaries, loadPersonAccess, loadPersonLectures } from "@/lib/cohorts/admin-data";
import { HeldLectureList } from "@/components/admin/held-lectures";
import { normalise } from "@/lib/learn/engine";
import { selectOwnedCredentials } from "@/lib/achievements/owned";
import { formatDateIST } from "@/lib/format";
import { ACCOUNT_LABEL, ACCOUNT_NEXT, ACCOUNT_TONE } from "@/lib/people/account-status";
import { FLAG_LABEL } from "@/lib/people/attention";
import { personKey } from "@/lib/crm/people";
import { PersonAccess } from "@/components/admin/cohorts-ui";
import { LockToggle } from "@/components/admin/lock-toggle";
import { Badge } from "@/components/ui/badge";
import { StudentActions } from "../student-actions";
import { EditDetails } from "../edit-details";
import { TeamNumberSwitch } from "../team-number-switch";
import { validNumber } from "@/lib/profile-number/rules";
import { adminTeamNumber } from "@/lib/profile-number/store";
import { loadEditableDetails } from "@/lib/profile-details/admin-edit";
import { LoginQuick } from "../login-quick";
import { AdminPhoto } from "@/components/profile-photo/admin-photo";
import { PersonHeader, NextStepLink } from "@/components/admin/person-header";
import { NextStepAction, StudentActionRail } from "@/components/admin/student-action-rail";
import { InlineReply } from "@/components/admin/inbox-reply";
import { StatusPill } from "@/components/mobile/status-pill";
import { loadInbox, type InboxThread } from "../../inbox/data";
import { progressPct, suggestNextStep } from "./next-step";
import { cn } from "@/lib/utils";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { Block, Empty, toneOf } from "../../_v2/kit";
import { loadStudentDetail as loadClinicDetail } from "../../../_clinic/bridge";
import { ClinicLoadError } from "../../clinic/_ui/load-error";
import { StudentClinic } from "../../clinic/_ui/student-clinic";
import { studentHref } from "@/components/admin/student-link";
import { confirmWord, removalOf } from "@/lib/people/removal-rules";
import { AccessV2, ActivityV2, CredentialsV2, MessagesV2, OverviewV2, StudentProfileV2 } from "../../_v2/student-profile";
import { allRows } from "@/lib/db/all-rows";
import { ParentYesCard } from "@/components/admin/parent-yes-card";
import { loadParentCard } from "@/lib/parent-yes/store";
import { localDate } from "@/lib/clinic/time";
import { nowMs } from "@/lib/crm/stages";
import { StudentTasks } from "../../submissions/student-tasks";

export const metadata: Metadata = { title: "Student" };
export const dynamic = "force-dynamic";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "clinic", label: "Clinic" },
  { id: "access", label: "Access & login" },
  { id: "activity", label: "Activity" },
  { id: "credentials", label: "Certificates" },
  { id: "messages", label: "Messages" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const when = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Never";
const hm = (min: number) => (min >= 60 ? `${Math.floor(min / 60)}h ${min % 60}m` : `${min}m`);

const DETAIL_LABELS: [string, string][] = [
  ["full_name", "Full name"],
  ["phone", "Mobile"],
  ["city", "City"],
  ["state", "State"],
  ["country", "Country"],
  ["qualification", "Highest qualification"],
  ["institution", "College or workplace"],
  ["occupation", "Currently"],
];

const EVENT_ICON: Record<TimelineEvent["kind"], typeof Clock> = {
  session: Clock,
  "lecture-start": PlayCircle,
  "lecture-progress": PlayCircle,
  "lecture-done": CheckCircle2,
  submission: Upload,
  credential: Award,
  learn: Sparkles,
  "check-ok": CheckCircle2,
  "check-missed": ShieldAlert,
};

/**
 * One student, one page (Student 360, DI §C-8): a PersonHeader (status,
 * cohorts, last seen, progress, flags, ONE suggested next step) with the
 * action rail, their doubts on Overview (reply in place), and tabs only for
 * deep detail: access & login, activity timeline, credentials, messages.
 * Replaces the separate "Access" and "Activity" person pages (their old
 * addresses redirect here).
 */
export default async function StudentProfilePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; cohort?: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const sp = await searchParams;
  const tab: Tab = (TABS.map((t) => t.id) as string[]).includes(sp.tab ?? "") ? (sp.tab as Tab) : "overview";
  const canWrite = isSuperAdmin(me);
  const admin = createAdminClient();

  const [{ everyone: rows }, person] = await Promise.all([loadRoster(), loadPersonAccess(id)]);
  if (!person) notFound();
  const r = rows.find((x) => x.id === id);
  const p = person.profile;
  const email = String(p.email ?? "");
  const name = (person.details?.full_name as string) || r?.name || (p.name as string) || email;
  const { data: extra } = await admin.from("profiles").select("roll_number, is_test, status, expires_at").eq("id", id).maybeSingle();

  const [{ threads: waiting }, certCount, { data: myDoubts }] = await Promise.all([
    loadInbox({ userId: id, withEmails: false }),
    admin.from("credentials").select("id", { count: "exact", head: true }).eq("user_id", id).eq("type", "certificate").is("revoked_at", null),
    admin.from("doubts").select("id, title, kind, status, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(20),
  ]);
  const doubts: DoubtLine[] = (myDoubts ?? []).map((d) => ({
    id: d.id as string,
    // A private concern shows its words only on its own page.
    title: d.kind === "complaint" ? "Private concern" : String(d.title ?? "Doubt"),
    kind: d.kind === "complaint" ? "complaint" : "doubt",
    status: String(d.status ?? "open"),
    createdAt: String(d.created_at ?? ""),
    waiting: waiting.find((w) => w.id === d.id) ?? null,
  }));
  const next = suggestNextStep({
    account: r?.account ?? null,
    waitingDoubts: waiting.length,
    cohorts: r?.cohorts.length ?? person.cohortIds.size,
    flags: r?.flags ?? [],
    lecturesDone: r?.lecturesDone ?? 0,
    lecturesAvailable: r?.lecturesAvailable ?? 0,
    certificates: certCount.error ? 0 : (certCount.count ?? 0),
  });
  const nextAction =
    next.action === "reply" ? (
      <NextStepLink href={`/admin/students/${id}?tab=overview#doubts`}>Reply</NextStepLink>
    ) : next.action === "access" ? (
      <NextStepLink href={`/admin/students/${id}?tab=access`}>Open access</NextStepLink>
    ) : next.action === "message" ? (
      <NextStepLink href={`/admin/emails?folder=notify&to=${encodeURIComponent(email)}`}>Send a nudge</NextStepLink>
    ) : next.action === "certificate" ? (
      <NextStepLink href={`/admin/credentials?student=${id}`}>Issue certificate</NextStepLink>
    ) : (next.action === "login-link" || next.action === "add-cohort") && canWrite ? (
      <NextStepAction action={next.action} email={email} />
    ) : undefined;

  const editable = tab === "overview" ? await loadEditableDetails(admin, id) : null;
  const editDetails = editable ? (
    <>
      <EditDetails userId={id} canWrite={canWrite} {...editable} />
      {p.role === "student" && p.scope !== "lectures_only" ? <TeamNumberSwitch userId={id} canWrite={canWrite} hasNumber={validNumber(p.mobile_number as string | null) !== null} {...await adminTeamNumber(id)} /> : null}
    </>
  ) : null;

  // Full admins only (and never while testing): nobody else learns that there is something to record.
  const parentYes =
    tab === "overview" && p.role === "student" && (await requireSuperAdmin()) ? (
      <Block id="parent" title="A parent's yes">
        <ParentYesCard userId={id} card={await loadParentCard(id)} today={localDate(nowMs())} />
      </Block>
    ) : null;

  const v2 = uiV2For(await readFlags(), me.role);
  const isTest = Boolean(extra?.is_test);
  const roll = (extra?.roll_number as string | null) ?? null;
  if (v2) {
    return (
      <StudentProfileV2
        tabs={TABS}
        tab={tab}
        head={{
          id,
          name,
          roll,
          email,
          mobile: p.mobile_number ? String(p.mobile_number) : null,
          status: r ? (r.joinsOn ? { label: `Joins on ${formatDateIST(r.joinsOn)}`, tone: "info" as const } : { label: ACCOUNT_LABEL[r.account], tone: toneOf(ACCOUNT_TONE[r.account]) }) : null,
          scopeLabel: p.scope === "lectures_only" ? "Lectures only" : "Full platform",
          cohorts: r?.cohorts ?? [],
          lastSeen: r?.lastSeen ? agoLabel(r.lastSeen) : "Never",
          onNow: r?.presence === "now",
          lecturesDone: r?.lecturesDone ?? 0,
          lecturesAvailable: r?.lecturesAvailable ?? 0,
          progressPct: progressPct(r?.lecturesDone ?? 0, r?.lecturesAvailable ?? 0),
          flags: (r?.flags ?? []).map((f) => FLAG_LABEL[f]),
          isTest,
          next,
          nextAction,
          actions: (
            <StudentActionRail id={id} email={email} name={name} mobile={p.mobile_number ? String(p.mobile_number) : null} canWrite={canWrite} />
          ),
        }}
      >
        {tab === "overview" ? <Overview viewerId={me.id} v2 r={r} details={person.details} doubts={doubts} canWrite={canWrite} editDetails={editDetails} parentYes={parentYes} /> : null}
        {tab === "clinic" ? <ClinicTab id={id} cohorts={r?.cohorts ?? []} cohort={sp.cohort} /> : null}
        {tab === "access" ? <AccessTab v2 id={id} email={email} canWrite={canWrite} person={person} r={r} isTest={isTest} /> : null}
        {tab === "activity" ? (
          <>
            <StudentTasks userId={id} />
            <ActivityTab v2 id={id} />
          </>
        ) : null}
        {tab === "credentials" ? <CredentialsTab v2 id={id} email={email} roll={roll} /> : null}
        {tab === "messages" ? <MessagesTab v2 id={id} email={email} /> : null}
      </StudentProfileV2>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <Link href="/admin/students" className="inline-flex min-h-10 items-center gap-1 text-sm font-bold text-link hover:underline">
        <ChevronLeft className="size-4" aria-hidden /> Back to Students
      </Link>

      <PersonHeader
        photo={<AdminPhoto id={id} name={name} canWrite={canWrite && p.role === "student"} />}
        name={name}
        roll={(extra?.roll_number as string | null) ?? null}
        email={email}
        mobile={p.mobile_number ? String(p.mobile_number) : null}
        status={r ? { label: ACCOUNT_LABEL[r.account], tone: ACCOUNT_TONE[r.account] } : null}
        scopeLabel={p.scope === "lectures_only" ? "Lectures only" : "Full platform"}
        cohorts={r?.cohorts ?? []}
        lastSeen={r?.lastSeen ? agoLabel(r.lastSeen) : "Never"}
        onNow={r?.presence === "now"}
        lecturesDone={r?.lecturesDone ?? 0}
        lecturesAvailable={r?.lecturesAvailable ?? 0}
        progressPct={progressPct(r?.lecturesDone ?? 0, r?.lecturesAvailable ?? 0)}
        flags={(r?.flags ?? []).map((f) => FLAG_LABEL[f])}
        isTest={Boolean(extra?.is_test)}
        next={next}
        nextAction={nextAction}
        actions={
          <div className="space-y-2">
            <StudentActionRail id={id} email={email} name={name} mobile={p.mobile_number ? String(p.mobile_number) : null} canWrite={canWrite} />
          </div>
        }
      />

      <nav aria-label="Student sections" className="-mx-4 border-b-2 border-foreground/10 px-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <ul className="-mb-0.5 flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {TABS.map((t) => (
            <li key={t.id} className="shrink-0">
              <Link
                href={`/admin/students/${id}?tab=${t.id}`}
                aria-current={tab === t.id ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-12 items-center px-3 text-sm font-bold whitespace-nowrap after:absolute after:inset-x-2 after:bottom-0 after:h-1 after:rounded-full",
                  tab === t.id ? "text-foreground after:bg-link" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {tab === "overview" ? <Overview viewerId={me.id} r={r} details={person.details} doubts={doubts} canWrite={canWrite} editDetails={editDetails} parentYes={parentYes} /> : null}
      {tab === "clinic" ? <ClinicTab id={id} cohorts={r?.cohorts ?? []} cohort={sp.cohort} /> : null}
      {tab === "access" ? <AccessTab id={id} email={email} canWrite={canWrite} person={person} r={r} isTest={Boolean(extra?.is_test)} /> : null}
      {tab === "activity" ? (
        <div className="space-y-6">
          <StudentTasks userId={id} />
          <ActivityTab id={id} />
        </div>
      ) : null}
      {tab === "credentials" ? <CredentialsTab id={id} email={email} roll={(extra?.roll_number as string | null) ?? null} /> : null}
      {tab === "messages" ? <MessagesTab id={id} email={email} /> : null}
    </div>
  );
}

type Row = Awaited<ReturnType<typeof loadRoster>>["rows"][number] | undefined;

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="rounded-2xl border-2 border-foreground bg-card p-4">
      <p className="text-2xl font-black tabular-nums">{value}</p>
      <p className="text-caption text-muted-foreground">{label}</p>
    </div>
  );
}

type DoubtLine = { id: string; title: string; kind: "doubt" | "complaint"; status: string; createdAt: string; waiting: InboxThread | null };

function Overview({ r, viewerId, details, doubts, canWrite, v2, editDetails, parentYes }: { r: Row; viewerId: string; details: Record<string, string | null> | null; doubts: DoubtLine[]; canWrite: boolean; v2?: boolean; editDetails: React.ReactNode; parentYes: React.ReactNode }) {
  if (v2) {
    return (
      <OverviewV2
        doubts={doubts.map((d) => ({
          id: d.id,
          title: d.title,
          complaint: d.kind === "complaint",
          statusLabel: d.waiting ? (d.waiting.need.reason === "student-replied" ? "They wrote back" : "Waiting for you") : d.status === "solved" ? "Solved" : d.status === "hidden" ? "Hidden" : "Answered",
          statusTone: d.waiting ? "warn" : d.status === "solved" ? "ok" : "quiet",
          when: agoLabel(d.createdAt),
          quote: d.kind === "complaint" ? null : d.waiting?.followUp || d.waiting?.body || null,
          quoteIsReply: Boolean(d.waiting?.followUp),
          reply: d.waiting && d.kind !== "complaint" ? <InlineReply target="doubt" id={d.id} viewerId={viewerId} label={`Reply to ${d.title}`} canWrite={canWrite} /> : undefined,
        }))}
        progress={{ done: r?.lecturesDone ?? 0, available: r?.lecturesAvailable ?? 0, pct: progressPct(r?.lecturesDone ?? 0, r?.lecturesAvailable ?? 0) }}
        week={hm(r?.min7 ?? 0)}
        month={hm(r?.min30 ?? 0)}
        xp={r?.xp ?? 0}
        details={details ? DETAIL_LABELS.map(([k, l]) => ({ label: l, value: details[k] || "Not set" })) : null}
        editDetails={editDetails}
        parentYes={parentYes}
      />
    );
  }
  return (
    <div className="space-y-6">
      <section id="doubts" aria-labelledby="doubts-h" className="scroll-mt-24 rounded-xl border-2 border-foreground bg-card p-4">
        <h2 id="doubts-h" className="flex items-center gap-2 text-base font-semibold">
          <MessageCircleQuestion className="size-4 text-link" aria-hidden /> Their doubts
          <span className="font-normal tabular-nums text-muted-foreground">({doubts.length})</span>
        </h2>
        {doubts.length ? (
          <ul className="mt-3 divide-y-2 divide-foreground/10">
            {doubts.map((d) => (
              <li key={d.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  {d.kind === "complaint" ? <ShieldAlert className="size-4 shrink-0 text-status-alert-fg" aria-hidden /> : null}
                  <Link href={`/admin/doubts/${d.id}`} className="min-w-0 font-semibold break-words hover:underline">{d.title}</Link>
                  <StatusPill
                    tone={d.waiting ? "warning" : d.status === "solved" ? "ai" : "neutral"}
                    label={d.waiting ? (d.waiting.need.reason === "student-replied" ? "They wrote back" : "Waiting for you") : d.status === "solved" ? "Solved" : d.status === "hidden" ? "Hidden" : "Answered"}
                  />
                  <span className="text-caption text-muted-foreground">{d.kind === "complaint" ? "Private concern · " : ""}{agoLabel(d.createdAt)}</span>
                </div>
                {d.kind === "complaint" ? null : d.waiting?.followUp ? <p className="line-clamp-3 border-l-4 border-link pl-3 text-small whitespace-pre-line break-words">{d.waiting.followUp}</p> : d.waiting?.body ? <p className="line-clamp-3 text-small whitespace-pre-line break-words text-muted-foreground">{d.waiting.body}</p> : null}
                {d.waiting && d.kind !== "complaint" ? <InlineReply target="doubt" id={d.id} viewerId={viewerId} label={`Reply to ${d.title}`} canWrite={canWrite} /> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No doubts asked yet.</p>
        )}
      </section>
      <div className="grid grid-cols-2 gap-3 sm:max-w-lg">
        <Stat value={hm(r?.min7 ?? 0)} label={`this week · ${hm(r?.min30 ?? 0)} in 30 days`} />
        <Stat value={r?.xp ?? 0} label="points in all" />
      </div>
      <section className="rounded-xl border-2 border-foreground bg-card p-4">
        <h2 className="text-base font-semibold">Their details</h2>
        {details ? (
          <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {DETAIL_LABELS.map(([k, l]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-foreground/10 pb-2">
                <dt className="text-muted-foreground">{l}</dt>
                <dd className="min-w-0 break-words text-right font-semibold">{details[k] || "Not set"}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">Not filled yet. They&apos;ll be asked the next time they open VIBHA.</p>
        )}
        {editDetails}
      </section>
      {parentYes}
    </div>
  );
}

/**
 * The student's clinic record (attendance, leave, OPD days, case counts) for
 * one of their cohorts: the one in the address, or the first that has a
 * clinic record.
 */
async function ClinicTab({ id, cohorts, cohort }: { id: string; cohorts: { id: string; name: string }[]; cohort?: string }) {
  if (!cohorts.length) return <Empty>Not in a batch yet, so there is no clinic record.</Empty>;
  const asked = cohorts.find((c) => c.id === cohort);
  const order = asked ? [asked, ...cohorts.filter((c) => c.id !== asked.id)] : cohorts;
  let res = await loadClinicDetail(id, order[0].id);
  for (const c of order.slice(1)) {
    if (res.ok || res.code === "unavailable" || asked) break;
    res = await loadClinicDetail(id, c.id);
  }
  if (!res.ok) return res.code === "not_found" ? <Empty>No clinic record in {order[0].name}.</Empty> : <ClinicLoadError res={res} what="the clinic record" href={studentHref(id, { tab: "clinic", cohort })} />;
  return <StudentClinic d={res.data} cohorts={cohorts.map((c) => ({ ...c, href: studentHref(id, { tab: "clinic", cohort: c.id }) }))} />;
}

async function AccessTab({ id, email, canWrite, person, r, isTest, v2 }: { id: string; email: string; canWrite: boolean; person: NonNullable<Awaited<ReturnType<typeof loadPersonAccess>>>; r: Row; isTest: boolean; v2?: boolean }) {
  // One read for "what they hold now", the same one the roster counts and the app use (src/lib/cohorts/held.ts).
  const [{ held, cohorts: mine, lessons }, { cohorts }] = await Promise.all([loadPersonLectures(id), loadCohortSummaries()]);
  const cohortLinks = mine.map((c) => ({ ...c, lessonIds: held.filter((h) => h.fromCohorts.some((f) => f.id === c.id)).map((h) => h.id) }));
  const cohortLessonIds = cohortLinks.flatMap((c) => c.lessonIds);
  const firstName = (r?.name || email).split(/[\s@]/)[0] || "They";
  const status = person.profile.status === "blocked" ? "blocked" : "active";
  if (v2) {
    return (
      <AccessV2
        access={
          canWrite ? (
            <PersonAccess
              v2
              userId={id}
              cohorts={cohorts.map((c) => ({ id: c.id, name: c.name }))}
              cohortIds={[...person.cohortIds]}
              scope={String(person.profile.scope ?? "full")}
              lessons={lessons}
              grantIds={[...person.grantIds]}
              cohortLessonIds={cohortLessonIds}
              cohortLinks={cohortLinks}
              name={firstName}
              detailsConfirmed={Boolean(person.details?.confirmed_at)}
            />
          ) : (
            <div className="space-y-3">
              <HeldLectureList v2 held={held} name={firstName} />
              <p className="type-small text-muted-foreground">View Admins can see access but not change it.</p>
            </div>
          )
        }
        status={r ? (r.joinsOn ? { label: `Joins on ${formatDateIST(r.joinsOn)}`, tone: "info" as const } : { label: ACCOUNT_LABEL[r.account], tone: toneOf(ACCOUNT_TONE[r.account]) }) : null}
        statusNext={r ? ACCOUNT_NEXT[r.account] : null}
        loginControls={
          canWrite ? (
            <>
              {/* "Copy login" is at the top of the page; Pause and End are under the three dots. */}
              <LoginQuick only="send" email={email} name={r?.name || email.split("@")[0]} />
              <StudentActions userId={id} isTest={isTest} status={status} name={r?.name || email} confirmWord={confirmWord({ name: (person.profile.name as string | null) ?? null, email })} removed={removalOf(person.profile as { status?: string | null; block_reason?: string | null }) === "removed"} />
            </>
          ) : undefined
        }
        switchesHref={`/admin/access?q=${encodeURIComponent(email)}`}
      />
    );
  }
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">
        {canWrite ? (
          <PersonAccess
            userId={id}
            cohorts={cohorts.map((c) => ({ id: c.id, name: c.name }))}
            cohortIds={[...person.cohortIds]}
            scope={String(person.profile.scope ?? "full")}
            lessons={lessons}
            grantIds={[...person.grantIds]}
            cohortLessonIds={cohortLessonIds}
            cohortLinks={cohortLinks}
            name={firstName}
            detailsConfirmed={Boolean(person.details?.confirmed_at)}
          />
        ) : (
          <div className="space-y-3 rounded-2xl border-2 border-foreground/20 bg-card p-4">
            <HeldLectureList held={held} name={firstName} />
            <p className="text-sm">View Admins can see access but not change it.</p>
          </div>
        )}
      </div>
      <aside className="space-y-4 lg:sticky lg:top-20">
        <section className="space-y-3 rounded-2xl border-2 border-foreground bg-card p-4">
          <h2 className="text-base font-bold">Login</h2>
          {r ? (
            <p className="text-sm">
              <Badge variant={ACCOUNT_TONE[r.account]}>{ACCOUNT_LABEL[r.account]}</Badge>
              {ACCOUNT_NEXT[r.account] ? <span className="mt-2 block text-muted-foreground">{ACCOUNT_NEXT[r.account]}</span> : null}
            </p>
          ) : null}
          {canWrite ? (
            <div className="flex flex-wrap items-center gap-2">
              <LoginQuick email={email} name={r?.name || email.split("@")[0]} />
              <LockToggle userId={id} status={status} />
              <StudentActions userId={id} isTest={isTest} status={status} name={r?.name || email} confirmWord={confirmWord({ name: (person.profile.name as string | null) ?? null, email })} removed={removalOf(person.profile as { status?: string | null; block_reason?: string | null }) === "removed"} />
            </div>
          ) : null}
          <p className="text-caption text-muted-foreground">Pause means they cannot sign in until you press Resume. A new login link replaces older ones.</p>
        </section>
        <section className="rounded-2xl border-2 border-foreground bg-card p-4 text-sm">
          <h2 className="text-base font-bold">Switch sections off</h2>
          <p className="mt-1 text-muted-foreground">Hide Notes, Games, a practice tool and so on for this student, or reset their progress.</p>
          <Link href={`/admin/access?q=${encodeURIComponent(email)}`} className="mt-2 inline-flex font-bold text-link underline">Open section switches</Link>
        </section>
      </aside>
    </div>
  );
}

async function ActivityTab({ id, v2 }: { id: string; v2?: boolean }) {
  const admin = createAdminClient();
  const d = await loadStudentDetail(id);
  if (!d) return null;
  const since = daysAgoIso(30);
  const [visits, progress, subs, creds, learn, checks] = await Promise.all([
    allRows(() => admin.from("page_visits").select("path, entered_at, duration_seconds").eq("user_id", id).gte("entered_at", since).order("entered_at", { ascending: false }).order("id")),
    admin.from("progress").select("lesson_id, watched_seconds, is_completed, updated_at").eq("user_id", id),
    admin.from("submissions").select("submitted_at, status, assignments(title)").eq("user_id", id).order("submitted_at", { ascending: false }).limit(50),
    admin.from("credentials").select("issued_at, status, achievements(title)").eq("user_id", id).limit(50),
    admin.from("learn_progress").select("state").eq("user_id", id).maybeSingle(),
    admin.from("attention_checks").select("asked_at, answered_at, missed, lesson_id").eq("user_id", id).order("asked_at", { ascending: false }).limit(200),
  ]);
  const titles = new Map(d.lectures.map((l) => [l.id, l.title]));
  const one = <T,>(x: T | T[] | null | undefined): T | null => (Array.isArray(x) ? (x[0] ?? null) : (x ?? null));
  const events = buildTimeline({
    visits: (visits.data ?? []) as { path: string; entered_at: string; duration_seconds: number | null }[],
    progress: (progress.data ?? []) as { lesson_id: string; watched_seconds: number | null; is_completed: boolean | null; updated_at: string | null }[],
    lessonTitle: (lid) => titles.get(lid) ?? "a lecture",
    submissions: (subs.error ? [] : (subs.data ?? [])).map((s) => ({ submitted_at: s.submitted_at as string | null, status: s.status as string | null, title: one(s.assignments as { title?: string } | { title?: string }[] | null)?.title ?? "an assignment" })),
    credentials: (creds.error ? [] : (creds.data ?? [])).map((c) => ({ issued_at: c.issued_at as string | null, status: String(c.status), title: one(c.achievements as { title?: string } | { title?: string }[] | null)?.title ?? "a credential" })),
    learnHistory: learn.data ? normalise(learn.data.state).history : {},
    checks: checks.error ? [] : ((checks.data ?? []) as { asked_at: string; answered_at: string | null; missed: boolean; lesson_id: string | null }[]),
  });
  const checkRows = checks.error ? [] : (checks.data ?? []);
  const answered = checkRows.filter((c) => c.answered_at).length;
  const maxDay = Math.max(10, ...d.daily.map((x) => x.min));
  const done = d.lectures.filter((l) => l.done).length;

  if (v2) {
    return (
      <ActivityV2
        figures={[
          { value: hm(d.totals.min30), label: "on VIBHA (30 days)" },
          { value: d.totals.activeDays, label: "active days (30)" },
          { value: `${done}/${d.lectures.length}`, label: "lectures finished" },
          { value: checkRows.length ? `${answered}/${checkRows.length}` : "-", label: `"Still watching?" answered` },
        ]}
        daily={d.daily}
        events={events.map((e) => ({
          text: e.text,
          when: e.kind === "learn" ? new Date(e.at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }) : when(e.at),
          detail: e.detail,
          alert: e.kind === "check-missed",
        }))}
        lectures={d.lectures.map((l) => ({ id: l.id, title: l.title, week: l.week, done: l.done, watched: l.watchedMin ? hm(l.watchedMin) : null }))}
        learn={
          d.learn
            ? {
                line: `${d.points.week} points this week, ${d.points.all} in all · ${d.points.streak} ${d.points.streak === 1 ? "day" : "days"} in a row · accuracy ${d.learn.accuracy === null ? "not yet measured" : `${d.learn.accuracy}%`} over ${d.learn.answered} answers · mastery ${d.learn.mastery}%`,
                confusions: d.learn.confusions.length ? d.learn.confusions.join(", ") : null,
              }
            : null
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat value={hm(d.totals.min30)} label="on VIBHA (30 days)" />
        <Stat value={d.totals.activeDays} label="active days (30)" />
        <Stat value={`${done}/${d.lectures.length}`} label="lectures finished" />
        <Stat value={checkRows.length ? `${answered}/${checkRows.length}` : "-"} label={`"Still watching?" answered`} />
      </div>

      <section className="rounded-2xl border-2 border-foreground bg-card p-4">
        <h2 className="font-bold">Minutes per day, last 30 days</h2>
        <div className="mt-3 flex h-32 items-end gap-1" role="img" aria-label="Minutes per day">
          {d.daily.map((x) => (
            <div key={x.day} className="flex h-full flex-1 flex-col justify-end" title={`${x.day}: ${x.min} min`}>
              <div className="w-full rounded-t-sm bg-brand" style={{ height: `${Math.max(x.min ? 4 : 1, (x.min / maxDay) * 100)}%`, opacity: x.min ? 1 : 0.2 }} />
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[0.65rem] text-muted-foreground"><span>{d.daily[0].day.slice(5)}</span><span>Today</span></div>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border-2 border-foreground bg-card p-4">
          <h2 className="font-bold">Timeline</h2>
          <p className="text-caption text-muted-foreground">Last 30 days, newest first. &ldquo;Came in&rdquo; is worked out from page visits.</p>
          {events.length ? (
            <ol className="mt-3 max-h-[32rem] space-y-2 overflow-y-auto pr-1">
              {events.map((e, k) => {
                const Icon = EVENT_ICON[e.kind];
                return (
                  <li key={k} className="flex gap-3 text-sm">
                    <Icon className={cn("mt-0.5 size-4 shrink-0", e.kind === "check-missed" ? "text-status-alert-fg" : "text-link")} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold break-words">{e.text}</span>
                      <span className="block text-caption text-muted-foreground">{e.kind === "learn" ? new Date(e.at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }) : when(e.at)}{e.detail ? ` · ${e.detail}` : ""}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">Nothing in the last 30 days.</p>
          )}
        </section>
        <section className="rounded-2xl border-2 border-foreground bg-card p-4">
          <h2 className="font-bold">Lectures</h2>
          <ul className="mt-3 max-h-[32rem] space-y-1.5 overflow-y-auto pr-1">
            {d.lectures.map((l) => (
              <li key={l.id} className="flex items-center gap-2 rounded-xl border border-foreground/15 px-3 py-2 text-sm">
                {l.done ? <CheckCircle2 className="size-4 shrink-0 text-link" aria-label="Finished" /> : <Circle className="size-4 shrink-0 text-muted-foreground" aria-label="Not finished" />}
                <span className="min-w-0 flex-1 truncate">{l.week ? `W${l.week} · ` : ""}{l.title}</span>
                <span className={cn("shrink-0 font-pix text-[0.65rem]", !l.watchedMin && "text-muted-foreground")}>{l.watchedMin ? hm(l.watchedMin) : "not opened"}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {d.learn ? (
        <section className="rounded-2xl border-2 border-foreground bg-card p-4 text-sm">
          <h2 className="font-bold">Notes & Games</h2>
          <p className="mt-1">{d.points.week} points this week, {d.points.all} in all · {d.points.streak} {d.points.streak === 1 ? "day" : "days"} in a row · accuracy {d.learn.accuracy === null ? "not yet measured" : `${d.learn.accuracy}%`} over {d.learn.answered} answers · mastery {d.learn.mastery}%</p>
          {d.learn.confusions.length ? <p className="mt-1 text-muted-foreground">Mixes up: {d.learn.confusions.join(", ")}</p> : null}
        </section>
      ) : null}
    </div>
  );
}

async function CredentialsTab({ id, email, roll, v2 }: { id: string; email: string; roll: string | null; v2?: boolean }) {
  // Includes custom certificates sent to the student's email address.
  const { data, error } = await selectOwnedCredentials(createAdminClient(), "id, credential_id, type, status, issued_at, revoked_at, revoke_reason, achievements(title)", id, email);
  const one = <T,>(x: T | T[] | null | undefined): T | null => (Array.isArray(x) ? (x[0] ?? null) : (x ?? null));
  if (v2) {
    return (
      <CredentialsV2
        manageHref={`/admin/credentials?q=${encodeURIComponent(roll ?? id)}`}
        notReady={Boolean(error)}
        recordHref={`/api/admin/students/${id}/record`}
        rows={(data ?? []).map((c) => ({
          id: c.id as string,
          title: one(c.achievements as { title?: string } | { title?: string }[] | null)?.title ?? "Credential",
          kind: c.type === "certificate" ? "Certificate" : "Badge",
          code: String(c.credential_id),
          issued: c.issued_at ? when(c.issued_at as string) : "Not issued",
          revoked: Boolean(c.revoked_at),
          statusLabel: c.revoked_at ? "Revoked" : String(c.status) === "issued" ? "Issued" : String(c.status),
        }))}
      />
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/admin/credentials?q=${encodeURIComponent(roll ?? id)}`} className="inline-flex h-10 items-center rounded-md border-2 border-foreground bg-primary px-4 text-sm font-bold text-primary-foreground">Manage or issue a certificate</Link>
      </div>
      {error ? (
        <p className="text-sm text-muted-foreground">Credentials aren&apos;t set up in the database yet.</p>
      ) : (data ?? []).length ? (
        <ul className="divide-y-2 divide-foreground/10 overflow-hidden rounded-2xl border-2 border-foreground bg-card">
          {(data ?? []).map((c) => (
            <li key={c.id as string} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
              <Award className="size-5 shrink-0 text-link" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{one(c.achievements as { title?: string } | { title?: string }[] | null)?.title ?? "Credential"}</span>
                <span className="block text-caption text-muted-foreground">{c.type === "certificate" ? "Certificate" : "Badge"} · {String(c.credential_id)} · {c.issued_at ? `issued ${when(c.issued_at as string)}` : String(c.status)}</span>
              </span>
              {c.revoked_at ? <Badge variant="destructive">Revoked</Badge> : <Badge variant="published">{String(c.status) === "issued" ? "Issued" : String(c.status)}</Badge>}
              <Link href={`/verify/${c.credential_id}`} target="_blank" className="font-bold text-link underline">Verify page</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border-2 border-dashed border-foreground/30 p-5 text-sm text-muted-foreground">No credentials yet.</p>
      )}
    </div>
  );
}

async function MessagesTab({ id, email, v2 }: { id: string; email: string; v2?: boolean }) {
  const m = await loadStudentMessages(createAdminClient(), id, email);
  // The shapes this tab drew from before the loader moved to src/lib.
  const mails = { data: m.mails.map((x) => ({ id: x.id, subject: x.subject, status: x.status, created_at: x.createdAt, opened_at: x.openedAt })) };
  const notes = { data: m.notes.map((x) => ({ id: x.id, title: x.title, type: x.type, created_at: x.createdAt, read_at: x.readAt })) };
  const inbound = { data: m.replies.map((x) => ({ id: x.id, subject: x.subject, received_at: x.receivedAt })) };
  if (v2) {
    return (
      <MessagesV2
        mails={(mails.data ?? []).map((m) => ({
          id: m.id as string,
          subject: String(m.subject),
          href: `/admin/emails?folder=${m.status === "failed" ? "failed" : "sent"}&id=${m.id}`,
          state: m.status === "failed" ? "Failed" : m.opened_at ? "Opened" : "Sent",
          failed: m.status === "failed",
          when: when(m.created_at as string),
        }))}
        replies={(inbound.data ?? []).map((m) => ({ id: m.id as string, subject: String(m.subject ?? "(no subject)"), href: `/admin/emails?folder=inbox&id=${m.id}`, state: "Reply", when: when(m.received_at as string) }))}
        notes={(notes.data ?? []).map((n) => ({ id: n.id as string, subject: String(n.title), state: n.read_at ? "Opened" : "Not opened", when: when(n.created_at as string) }))}
        pipelineHref={`/admin/people/${personKey(email)}`}
      />
    );
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border-2 border-foreground bg-card p-4">
        <h2 className="flex items-center gap-2 font-bold"><Mail className="size-4" aria-hidden /> Emails to them</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {(mails.data ?? []).length ? (mails.data ?? []).map((m) => (
            <li key={m.id as string} className="flex items-center justify-between gap-3 border-b border-foreground/10 pb-2">
              <Link href={`/admin/emails?folder=${m.status === "failed" ? "failed" : "sent"}&id=${m.id}`} className="min-w-0 truncate font-semibold hover:underline">{String(m.subject)}</Link>
              <span className={cn("shrink-0 text-caption", m.status === "failed" ? "font-bold text-status-alert-fg" : "text-muted-foreground")}>{m.status === "failed" ? "Failed" : m.opened_at ? "Opened" : "Sent"} · {when(m.created_at as string)}</span>
            </li>
          )) : <li className="text-muted-foreground">None.</li>}
        </ul>
        {(inbound.data ?? []).length ? (
          <>
            <h3 className="mt-4 text-small font-bold">Their replies</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {(inbound.data ?? []).map((m) => (
                <li key={m.id as string}><Link href={`/admin/emails?folder=inbox&id=${m.id}`} className="font-semibold hover:underline">{String(m.subject ?? "(no subject)")}</Link> <span className="text-caption text-muted-foreground">· {when(m.received_at as string)}</span></li>
              ))}
            </ul>
          </>
        ) : null}
        <Link href={`/admin/people/${personKey(email)}`} className="mt-3 inline-flex font-bold text-link underline">Pipeline record (calls, WhatsApp, notes)</Link>
      </section>
      <section className="rounded-2xl border-2 border-foreground bg-card p-4">
        <h2 className="flex items-center gap-2 font-bold"><MessageSquare className="size-4" aria-hidden /> Notifications</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {(notes.data ?? []).length ? (notes.data ?? []).map((n) => (
            <li key={n.id as string} className="flex items-center justify-between gap-3 border-b border-foreground/10 pb-2">
              <span className="min-w-0 truncate font-semibold">{String(n.title)}</span>
              <span className="shrink-0 text-caption text-muted-foreground">{n.read_at ? "Opened" : "Not opened"} · {when(n.created_at as string)}</span>
            </li>
          )) : <li className="text-muted-foreground">None.</li>}
        </ul>
      </section>
    </div>
  );
}
