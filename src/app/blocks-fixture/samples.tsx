import { HomeWeekStrip } from "@/app/(dashboard)/admin/clinic/_ui/home-week";
import { OpdWeek } from "@/app/(dashboard)/admin/clinic/_ui/opd-week";
import { OpdWeekWide } from "@/app/(dashboard)/admin/clinic/_ui/opd-week-wide";
import { OpdSessionSample } from "./opd-session-sample";
import { ThisWeek } from "@/app/(dashboard)/learn/this-week";
import { MailV2 } from "@/app/(dashboard)/admin/_v2/mail";
import { CoursesListV2 } from "@/app/(dashboard)/admin/_v2/courses";
import { StudentsTableV2 } from "@/app/(dashboard)/admin/_v2/students-table";
import { StudentNumbersLine } from "@/app/(dashboard)/admin/_v2/student-numbers";
import { AdminPage, btn } from "@/app/(dashboard)/admin/_v2/kit";
import { StudentProfileV2 } from "@/app/(dashboard)/admin/_v2/student-profile";
import { NextStepLink } from "@/components/admin/person-header";
import { StudentActionRail } from "@/components/admin/student-action-rail";
import { ClinicToday } from "@/app/(dashboard)/admin/clinic/_ui/overview";
import { SectionReaderV2 } from "@/components/study/reader-v2";

/** Made-up data for the bigger screens of /blocks-fixture (development only). */

async function noop() {
  "use server";
  return { ok: false, error: "Sample page" } as never;
}

/** The small week of the admin home. */
export function HomeWeekSample() {
  const one = (id: string, date: string, name: string, opd: "morning" | null, come: number | null) => ({ id, date, start: "10:00", end: "13:00", name, opd, cancelled: false, come, cohortId: "c", cohort: null });
  return <HomeWeekStrip load={noop} first={{ monday: "2026-12-21", today: "2026-12-23", items: [one("1", "2026-12-22", "OPD morning", "morning", 3), one("2", "2026-12-23", "Class 9", null, null), one("3", "2026-12-24", "OPD morning", "morning", 2)] }} />;
}

export function ThisWeekSample() {
  const lessons = ["Attachment across life", "When attachment goes wrong", "Childhood trauma", "Resilience"].map((title, i) => ({ id: `l${i}`, title, number: 7 + i, href: i < 3 ? "#" : null, state: (["done", "started", "open", "later"] as const)[i], hasVideo: true }));
  const sections = ["What is mood", "Describing affect", "Depression", "Mania", "Mixed states", "Suicide risk", "Treatment"].map((title, i) => ({ id: `s${i}`, num: `2.${i + 1}`, title, isTest: false }));
  return <ThisWeek lecturesHref="#" home={{ main: { weeks: [{ num: 3, isCurrent: true, done: 1, total: 4, lessons }], next: null }, studyOpen: true, learn: { study: { done: { "m2/s0": "x" } } }, studyNext: { kind: "read", module: { id: "m2", title: "Mood and affect", sections }, section: sections[1] } } as never} />;
}

export function OpdWeekSample() {
  const who = (...n: string[]) => n.map((name, i) => ({ userId: `${name}${i}`, name }));
  const days = [
    { date: "2026-12-21", batch: "morning" as const, people: who("Aarav Shah", "Anika Verma") },
    { date: "2026-12-22", batch: "morning" as const, people: who("Dev Patel") },
    { date: "2026-12-22", batch: "evening" as const, people: [] },
    { date: "2026-12-23", batch: "morning" as const, people: who("Diya Mehta", "Isha Rao", "Kabir Singh") },
    { date: "2026-12-24", batch: "morning" as const, people: who("Meera Nair", "Neel Joshi") },
    { date: "2026-12-24", batch: "evening" as const, people: [] },
    { date: "2026-12-26", batch: "morning" as const, people: who("Riya Kapoor", "Zoya Khan", "Venkatasubramanian Krishnamoorthy", "Tara Sen") },
  ];
  return (
    <AdminPage title="OPD">
      <OpdWeek days={days} today="2026-12-23" weekHref={() => "#"} sessionHref={() => "#"} dayHref={() => "#"} canWrite />
      <OpdWeekWide days={days} today="2026-12-23" sessionHref={() => "#"} addHref={() => "#"} weekHref={() => "#"} freeAt={(d, b) => (d < "2026-12-24" ? 0 : 4 - (days.find((x) => x.date === d && x.batch === b)?.people.length ?? 4))} canWrite />
    </AdminPage>
  );
}

const NAMES = ["Aarav Shah", "Anika Verma", "Dev Patel", "Diya Mehta", "Isha Rao", "Kabir Singh", "Meera Nair", "Neel Joshi", "Riya Kapoor", "Zoya Khan"];

export function StudentsSample() {
  const rows = NAMES.map((name, i) => ({ id: `s${i}`, name, email: `${name.split(" ")[0].toLowerCase()}@example.com`, roll: `VSP-0${40 + i}`, mobile: i % 3 ? `900000000${i}` : null, account: i === 4 ? "invited" : "active", presence: (["now", "today", "week", "quiet", "never"] as const)[i % 5], lastSeen: i % 5 === 4 ? null : "2026-12-20T08:00:00Z", cohorts: [{ id: "c", name: "Cohort 2" }], min7: 40 * i, lecturesDone: i * 2, lecturesAvailable: 24, scope: "full", expiresAt: null, flags: i % 5 === 3 ? ["quiet"] : [] }));
  return (
    <AdminPage title="Students" lead={<StudentNumbersLine details={2} neverIn={1} filtered={false} />} actions={<button type="button" className={btn.primary}>Add students</button>}>
      <StudentsTableV2 rows={rows as never} cohorts={[{ id: "c", name: "Cohort 2" }]} canWrite />
    </AdminPage>
  );
}

export function StudentSample() {
  return (
    <StudentProfileV2
      tab="overview"
      tabs={["Overview", "Clinic", "Access", "Activity", "Certificates", "Messages"].map((label) => ({ id: label.toLowerCase(), label }))}
      head={{ id: "s1", name: "Anika Verma", roll: "VSP-041", email: "anika@example.com", mobile: "9000000001", status: { label: "Active", tone: "ok" }, scopeLabel: "Full platform", cohorts: [{ id: "c", name: "Cohort 2" }], lastSeen: "2 h ago", onNow: false, lecturesDone: 4, lecturesAvailable: 24, progressPct: 17, flags: [], isTest: false, next: { label: "Reply to her doubt", why: "It waits since yesterday." }, nextAction: <NextStepLink href="#">Reply</NextStepLink>, actions: <StudentActionRail id="s1" email="anika@example.com" name="Anika Verma" mobile="9000000001" canWrite /> }}
    >
      <p className="type-body">Her page goes on here.</p>
    </StudentProfileV2>
  );
}

export function ClinicSample() {
  const s = (id: string, kind: string, title: string, start: string, end: string, expected: number, came: number, date = "2026-12-23") => ({ id, kind, title, start, end, date, status: "scheduled", cohortIds: ["c"], place: "College", onlineLink: null, compulsory: true, batch: null, counts: { expected, in: came, out: 0, late: 0, onLeave: 0 }, removable: true, tracking: { ready: true, state: "started", line: kind === "class" ? "Started 9.55 am" : "", canStart: true } });
  const data = { v: 1, cohorts: [{ id: "c", name: "Cohort 2" }], cohortId: "c", today: "2026-12-23", date: "2026-12-23", sessionDays: ["2026-12-23"], pendingLeave: 3, logsDue: 2, canWrite: true, sessions: [s("1", "class", "Class 9, interviewing", "10:00", "13:00", 48, 31), s("2", "opd_morning", "OPD", "11:00", "14:00", 3, 1)] };
  const later = [s("3", "opd_morning", "OPD", "11:00", "14:00", 3, 0, "2026-12-24"), s("4", "class", "Class 10, mood", "10:00", "13:00", 48, 0, "2026-12-27")];
  return (
    <AdminPage title="Clinic">
      <ClinicToday data={data as never} q="?cohort=c" now={630} track={noop as never} actions={{ addSession: noop, removeSession: noop, patchSession: noop, stopRepeating: noop } as never} calendar={{ month: "2026-12", sessions: [...data.sessions, ...later] as never, view: "month" }} />
    </AdminPage>
  );
}

export function TeachingSample() {
  const actions = <button type="button" className={btn.quiet}>Unpublish</button>;
  return <CoursesListV2 canCreate courses={[{ id: "1", title: "Clinical Psychology, Cohort 2", published: true, lessons: 24, actions }, { id: "2", title: "Interviewing skills", published: true, lessons: 9, actions }, { id: "3", title: "Research methods", published: false, lessons: 0, actions }]} />;
}

export function MessagesSample() {
  return (
    <MailV2
      folder="inbox"
      folders={[{ id: "inbox", label: "Inbox" }, { id: "sent", label: "Sent" }, { id: "failed", label: "Failed" }, { id: "notify", label: "Notices" }]}
      counts={{ inbox: 2, failed: 1 }}
      keys={null}
      list={NAMES.slice(0, 6).map((who, i) => ({ id: `m${i}`, href: "#", who, subject: i % 2 ? "Fee receipt" : "Question about Tuesday", when: `${9 + i} Dec`, unread: i < 2, preview: "Hello, I wanted to ask if the class is at the same time" }) as never)}
    />
  );
}

export function ReaderSample() {
  const toc = ["What is mood", "Describing affect", "Depression", "Mania", "Module test"].map((title, i) => ({ id: `s${i}`, num: `2.${i + 1}`, title, href: "#", isTest: i === 4, part: i < 2 ? "Basics" : "Conditions" }));
  const para = <div className="flex flex-col gap-4 type-read"><h2 className="type-h2">The point first</h2><p>Mood is the lasting feeling a person reports. Affect is what you see in front of you, minute by minute.</p><p>Ask about mood in plain words, then write the answer in the person&apos;s own words. Look at the face, the voice and the hands for affect.</p></div>;
  return (
    <SectionReaderV2
      moduleId="m2"
      moduleNum={2}
      moduleTitle="Mood and affect"
      section={{ id: "s1", num: "2.2", title: "Describing affect", part: "Basics", tag: "core", isTest: false }}
      toc={toc as never}
      prevHref="#"
      next={{ href: "#", label: "2.3 Depression" }}
      serverState={null}
      save={noop}
      chunks={[{ title: "The point first", node: para }, { title: "Range", node: para }, { title: "Fit", node: para }]}
      words={[{ word: "Affect", means: "The feeling you can see from outside, now." }, { word: "Blunted affect", means: "Much less feeling shown than you would expect." }]}
      recall={[]}
      viva={[]}
      mcq={[]}
    />
  );
}

export { OpdSessionSample };
