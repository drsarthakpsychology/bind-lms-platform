import { useQueryClient } from "@tanstack/react-query";
import { Ban, Check, ClipboardPaste, Clock, FileText, Link2, Mic, RotateCcw, SquareArrowOutUpRight } from "lucide-react-native";
import * as React from "react";
import { AccessibilityInfo, View } from "react-native";

import type { Assignment, LectureDetail, Submission, SubmitQuizResult, SubmitResult, TaskPart as TaskPartName, UnsubmitResult } from "@/api/contract";
import { submissionView } from "@/api/adapt-core";
import { ApiFailure, messageOf, reasonOf } from "@/api/errors";
import { keys } from "@/api/queries";
import { api } from "@/auth";
import { Button, Chips, Field, OptionRow, Stone, T, useDoneFlash } from "@/ds";
import { toast } from "@/ds/toast";
import { DetailsFound, patientOf } from "@/forms/details-found";
import type { PatientDetail } from "@/lib/patient-details";
import { useDraft } from "@/lib/drafts";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { dur, Enter, Press, RollingNumber, StampMark, Swap, Wait } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";
import { clipboard, FileHandIn, readClipboard, RecordingHandIn, useFooterAction } from "./handin-ui";
import { checkPostLink } from "./post-link";
import { indiaWhen, isClosedNow, marksText, mayChange, scoreMax, StatusPill, statusPill, taskKind, taskState, dueText } from "./task-card";
import { countWords, wordProblem } from "./words";
import { optionOrder } from "@/study/option-order";

/**
 * One assignment: what to do, when it is due, where your hand-in stands, and
 * the way to hand it in (typed text, files, or a recording). Used on the
 * assignment's own page and on the lecture's Assignment tab. The "Hand in"
 * button goes to the screen's footer when the screen offers a `HandInSlot`.
 *
 * A task the server describes with a `kind` (round 12) opens the "Your task"
 * part (`TaskPart`, at the end of this file). Without one, today's part is
 * kept as it was.
 */

export function AssignmentPart({ lecture, bare }: { lecture: LectureDetail; /** The screen already shows the title and due date. */ bare?: boolean }) {
  const a = lecture.assignment;
  if (!a) return <T tone="muted">No assignment for this lecture.</T>;
  return taskKind(a) ? <TaskPart lecture={lecture} a={a} bare={bare} /> : <LegacyAssignment lecture={lecture} bare={bare} />;
}

export function dueLine(a: Pick<Assignment, "dueAt" | "allowLate">): string | null {
  const when = indiaWhen(a.dueAt);
  if (!when) return null;
  return `Due ${when}${a.allowLate ? "" : ". Nothing can be handed in after that."}`;
}

/** Where a hand-in stands, on one stone: waiting, returned, or marked with the score rolling in. */
export function SubmissionCard({ sub, busy, onTakeBack, stamp = 0, maxMarks }: { sub: Submission; busy?: boolean; onTakeBack?: () => void; /** Set when it was just handed in: a "Handed in" stamp lands once. */ stamp?: number; /** What the score is out of (the assignment's marks). Without it, the older scale of 100. */ maxMarks?: number | null }) {
  const c = useTheme();
  const marked = sub.status === "approved";
  const returned = sub.status === "returned";
  const title = marked ? "Marked" : returned ? "Returned with feedback" : "Handed in, waiting for review";
  return (
    <Stone testID="assignment-status">
      <View style={{ gap: space[3] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: marked ? c.ink : c.bg, alignItems: "center", justifyContent: "center" }}>{marked ? <Check size={20} color={c.bg} strokeWidth={3} /> : returned ? <RotateCcw size={18} color={c.ink} /> : <Clock size={18} color={c.ink} />}</View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T v="h3">{title}</T>
            {sub.isLate ? (
              <T v="small" tone="muted">
                Handed in after the due date
              </T>
            ) : null}
          </View>
          {stamp > 0 && !marked && !returned ? <StampMark label="Handed in" fire={stamp} decorative testID="handed-in-stamp" /> : null}
          {marked && sub.score !== null ? (
            <View accessible accessibilityLabel={`Score ${marksText(sub.score, maxMarks)}`} style={{ alignItems: "flex-end" }} testID="submission-score">
              <RollingNumber value={sub.score} style={{ fontFamily: fonts.big, fontSize: 34, lineHeight: 36 }} />
              <T v="caption" tone="muted" testID="submission-score-max">
                {`of ${scoreMax(maxMarks)}`}
              </T>
            </View>
          ) : null}
        </View>
        {sub.feedback ? (
          <View style={{ gap: 2 }}>
            <T v="label" tone="muted">
              Feedback
            </T>
            <T v="reading">{sub.feedback}</T>
          </View>
        ) : null}
        {sub.files.map((f) => (
          <View key={f.id} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
            <FileText size={16} color={c.muted} />
            <T v="small" tone="muted" style={{ flex: 1 }}>
              {f.name}
            </T>
          </View>
        ))}
        {sub.hasAudio && !sub.files.length ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
            <Mic size={16} color={c.muted} />
            <T v="small" tone="muted">
              A recording
            </T>
          </View>
        ) : null}
        {sub.editable && onTakeBack ? <Button kind="quiet" small full={false} label="Take it back to change it" busy={busy} onPress={onTakeBack} testID="assignment-unsubmit" /> : null}
      </View>
    </Stone>
  );
}

/** Today's assignment part, for an older server or a task kind this build does not know. */
function LegacyAssignment({ lecture, bare }: { lecture: LectureDetail; bare?: boolean }) {
  const qc = useQueryClient();
  const a = lecture.assignment;
  const [text, setText] = React.useState(a?.submission?.text ?? "");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const [openedAt] = React.useState(() => Date.now());
  // The typed answer stays on the phone until it is handed in (Back or the app closing keeps it).
  const draft = useDraft(a && a.submissionType === "text" ? `task:${a.id}` : null, { text: text !== (a?.submission?.text ?? "") ? text : "" }, (d) => {
    if (typeof d.text === "string" && d.text.trim()) setText(d.text);
  });
  // Each hand-in made here lands the "Handed in" stamp on the card once.
  const [stamp, setStamp] = React.useState(0);
  const sub = a?.submission ?? null;
  const writing = a?.submissionType === "text" && (!sub || sub.editable);
  const inFooter = useFooterAction(writing ? { label: sub ? "Hand in again" : "Hand in", busy, onPress: () => submit(), testID: "assignment-submit" } : null);
  if (!a) return <T tone="muted">No assignment for this lecture.</T>;
  const closed = !!a.dueAt && !a.allowLate && Date.parse(a.dueAt) < openedAt;
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: keys.lecture(lecture.id) });
    void qc.invalidateQueries({ queryKey: ["assignments"] });
  };
  const handedIn = (s: Submission | null) => {
    // The stamp on the card says it on screen; screen readers hear it. No card to stamp (an older
    // server sent no submission back): the small message says it instead, so nobody is left guessing.
    if (s) qc.setQueryData<LectureDetail>(keys.lecture(lecture.id), (old) => (old && old.assignment ? { ...old, assignment: { ...old.assignment, submission: s } } : old));
    const carded = !!s && qc.getQueryData<LectureDetail>(keys.lecture(lecture.id))?.assignment?.submission === s;
    if (carded) {
      AccessibilityInfo.announceForAccessibility?.("Handed in");
      setStamp((n) => n + 1);
    } else toast.show("Handed in");
    refresh();
  };
  const takeBack = async () => {
    setBusy(true);
    try {
      await api.del<UnsubmitResult>(`/assignments/${encodeURIComponent(a.id)}/submission`);
      qc.setQueryData<LectureDetail>(keys.lecture(lecture.id), (old) => (old && old.assignment ? { ...old, assignment: { ...old.assignment, submission: null } } : old));
      refresh();
    } catch (e) {
      toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  async function submit(falseAlarm = false) {
    if (!a) return;
    if (text.trim().length < 20) return setError("Write at least a few sentences.");
    setBusy(true);
    setError(null);
    setPatient(null);
    try {
      const r = await api.post<SubmitResult>(`/assignments/${encodeURIComponent(a.id)}/text`, { text: text.trim(), ...(falseAlarm ? { falseAlarm: true } : {}) });
      draft.clear();
      haptic.success();
      handedIn(submissionView(r?.submission));
    } catch (e) {
      haptic.warn();
      const found = patientOf(e);
      if (found) setPatient(found);
      else setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  }
  const due = dueLine(a);
  return (
    <View style={{ gap: space[4] }}>
      {bare ? null : (
        <View style={{ gap: space[1] }}>
          <T v="h2">{a.title}</T>
          {due ? (
            <T v="small" tone="muted">
              {due}
            </T>
          ) : null}
        </View>
      )}
      {sub ? (
        <Enter>
          <SubmissionCard sub={sub} busy={busy} onTakeBack={() => void takeBack()} stamp={stamp} maxMarks={a.maxMarks} />
        </Enter>
      ) : null}
      {a.instructions ? (
        <View style={{ gap: space[1] }}>
          <T v="label" tone="muted">
            What to do
          </T>
          <T v="reading">{a.instructions}</T>
        </View>
      ) : null}
      {a.submissionType === "text" && (!sub || sub.editable) ? (
        <>
          <Field label="Your answer" value={text} onChangeText={(v) => { setPatient(null); setText(v); }} area error={error} maxLength={50000} testID="assignment-text" />
          {patient ? <DetailsFound found={patient} busy={busy} onFalseAlarm={() => void submit(true)} testID="assignment-patient" /> : null}
          {inFooter ? null : <Button label={sub ? "Hand in again" : "Hand in"} busy={busy} needsServer onPress={() => submit()} testID="assignment-submit" />}
        </>
      ) : closed && !sub ? (
        <Stone quiet>
          <T tone="muted">The due date has passed, and this assignment does not take late hand-ins.</T>
        </Stone>
      ) : a.submissionType === "audio" && !sub ? (
        <RecordingHandIn a={a} onDone={handedIn} />
      ) : a.submissionType !== "text" && !sub ? (
        <FileHandIn a={a} onDone={handedIn} />
      ) : null}
    </View>
  );
}

/* ======================================================= "Your task" (r12) */

type Mode = "link" | "text" | "file" | "quiz";
const PART_NAMES: Record<TaskPartName, string> = { text: "Write", link: "Paste a link", file: "Upload a file" };

/** How this task is sent: one way per kind; a custom task lets the student pick among the allowed parts. */
export function modesOf(a: Pick<Assignment, "kind" | "allows">): Mode[] {
  switch (a.kind) {
    case "linkedin":
    case "link":
      return ["link"];
    case "text":
      return ["text"];
    case "quiz":
      return ["quiz"];
    case "custom": {
      const parts = (a.allows ?? []).filter((p): p is TaskPartName => p === "text" || p === "link" || p === "file");
      return parts.length ? parts : ["text"];
    }
    default:
      return ["file"];
  }
}

/** "120 words · aim for 150 to 300": the live count under a written answer. */
export function wordLine(n: number, min: number | null | undefined, max: number | null | undefined): string {
  const count = `${n} ${n === 1 ? "word" : "words"}`;
  if (min && max) return `${count} · aim for ${min} to ${max}`;
  if (min) return `${count} · at least ${min}`;
  if (max) return `${count} · up to ${max}`;
  return count;
}

/** The link a hand-in carries: the checked one, or an older hand-in's text when it is only an https link. */
export function sentLink(sub: Submission | null | undefined): string | null {
  if (!sub) return null;
  if (sub.linkUrl) return sub.linkUrl;
  const t = (sub.text ?? "").trim();
  return /^https:\/\/\S+$/i.test(t) ? t : null;
}

const shortLink = (url: string) => url.replace(/^https:\/\/(www\.)?/i, "");

/** The sent link as one row; a tap opens it in the browser or the LinkedIn app. */
function LinkRow({ url }: { url: string }) {
  const c = useTheme();
  return (
    <Press testID="task-link" accessibilityRole="link" accessibilityLabel="Open your post" accessibilityHint={shortLink(url)} onPress={() => void openLink(url)} scale={0.98} innerStyle={{ flexDirection: "row", alignItems: "center", gap: space[3], minHeight: layout.target, paddingVertical: space[2], paddingHorizontal: space[3], borderRadius: layout.radius, backgroundColor: c.tint }}>
      <Link2 size={18} color={c.ink} />
      <T v="small" numberOfLines={1} style={{ flex: 1 }}>
        {shortLink(url)}
      </T>
      <SquareArrowOutUpRight size={16} color={c.muted} />
    </Press>
  );
}

function InfoBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space[1] }}>
      <T v="label" tone="muted">
        {label}
      </T>
      {children}
    </View>
  );
}

/** What to do and how it is judged: instructions, objectives, prompts, guidelines, rubric, marks. */
export function TaskInfo({ a }: { a: Assignment }) {
  const prompts = (a.prompts ?? []).filter(Boolean);
  return (
    <View style={{ gap: space[4] }} testID="task-info">
      {a.instructions ? (
        <InfoBlock label="What to do">
          <T v="reading">{a.instructions}</T>
        </InfoBlock>
      ) : null}
      {a.objectives ? (
        <InfoBlock label="What this task is for">
          <T v="reading">{a.objectives}</T>
        </InfoBlock>
      ) : null}
      {prompts.length ? (
        <InfoBlock label="Ideas to write about">
          <View style={{ gap: space[1] }}>
            {prompts.map((p, i) => (
              <View key={`${i}-${p}`} style={{ flexDirection: "row", gap: space[2] }}>
                <T v="reading" accessibilityElementsHidden importantForAccessibility="no">
                  •
                </T>
                <T v="reading" style={{ flex: 1 }}>
                  {p}
                </T>
              </View>
            ))}
          </View>
        </InfoBlock>
      ) : null}
      {a.guidelines ? (
        <InfoBlock label="Guidelines">
          <T v="reading">{a.guidelines}</T>
        </InfoBlock>
      ) : null}
      {a.rubric || a.maxMarks ? (
        <InfoBlock label="How it is marked">
          {a.rubric ? <T v="reading">{a.rubric}</T> : null}
          {a.maxMarks ? (
            <T v="small" tone="muted" num testID="task-max-marks">
              {`Out of ${a.maxMarks} marks`}
            </T>
          ) : null}
        </InfoBlock>
      ) : null}
    </View>
  );
}

/** Where the hand-in stands: one panel per state, with the reviewer's note, the marks and the sent link. */
export function TaskStatus({ a, now, onChange, changeLabel }: { a: Assignment; now: number; onChange?: () => void; changeLabel: string }) {
  const c = useTheme();
  const state = taskState(a);
  const sub = a.submission;
  const link = sentLink(sub);
  const pill = statusPill(a, now);
  const marks = state === "accepted" || state === "returned" ? marksText(sub?.score, a.maxMarks) : null;
  const quiz = sub?.quiz;
  if (state === "not_done") {
    if (!isClosedNow(a, now)) return null;
    return (
      <Stone quiet testID="task-closed">
        <T tone="muted">The due time has passed.</T>
      </Stone>
    );
  }
  if (state === "redo") {
    return (
      <View testID="task-redo" accessible accessibilityLabel={`Do it again.${sub?.feedback ? ` ${sub.feedback}` : ""}`} style={{ gap: space[2], padding: space[4], borderRadius: layout.radiusLg, backgroundColor: c.missBg }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
          <RotateCcw size={18} color={c.ink} />
          <T v="h3">Do it again</T>
        </View>
        {sub?.feedback ? <T v="reading">{sub.feedback}</T> : null}
        {link ? <LinkRow url={link} /> : null}
      </View>
    );
  }
  const title = state === "sent" ? (sub?.isLate ? "Sent late" : "Sent") : pill.label;
  const line = state === "sent" ? "Waiting for a review." : null;
  return (
    <Stone testID="task-status">
      <View style={{ gap: space[3] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: state === "accepted" ? c.ink : c.bg, alignItems: "center", justifyContent: "center" }}>
            {state === "accepted" ? <Check size={20} color={c.bg} strokeWidth={3} /> : state === "rejected" ? <Ban size={18} color={c.ink} /> : state === "returned" ? <RotateCcw size={18} color={c.ink} /> : <Clock size={18} color={c.ink} />}
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T v="h3">{title}</T>
            {line ? (
              <T v="small" tone="muted">
                {line}
              </T>
            ) : null}
            {quiz && quiz.total ? (
              <T v="small" tone="muted" num testID="task-quiz-score">
                {`${quiz.right} of ${quiz.total} right`}
              </T>
            ) : null}
          </View>
          {marks && sub?.score !== null && sub?.score !== undefined ? (
            <View accessible accessibilityLabel={`Marks: ${marks}`} style={{ alignItems: "flex-end" }} testID="task-marks">
              <RollingNumber value={sub.score} style={{ fontFamily: fonts.big, fontSize: 34, lineHeight: 36 }} />
              <T v="caption" tone="muted">
                {`of ${scoreMax(a.maxMarks)}`}
              </T>
            </View>
          ) : null}
        </View>
        {sub?.feedback && state !== "sent" ? (
          <View style={{ gap: 2 }}>
            <T v="label" tone="muted">
              {state === "rejected" ? "Why" : "Feedback"}
            </T>
            <T v="reading">{sub.feedback}</T>
          </View>
        ) : null}
        {link ? <LinkRow url={link} /> : null}
        {!link && sub?.text && a.kind !== "quiz" ? (
          <T v="reading" numberOfLines={6} testID="task-sent-text">
            {sub.text}
          </T>
        ) : null}
        {sub?.files.map((f) => (
          <View key={f.id} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
            <FileText size={16} color={c.muted} />
            <T v="small" tone="muted" style={{ flex: 1 }}>
              {f.name}
            </T>
          </View>
        ))}
        {sub?.hasAudio && !sub.files.length ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
            <Mic size={16} color={c.muted} />
            <T v="small" tone="muted">
              A recording
            </T>
          </View>
        ) : null}
        {onChange ? <Button kind="quiet" small full={false} label={changeLabel} onPress={onChange} testID="task-change" /> : null}
      </View>
    </Stone>
  );
}

/** The attempt a quiz is on, from the saved one: the same words as the website's task-quiz-form, so both show one order. */
function quizSitting(a: Assignment): string {
  const p = a.submission?.quiz;
  return p ? `${p.right}/${p.total}/${p.picks.join(",")}` : "none";
}

/**
 * The quiz after sending: each question with the right answer and why. Only
 * when the server sent them and this phone's own rule also says no attempt is
 * left (answer protection holds even if a server sends a review too early).
 */
function QuizReview({ a, now }: { a: Assignment; now: number }) {
  const review = a.submission?.quiz?.review;
  if (!review || !a.quiz?.length || mayChange(a, now)) return null;
  return (
    <View style={{ gap: space[5] }} testID="task-quiz-review">
      {a.quiz.map((q, i) => {
        const r = review.find((x) => x.id === q.id) ?? review[i];
        return (
          <View key={q.id} style={{ gap: space[2] }}>
            <T v="bodyStrong">{`${i + 1}. ${q.q}`}</T>
            {q.options.map((o, j) => (
              <OptionRow key={j} index={j} text={o} disabled state={!r ? "idle" : j === r.answer ? "right" : j === r.picked ? "wrong" : "dim"} />
            ))}
            {r?.why ? (
              <T v="small" tone="muted">
                {r.why}
              </T>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

/**
 * The "Your task" part: where the hand-in stands, what to do, and the way to
 * send it for this kind. Every send changes the status at once (optimistic),
 * then the server's answer replaces it, or the old status comes back with the
 * server's sentence and what was typed is kept. The send button lives in the
 * screen's footer when it has one, and shows its done face after a send.
 */
export function TaskPart({ lecture, a, bare }: { lecture: LectureDetail; a: Assignment; bare?: boolean }) {
  const qc = useQueryClient();
  const c = useTheme();
  const [now] = React.useState(() => Date.now());
  const state = taskState(a);
  const allowed = mayChange(a, now);
  const modes = modesOf(a);
  const [mode, setMode] = React.useState<Mode>(modes[0]!);
  const [editing, setEditing] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const [tried, setTried] = React.useState(false);
  const [link, setLink] = React.useState(() => (state === "redo" ? "" : (sentLink(a.submission) ?? "")));
  const [text, setText] = React.useState(() => (a.kind === "quiz" || sentLink(a.submission) ? "" : (a.submission?.text ?? "")));
  const [picks, setPicks] = React.useState<(number | null)[]>(() => (a.quiz ?? []).map(() => null));
  const [sent, flashSent] = useDoneFlash();
  // A typed answer stays on the phone until it is sent (Back or the app closing keeps it).
  const draft = useDraft(modes.includes("text") ? `task:${a.id}` : null, { text: allowed && text !== (a.kind === "quiz" || sentLink(a.submission) ? "" : (a.submission?.text ?? "")) ? text : "" }, (d) => {
    if (allowed && typeof d.text === "string" && d.text.trim()) setText(d.text);
  });
  const open = (allowed && (state === "not_done" || state === "redo" || editing)) || busy;
  const linkKind = a.kind === "linkedin" ? "linkedin" : "link";
  const check = mode === "link" && link.trim() ? checkPostLink(link, linkKind) : null;
  const words = countWords(text);
  const id = encodeURIComponent(a.id);

  const setSubmission = (s: Submission | null) =>
    qc.setQueryData<LectureDetail>(keys.lecture(lecture.id), (old) => (old && old.assignment ? { ...old, assignment: { ...old.assignment, submission: s } } : old));
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: keys.lecture(lecture.id) });
    void qc.invalidateQueries({ queryKey: ["assignments"] });
  };
  const optimistic = (patch: Partial<Submission>): Submission => {
    const prev = a.submission;
    const due = a.dueAt ? Date.parse(a.dueAt) : NaN;
    return {
      id: prev?.id ?? "sending",
      status: "pending_review",
      submittedAt: new Date().toISOString(),
      isLate: Number.isFinite(due) && due < Date.now(),
      text: null,
      note: null,
      hasAudio: false,
      files: [],
      score: null,
      feedback: null,
      editable: true,
      state: "sent",
      redoCount: prev?.redoCount,
      resends: prev && state !== "redo" ? (prev.resends ?? 0) + 1 : (prev?.resends ?? 0),
      ...patch,
    };
  };
  /**
   * The server's reply, read safely like every other answer (submissionView:
   * https-only links, known states, lists always present). A quiz review sent
   * while this phone still counts an attempt left is not kept. Null when the
   * reply is not a hand-in: the guess stays and the reload brings the truth.
   */
  const fromServer = (raw: unknown): Submission | null => {
    const s = submissionView(raw);
    if (!s) return null;
    if (a.kind === "quiz" && s.quiz?.review && mayChange({ ...a, submission: s }, Date.now())) return { ...s, quiz: { ...s.quiz, review: null } };
    return s;
  };
  const done = (raw: unknown, guess: Submission | null = null, words = "Sent") => {
    const s = fromServer(raw) ?? guess;
    if (s) setSubmission(s);
    setEditing(false);
    setTried(false);
    haptic.success();
    flashSent();
    AccessibilityInfo.announceForAccessibility?.(words);
    refresh();
  };
  /** Status first, then the server: success replaces it, a failure puts the old one back and says why. */
  const run = async (guess: Submission | null, call: () => Promise<unknown>) => {
    const before = a.submission ?? null;
    setBusy(true);
    setError(null);
    setPatient(null);
    if (guess) setSubmission(guess);
    try {
      done(await call(), guess);
    } catch (e) {
      if (guess) setSubmission(before);
      haptic.warn();
      const found = patientOf(e);
      if (found) setPatient(found);
      else setError(reasonOf(e));
    } finally {
      setBusy(false);
    }
  };
  const isOldServer = (e: unknown) => e instanceof ApiFailure && (e.status === 404 || e.status === 405) && e.code !== "network";

  const sendLink = () => {
    setTried(true);
    const r = checkPostLink(link, linkKind);
    if (!r.ok) {
      haptic.warn();
      return setError(r.message);
    }
    setLink(r.url);
    void run(optimistic({ text: r.url, linkUrl: r.url, linkHandle: r.handle }), async () => {
      try {
        return (await api.post<{ submission?: unknown }>(`/assignments/${id}/link`, { link: r.url }))?.submission;
      } catch (e) {
        // A server from before the link route: its text route takes the link the same way.
        if (isOldServer(e)) return (await api.post<{ submission?: unknown }>(`/assignments/${id}/text`, { text: r.url }))?.submission;
        throw e;
      }
    });
  };
  const sendText = (falseAlarm = false) => {
    setTried(true);
    const t = text.trim();
    if (!t) {
      haptic.warn();
      return setError("Write your answer first.");
    }
    const problem = wordProblem(t, a);
    if (problem) {
      haptic.warn();
      return setError(problem);
    }
    void run(optimistic({ text: t }), async () => {
      const r = (await api.post<{ submission?: unknown }>(`/assignments/${id}/text`, { text: t, ...(falseAlarm ? { falseAlarm: true } : {}) }))?.submission;
      draft.clear();
      return r;
    });
  };
  const sendQuiz = () => {
    setTried(true);
    if (picks.some((p) => p === null)) {
      haptic.warn();
      return setError("Answer every question first.");
    }
    // Marks come from the server only, so the status waits for its answer; the button is busy at once.
    void run(null, async () => {
      const r = await api.post<Partial<SubmitQuizResult> | null>(`/assignments/${id}/quiz`, { answers: picks });
      return r?.submission;
    });
  };
  const send = mode === "link" ? sendLink : mode === "text" ? () => sendText() : sendQuiz;
  const label = mode === "quiz" ? "Send answers" : state === "redo" ? "Send again" : editing ? (mode === "link" ? "Send new link" : "Send the change") : "Send";
  const footerOn = (open && mode !== "file") || sent;
  const inFooter = useFooterAction(footerOn ? { label, busy, done: sent, doneLabel: "Sent", needsServer: true, onPress: send, testID: "task-send" } : null);
  const fileDone = (s: Submission | null) => done(s);

  const due = dueText(a.dueAt, now);
  const pill = statusPill(a, now);
  const changeLabel = a.kind === "quiz" ? "Try again" : mode === "link" ? "Change link" : mode === "file" ? "Send new files" : "Change it";
  const startChange = () => {
    setError(null);
    setTried(false);
    if (a.kind === "quiz") setPicks((a.quiz ?? []).map(() => null));
    setEditing(true);
  };
  const sendPart = (() => {
    if (mode === "link")
      return (
        <View style={{ gap: space[2] }}>
          <Field
            label={a.kind === "linkedin" ? "Paste your LinkedIn post link" : "Paste your post link"}
            value={link}
            onChangeText={(v) => {
              setLink(v);
              setError(null);
            }}
            onBlur={() => setTried(!!link.trim())}
            placeholder={a.kind === "linkedin" ? "https://www.linkedin.com/posts/..." : "https://"}
            keyboardType="url"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={2000}
            error={error ?? (tried && check && !check.ok ? check.message : null)}
            hint={check?.ok ? "Ready to send." : undefined}
            testID="task-link-field"
          />
          {clipboard() ? (
            <Button
              kind="quiet"
              small
              full={false}
              label="Paste"
              icon={<ClipboardPaste size={16} color={c.ink} />}
              onPress={() =>
                void readClipboard().then((v) => {
                  if (!v.trim()) return toast.show("Nothing to paste. Copy the link to your post first.");
                  haptic.select();
                  setLink(v.trim());
                  setError(null);
                  setTried(true);
                })
              }
              testID="task-paste"
            />
          ) : null}
        </View>
      );
    if (mode === "text")
      return (
        <View style={{ gap: space[1] }}>
          <Field
            label="Your answer"
            value={text}
            onChangeText={(v) => {
              setText(v);
              setError(null);
              setPatient(null);
            }}
            area
            maxLength={50000}
            error={error}
            testID="task-text"
          />
          <T v="small" tone={a.maxWords && words > a.maxWords ? "danger" : "muted"} num accessibilityLiveRegion="polite" testID="task-word-count">
            {wordLine(words, a.minWords, a.maxWords)}
          </T>
          {patient ? <DetailsFound found={patient} busy={busy} onFalseAlarm={() => sendText(true)} testID="task-patient" /> : null}
        </View>
      );
    if (mode === "quiz")
      return (
        <View style={{ gap: space[5] }} testID="task-quiz">
          {(a.quiz ?? []).map((q, i) => (
            <View key={q.id} style={{ gap: space[2] }} accessibilityRole="radiogroup" accessibilityLabel={q.q}>
              <T v="bodyStrong">{`${i + 1}. ${q.q}`}</T>
              {optionOrder(q.options, quizSitting(a), q.id).map((j, at) => (
                <OptionRow
                  key={j}
                  index={at}
                  text={q.options[j]!}
                  disabled={busy}
                  state={picks[i] === j ? "picked" : "idle"}
                  testID={`task-quiz-${i}-${j}`}
                  onPress={() => {
                    setError(null);
                    setPicks((p) => p.map((x, k) => (k === i ? j : x)));
                  }}
                />
              ))}
            </View>
          ))}
          {!a.quiz?.length ? <T tone="muted">This quiz is not ready yet.</T> : null}
          {error ? (
            <T v="small" tone="danger" accessibilityLiveRegion="polite" testID="task-error">
              {error}
            </T>
          ) : null}
        </View>
      );
    return lecture.assignment?.submissionType === "audio" ? <RecordingHandIn a={a} onDone={fileDone} /> : <FileHandIn a={a} onDone={fileDone} />;
  })();

  return (
    <View style={{ gap: space[4] }} testID="task">
      {bare ? null : (
        <View style={{ gap: space[1] }}>
          <T v="h2">{a.title}</T>
        </View>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: space[2] }}>
        <StatusPill info={pill} testID="task-pill" />
        {due && (state === "not_done" || state === "redo") ? (
          <T v="small" tone="muted" num testID="task-due">
            {due}
          </T>
        ) : null}
      </View>
      <Swap k={state} style={{ gap: space[4] }}>
        <TaskStatus a={a} now={now} changeLabel={changeLabel} onChange={allowed && !open && state !== "not_done" && state !== "redo" ? startChange : undefined} />
      </Swap>
      {state === "accepted" || state === "returned" ? <QuizReview a={a} now={now} /> : null}
      <TaskInfo a={a} />
      {open ? (
        <Enter>
          <View style={{ gap: space[3] }}>
            {modes.length > 1 ? <Chips label="How to send it" options={modes.map((m) => ({ id: m, name: PART_NAMES[m as TaskPartName] }))} value={mode} onChange={(m) => (setMode(m), setError(null))} /> : null}
            {sendPart}
            {busy && mode !== "file" ? <Wait after={dur.waitHint} label={mode === "quiz" ? "Marking your answers" : "Sending"} late={mode === "quiz" ? false : undefined} /> : null}
            {editing && !busy ? <Button kind="text" label={mode === "link" ? "Keep the sent link" : "Keep what you sent"} onPress={() => (setEditing(false), setError(null))} testID="task-keep" /> : null}
            {inFooter || mode === "file" ? null : <Button label={label} busy={busy} done={sent} doneLabel="Sent" needsServer onPress={send} testID="task-send" />}
          </View>
        </Enter>
      ) : null}
    </View>
  );
}
