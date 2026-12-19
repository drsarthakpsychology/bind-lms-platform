import { Check, FileText, Link2, ListChecks, NotebookPen, PenLine } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { Assignment, AssignmentRow, TaskKind, TaskState } from "@/api/contract";
import { inIndia } from "@/clinic/logic";
import { Pill, Tile, type PillTone } from "@/screens/learn/parts";
import { useTheme } from "@/theme";

/**
 * "Your task": the rules every task screen shares (which state a hand-in is
 * in, its words, may it be changed now, the due line in India time) and the
 * small card on the lecture's About tab. Pure helpers first, tested in
 * __tests__/r12-task-app.test.tsx.
 *
 * A task the server describes with a `kind` gets the new screens. Without
 * one (an older server, or a kind this build does not know) the screens keep
 * today's assignment behaviour.
 */

/* ------------------------------------------------------------------ rules */

/** The kind, or null for today's behaviour (older server, unknown kind). */
export function taskKind(a: Pick<Assignment, "kind"> | null | undefined): TaskKind | null {
  return a?.kind ?? null;
}

/** Where the student's hand-in stands. Reads `state` when the server sends it, else the older status. */
export function taskState(a: Pick<Assignment, "submission">): TaskState {
  const s = a.submission;
  if (!s) return "not_done";
  if (s.state) return s.state;
  if (s.status === "approved") return "accepted";
  if (s.status === "returned") return s.editable ? "redo" : "returned";
  return "sent";
}

/** A row of the tasks list, in the same words. */
export function rowState(r: Pick<AssignmentRow, "state" | "status">): TaskState {
  if (r.state) return r.state;
  return r.status === "graded" ? "accepted" : r.status === "submitted" ? "sent" : "not_done";
}

export const STATE_WORDS: Record<TaskState, string> = {
  not_done: "Not done",
  sent: "Sent",
  redo: "Do it again",
  accepted: "Accepted",
  rejected: "Not accepted",
  returned: "Returned with feedback",
};
export const CLOSED_WORDS = "The due time has passed";

/** Past the due time and late work is not taken (the server's word when it gave one). */
export function isClosedNow(a: Pick<Assignment, "closed" | "dueAt" | "allowLate">, now: number): boolean {
  if (a.closed === true) return true;
  if (a.allowLate || !a.dueAt) return false;
  const t = Date.parse(a.dueAt);
  return Number.isFinite(t) && t < now;
}

/**
 * May the student send, or change what they sent, right now? The server's
 * rule (canSend in src/lib/course/task.ts), worked out on the phone so the
 * screen stays right after a send without a reload. The server checks again.
 */
export function mayChange(a: Pick<Assignment, "kind" | "resubmit" | "submission" | "closed" | "dueAt" | "allowLate">, now: number): boolean {
  const state = taskState(a);
  if (state === "redo") return true;
  if (state === "rejected" || state === "returned") return false;
  const rule = a.resubmit ?? "until_accepted";
  const resends = a.submission?.resends ?? 0;
  if (a.kind === "quiz" && (state === "accepted" || state === "sent")) {
    if (resends + 1 >= (rule === "once" ? 2 : 1)) return false;
  } else if (state === "accepted") return false;
  else if (state === "sent") {
    if (rule === "never" || (rule === "once" && resends >= 1)) return false;
    if (a.submission && !a.submission.editable) return false;
  }
  return !isClosedNow(a, now);
}

export type PillInfo = { label: string; tone: PillTone; tick?: boolean };

/** The status pill: Not done, Sent, Sent late, Do it again, Accepted, Not accepted, or the due time has passed. */
export function statusPill(a: Pick<Assignment, "submission" | "closed" | "dueAt" | "allowLate">, now: number): PillInfo {
  const state = taskState(a);
  switch (state) {
    case "not_done":
      return isClosedNow(a, now) ? { label: CLOSED_WORDS, tone: "stone" } : { label: STATE_WORDS.not_done, tone: "warm" };
    case "sent":
      return { label: a.submission?.isLate ? "Sent late" : STATE_WORDS.sent, tone: "stone" };
    case "redo":
      return { label: STATE_WORDS.redo, tone: "warm" };
    case "accepted":
      return { label: STATE_WORDS.accepted, tone: "ink", tick: true };
    default:
      return { label: STATE_WORDS[state], tone: "stone" };
  }
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const IST_MS = 5.5 * 3600_000;

/** "16 Dec, 6:00 pm" in India time, with "India time" after it on a phone abroad. Null without a time. */
export function indiaWhen(at: string | null | undefined, now = Date.now()): string | null {
  if (!at) return null;
  const t = Date.parse(at);
  if (!Number.isFinite(t)) return null;
  const d = new Date(t + IST_MS);
  const h = d.getUTCHours();
  const clock = `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
  return inIndia(`${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${clock}`, now);
}

/** "Due 16 Dec, 6:00 pm" or "Was due 12 Dec, 6:00 pm". */
export function dueText(at: string | null | undefined, now = Date.now()): string | null {
  const when = indiaWhen(at, now);
  if (!when) return null;
  return `${Date.parse(at!) < now ? "Was due" : "Due"} ${when}`;
}

/** The kind in a few words, for a card's quiet line. */
export const KIND_WORDS: Record<TaskKind, string> = {
  linkedin: "LinkedIn post",
  link: "Link to a post",
  text: "Written reflection",
  file: "File to hand in",
  quiz: "Quiz",
  custom: "Task",
};

/** What a "to do" stone invites, per kind; today's words without a kind. */
export function actionWord(kind: TaskKind | null | undefined, state: TaskState): string {
  if (state === "redo") return "Do it again";
  switch (kind) {
    case "linkedin":
    case "link":
      return "Paste your link";
    case "text":
      return "Write it";
    case "quiz":
      return "Take the quiz";
    case "custom":
      return "Send it";
    default:
      return "Hand in";
  }
}

/** "8 of 10" with the task's marks; "90 of 100" for an older marked hand-in; null without a score. */
export function marksText(score: number | null | undefined, maxMarks: number | null | undefined): string | null {
  if (score === null || score === undefined) return null;
  return `${score} of ${scoreMax(maxMarks)}`;
}

/** What a score is out of: the assignment's own marks; 100 only when it names none (an older marked hand-in). */
export function scoreMax(maxMarks: number | null | undefined): number {
  return typeof maxMarks === "number" && Number.isFinite(maxMarks) && maxMarks > 0 ? maxMarks : 100;
}

export const KIND_ICONS: Record<TaskKind, typeof NotebookPen> = { linkedin: Link2, link: Link2, text: PenLine, file: FileText, quiz: ListChecks, custom: NotebookPen };

/* ------------------------------------------------------------------- parts */

/** The status pill. The word always says it; the tick is a second sign for Accepted. */
export function StatusPill({ info, testID }: { info: PillInfo; testID?: string }) {
  const c = useTheme();
  return (
    <View testID={testID} accessible accessibilityLabel={`Status: ${info.label}`}>
      <Pill tone={info.tone} icon={info.tick ? <Check size={12} color={c.bg} strokeWidth={3} /> : undefined}>
        {info.label}
      </Pill>
    </View>
  );
}

/**
 * The task on the lecture's About tab: what it is, when it is due, where it
 * stands; a tap opens the task tab. With an older server it shows only while
 * nothing is handed in, as before.
 */
export function TaskCard({ a, requires, onOpen, now }: { a: Assignment; requires: boolean; onOpen: () => void; now: number }) {
  const kind = taskKind(a);
  if (!kind) {
    if (a.submission) return null;
    return <Tile testID="lecture-assignment-card" icon={NotebookPen} title={a.title} meta={requires ? "Hand this in to finish the lecture" : "Assignment for this lecture"} trailing={<Pill tone="warm">To do</Pill>} onPress={onOpen} />;
  }
  const pill = statusPill(a, now);
  const due = taskState(a) === "not_done" || taskState(a) === "redo" ? dueText(a.dueAt, now) : null;
  const meta = [KIND_WORDS[kind], due].filter(Boolean).join(" · ");
  return (
    <Tile
      testID="lecture-assignment-card"
      icon={KIND_ICONS[kind]}
      title={a.title}
      meta={meta}
      trailing={<StatusPill info={pill} />}
      accessibilityLabel={`Your task: ${a.title}. ${meta}. ${pill.label}. Open the task`}
      onPress={onOpen}
    />
  );
}
