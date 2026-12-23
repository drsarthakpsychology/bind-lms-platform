import { ExternalLink, FileText, Mic } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { messageOf } from "@/api/errors";
import { Button, Field, Row, RowList, Sheet, T } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { space, useTheme } from "@/theme";
import { adminCalls } from "../api";
import type { AdminLectureTask } from "../contract";
import type { TaskRow } from "../extra";
import { ago } from "../format";
import { Facts, MoreRows, Notice, Status, Tag, Tags } from "../kit";
import { openStudent } from "../nav";
import { VIEW_ONLY_LINE } from "../role";
import { checkMarks, checkNote, linkPlace, STATE_WORD, type DecisionFail, type TaskState } from "./review-tasks";

/** What a decision sends; the screen runs it with the optimistic layer and answers ok or the failure. */
export type Decision =
  | { kind: "accept"; marks: number | null; feedback: string | null }
  | { kind: "redo" | "reject" | "reopen"; note: string };
export type DecideResult = { ok: true } | { ok: false; fail: DecisionFail } | undefined;

/** Open a hand-in's file or recording: a short-lived address from the server. */
async function openFile(get: () => Promise<{ url: string }>) {
  try {
    const r = await get();
    if (r?.url) await openLink(r.url);
  } catch (e) {
    toast.show(messageOf(e));
  }
}

/** The link as a row: opens in the LinkedIn app or the browser (the reviewer's own sign-in). Never called "verified". */
export function LinkRow({ link, testID }: { link: NonNullable<TaskRow["link"]>; testID?: string }) {
  const c = useTheme();
  const linkedin = /linkedin\.com/i.test(link.url);
  return (
    <Row
      testID={testID}
      icon={<ExternalLink size={20} color={c.link} />}
      title={linkedin ? "Open the post" : "Open the link"}
      meta={`${link.handle ? `LinkedIn name: ${link.handle}` : linkedin ? "Name not in the link" : linkPlace(link.url)}\n${linkPlace(link.url)}`}
      accessibilityLabel={`${linkedin ? "Open the post in LinkedIn or the browser" : "Open the link in the browser"}. ${link.handle ? `LinkedIn name ${link.handle}` : ""}`}
      onPress={() => void openLink(link.url)}
    />
  );
}

const NOTE_TITLE = { redo: "Ask to redo", reject: "Not accepted", reopen: "Reopen" } as const;
const NOTE_LEAD = {
  redo: "They see your note and can send it again.",
  reject: "This is final. They see your note and cannot send again.",
  reopen: "It moves to Do it again. They see your note and can send it again.",
} as const;
const NOTE_GO = { redo: "Send back to redo", reject: "Mark not accepted", reopen: "Reopen" } as const;

/**
 * One student's hand-in for a lecture task: what they sent (the link as a
 * row, typed text, files, quiz score), the flags, and the decision. Super
 * Admins decide; view-only admins read everything and see the one line.
 */
export function TaskSheet({ row, task, canWrite, ready, redoNotes, onDecide, onClose }: { row: TaskRow | null; task: AdminLectureTask | null; canWrite: boolean; ready: boolean; redoNotes: string[]; onDecide: (row: TaskRow, d: Decision) => Promise<DecideResult>; onClose: () => void }) {
  const c = useTheme();
  const [mode, setMode] = React.useState<"view" | "redo" | "reject" | "reopen">("view");
  const [marks, setMarks] = React.useState(row?.score !== null && row?.score !== undefined ? String(row.score) : "");
  const [feedback, setFeedback] = React.useState("");
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [blocked, setBlocked] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  // While a decision is in flight the row already shows its new state (optimistic): the buttons
  // stay those of the state it started from, so Reopen is never offered before Accept has landed.
  const [from, setFrom] = React.useState<TaskState | null>(null);
  if (!row) return null;
  const max = task?.maxMarks ?? null;
  const state = from ?? row.state;
  const word = STATE_WORD[row.state];
  const decided = row.state === "redo" || row.state === "rejected";

  const run = async (d: Decision) => {
    setBusy(true);
    setFrom(row.state);
    const r = await onDecide(row, d);
    setBusy(false);
    setFrom(null);
    if (!r) return;
    if (r.ok || r.fail.changed) return onClose();
    // Before the database update: keep the sheet and the server's own sentence.
    if (r.fail.missingStep) setBlocked(r.fail.line);
  };
  const accept = () => {
    const m = checkMarks(marks, max);
    if ("error" in m) return setError(m.error);
    setError(null);
    void run({ kind: "accept", marks: m.marks, feedback: feedback.trim() || null });
  };
  const sendNote = () => {
    if (mode === "view") return;
    const n = checkNote(note);
    if ("error" in n) return setError(n.error);
    setError(null);
    void run({ kind: mode, note: n.note });
  };
  const toMode = (m: typeof mode) => {
    setMode(m);
    setError(null);
  };

  const sentLine = row.sentAt ? `Sent ${ago(row.sentAt).toLowerCase()}` : "Not sent yet";
  return (
    <Sheet open onClose={onClose} title={mode === "view" ? row.name : `${NOTE_TITLE[mode]}: ${row.name}`} testID="task-sheet">
      <View style={{ gap: space[4] }}>
        {mode === "view" ? (
          <>
            <View style={{ gap: space[2] }}>
              <T v="small" tone="muted">
                {[row.cohorts.join(", ") || "No cohort", sentLine].join(" · ")}
              </T>
              <Tags>
                <Status tone={word.tone} testID="task-sheet-state">
                  {word.label}
                </Status>
                {row.late ? <Tag tone="warn">Sent late</Tag> : null}
                {row.redoCount ? <Tag>{row.redoCount === 1 ? "Sent back once" : `Sent back ${row.redoCount} times`}</Tag> : null}
              </Tags>
            </View>
            {row.flags.length ? (
              <View style={{ gap: space[2] }} testID="task-flags">
                {row.flags.map((f) => (
                  <Notice key={f.kind} tone="warn">
                    {f.text}
                  </Notice>
                ))}
              </View>
            ) : null}
            {row.link || row.files.length || row.hasAudio ? (
              <RowList>
                {row.link ? <LinkRow link={row.link} testID="task-link" /> : null}
                {row.files.map((f) => (
                  <Row key={f.id} icon={<FileText size={20} color={c.muted} />} title={f.name} meta={f.format ? f.format.toUpperCase() : "File"} onPress={() => (row.submissionId ? void openFile(() => adminCalls.submissionFile(row.submissionId!, f.id)) : undefined)} testID={`task-file-${f.id}`} />
                ))}
                {row.hasAudio ? <Row icon={<Mic size={20} color={c.muted} />} title="Voice answer" meta="Opens in your player" onPress={() => (row.submissionId ? void openFile(() => adminCalls.submissionAudio(row.submissionId!)) : undefined)} /> : null}
              </RowList>
            ) : null}
            {row.note ? <Facts items={[{ label: "Their note", value: row.note }]} /> : null}
            {row.text && !row.link ? (
              <T selectable testID="task-text">
                {row.text}
              </T>
            ) : null}
            {row.quiz ? <T v="bodyStrong">{`Quiz: ${row.quiz.right} of ${row.quiz.total} right`}</T> : null}
            {row.state !== "sent" && row.state !== "not_done" && (row.score !== null || row.feedback) ? (
              <Facts
                items={[
                  ...(row.score !== null ? [{ label: "Marks", value: max !== null ? `${row.score} of ${max}` : String(row.score) }] : []),
                  // The reviewer's words are saved in feedback: the note for Do it again and Not accepted, or the feedback with Accept.
                  ...(row.feedback ? [{ label: decided ? "Your note to them" : "Feedback", value: row.feedback }] : []),
                ]}
              />
            ) : null}
            <Button
              kind="text"
              label="Open their page"
              onPress={() => {
                onClose();
                openStudent(row.studentId);
              }}
            />
            {!canWrite ? (
              <Notice testID="task-view-only">{VIEW_ONLY_LINE}</Notice>
            ) : state === "sent" && row.submissionId ? (
              <>
                {max !== null ? <Field label={`Marks out of ${max} (if you give them)`} value={marks} onChangeText={setMarks} keyboardType="number-pad" error={error} maxLength={4} testID="task-marks" /> : null}
                <Field label="Feedback for the student (if you want)" value={feedback} onChangeText={setFeedback} area maxLength={2000} error={max === null ? error : null} testID="task-feedback" />
                <Button label="Accept" busy={busy} onPress={accept} testID="task-accept" />
                {/* One decision at a time: while one is in flight the others wait. */}
                <Button kind="quiet" label="Ask to redo" disabled={busy} onPress={() => toMode("redo")} testID="task-redo" />
                {busy ? null : <MoreRows items={[{ label: "Not accepted", meta: "You write them the reason next.", danger: true, onPress: () => toMode("reject"), testID: "task-reject" }]} testID="task-more" />}
              </>
            ) : state === "accepted" && row.submissionId && !busy ? (
              <Button kind="quiet" label="Reopen" onPress={() => toMode("reopen")} testID="task-reopen" />
            ) : null}
          </>
        ) : (
          <>
            <T tone="muted">{NOTE_LEAD[mode]}</T>
            {blocked || !ready ? (
              <Notice tone="warn" testID="task-blocked">
                {blocked ?? "This needs a database update first. Accept works now."}
              </Notice>
            ) : null}
            {mode !== "reject" ? (
              <View accessibilityLabel="Ready notes" style={{ gap: space[1] }}>
                <T v="caption" tone="muted">
                  Tap a note to use it
                </T>
                <RowList still>
                  {redoNotes.map((n, i) => (
                    <Row
                      key={n}
                      title={n}
                      testID={`task-note-${i}`}
                      accessibilityLabel={`Use the note: ${n}`}
                      onPress={() => {
                        haptic.select();
                        setNote(n);
                        setError(null);
                      }}
                    />
                  ))}
                </RowList>
              </View>
            ) : null}
            <Field label="Note for the student" value={note} onChangeText={setNote} area maxLength={2000} error={error} testID="task-note" />
            <Button kind={mode === "reject" ? "ink" : "primary"} label={NOTE_GO[mode]} busy={busy} onPress={sendNote} testID="task-note-go" />
            <Button kind="text" full label="Back" onPress={() => toMode("view")} testID="task-note-back" />
          </>
        )}
      </View>
    </Sheet>
  );
}
