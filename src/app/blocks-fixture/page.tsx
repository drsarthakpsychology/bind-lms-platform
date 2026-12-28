import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AdminSectionTabs } from "@/components/navigation/admin-section-tabs";
import { blocksMeGroups, medicinesOpen } from "@/components/navigation/blocks-config";
import { LEARN_GROUPS, PRACTISE_GROUPS, visibleGroups } from "@/components/navigation/v2-config";
import { ContinueTile, HubTileGrid, MedicinesTile } from "@/components/ds/hub";
import { PageFrame, Section, TabRow, TileGrid, NextStep, ProgressLine, fieldClass, labelClass, primaryButton, quietButton, SuccessMark, StatRow, StatItem, chipClass, chipRow } from "@/components/ds";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HomeBlocks, HomeBlocksSkeleton, UpdateTile, type HomeBlocksProps } from "@/app/(dashboard)/dashboard/home-blocks";
import { MeView } from "@/app/(dashboard)/me/me-view";
import { AdminTodayBlocks } from "@/app/(dashboard)/admin/_v2/today-blocks";
import { AdminMoreScreen } from "@/app/(dashboard)/admin/more/more-screen";
import { btn } from "@/app/(dashboard)/admin/_v2/kit";
import { waitingRows } from "@/lib/admin/today-rows";
import { Options } from "@/app/(dashboard)/prep/question";
import { ClinicView } from "@/app/(dashboard)/clinic/clinic-view";
import ClinicLoading from "@/app/(dashboard)/clinic/loading";
import PractiseLoading from "@/app/(dashboard)/practise/loading";
import AdminLoading from "@/app/(dashboard)/admin/loading";
import { BlocksProvider, UiV2Provider } from "@/components/ds/v2";
import { addDays } from "@/components/clinic/format";
import { At } from "./path";
import { OpdSessionSample, OpdWeekSample, ThisWeekSample, ClinicSample, MessagesSample, ReaderSample, StudentsSample, TeachingSample } from "./samples";

const access = { scope: "full" as const, showStudy: true, blocked: [], flags: { journal: "unlocked" } };
const base: HomeBlocksProps = {
  adminPreview: false, welcomeBack: true, dateLine: "Wed, 23 Dec",
  step: { kind: "lecture", eyebrow: "Continue watching", title: "Attachment across life, and when it goes wrong", meta: "Week 3 · Lecture 7", href: "/courses", cta: "Resume" },
  progress: { pct: 42, label: "Lectures watched" }, allDone: false, goal: { points: 25, goal: 40, streak: 6 },
  upNext: [{ kind: "study", title: "Mind, development and defences", meta: "Module 2", href: "/study" }, { kind: "daily", title: "Case of the day", meta: "One new patient today", href: "/practice/daily" }],
  tasksRow: { kind: "tasks", title: "Tasks", meta: "Next due 27 Dec, 9 pm", href: "/assignments" }, sectionOff: false,
  clinic: { opd: { kind: "day", big: "5 Jan", day: "Tuesday, in 13 days", time: "11 am to 2 pm", line: "Team Hippocampus", now: false }, nextClass: { big: "27 Dec", day: "Sunday", time: "10 am to 1 pm", title: "Class 9, interviewing", line: "College", now: false, href: "/clinic?day=2026-12-27#clinic-day" }, scan: null, cases: { big: "2/8", meta: "6 to go", done: 2, required: 8, papers: 0 }, team: { title: "Team Hippocampus", meta: "Meera leads, 4 people" }, leavesLeft: 2, note: null, form: null, logsDue: 0 },
};
const days = Array.from({ length: 14 }, (_, i) => {
  const date = addDays("2026-12-21", i);
  const one = (kind: string, title: string, start: string, end: string) => ({ id: date + kind, kind, title, start, end, status: "scheduled", assigned: true, required: true });
  return { date, note: null, sessions: i === 6 || i === 13 ? [one("class", "Class 9", "10:00", "13:00")] : i === 1 || i === 9 ? [one("opd_morning", "OPD", "11:00", "14:00")] : [] };
}) as never;
const full = base.clinic as Exclude<HomeBlocksProps["clinic"], null | "failed">;
const sess = (id: string, kind: string, batch: string | null, title: string, start: string, end: string, expected: number, came: number, onLeave = 0) => ({ id, kind, batch, title, start, end, cohortIds: ["a"], cohort: null, date: "2026-12-23", status: "scheduled", counts: { expected, in: came, out: 0, late: 0, onLeave } }) as never;

export default async function Fixture({ searchParams }: { searchParams: Promise<{ s?: string; dark?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { s = "today", dark } = await searchParams;
  const admin = s.startsWith("admin");
  const ended = s === "ended", lo = s === "lectures";
  let path = "/dashboard", body: React.ReactNode = null;
  if (s === "today") body = <HomeBlocks {...base} updates={<UpdateTile href="/opd" text="Meera: please bring your white coat on Tuesday, and be there ten minutes early." />} />;
  if (s === "scan") body = <HomeBlocks {...base} clinic={{ ...full, note: "Class is in room 4 today.", scan: { title: "Class 9, interviewing", open: true, out: false }, opd: { kind: "words", title: "No day yet", meta: "Your OPD days show here once the schedule is published." }, nextClass: { ...full.nextClass!, big: "Today", now: true }, cases: { ...full.cases!, papers: 1 } }} />;
  if (s === "noclinic") body = <HomeBlocks {...base} clinic={null} />;
  if (s === "ended") body = <HomeBlocks {...base} clinic={null} ended allDone />;
  if (s === "lectures") body = <HomeBlocks {...base} clinic={null} lecturesOnly goal={null} upNext={[]} />;
  if (s === "failed") body = <HomeBlocks {...base} clinic="failed" />;
  if (s === "loading") body = <HomeBlocksSkeleton />;
  if (s === "learn") { path = "/learn"; body = <PageFrame title="Learn" area="learn" width="hub" className="gap-6 md:gap-8"><TileGrid label="Start here" className="ds-tiles-fill"><ContinueTile step={base.step} progress={base.progress} />{medicinesOpen(access) ? <MedicinesTile /> : null}</TileGrid><HubTileGrid label="Learn" rows={visibleGroups(LEARN_GROUPS, access).flatMap((g) => g.rows)} /><ThisWeekSample /></PageFrame>; }
  if (s === "practise") { path = "/practise"; body = <PageFrame title="Practise" area="practise"><HubTileGrid label="Practise" first meta={{ "/practice/daily": "One new patient every day" }} rows={visibleGroups(PRACTISE_GROUPS, access).flatMap((g) => g.rows)} /></PageFrame>; }
  if (s === "clinic") { path = "/clinic"; body = <ClinicView clinic={full} days={days} today={{ v: 1, date: "2026-12-23", cohortId: "a", note: null, sessions: [], opd: null, leavesLeft: 2, logsDue: 0 }} error={null} />; }
  if (s === "opd-today") body = <HomeBlocks {...base} clinic={{ ...full, opd: { kind: "day", big: "Today", day: "Wednesday", time: "11 am to 2 pm", line: "Team Hippocampus", now: true }, nextClass: { ...full.nextClass!, big: "Tomorrow" } }} />;
  if (s === "clinic-loading") { path = "/clinic"; body = <ClinicLoading />; }
  if (s === "practise-loading") { path = "/practise"; body = <PractiseLoading />; }
  if (s === "admin-loading") body = <AdminLoading />;
  if (s === "me") { path = "/me"; body = <MeView name="Anika Verma" email="anika@example.com" roleWord="Student" rollNumber="VSP-042" groups={blocksMeGroups(access)} whatsappHref="#" student preview={false} blocks />; }
  if (s === "parts") { path = "/practise"; body = <PageFrame title="Parts"><TabRow label="View" current="a" tabs={[{ id: "a", label: "Plan", href: "#" }, { id: "b", label: "Papers", href: "#b" }]} /><NextStep label="Up next" title="Mood and affect" pct={40} pctText="40%" href="#" action="Resume" /><Section title="Buttons"><div className="flex flex-wrap gap-3"><Button>Save</Button><Button variant="brand">Confirm</Button><Button variant="outline">Cancel</Button><Button variant="danger">Remove</Button><button className={primaryButton}>Send</button><button className={quietButton}>Later</button><button className={btn.primary}>Admin main</button><button className={btn.quiet}>Admin quiet</button></div></Section><Section title="Fields"><label className={labelClass} htmlFor="x">Name</label><input id="x" className={fieldClass} placeholder="Your name" /><Input aria-label="Old" placeholder="Older field" /></Section><Section title="Progress"><ProgressLine pct={60} label="Done" /><StatRow><StatItem value={12} label="Lectures" /><StatItem value="75%" label="Attendance" /></StatRow><div className={chipRow}><button className={chipClass(true)}>All</button><button className={chipClass(false)}>Open</button></div><SuccessMark /></Section><Section title="Answer"><Options sitting="fixture" q={{ options: ["Delusion", "Compulsion", "Phobia"] } as never} picked={0} answer={1} onPick={undefined as never} v2 /></Section><div className="rounded-2xl border-2 border-foreground bg-card p-4 hard-shadow-md">An older box</div></PageFrame>; }
  if (s === "reader") { path = "/study/m2/s1"; body = <ReaderSample />; }
  if (admin) {
    path = { "admin-today": "/admin", "admin-empty": "/admin", "admin-students": "/admin/students", "admin-clinic": "/admin/clinic", "admin-opd": "/admin/clinic/opd-day", "admin-opd-session": "/admin/clinic/session/s", "admin-teaching": "/admin/courses", "admin-messages": "/admin/emails", "admin-more": "/admin/more" }[s] ?? "/admin";
    const waiting = waitingRows([{ id: "c", name: "Cohort 2", requests: 7, papers: 4, heldUp: 1 }], { submissions: 17, written: 3, doubts: 2, concerns: 0, replies: null, newEnquiries: 3, enquiries: 5, calls: { today: [{ userId: "a", name: "Asha Rao" }], toMark: [] }, failedEmails: 1 }, true);
    const t = { needHelp: 4, dbPct: 74, actions: <button className={btn.quiet}>Message</button> };
    body = s === "admin-loading" ? body : s === "admin-today" ? <AdminTodayBlocks {...t} today={{ date: "2026-12-23", clinicFailed: false, waiting, sessions: [sess("1", "opd_morning", "morning", "OPD", "11:00", "14:00", 3, 1), sess("2", "opd_evening", "evening", "OPD", "17:00", "20:00", 2, 0, 1), sess("3", "class", null, "Class 9, interviewing", "10:00", "13:00", 48, 48)] }} also={[{ label: "Fix logins", count: 4, detail: "Link expired or never invited.", href: "/admin/students/logins" }]} />
      : s === "admin-empty" ? <AdminTodayBlocks {...t} dbPct={20} today={{ date: "2026-12-23", clinicFailed: false, waiting: [], sessions: [] }} also={[]} />
      : s === "admin-more" ? <AdminMoreScreen email="admin@example.com" viewOnly={false} blocks />
      : s === "admin-students" ? <StudentsSample /> : s === "admin-clinic" ? <ClinicSample /> : s === "admin-opd" ? <OpdWeekSample /> : s === "admin-opd-session" ? <OpdSessionSample /> : s === "admin-teaching" ? <TeachingSample /> : <MessagesSample />;
  }
  return (
    <At path={path} dark={dark === "1"}>
      <AppShell role={admin ? "admin" : "student"} mode={admin ? "admin" : "student"} blocks v2 showStudy flags={access.flags} clinic={!ended} scope={lo ? "lectures_only" : "full"} email="anika@example.com">
        {admin ? <AdminSectionTabs v2 blocks /> : null}
        <UiV2Provider value><BlocksProvider value>{body}</BlocksProvider></UiV2Provider>
      </AppShell>
    </At>
  );
}
