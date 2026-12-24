import { courseEndCalls, openCourseFile } from "@/course-end/api";
import { useLocalSearchParams } from "expo-router";
import { pushOnce } from "@/api/prefetch";
import { config } from "@/lib/config";
import { openLink } from "@/lib/open";
import { Bell, CheckCircle2, Circle, Mail, MessageSquare, Reply } from "lucide-react-native";
import * as React from "react";
import { Share, View } from "react-native";

import { Button, Row, RowList, Sheet, Skeleton, SkeletonChips, SkeletonGroup, SkeletonRow, T } from "@/ds";
import { Screen, Locked } from "../ui";
import { space, useTheme, fonts } from "@/theme";
import { adminCalls, useAdminAction, useStudentCredentials, useStudentDoubts, useStudentMessages, useStudentProfile } from "../api";
import type { AdminStudent, AdminStudentRow, StudentDetail } from "../contract";
import type { LoginLinkResult } from "../extra";
import { accessEndDay, ACCOUNT_NEXT, accountLabel, accountTone, ago, day, FLAG_LABEL, minutes, mobileDisplay, nextStep, pct, whatsapp } from "../format";
import { Block, ConfirmSheet, DayBars, Facts, Figures, Loaded, Meter, MoreMenu, Notice, Quiet, ScrollTabs, SmallButton, Status, TabSwap, Tag, Tags } from "../kit";
import { openCompose } from "../nav";
import { useAdminRole } from "../role";
import { CertLine } from "./certificates";
import { StudentSections } from "./access";
import { StudentLectures } from "./lecture-share";
import { StudentLearning } from "./learning";
import { StudentDetailsBlock } from "./student-details";
import { EndStudentSheet, RemoveBlock } from "./remove";
import { openLectureReview } from "./review-lecture";
import { STATE_WORD } from "./review-tasks";
import { StudentOpd } from "@/clinic/admin/student-opd";
import { StudentPhoto } from "./student-photo";

const TABS = [
  { id: "opd" as const, name: "OPD" },
  { id: "record" as const, name: "Lectures" },
  { id: "access" as const, name: "Login" },
  { id: "more" as const, name: "Other" },
];
type Tab = (typeof TABS)[number]["id"];
/** Older links and notices still name tabs that are now sections of these. Nothing asked: null, the page picks (OPD, or Lectures for a student without it). */
export const studentTab = (t: unknown): Tab | null => (t === "activity" || t === "credentials" || t === "messages" ? "more" : t === "overview" ? "record" : (TABS.find((x) => x.id === t)?.id ?? null));
/** The first thing to see: OPD, unless they only have lectures or have ended. */
export const firstTab = (r: Pick<AdminStudentRow, "scope" | "account" | "cohorts">): Tab => (r.scope === "full" && r.account !== "removed" && r.cohorts.length ? "opd" : "record");

/** The login link sheet: the link was emailed; it can also go by WhatsApp. */
export function LinkSheet({ link, name, mobile, onClose, title = "Login link sent" }: { link: LoginLinkResult | null; name: string; mobile: string | null; onClose: () => void; title?: string }) {
  return (
    <Sheet open={!!link} onClose={onClose} title={title} testID="link-sheet">
      <View style={{ gap: space[4] }}>
        <T tone="muted">{link?.emailed ? `${name} has it by email. It replaces older links${link.expiresAt ? ` and works until ${day(link.expiresAt, true)}` : ""}.` : "The link is ready. Send it to them yourself."}</T>
        {link?.url ? (
          <T v="small" selectable style={{ fontFamily: fonts.medium }}>
            {link.url}
          </T>
        ) : null}
        {link?.url && mobile ? <Button label="Send on WhatsApp" onPress={() => void openLink(`${whatsapp(mobile)}?text=${encodeURIComponent(`Your VIBHA login link: ${link.url}`)}`)} /> : null}
        {link?.url ? (
          <Button kind="quiet" label="Share the link" onPress={() => void Share.share({ message: link.url! }).catch(() => undefined)} />
        ) : null}
        <Button kind="text" full label="Done" onPress={onClose} />
      </View>
    </Sheet>
  );
}

type Tasks = AdminStudent["tasks"];

/** Their lecture tasks, with "Sent x of y must-do tasks". Only when the server sends the list (newer servers). */
export function StudentTasks({ tasks }: { tasks: NonNullable<Tasks> }) {
  return (
    <Block title="Tasks" count={tasks.items.length || undefined} testID="student-tasks">
      <T v="small" tone="muted" num testID="student-tasks-line">
        {tasks.mustDo.total ? `Sent ${tasks.mustDo.sent} of ${tasks.mustDo.total} must-do tasks` : "No must-do tasks yet"}
      </T>
      {tasks.items.length ? (
        <RowList>
          {tasks.items.map((x) => {
            const w = STATE_WORD[x.state as keyof typeof STATE_WORD] ?? STATE_WORD.sent;
            const meta = [x.courseTitle, x.kindLabel, x.required ? "Must do" : null, x.late ? "Sent late" : null, x.score !== null && x.maxMarks !== null ? `${x.score} of ${x.maxMarks}` : null].filter(Boolean).join(" · ");
            return <Row key={x.lessonId} testID={`student-task-${x.lessonId}`} title={x.lectureTitle} meta={meta} trailing={<Status tone={w.tone}>{w.label}</Status>} onPress={() => openLectureReview(x.lessonId)} />;
          })}
        </RowList>
      ) : (
        <Quiet>No tasks on their lectures yet.</Quiet>
      )}
    </Block>
  );
}

function Lectures({ r, d, tasks }: { r: AdminStudentRow; d: StudentDetail | null; tasks?: Tasks }) {
  const doubts = useStudentDoubts(r.id);
  return (
    <>
      {tasks ? <StudentTasks tasks={tasks} /> : null}
      <Block title="Progress">
        {r.lecturesAvailable ? <Meter pct={pct(r.lecturesDone, r.lecturesAvailable)} label={`${r.lecturesDone} of ${r.lecturesAvailable} lectures`} /> : <T v="small" tone="muted">No lectures open yet.</T>}
        <Figures
          items={[
            { value: minutes(r.minutes7), label: "this week" },
            { value: minutes(d?.totals.min30 ?? 0), label: "in 30 days" },
            { value: String(r.activeDays30), label: "days active in 30" },
            { value: r.xp.toLocaleString("en-IN"), label: "points in all" },
          ]}
        />
      </Block>
      <Block title="Their doubts" count={doubts.data?.items.length || undefined}>
        {doubts.data?.items.length ? (
          <RowList>
            {doubts.data.items.map((x) => (
              <Row key={x.id} title={x.title} meta={`${x.kind === "complaint" ? "Private concern · " : ""}${ago(x.createdAt)}`} trailing={<Status tone={x.status === "solved" ? "ok" : x.replies ? "quiet" : "warn"}>{x.status === "solved" ? "Solved" : x.replies ? "Open" : "No answer yet"}</Status>} onPress={() => pushOnce(`/admin/doubt/${x.id}`)} />
            ))}
          </RowList>
        ) : (
          <Quiet>No doubts asked yet.</Quiet>
        )}
      </Block>
    </>
  );
}

/** Who they are: contact, access and personal details. */
function Contact({ r, d }: { r: AdminStudentRow; d: StudentDetail | null }) {
  return (
      <Block title="Their details">
        <Facts
          items={[
            { label: "Access", value: r.scope === "full" ? "Full platform" : "Lectures only" },
            { label: "Access ends", value: r.expiresAt ? accessEndDay(r.expiresAt) : "No end date" },
            { label: "Mobile", value: r.mobileNumber ? (mobileDisplay(r.mobileNumber) ?? r.mobileNumber) : "Not given", onPress: r.mobileNumber ? () => void openLink(whatsapp(r.mobileNumber!)) : undefined },
            { label: "Email", value: r.email, onPress: () => void openLink(`mailto:${r.email}`) },
            ...(d?.profile?.created_at ? [{ label: "Joined", value: day(d.profile.created_at) }] : []),
          ]}
        />
        <StudentDetailsBlock id={r.id} />
      </Block>
  );
}

type Phone = AdminStudent["phone"];

function Access({ r, phone }: { r: AdminStudentRow; phone?: Phone }) {
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  return (
    <>
      <Block title="Login">
        <Status tone={accountTone(r.account)} strong>
          {accountLabel(r.account)}
        </Status>
        {ACCOUNT_NEXT[r.account] ? (
          <T v="small" tone="muted">
            {ACCOUNT_NEXT[r.account]}
          </T>
        ) : null}
      </Block>
      <Block title="Phone">
        <T v="small" tone="muted">
          Students can change phone twice a month. After that the app asks them to message you.
        </T>
        {phone ? <Row title={phone.name} meta={`${phone.changesUsed} of ${phone.limit} changes used this month${phone.nextChangeAt ? ` · next free ${day(phone.nextChangeAt, true)}` : ""}`} testID="access-phone-now" /> : <Quiet>Not signed in to the app yet.</Quiet>}
        <Locked><SmallButton label="Allow one more phone change" testID="access-phone" busy={busy === "allow-phone-change"} onPress={() => run("allow-phone-change", () => adminCalls.allowPhoneChange(r.id), { done: "They can change phone again now" })} /></Locked>
      </Block>
      <StudentLectures id={r.id} name={r.name} />
      <StudentSections id={r.id} name={r.name} />
    </>
  );
}

function ActivityTab({ r, d }: { r: AdminStudentRow; d: StudentDetail | null }) {
  const c = useTheme();
  if (!d) return <Quiet>No activity loaded.</Quiet>;
  return (
    <>
      <Figures
        items={[
          { value: minutes(d.totals.min30), label: "in 30 days" },
          { value: String(d.totals.activeDays), label: "days active" },
          { value: `${r.lecturesDone}/${r.lecturesAvailable}`, label: "lectures finished" },
          { value: String(d.points?.streak ?? d.learn?.streak ?? 0), label: "days in a row" },
        ]}
      />
      <Block title="Minutes per day">
        <DayBars days={d.daily} />
      </Block>
      <Block title="Timeline">
        {d.recent.length ? (
          <RowList>
            {d.recent.slice(0, 12).map((e, i) => (
              <Row key={i} title={e.what} meta={`${ago(e.at)}${e.min ? ` · ${e.min} min` : ""}`} />
            ))}
          </RowList>
        ) : (
          <Quiet>Nothing in the last 30 days.</Quiet>
        )}
      </Block>
      <Block title="Lectures">
        <RowList>
          {d.lectures.map((l) => (
            <Row key={l.id} icon={l.done ? <CheckCircle2 size={18} color={c.link} accessibilityLabel="Finished" /> : <Circle size={18} color={c.muted} accessibilityLabel="Not finished" />} title={l.title} meta={l.week ? `Week ${l.week}` : undefined} trailing={l.watchedMin ? `${l.watchedMin} min` : "Not opened"} />
          ))}
        </RowList>
      </Block>
      {d.learn ? (
        <Block title="Notes and Games">
          <T v="small">
            {d.points ? `${d.points.week} points this week, ${d.points.all.toLocaleString("en-IN")} in all` : `${d.learn.xp.toLocaleString("en-IN")} points`}{d.learn.accuracy !== null ? ` · ${d.learn.accuracy}% right` : ""} · {d.learn.badges} badges
          </T>
          {d.learn.confusions.length ? (
            <T v="small" tone="muted">
              Mixes up: {d.learn.confusions.join(", ")}
            </T>
          ) : null}
        </Block>
      ) : null}
    </>
  );
}

function Credentials({ r }: { r: AdminStudentRow }) {
  const q = useStudentCredentials(r.id);
  const { canWrite } = useAdminRole();
  return (
    <Block title="Certificates" count={q.data?.items.length || undefined} action={canWrite ? { label: "Give one", onPress: () => pushOnce(`/admin/certificates/new?to=${r.id}`), testID: "issue-for-student" } : undefined}>
      <Loaded q={q} soon what="certificates">
        {(d) =>
          d.items.length ? (
            <RowList>
              {d.items.map((x) => (
                <CertLine key={x.credentialId} x={x} onPress={() => pushOnce(`/admin/certificates?open=${x.credentialId}`)} />
              ))}
            </RowList>
          ) : (
            <Quiet>No certificates or badges yet.</Quiet>
          )
        }
      </Loaded>
      <SmallButton label="Course record (PDF)" onPress={() => openCourseFile(() => courseEndCalls.studentRecordFile(r.id))} testID="student-course-record" />
    </Block>
  );
}

const MSG_FROM = { email: "Email to them", reply: "Their reply", bell: "In VIBHA" } as const;

function Messages({ r }: { r: AdminStudentRow }) {
  const c = useTheme();
  const q = useStudentMessages(r.id);
  return (
    <Block title="Messages">
      <Loaded q={q} soon what="messages">
        {(d) =>
          d.items.length ? (
            <RowList>
              {d.items.map((m) => (
                <Row key={m.id} testID={`msg-${m.id}`} icon={m.from === "email" ? <Mail size={18} color={c.muted} /> : m.from === "reply" ? <Reply size={18} color={c.muted} /> : <Bell size={18} color={c.muted} />} title={m.title} meta={`${MSG_FROM[m.from]} · ${ago(m.at)}`} trailing={<Status tone={m.failed ? "alert" : m.from === "reply" ? "info" : m.opened ? "ok" : "quiet"}>{m.state}</Status>} />
              ))}
            </RowList>
          ) : (
            <Quiet>Nothing sent yet.</Quiet>
          )
        }
      </Loaded>
    </Block>
  );
}

/** One student: who, the one next step, then tabs for the detail. */
export function AdminStudentView({ r, d, tab, onTab, phone, tasks }: { r: AdminStudentRow; d: StudentDetail | null; tab: Tab; onTab: (t: Tab) => void; phone?: Phone; tasks?: Tasks }) {
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [link, setLink] = React.useState<LoginLinkResult | null>(null);
  const next = nextStep(r);
  const ended = r.account === "removed";
  const doNext = () => {
    if (next.action === "unlock") void run("unlock", () => adminCalls.unlock(r.id), { done: `${r.name} can sign in again` });
    else if (next.action === "login-link") void run("login-link", () => adminCalls.loginLink(r.id)).then((x) => x && setLink(x));
    else if (next.action === "message") openCompose({ to: [r.id], title: "Checking in" });
  };
  return (
    <>
      <StudentPhoto id={r.id} name={r.name} canWrite={canWrite} />
      <View style={{ gap: space[2] }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space[4], rowGap: space[2], paddingTop: space[1] }}>
          <Status tone={accountTone(r.account)}>{accountLabel(r.account)}</Status>
          <Status tone={r.presence === "now" ? "ok" : "quiet"}>{r.presence === "now" ? "On VIBHA now" : `Last seen ${ago(r.lastSeen).toLowerCase()}`}</Status>
          <T v="small" tone="muted">
            {r.scope === "full" ? "Full platform" : "Lectures only"}
          </T>
        </View>
        <Tags>
          {r.cohorts.length ? r.cohorts.map((c) => <Tag key={c.id}>{c.name}</Tag>) : <Tag>No batch</Tag>}
          {r.flags.map((f) => (
            <Tag key={f} tone="warn">
              {FLAG_LABEL[f]}
            </Tag>
          ))}
        </Tags>
      </View>
      {ended ? <RemoveBlock id={r.id} name={r.name} /> : <Notice testID="next-step" action={next.action ? <Locked><SmallButton label={next.label} busy={!!busy} onPress={doNext} testID="next-step-do" /></Locked> : undefined}>
        <T v="small">
          <T v="small" style={{ fontFamily: fonts.bold }}>
            Next: {next.label}.
          </T>{" "}
          <T v="small" tone="muted">
            {next.why}
          </T>
        </T>
      </Notice>}
      <ScrollTabs tabs={TABS} value={tab} onChange={onTab} />
      <TabSwap tabs={TABS} value={tab} gap={space[5]}>
        {tab === "opd" ? (
          <StudentOpd userId={r.id} cohortIds={r.cohorts.map((c) => c.id)} />
        ) : tab === "record" ? (
          <>
            <Lectures r={r} d={d} tasks={tasks} />
            <StudentLearning id={r.id} />
          </>
        ) : tab === "access" ? <Access r={r} phone={phone} /> : (
          <>
            <Contact r={r} d={d} />
            <Credentials r={r} />
            <Messages r={r} />
            <ActivityTab r={r} d={d} />
          </>
        )}
      </TabSwap>
      <LinkSheet link={link} name={r.name} mobile={r.mobileNumber} onClose={() => setLink(null)} />
    </>
  );
}

/**
 * The three dots on a student's page: the rarer things you do to an account,
 * once each. What the "Next" line already offers is still here, because a link
 * can be asked for at any time.
 */
function StudentMenu({ r }: { r: AdminStudentRow }) {
  const { run, busy } = useAdminAction();
  const [link, setLink] = React.useState<LoginLinkResult | null>(null);
  const [pause, setPause] = React.useState(false);
  const [end, setEnd] = React.useState(false);
  const paused = r.blocked || r.account === "locked";
  if (r.account === "removed") return null;
  return (
    <>
      <MoreMenu
        title={r.name}
        label={`More for ${r.name}`}
        testID="student-more"
        items={[
          { label: "Send login link", meta: "A new link replaces older ones", onPress: () => run("login-link", () => adminCalls.loginLink(r.id)).then((x) => x && setLink(x)), testID: "access-link" },
          { label: "Give a certificate", onPress: () => pushOnce(`/admin/certificates/new?to=${r.id}`), testID: "student-give" },
          paused
            ? { label: "Resume sign in", meta: "They can come back in", onPress: () => run("unlock", () => adminCalls.unlock(r.id), { done: `${r.name} can sign in again` }), testID: "access-unlock" }
            : { label: "Pause sign in", meta: "They cannot come in until you press Resume", danger: true, onPress: () => setPause(true), testID: "access-lock" },
          { label: "End student", meta: "Keep the records, or delete everything", danger: true, onPress: () => setEnd(true), testID: "student-end" },
        ]}
      />
      <ConfirmSheet open={pause} onClose={() => setPause(false)} title={`Pause ${r.name}?`} body="They are signed out and cannot sign in until you press Resume." confirm="Pause sign in" danger busy={busy === "lock"} reason={{ label: "Reason (only admins see it)" }} onConfirm={(reason) => void run("lock", () => adminCalls.lock(r.id, reason || undefined), { done: `${r.name} is paused` }).then((x) => x !== undefined && setPause(false))} testID="confirm-lock" />
      <EndStudentSheet id={r.id} name={r.name} open={end} onClose={() => setEnd(false)} />
      <LinkSheet link={link} name={r.name} mobile={r.mobileNumber} onClose={() => setLink(null)} />
    </>
  );
}

/** A student's first screenful: status line, tags, the next step notice, the tabs, then rows. */
export function AdminStudentSkeleton() {
  return (
    <SkeletonGroup testID="admin-student-skeleton">
      <Skeleton w="70%" h={16} />
      <SkeletonChips n={2} />
      <Skeleton h={64} r={12} />
      <SkeletonChips n={4} />
      {[0, 1, 2, 3].map((i) => (
        <SkeletonRow key={i} i={i} />
      ))}
    </SkeletonGroup>
  );
}

export function AdminStudentScreen() {
  const c = useTheme();
  const params = useLocalSearchParams<{ id: string; tab?: string }>();
  const id = String(params.id ?? "");
  const q = useStudentProfile(id);
  const [tab, setTab] = React.useState<Tab | null>(studentTab(params.tab));
  // A new address (a notice, a name on the OPD page) picks its tab even when this page is already open.
  const [seen, setSeen] = React.useState(params.tab);
  if (params.tab !== seen) {
    setSeen(params.tab);
    if (studentTab(params.tab)) setTab(studentTab(params.tab));
  }
  const { canWrite } = useAdminRole();
  return (
    <Screen title={q.data?.row?.name ?? "Student"} lead={q.data?.row ? `${q.data.row.rollNumber ?? "No roll number"} · ${q.data.row.email}` : undefined} testID="admin-student" gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching} right={canWrite && q.data?.row ? <StudentMenu r={q.data.row} /> : undefined} footer={canWrite && q.data?.row ? <Button label="Message" icon={<MessageSquare size={20} color={c.onPrimary} />} onPress={() => openCompose({ to: [id] })} testID="student-message" /> : undefined}>
      <Loaded q={q} soon what="this student" skeleton={<AdminStudentSkeleton />}>
        {(p) => (p.row ? <AdminStudentView r={p.row} d={(p.detail as unknown as StudentDetail) ?? null} tab={tab ?? firstTab(p.row)} onTab={setTab} phone={p.phone} tasks={p.tasks} /> : <Quiet>This student could not be found.</Quiet>)}
      </Loaded>
    </Screen>
  );
}
