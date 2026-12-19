"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { CUSTOM_PARTS, DEFAULT_TASK_INSTRUCTIONS, RESUBMIT_RULES, TASK_KIND_LABELS, dueFrom, type CustomPart, type ResubmitRule, type TaskKind } from "@/lib/course/task";
import { DB_STEP_LINE, KIND_LOCKED, formatDueIST, fromIstInput, istInputValue, takesWords, type TaskSetup } from "@/lib/course/task-default";
import { cn } from "@/lib/utils";
import { QuizEditor, blankQuestion } from "./quiz-editor";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

/** The seven choices, in the owner's order. "none" is No task (the task is off). */
export const TASK_CHOICES: { value: TaskKind | "none"; label: string; hint: string }[] = [
  { value: "none", label: "No task", hint: "Students only watch." },
  { value: "linkedin", label: TASK_KIND_LABELS.linkedin, hint: "They paste the link to their post." },
  { value: "text", label: TASK_KIND_LABELS.text, hint: "They write it here." },
  { value: "quiz", label: TASK_KIND_LABELS.quiz, hint: "Marked for them when they send it." },
  { value: "file", label: TASK_KIND_LABELS.file, hint: "They upload a PDF or Word file." },
  { value: "link", label: TASK_KIND_LABELS.link, hint: "They paste any public link." },
  { value: "custom", label: TASK_KIND_LABELS.custom, hint: "You choose what they can send." },
];

const PART_LABELS: Record<CustomPart, string> = { text: "Written answer", link: "A link", file: "A file" };
const RESUBMIT_LABELS: Record<ResubmitRule, string> = {
  until_accepted: "Can change it until it is accepted",
  once: "Can change it once",
  never: "Cannot change it after sending",
};

// A clock that ticks once a minute in the browser and is empty on the server,
// so the due preview never differs between the two renders.
const minuteNow = () => Math.floor(Date.now() / 60000) * 60000;
function subscribeMinute(cb: () => void) {
  const t = setInterval(cb, 30000);
  return () => clearInterval(t);
}
function useMinuteNow(): number | null {
  return React.useSyncExternalStore(subscribeMinute, minuteNow, () => null);
}

const numOrNull = (v: string): number | null => {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/**
 * "Task for students": one block in the upload form and the edit form.
 * Controlled: the parent holds the TaskSetup and sends it on save.
 */
export function TaskBlock({
  value,
  onChange,
  idBase,
  live = false,
  exists = false,
  lockedKind = null,
  needsDbStep = false,
  lectureOpen = null,
}: {
  value: TaskSetup;
  onChange: (next: TaskSetup) => void;
  idBase: string;
  /** Students can see this task now (edit form). */
  live?: boolean;
  /** A task row exists (it may be hidden). */
  exists?: boolean;
  /** Set when students have already sent work: the kind can't change. */
  lockedKind?: TaskKind | null;
  /** The extra settings wait for the database step: say so once. */
  needsDbStep?: boolean;
  /**
   * Students can open the lecture now: true (edit, unlocked), false (edit,
   * still locked or hidden), null (upload form: not known yet). The due
   * clock starts when they can watch it.
   */
  lectureOpen?: boolean | null;
}) {
  const v = value;
  const set = (patch: Partial<TaskSetup>) => onChange({ ...v, ...patch });
  const now = useMinuteNow();
  const choice: TaskKind | "none" = v.on ? v.kind : "none";

  function pick(next: TaskKind | "none") {
    if (next === "none") return set({ on: false });
    const keepWords = v.instructions.trim() && v.instructions !== DEFAULT_TASK_INSTRUCTIONS[v.kind];
    set({
      on: true,
      kind: next,
      instructions: keepWords ? v.instructions : DEFAULT_TASK_INSTRUCTIONS[next],
      parts: next === "custom" && !v.parts.length ? ["text"] : v.parts,
      quiz: next === "quiz" && !v.quiz.length ? [blankQuestion()] : v.quiz,
    });
  }

  const clockNow = now === null ? null : dueFrom(now, v.dueHours);
  const previewDue = v.dueMoved ? v.dueAt : lectureOpen === true ? clockNow : null;
  const id = (s: string) => `${idBase}-${s}`;
  const words = takesWords(v.kind, v.parts);

  return (
    <fieldset className="min-w-0 space-y-4 rounded-md border-2 border-foreground bg-card p-3 sm:p-4">
      <legend className="px-1 text-body-strong">Task for students</legend>

      <div role="radiogroup" aria-label="Task kind" className="grid gap-2 sm:grid-cols-2">
        {TASK_CHOICES.map((o) => {
          const on = choice === o.value;
          const disabled = Boolean(lockedKind) && o.value !== "none" && o.value !== lockedKind;
          return (
            <label
              key={o.value}
              className={cn(
                "flex min-h-14 items-start gap-2.5 rounded-md border-2 px-3 py-2.5 transition-colors duration-fast",
                on ? "border-foreground bg-[color-mix(in_oklab,var(--link)_9%,transparent)]" : "border-foreground/25 bg-background",
                disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-foreground",
              )}
            >
              <input
                type="radio"
                name={id("kind")}
                value={o.value}
                checked={on}
                disabled={disabled}
                onChange={() => pick(o.value)}
                className="mt-1 size-4 shrink-0 accent-[#111111]"
              />
              <span className="min-w-0">
                <span className="block text-sm font-bold break-words">{o.label}</span>
                <span className={cn("block text-caption", on ? "" : "text-muted-foreground")}>{o.hint}</span>
              </span>
            </label>
          );
        })}
      </div>
      {lockedKind ? <p className="text-caption font-semibold text-muted-foreground">{KIND_LOCKED}</p> : null}

      {!v.on ? (
        <p className="text-caption text-muted-foreground">{exists ? "Saving hides the task from students. Work already sent is kept." : "No task for this lecture."}</p>
      ) : (
        <div className="min-w-0 space-y-4">
          {v.kind === "custom" ? (
            <fieldset className="min-w-0">
              <legend className="text-small font-medium">Students can send</legend>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                {CUSTOM_PARTS.map((p) => (
                  <label key={p} className="flex min-h-6 cursor-pointer items-center gap-1.5 text-small">
                    <input
                      type="checkbox"
                      checked={v.parts.includes(p)}
                      disabled={Boolean(lockedKind)}
                      onChange={() => set({ parts: v.parts.includes(p) ? v.parts.filter((x) => x !== p) : [...v.parts, p] })}
                      className="size-4 accent-[#111111]"
                    />
                    {PART_LABELS[p]}
                  </label>
                ))}
              </div>
              {!v.parts.length ? <p className="mt-1 text-caption font-semibold text-status-pending-fg">Tick at least one.</p> : null}
            </fieldset>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor={id("instructions")}>Instructions</Label>
            <Textarea id={id("instructions")} rows={3} value={v.instructions} onChange={(e) => set({ instructions: e.target.value })} />
          </div>

          {v.kind === "quiz" ? <QuizEditor idBase={id("quiz")} value={v.quiz} onChange={(quiz) => set({ quiz })} /> : null}

          <DueField v={v} set={set} id={id} live={live} previewDue={previewDue} moveFrom={clockNow ?? previewDue} lectureOpen={lectureOpen} />

          <div className="grid gap-2.5">
            <SwitchRow checked={v.allowLate} onChange={(allowLate) => set({ allowLate })} label="Allow late" hint="Late work is marked Sent late." />
            <SwitchRow checked={v.required} onChange={(required) => set({ required })} label="Must do" hint="Reminders go only for must-do tasks." />
            <SwitchRow checked={v.lockWatched} onChange={(lockWatched) => set({ lockWatched })} label="Lock Mark as watched until it is sent" />
          </div>

          <details className="group min-w-0 rounded-md border-2 border-border bg-background">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3 text-small font-semibold [&::-webkit-details-marker]:hidden">
              More settings
              <span className="font-normal text-muted-foreground">objectives, prompts, marks</span>
            </summary>
            <div className="min-w-0 space-y-4 border-t-2 border-border p-3">
              <TextArea id={id("objectives")} label="What students should learn" value={v.objectives} onChange={(objectives) => set({ objectives })} />
              <PromptList id={id("prompts")} value={v.prompts} onChange={(prompts) => set({ prompts })} />
              <TextArea id={id("guidelines")} label="Guidelines" value={v.guidelines} onChange={(guidelines) => set({ guidelines })} />
              {words ? (
                <div className="grid grid-cols-2 gap-3">
                  <NumberField id={id("min")} label="Fewest words" value={v.minWords} onChange={(minWords) => set({ minWords })} />
                  <NumberField id={id("max")} label="Most words" value={v.maxWords} onChange={(maxWords) => set({ maxWords })} />
                </div>
              ) : null}
              <TextArea id={id("rubric")} label="How it is marked" value={v.rubric} onChange={(rubric) => set({ rubric })} />
              <NumberField id={id("marks")} label="Marks out of" hint="Leave empty for no marks." value={v.maxMarks} onChange={(maxMarks) => set({ maxMarks })} />
              <div className="space-y-1.5">
                <Label htmlFor={id("resubmit")}>Changing a sent task</Label>
                <select
                  id={id("resubmit")}
                  value={v.resubmit}
                  onChange={(e) => set({ resubmit: e.target.value as ResubmitRule })}
                  className="h-10 w-full min-w-0 rounded-md border-2 border-border bg-background px-3 text-small focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:outline-none"
                >
                  {RESUBMIT_RULES.map((r) => (
                    <option key={r} value={r}>
                      {RESUBMIT_LABELS[r]}
                    </option>
                  ))}
                </select>
                <p className="text-caption text-muted-foreground">Asking a student to do it again always lets them send once more.</p>
              </div>
            </div>
          </details>

          {needsDbStep ? (
            <p role="status" className="rounded-md bg-status-pending-bg px-3 py-2 text-caption font-semibold text-status-pending-fg">
              {DB_STEP_LINE}
            </p>
          ) : null}
        </div>
      )}
    </fieldset>
  );
}

function DueField({
  v,
  set,
  id,
  live,
  previewDue,
  moveFrom,
  lectureOpen,
}: {
  v: TaskSetup;
  set: (p: Partial<TaskSetup>) => void;
  id: (s: string) => string;
  live: boolean;
  previewDue: string | null;
  moveFrom: string | null;
  lectureOpen: boolean | null;
}) {
  const afterWatch = `Due ${v.dueHours} hours after students can watch it.`;
  const line = previewDue
    ? `Due ${formatDueIST(previewDue)} India time.`
    : v.dueMoved || v.dueHours === null
      ? "No due time."
      : lectureOpen === false
        ? `${afterWatch} Due date is set when you unlock the lecture.`
        : afterWatch;
  return (
    <div className="min-w-0 space-y-1.5">
      {v.dueMoved ? (
        <>
          <Label htmlFor={id("dueAt")}>Due (India time)</Label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id={id("dueAt")}
              type="datetime-local"
              value={istInputValue(v.dueAt)}
              onChange={(e) => set({ dueAt: fromIstInput(e.target.value) })}
              className="w-auto min-w-0"
            />
            {v.dueAt ? (
              <Button type="button" variant="outline" size="sm" onClick={() => set({ dueAt: null })}>
                No due time
              </Button>
            ) : null}
            {!live ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => set({ dueMoved: false, dueAt: null })}>
                Use hours instead
              </Button>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <Label htmlFor={id("hours")}>Hours after students can watch it</Label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id={id("hours")}
              type="number"
              min={1}
              inputMode="numeric"
              value={v.dueHours ?? ""}
              placeholder="No due time"
              onChange={(e) => set({ dueHours: numOrNull(e.target.value) })}
              className="w-28"
            />
            <Button type="button" variant="outline" size="sm" onClick={() => set({ dueMoved: true, dueAt: moveFrom })}>
              Move the date
            </Button>
          </div>
        </>
      )}
      <p className="text-caption text-muted-foreground" aria-live="polite">
        {line}
      </p>
    </div>
  );
}

function SwitchRow({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex min-h-6 items-start gap-2.5 text-small font-medium">
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} className="mt-0.5" />
      <span className="min-w-0">
        {label}
        {hint ? <span className="block text-caption font-normal text-muted-foreground">{hint}</span> : null}
      </span>
    </label>
  );
}

function TextArea({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} rows={2} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function NumberField({ id, label, hint, value, onChange }: { id: string; label: string; hint?: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" min={1} inputMode="numeric" value={value ?? ""} onChange={(e) => onChange(numOrNull(e.target.value))} className="w-28" />
      {hint ? <p className="text-caption text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function PromptList({ id, value, onChange }: { id: string; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <fieldset className="min-w-0 space-y-1.5">
      <legend className="text-small font-medium">Suggested prompts</legend>
      {value.map((p, i) => (
        <div key={i} className="flex min-w-0 items-center gap-2">
          <Input id={`${id}-${i}`} value={p} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Prompt ${i + 1}`} className="min-w-0 flex-1" />
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove prompt ${i + 1}`}>
            <X className="size-4" aria-hidden />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, ""])}>
        <Plus className="size-3.5" aria-hidden />
        Add a prompt
      </Button>
    </fieldset>
  );
}
