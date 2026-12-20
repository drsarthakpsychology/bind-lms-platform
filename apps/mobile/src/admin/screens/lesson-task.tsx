/**
 * The lecture task editor and the "Default task", on the phone: the
 * website's "Task for students" block (kind, instructions, quiz questions
 * with the right answer and why, due time, late, must do, the lock, and the
 * extra settings) and its "Default task" panel. Saves go through the
 * website's own actions, so students see the same task either way.
 *
 * No confirm steps: a save can be undone (the screen's Undo line), and
 * unsaved edits are kept on the phone per lecture, so a sheet closed by
 * accident loses nothing. A View Admin never sees the editor.
 */
import { Plus, Trash2, X } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";

import { Button, Field, Sheet, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { layout, space, useTheme } from "@/theme";
import { useAdminAction } from "../api";
import type { LessonTaskEditor, LessonTaskKind, LessonTaskQuestion, LessonTaskSetup, TaskDefaultSetup } from "../contract";
import { DateField } from "../date-field";
import { Check, Notice, OptionRow, SmallButton } from "../kit";
import {
  DB_STEP_LINE,
  DEFAULT_DRAFT_KEY,
  KIND_LOCKED,
  MAX_OPTIONS,
  MAX_PROMPTS,
  MAX_QUESTIONS,
  MIN_OPTIONS,
  PART_LABELS,
  RESUBMIT_LABELS,
  RESUBMIT_RULES,
  TASK_CHOICES,
  TASK_PARTS,
  addOption,
  blankQuestion,
  defaultProblem,
  defaultSummary,
  dueFrom,
  dueLine,
  drafts,
  fromIst,
  istParts,
  numberFrom,
  pickDefaultKind,
  pickKind,
  removeOption,
  sameSetup,
  takesWords,
  taskCalls,
  taskProblem,
  togglePart,
  useLessonTask,
  useTaskDefault,
} from "../task-editor";
import { ControlSwitch } from "../ui";
import { prefs } from "@/lib/storage";

/** A change that was saved, with the way back (the courses screen shows it). */
export type TaskUndo = { line: string; undo: () => Promise<unknown> };

const numText = (n: number | null) => (n === null ? "" : String(n));

/* ------------------------------------------------------------- the quiz */

function RightMark({ on, n, k, onPress }: { on: boolean; n: number; k: number; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on, selected: on }}
      accessibilityLabel={`Option ${k + 1} is the right answer for question ${n}`}
      hitSlop={6}
      onPress={() => {
        haptic.select();
        onPress();
      }}
      testID={`quiz-right-${n}-${k + 1}`}
      style={{ width: layout.target, height: layout.target, alignItems: "center", justifyContent: "center" }}
    >
      <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: on ? 7 : 1.5, borderColor: on ? c.link : c.cardLine }} />
    </Pressable>
  );
}

function QuestionCard({ q, n, onChange, onRemove }: { q: LessonTaskQuestion; n: number; onChange: (next: LessonTaskQuestion) => void; onRemove: () => void }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[3], borderWidth: 1.5, borderColor: c.cardLine, borderRadius: layout.radius, padding: space[3] }} testID={`quiz-q-${n}`}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
        <T v="bodyStrong" style={{ flex: 1 }}>{`Question ${n}`}</T>
        <SmallButton label={`Remove question ${n}`} icon={<Trash2 size={16} color={c.ink} />} onPress={onRemove} testID={`quiz-remove-${n}`} />
      </View>
      <Field label="Question" value={q.q} onChangeText={(t) => onChange({ ...q, q: t })} area maxLength={1000} placeholder="Write the question" testID={`quiz-text-${n}`} />
      <View accessibilityRole="radiogroup" accessibilityLabel={`Options for question ${n}. Pick the right one.`} style={{ gap: space[2] }}>
        {q.options.map((opt, k) => (
          <View key={k} style={{ flexDirection: "row", alignItems: "flex-end", gap: space[1] }}>
            <RightMark on={q.answer === k} n={n} k={k} onPress={() => onChange({ ...q, answer: k })} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Field label={`Option ${k + 1}`} value={opt} onChangeText={(t) => onChange({ ...q, options: q.options.map((o, m) => (m === k ? t : o)) })} maxLength={500} testID={`quiz-opt-${n}-${k + 1}`} />
            </View>
            {q.options.length > MIN_OPTIONS ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove option ${k + 1}`} hitSlop={6} onPress={() => onChange(removeOption(q, k))} testID={`quiz-opt-remove-${n}-${k + 1}`} style={{ width: layout.target, height: layout.target, alignItems: "center", justifyContent: "center" }}>
                <X size={18} color={c.ink} />
              </Pressable>
            ) : null}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[2] }}>
        {q.options.length < MAX_OPTIONS ? <SmallButton label="Add an option" icon={<Plus size={16} color={c.ink} />} onPress={() => onChange(addOption(q))} testID={`quiz-opt-add-${n}`} /> : null}
        <T v="small" tone={q.answer === null ? "danger" : "muted"}>{q.answer === null ? "Tick the right option." : `Right answer: option ${q.answer + 1}.`}</T>
      </View>
      <Field label="Why it is right (optional, shown after the quiz)" value={q.why} onChangeText={(t) => onChange({ ...q, why: t })} area maxLength={2000} testID={`quiz-why-${n}`} />
    </View>
  );
}

export function QuizEditor({ value, onChange }: { value: LessonTaskQuestion[]; onChange: (next: LessonTaskQuestion[]) => void }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[3] }} testID="quiz-editor">
      <T v="bodyStrong">Quiz questions</T>
      {!value.length ? <T v="small" tone="muted">Add the first question.</T> : null}
      {value.map((q, i) => (
        <QuestionCard key={q.id} q={q} n={i + 1} onChange={(next) => onChange(value.map((x, j) => (j === i ? next : x)))} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
      ))}
      {value.length < MAX_QUESTIONS ? <SmallButton label="Add a question" icon={<Plus size={16} color={c.ink} />} onPress={() => onChange([...value, blankQuestion()])} testID="quiz-add" /> : null}
    </View>
  );
}

/* -------------------------------------------------------------- the due */

function DueSetting({ v, set, live, lectureOpen }: { v: LessonTaskSetup; set: (p: Partial<LessonTaskSetup>) => void; live: boolean; lectureOpen: boolean }) {
  const parts = istParts(v.dueAt);
  const [time, setTime] = React.useState(parts.time || "23:59");
  const [timeError, setTimeError] = React.useState<string | null>(null);
  // A due time set from outside (Move the date, a kept draft) shows its own time.
  const [seen, setSeen] = React.useState(v.dueAt);
  if (v.dueAt !== seen) {
    setSeen(v.dueAt);
    if (parts.time && fromIst(parts.day, time) !== v.dueAt) setTime(parts.time);
  }
  const shownTime = time;
  const setAt = (day: string, t: string) => {
    if (!day) return set({ dueAt: null });
    const at = fromIst(day, t);
    if (!at) return setTimeError("Write the time like 17:30.");
    setTimeError(null);
    set({ dueAt: at });
  };
  return (
    <View style={{ gap: space[2] }} testID="task-due">
      {v.dueMoved ? (
        <>
          <DateField label="Due day (India time)" value={parts.day} onChange={(d) => setAt(d, shownTime)} optional="No due time" testID="task-due-day" />
          {parts.day ? (
            <Field
              label="Due time (India time, 24 hour)"
              value={shownTime}
              onChangeText={(t) => {
                setTime(t);
                if (fromIst(parts.day, t)) setAt(parts.day, t);
              }}
              onBlur={() => setAt(parts.day, time)}
              error={timeError}
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              testID="task-due-time"
            />
          ) : null}
          {!live ? <Button kind="text" label="Use hours instead" onPress={() => set({ dueMoved: false, dueAt: null })} testID="task-due-hours-mode" /> : null}
        </>
      ) : (
        <>
          <Field label="Hours after students can watch it" value={numText(v.dueHours)} onChangeText={(t) => set({ dueHours: numberFrom(t) })} keyboardType="number-pad" placeholder="No due time" maxLength={4} testID="task-due-hours" />
          <Button kind="text" label="Move the date" onPress={() => set({ dueMoved: true, dueAt: dueFrom(Date.now(), v.dueHours) })} testID="task-due-move" />
        </>
      )}
      <T v="small" tone="muted" accessibilityLiveRegion="polite" testID="task-due-line">
        {dueLine(v, lectureOpen)}
      </T>
    </View>
  );
}

/* ------------------------------------------------------------ the block */

export function TaskBlock({ v, onChange, e }: { v: LessonTaskSetup; onChange: (next: LessonTaskSetup) => void; e: Pick<LessonTaskEditor, "live" | "exists" | "hasHandIns" | "needsDbStep" | "lectureOpen"> }) {
  const [more, setMore] = React.useState(false);
  const set = (p: Partial<LessonTaskSetup>) => onChange({ ...v, ...p });
  const choice: LessonTaskKind | "none" = v.on ? v.kind : "none";
  const locked = e.hasHandIns ? v.kind : null;
  const choices = TASK_CHOICES.filter((o) => !locked || o.value === "none" || o.value === locked);
  return (
    <View style={{ gap: space[4] }}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Task kind">
        {choices.map((o) => (
          <OptionRow key={o.value} label={o.label} meta={o.hint} on={choice === o.value} onPress={() => onChange(pickKind(v, o.value))} testID={`task-kind-${o.value}`} />
        ))}
      </View>
      {locked ? <T v="small" tone="muted">{KIND_LOCKED}</T> : null}
      {!v.on ? (
        <T v="small" tone="muted" testID="task-off-line">{e.exists ? "Saving hides the task from students. Work already sent is kept." : "No task for this lecture."}</T>
      ) : (
        <>
          {v.kind === "custom" ? (
            <View style={{ gap: space[1] }} accessibilityLabel="Students can send">
              <T v="bodyStrong">Students can send</T>
              {TASK_PARTS.map((p) => (
                <View key={p} style={{ flexDirection: "row", alignItems: "center" }}>
                  <Check on={v.parts.includes(p)} onPress={() => (locked ? undefined : set({ parts: togglePart(v.parts, p) }))} label={PART_LABELS[p]} testID={`task-part-${p}`} />
                  <T>{PART_LABELS[p]}</T>
                </View>
              ))}
              {!v.parts.length ? <T v="small" tone="danger">Tick at least one.</T> : null}
            </View>
          ) : null}
          <Field label="Instructions" value={v.instructions} onChangeText={(t) => set({ instructions: t })} area maxLength={4000} testID="task-instructions" />
          {v.kind === "quiz" ? <QuizEditor value={v.quiz} onChange={(quiz) => set({ quiz })} /> : null}
          <DueSetting v={v} set={set} live={e.live} lectureOpen={e.lectureOpen} />
          <View>
            <ControlSwitch title="Allow late" meta="Late work is marked Sent late." value={v.allowLate} onChange={(allowLate) => set({ allowLate })} testID="task-late" />
            <ControlSwitch title="Must do" meta="Reminders go only for must-do tasks." value={v.required} onChange={(required) => set({ required })} testID="task-required" />
            <ControlSwitch title="Lock Mark as watched until it is sent" value={v.lockWatched} onChange={(lockWatched) => set({ lockWatched })} testID="task-lock" />
          </View>
          <Button kind="quiet" label={more ? "Fewer settings" : "More settings: objectives, prompts, marks"} onPress={() => setMore((x) => !x)} testID="task-more" />
          {more ? (
            <View style={{ gap: space[4] }} testID="task-more-settings">
              <Field label="What students should learn" value={v.objectives} onChangeText={(t) => set({ objectives: t })} area maxLength={4000} testID="task-objectives" />
              <View style={{ gap: space[2] }}>
                <T v="bodyStrong">Suggested prompts</T>
                {v.prompts.map((p, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "flex-end", gap: space[1] }}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Field label={`Prompt ${i + 1}`} value={p} onChangeText={(t) => set({ prompts: v.prompts.map((x, j) => (j === i ? t : x)) })} maxLength={500} testID={`task-prompt-${i + 1}`} />
                    </View>
                    <Pressable accessibilityRole="button" accessibilityLabel={`Remove prompt ${i + 1}`} hitSlop={6} onPress={() => set({ prompts: v.prompts.filter((_, j) => j !== i) })} style={{ width: layout.target, height: layout.target, alignItems: "center", justifyContent: "center" }}>
                      <RemoveIcon />
                    </Pressable>
                  </View>
                ))}
                {v.prompts.length < MAX_PROMPTS ? <Button kind="text" label="Add a prompt" onPress={() => set({ prompts: [...v.prompts, ""] })} testID="task-prompt-add" /> : null}
              </View>
              <Field label="Guidelines" value={v.guidelines} onChangeText={(t) => set({ guidelines: t })} area maxLength={4000} testID="task-guidelines" />
              {takesWords(v.kind, v.parts) ? (
                <View style={{ flexDirection: "row", gap: space[3] }}>
                  <View style={{ flex: 1 }}>
                    <Field label="Fewest words" value={numText(v.minWords)} onChangeText={(t) => set({ minWords: numberFrom(t) })} keyboardType="number-pad" maxLength={6} testID="task-min-words" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Field label="Most words" value={numText(v.maxWords)} onChangeText={(t) => set({ maxWords: numberFrom(t) })} keyboardType="number-pad" maxLength={6} testID="task-max-words" />
                  </View>
                </View>
              ) : null}
              <Field label="How it is marked" value={v.rubric} onChangeText={(t) => set({ rubric: t })} area maxLength={4000} testID="task-rubric" />
              <Field label="Marks out of" hint="Leave empty for no marks." value={numText(v.maxMarks)} onChangeText={(t) => set({ maxMarks: numberFrom(t) })} keyboardType="number-pad" maxLength={4} testID="task-marks" />
              <View accessibilityRole="radiogroup" accessibilityLabel="Changing a sent task">
                <T v="bodyStrong">Changing a sent task</T>
                {RESUBMIT_RULES.map((r) => (
                  <OptionRow key={r} label={RESUBMIT_LABELS[r]} on={v.resubmit === r} onPress={() => set({ resubmit: r })} testID={`task-resubmit-${r}`} />
                ))}
                <T v="small" tone="muted">Asking a student to do it again always lets them send once more.</T>
              </View>
            </View>
          ) : null}
          {e.needsDbStep ? <Notice tone="warn">{DB_STEP_LINE}</Notice> : null}
        </>
      )}
    </View>
  );
}

function RemoveIcon() {
  const c = useTheme();
  return <X size={18} color={c.ink} />;
}

/* ------------------------------------------------------- the task sheet */

/**
 * Edit one lecture's task. Opens on the server's task (or the unsaved edits
 * kept on this phone). Save closes it and offers Undo; Close keeps the edits.
 */
export function TaskEditorSheet({ lessonId, lessonTitle, open, onClose, onSaved, onNotice }: { lessonId: string; lessonTitle: string; open: boolean; onClose: () => void; onSaved: (u: TaskUndo) => void; onNotice: (line: string) => void }) {
  const q = useLessonTask(lessonId, open);
  const { run, busy } = useAdminAction();
  const data = q.data && q.data !== "missing" ? q.data : null;
  const [setup, setSetup] = React.useState<LessonTaskSetup | null>(null);
  const [base, setBase] = React.useState<LessonTaskSetup | null>(null);
  const [restored, setRestored] = React.useState<"none" | "same" | "changed">("none");
  const [error, setError] = React.useState<string | null>(null);
  const [forKey, setForKey] = React.useState<string | null>(null);
  // Start once per opening, from the server's task (state adjusted while rendering).
  const key = open && data ? `${lessonId}` : null;
  if (key !== forKey) {
    setForKey(key);
    if (key && data) {
      setSetup(data.setup);
      setBase(data.setup);
      setRestored("none");
      setError(null);
    }
  }
  // Then the edits kept on this phone, when there are any.
  React.useEffect(() => {
    if (!key || !data) return;
    let gone = false;
    void drafts.read(lessonId).then((d) => {
      if (gone || !d || sameSetup(d.setup, data.setup)) return;
      setSetup(d.setup);
      setRestored(sameSetup(d.base, data.setup) ? "same" : "changed");
    });
    return () => {
      gone = true;
    };
    // Read once per opening; `data` refreshing in the background must not replace edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, lessonId]);
  // Every edit is kept on the phone (a moment after typing stops).
  React.useEffect(() => {
    if (!setup || !base) return;
    const t = setTimeout(() => void drafts.write(lessonId, { base, setup, at: Date.now() }), 400);
    return () => clearTimeout(t);
  }, [setup, base, lessonId]);

  if (!open) return <Sheet open={false} onClose={onClose} />;
  const dirty = Boolean(setup && base && !sameSetup(setup, base));
  const save = async () => {
    if (!setup || !base || !data) return;
    const p = taskProblem(setup);
    if (p) return setError(p);
    setError(null);
    const before = base;
    const r = await run("course", () => taskCalls.save(lessonId, setup), { tag: "task-save" });
    if (!r) return;
    await drafts.clear(lessonId);
    const line = !setup.on ? `Task hidden on ${lessonTitle}` : r.wentLive ? `Task shown on ${lessonTitle}` : `Task saved on ${lessonTitle}`;
    onSaved({ line, undo: () => taskCalls.save(lessonId, before) });
    if (r.notice) onNotice(r.notice);
    onClose();
  };
  const startAgain = async () => {
    if (!data) return;
    await drafts.clear(lessonId);
    setSetup(data.setup);
    setBase(data.setup);
    setRestored("none");
    setError(null);
  };
  return (
    <Sheet open onClose={onClose} title={`Task for ${lessonTitle}`} testID="task-sheet">
      <View style={{ gap: space[4] }}>
        {q.isLoading ? <T tone="muted">Opening the task…</T> : null}
        {q.isError ? (
          <Notice tone="warn" action={<Button kind="text" label="Try again" onPress={() => void q.refetch()} />} testID="task-load-error">
            Could not open the task. Check your internet and try again.
          </Notice>
        ) : null}
        {q.data === "missing" ? <Notice testID="task-missing">Editing tasks needs the newest website. Try again after it updates.</Notice> : null}
        {restored !== "none" ? (
          <Notice action={<Button kind="text" label="Start again" onPress={() => void startAgain()} testID="task-draft-discard" />} testID="task-draft">
            {restored === "changed" ? "Your unsaved edits are back. The task was changed somewhere else since, so check it before saving." : "Your unsaved edits are back."}
          </Notice>
        ) : null}
        {setup && data ? <TaskBlock v={setup} onChange={setSetup} e={data} /> : null}
        {error ? <Notice tone="warn" testID="task-error">{error}</Notice> : null}
        {setup && data ? (
          <>
            <Button label={dirty ? "Save task" : "No changes"} disabled={!dirty} busy={busy === "task-save"} onPress={() => save()} testID="task-save" />
            {dirty ? <T v="small" tone="muted" center>Not saved yet. Your edits stay on this phone.</T> : null}
          </>
        ) : null}
        <Button kind="text" full label="Close" onPress={onClose} testID="task-close" />
      </View>
    </Sheet>
  );
}

/* ---------------------------------------------------- the default task */

const DEFAULT_CHOICES = TASK_CHOICES.filter((o): o is { value: TaskDefaultSetup["kind"] | "none"; label: string; hint: string } => o.value !== "quiz");

/**
 * "Default task": what every new lecture's task starts with. Lectures
 * already uploaded keep theirs. A View Admin reads it only.
 */
export function DefaultTaskSheet({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (u: TaskUndo) => void }) {
  const q = useTaskDefault();
  const { run, busy } = useAdminAction();
  const data = q.data ?? null;
  const [d, setD] = React.useState<TaskDefaultSetup | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [forKey, setForKey] = React.useState<boolean>(false);
  const key = open && !!data;
  if (key !== forKey) {
    setForKey(key);
    if (key && data) {
      setD(data.value);
      setError(null);
    }
  }
  // Unsaved choices are kept on the phone too.
  React.useEffect(() => {
    if (!key || !data) return;
    let gone = false;
    void prefs
      .get(DEFAULT_DRAFT_KEY)
      .then((raw) => {
        if (gone || !raw) return;
        const saved = JSON.parse(raw) as { base?: unknown; value?: TaskDefaultSetup };
        if (saved.value && sameSetup(saved.base, data.value) && !sameSetup(saved.value, data.value)) setD(saved.value);
      })
      .catch(() => undefined);
    return () => {
      gone = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  React.useEffect(() => {
    if (!d || !data) return;
    const t = setTimeout(() => {
      const p = sameSetup(d, data.value) ? prefs.remove(DEFAULT_DRAFT_KEY) : prefs.set(DEFAULT_DRAFT_KEY, JSON.stringify({ base: data.value, value: d }));
      void p.catch(() => undefined);
    }, 400);
    return () => clearTimeout(t);
  }, [d, data]);

  if (!open) return <Sheet open={false} onClose={onClose} />;
  const canWrite = Boolean(data?.canWrite);
  const dirty = Boolean(d && data && !sameSetup(d, data.value));
  const set = (p: Partial<TaskDefaultSetup>) => setD((x) => (x ? { ...x, ...p } : x));
  const save = async () => {
    if (!d || !data) return;
    const p = defaultProblem(d);
    if (p) return setError(p);
    setError(null);
    const before = data.value;
    const r = await run("course", () => taskCalls.saveDefault(d), { tag: "task-default-save" });
    if (!r) return;
    await prefs.remove(DEFAULT_DRAFT_KEY).catch(() => undefined);
    onSaved({ line: defaultSummary(r.value), undo: () => taskCalls.saveDefault(before) });
    onClose();
  };
  const choice = d ? (d.on ? d.kind : "none") : "none";
  return (
    <Sheet open onClose={onClose} title="Default task" testID="task-default-sheet">
      <View style={{ gap: space[4] }}>
        <T v="small" tone="muted">New lectures start with this. Lectures already uploaded do not change.</T>
        {q.isError ? <Notice tone="warn" action={<Button kind="text" label="Try again" onPress={() => void q.refetch()} />}>Could not open the default task. Try again.</Notice> : null}
        {d && !canWrite ? <T testID="task-default-read">{defaultSummary(d)}</T> : null}
        {d && canWrite ? (
          <>
            <View accessibilityRole="radiogroup" accessibilityLabel="Default task kind">
              {DEFAULT_CHOICES.map((o) => (
                <OptionRow key={o.value} label={o.label} on={choice === o.value} onPress={() => setD(pickDefaultKind(d, o.value))} testID={`task-default-kind-${o.value}`} />
              ))}
            </View>
            {d.on ? (
              <>
                {d.kind === "custom" ? (
                  <View style={{ gap: space[1] }}>
                    <T v="bodyStrong">Students can send</T>
                    {TASK_PARTS.map((p) => (
                      <View key={p} style={{ flexDirection: "row", alignItems: "center" }}>
                        <Check on={d.parts.includes(p)} onPress={() => set({ parts: togglePart(d.parts, p) })} label={PART_LABELS[p]} testID={`task-default-part-${p}`} />
                        <T>{PART_LABELS[p]}</T>
                      </View>
                    ))}
                  </View>
                ) : null}
                <Field label="Instructions" value={d.instructions} onChangeText={(t) => set({ instructions: t })} area maxLength={4000} testID="task-default-instructions" />
                <Field label="Hours after students can watch it" value={numText(d.dueHours)} onChangeText={(t) => set({ dueHours: numberFrom(t) })} keyboardType="number-pad" placeholder="No due time" maxLength={4} testID="task-default-hours" />
                <View>
                  <ControlSwitch title="Allow late" value={d.allowLate} onChange={(allowLate) => set({ allowLate })} testID="task-default-late" />
                  <ControlSwitch title="Must do" value={d.required} onChange={(required) => set({ required })} testID="task-default-required" />
                  <ControlSwitch title="Lock Mark as watched until it is sent" value={d.lockWatched} onChange={(lockWatched) => set({ lockWatched })} testID="task-default-lock" />
                </View>
              </>
            ) : null}
            {error ? <Notice tone="warn" testID="task-default-error">{error}</Notice> : null}
            <Button label={dirty ? "Save default" : "No changes"} disabled={!dirty} busy={busy === "task-default-save"} onPress={() => save()} testID="task-default-save" />
            {dirty ? <T v="small" tone="muted" center>Not saved yet. Your choices stay on this phone.</T> : <T v="small" tone="muted" center>{defaultSummary(d)}</T>}
          </>
        ) : null}
        <Button kind="text" full label="Close" onPress={onClose} testID="task-default-close" />
      </View>
    </Sheet>
  );
}
