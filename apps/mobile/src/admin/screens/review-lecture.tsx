import { useQueryClient } from "@tanstack/react-query";
import { ApiFailure } from "@/api/errors";
import * as React from "react";
import { View } from "react-native";

import { pushOnce } from "@/api/prefetch";
import { Button, Row, RowsSkeleton, T, useDoneFlash } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { adminCalls, useLectureReview, useTaskLectures } from "../api";
import type { AdminTaskTab } from "../contract";
import type { TaskLecture, TaskRow } from "../extra";
import { notJson } from "@/api/client";
import { ago, plural } from "../format";
import { ActionBar, Facts, FilterChips, Notice, Quiet, SearchBox, SelectRow, Status, Tag, Tags } from "../kit";
import { useLessons } from "../ops";
import { guarded, useAdminRole } from "../role";
import { adminBack, EmptyState, Group, Panel, PlainLoaded, Screen, Tiles } from "../ui";
import type { DecideResult, Decision } from "./review-sheets";
import { TaskSheet } from "./review-sheets";
import { adjustCounts, applyOverrides, decisionFail, dueLine, filterRows, freshOverrides, STATE_WORD, TASK_TABS, type Overrides, type TaskState } from "./review-tasks";

/* ------------------------------------------------ lectures with a task */

/** Every lecture with a task, from each course (an older server gives none, and the screens carry on without). */
export function useAllTaskLectures(): { lectures: TaskLecture[]; loading: boolean } {
  const lessons = useLessons();
  const ids = React.useMemo(() => (lessons.data?.courses ?? []).map((c) => c.id), [lessons.data]);
  const t = useTaskLectures(ids);
  return { lectures: t.lectures, loading: lessons.isPending || t.loading };
}

/** "3 to check · 12 of 20 sent": a lecture's task in one line. */
export function taskCountLine(l: TaskLecture): string {
  return `${l.task.kindLabel} · ${l.stats.sent} of ${l.stats.roster} sent${l.stats.redo ? ` · ${l.stats.redo} to do again` : ""}`;
}

export const openLectureReview = (lessonId: string) => pushOnce(`/admin/review?lesson=${encodeURIComponent(lessonId)}`);

/** Task counts per lecture (Learning and Review). Nothing at all when no lecture has a task or the server is older. */
export function TaskLectureRows({ title = "Lecture tasks", testID = "task-lectures" }: { title?: string; testID?: string }) {
  const { lectures } = useAllTaskLectures();
  if (!lectures.length) return null;
  const toCheck = lectures.reduce((a, l) => a + l.stats.toCheck, 0);
  return (
    <Group title={title} count={toCheck || undefined} testID={testID}>
      <Panel rows>
        {lectures.map((l) => (
          <Row
            key={l.lessonId}
            testID={`${testID}-${l.lessonId}`}
            title={l.title}
            meta={taskCountLine(l)}
            accessibilityLabel={`${l.title}. ${l.stats.toCheck ? `${l.stats.toCheck} to check` : "Nothing to check"}. ${l.stats.sent} of ${l.stats.roster} sent.`}
            trailing={l.stats.toCheck ? <Status tone="warn">{`${l.stats.toCheck} to check`}</Status> : <Status tone="quiet">Checked</Status>}
            onPress={() => openLectureReview(l.lessonId)}
          />
        ))}
      </Panel>
    </Group>
  );
}

/* ------------------------------------------------------- one lecture */

function rowMeta(r: TaskRow): string {
  const who = r.cohorts.join(", ") || "No cohort";
  const sent = r.sentAt ? `Sent ${ago(r.sentAt).toLowerCase()}` : "Not sent";
  const what = r.link ? (r.link.handle ? `LinkedIn: ${r.link.handle}` : "Link, name not in it") : r.quiz ? `Quiz ${r.quiz.right} of ${r.quiz.total}` : r.files.length ? plural(r.files.length, "file") : r.text ? "Typed answer" : null;
  return [`${who} · ${sent}`, what].filter(Boolean).join("\n");
}

function TaskRowLine({ r, maxMarks, onOpen }: { r: TaskRow; maxMarks: number | null; onOpen: () => void }) {
  const w = STATE_WORD[r.state];
  const tags = [r.late ? "Sent late" : null, r.score !== null && maxMarks !== null && r.state !== "sent" ? `${r.score} of ${maxMarks}` : null, ...r.flags.map((f) => f.text)].filter((x): x is string => !!x);
  return (
    <Row
      testID={`task-row-${r.studentId}`}
      title={r.name}
      meta={rowMeta(r)}
      accessibilityLabel={`${r.name}, ${w.label}. ${rowMeta(r).replace(/\n/g, ". ")}${tags.length ? `. ${tags.join(". ")}` : ""}`}
      trailing={<Status tone={w.tone}>{w.label}</Status>}
      below={
        tags.length ? (
          <Tags>
            {tags.map((t, i) => (
              <Tag key={t} tone={i === 0 && r.late ? "warn" : r.flags.some((f) => f.text === t) ? "warn" : "quiet"}>
                {t}
              </Tag>
            ))}
          </Tags>
        ) : undefined
      }
      onPress={onOpen}
    />
  );
}

/** Decisions show at once (the row moves tab, the numbers change), then the server's answer holds them, or they roll back. */
function useDecisions(readAt: number) {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const [all, setAll] = React.useState<Overrides>({});
  const overrides = React.useMemo(() => freshOverrides(all, readAt), [all, readAt]);
  const decide = React.useCallback(
    async <T,>(ids: string[], state: TaskState, extra: { score?: number | null; feedback?: string | null }, call: () => Promise<T>, done: (r: T) => string): Promise<{ ok: true; r: T } | { ok: false; fail: ReturnType<typeof decisionFail> } | undefined> =>
      guarded(role, "grade", async () => {
        const at = Date.now();
        setAll((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, { state, ...extra, at }])) }));
        try {
          const r = await call();
          haptic.success();
          toast.show(done(r));
          void qc.invalidateQueries({ queryKey: ["admin"] });
          return { ok: true as const, r };
        } catch (e) {
          setAll((prev) => {
            const next = { ...prev };
            for (const id of ids) if (next[id]?.at === at) delete next[id];
            return next;
          });
          haptic.warn();
          const fail = decisionFail(e);
          toast.show(fail.line);
          // "Changed since you opened it": show the fresh list.
          if (fail.changed) void qc.invalidateQueries({ queryKey: ["admin"] });
          return { ok: false as const, fail };
        }
      }),
    [qc, role],
  );
  return { overrides, decide };
}

const DONE_WORDS = { redo: "sent back to do again", reject: "marked not accepted", reopen: "reopened" } as const;
const TO_STATE = { redo: "redo", reject: "rejected", reopen: "redo" } as const;

/** The calm state for an older server that has no lecture review yet: the hand-ins list still works. */
function NotYet() {
  return (
    <EmptyState
      testID="task-review-soon"
      title="Not on the app yet"
      body="Checking tasks lecture by lecture needs the newest website. The list of hand-ins still works."
      action={{ label: "Back to hand-ins", onPress: adminBack }}
    />
  );
}

/**
 * One lecture's task: the header (kind, due, must do, marks), the numbers,
 * the tabs, a name filter, and every student on the roster. A row opens the
 * hand-in and the decision. Super Admins tick several to accept at once and
 * remind those who have not sent (once a day).
 */
export function LectureReviewScreen({ lessonId }: { lessonId: string }) {
  const q = useLectureReview(lessonId);
  const { overrides, decide } = useDecisions(q.dataUpdatedAt);
  const [tab, setTab] = React.useState<AdminTaskTab>("check");
  const [search, setSearch] = React.useState("");
  const [picked, setPicked] = React.useState<string[]>([]);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = React.useState(false);
  const [bulkDone, flashBulk] = useDoneFlash();
  const [remindBusy, setRemindBusy] = React.useState(false);
  const [reminded, flashReminded] = useDoneFlash();
  const d = q.data;
  const rows = React.useMemo(() => (d ? applyOverrides(d.items, overrides) : []), [d, overrides]);
  const shown = React.useMemo(() => filterRows(rows, tab, search), [rows, tab, search]);
  const nums = React.useMemo(() => (d ? adjustCounts(d.stats, d.counts, d.items, overrides) : null), [d, overrides]);
  const canWrite = !!d?.canWrite;
  const pickable = canWrite && tab === "check";
  const livePicked = picked.filter((id) => rows.some((r) => r.submissionId === id && r.state === "sent"));
  const open = rows.find((r) => r.studentId === openId) ?? null;

  const onDecide = async (row: TaskRow, x: Decision): Promise<DecideResult> => {
    const id = row.submissionId;
    if (!id) return undefined;
    if (x.kind === "accept") return decide([id], "accepted", { score: x.marks, feedback: x.feedback }, () => adminCalls.acceptTask(id, { marks: x.marks, feedback: x.feedback }), () => `Accepted. ${row.name} gets a notice.`);
    const call = x.kind === "redo" ? adminCalls.redoTask : x.kind === "reject" ? adminCalls.rejectTask : adminCalls.reopenTask;
    return decide([id], TO_STATE[x.kind], { feedback: x.note }, () => call(id, x.note), () => `${row.name}: ${DONE_WORDS[x.kind]}. They get a notice.`);
  };
  const acceptTicked = async () => {
    const ids = livePicked;
    if (!ids.length) return;
    setBulkBusy(true);
    const r = await decide(ids, "accepted", {}, () => adminCalls.acceptMany(ids), (x) => (x.changed ? `Accepted ${x.accepted}. ${x.changed} had changed meanwhile, the list is fresh.` : `Accepted ${plural(x.accepted, "hand-in")}. Each student gets a notice.`));
    setBulkBusy(false);
    if (r?.ok) {
      setPicked([]);
      flashBulk();
    }
  };
  const remind = async () => {
    setRemindBusy(true);
    const r = await decide([], "not_done", {}, () => adminCalls.remindNotSent(lessonId), (x) => (x.already ? "Already reminded today. You can remind again tomorrow." : x.sent ? `Reminder sent to ${plural(x.sent, "student")}.` : "Everyone has sent. Nobody to remind."));
    setRemindBusy(false);
    if (r?.ok) flashReminded();
  };
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const bar =
    pickable && livePicked.length ? (
      <ActionBar count={livePicked.length} onClear={() => setPicked([])} noun="hand-ins" testID="task-bulk">
        <Button label={`Accept all ticked (${livePicked.length})`} busy={bulkBusy} done={bulkDone} doneLabel="Accepted" onPress={() => void acceptTicked()} testID="task-accept-many" />
      </ActionBar>
    ) : undefined;
  const t = d?.task ?? null;
  const s = nums?.stats;

  return (
    <Screen title={d?.lecture.title ?? "Lecture task"} lead={d?.lecture.courseTitle || undefined} testID="admin-task-review" gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching} footer={bar}>
      {/* An older server answers 404 for the whole route: a calm state, never an error. */}
      {q.isError && !q.data && isMissingRoute(q.error) ? (
        <NotYet />
      ) : q.isError && !q.data && isMissingLecture(q.error) ? (
        <LectureGone />
      ) : (
      <PlainLoaded q={q} what="this lecture's task" skeleton={<RowsSkeleton rows={6} />}>
        {(data) =>
          !t || !s || !nums ? (
            <EmptyState title="No task on this lecture" body="Switch one on from the lecture's page on the website." testID="task-none" />
          ) : (
            <>
              <Facts
                items={[
                  { label: "Task", value: t.kindLabel },
                  { label: "Due", value: t.dueAt ? `${dueLine(t.dueAt)}${t.allowLate ? "" : ", no late ones"}` : "No due time" },
                  { label: "Must do", value: t.required ? "Yes" : "No" },
                  { label: "Marks", value: t.maxMarks !== null ? `Out of ${t.maxMarks}` : "No marks" },
                ]}
              />
              {!data.ready ? <Notice tone="warn" testID="task-not-ready">Accept works now. Do it again, Not accepted and Reopen need a database step first.</Notice> : null}
              <View style={{ gap: space[2] }} testID="task-stats">
                <Tiles
                  items={[
                    { value: s.roster, label: "on the roster" },
                    { value: s.sent, label: "sent", onPress: () => setTab("all") },
                    { value: s.toCheck, label: "to check", tone: "warn", onPress: () => setTab("check"), testID: "task-stat-check" },
                    { value: s.accepted, label: "accepted", onPress: () => setTab("accepted") },
                    { value: s.redo, label: "to do again", onPress: () => setTab("redo") },
                    { value: s.rejected, label: "not accepted", onPress: () => setTab("rejected") },
                    { value: s.notSent, label: "not sent", onPress: () => setTab("notsent") },
                    { value: s.onTime, label: "on time" },
                    { value: s.late, label: "late" },
                  ]}
                />
                {t.maxMarks !== null ? (
                  <T v="small" tone="muted" num testID="task-average">
                    {s.averageMarks !== null ? `Average marks ${s.averageMarks} of ${t.maxMarks}` : "No marks given yet"}
                  </T>
                ) : null}
              </View>
              {canWrite && s.notSent > 0 ? <Button kind="quiet" label="Remind those who have not sent" busy={remindBusy} done={reminded} doneLabel="Reminded" onPress={() => void remind()} testID="task-remind" /> : null}
              <View style={{ gap: space[2] }}>
                <FilterChips label="Show" value={tab} onChange={(v) => { setTab(v); setPicked([]); }} testID="task-tab" options={TASK_TABS.map((x) => ({ ...x, count: nums.counts[x.id] }))} />
                <SearchBox value={search} onChange={setSearch} placeholder="Name, email or roll number" label="Find a student" testID="task-search" />
              </View>
              {pickable && shown.some((r) => r.submissionId) ? <Quiet>Tick hand-ins to accept several at once.</Quiet> : null}
              {shown.length ? (
                <Panel rows testID="task-rows">
                  {shown.map((r) =>
                    pickable && r.submissionId ? (
                      <SelectRow key={r.studentId} on={picked.includes(r.submissionId)} onToggle={() => toggle(r.submissionId!)} label={`Tick ${r.name}`} testID={`task-pick-${r.studentId}`}>
                        <TaskRowLine r={r} maxMarks={t.maxMarks} onOpen={() => setOpenId(r.studentId)} />
                      </SelectRow>
                    ) : (
                      <TaskRowLine key={r.studentId} r={r} maxMarks={t.maxMarks} onOpen={() => setOpenId(r.studentId)} />
                    ),
                  )}
                </Panel>
              ) : (
                <EmptyState title={search ? "Nobody matches" : tab === "check" ? "Nothing to check" : "Nobody here"} body={search ? "Try another name." : tab === "check" ? "New hand-ins for this lecture land here." : undefined} testID="task-empty" />
              )}
              <TaskSheet key={open?.studentId ?? "none"} row={open} task={t} canWrite={canWrite} ready={data.ready} redoNotes={data.redoNotes} onDecide={onDecide} onClose={() => setOpenId(null)} />
            </>
          )
        }
      </PlainLoaded>
      )}
    </Screen>
  );
}

/**
 * An older server has no such route: its 404 is not the contract's JSON, so
 * the client gives the "not on the server yet" words. A contract 404 (the
 * lecture is gone) carries the server's own words instead.
 */
export function isMissingRoute(e: unknown): boolean {
  return e instanceof ApiFailure && e.code === "not_found" && e.message === notJson(404).message;
}
export function isMissingLecture(e: unknown): boolean {
  return e instanceof ApiFailure && e.code === "not_found" && !isMissingRoute(e);
}

function LectureGone() {
  return <EmptyState testID="task-lecture-gone" title="This lecture was not found." body="It may have been deleted. Pull down to check again." action={{ label: "Back", onPress: adminBack }} />;
}
