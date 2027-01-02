"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";

import type { StudentTask } from "@/lib/course/student-task";
import type { TaskState } from "@/lib/course/task";
import { checkPostLink, type PostLinkKind } from "@/lib/course/post-link";
import { cn } from "@/lib/utils";
import { EarlierDecisions } from "@/components/clinic/earlier-decisions";
import { OwnFileLink, SubmissionForm } from "./submission-form";
import { TaskLinkForm } from "./task-link-form";
import { TaskTextForm } from "./task-text-form";
import { TaskQuizForm } from "./task-quiz-form";
import { savedStamp, type Optimistic, type SendHooks } from "@/lib/course/task-send";
import { dueLine, marksLine, PILL_LABELS, PILL_TONE, pillState, type PillState, type PillTone } from "@/lib/course/task-words";

/** What the block needs: an explicit pick of the engine's task, made on the server (toStudentTask). */
export type { StudentTask };

const TONE_CLASS: Record<PillTone, string> = {
  todo: "border-foreground text-foreground",
  wait: "border-transparent bg-status-pending-bg text-status-pending-fg",
  good: "border-transparent bg-status-success-bg text-status-success-fg",
  warm: "border-[var(--status-warn)] bg-[color-mix(in_oklab,var(--status-warn)_14%,var(--card))] text-foreground",
  quiet: "border-transparent bg-[var(--ds-tint)] text-muted-foreground",
};

/** The status pill ("is", so a pill). Announced when it changes. */
export function TaskPill({ state }: { state: PillState }) {
  return (
    <span
      key={state}
      className={cn(
        "ds-settle inline-flex min-h-7 shrink-0 items-center gap-1 rounded-full border-[1.5px] px-2.5 type-caption font-semibold whitespace-nowrap",
        TONE_CLASS[PILL_TONE[state]],
      )}
    >
      {state === "accepted" ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : null}
      {PILL_LABELS[state]}
    </span>
  );
}

/** The reviewer's words in a panel: warm for Do it again, quiet otherwise. */
function NotePanel({ title, children, warm }: { title: string; children: React.ReactNode; warm?: boolean }) {
  return (
    <div
      className={cn(
        "ds-reveal flex min-w-0 flex-col gap-1 rounded-[var(--ds-radius)] p-4",
        warm ? "border-l-4 border-[var(--status-warn)] bg-[color-mix(in_oklab,var(--status-warn)_10%,var(--card))]" : "bg-[var(--ds-tint)]",
      )}
    >
      <p className="type-small font-semibold text-foreground">{title}</p>
      <div className="type-body whitespace-pre-line text-foreground [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}

function Detail({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <h4 className="type-small font-semibold text-muted-foreground">{title}</h4>
      <div className="type-body whitespace-pre-line text-foreground/90 [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}

/**
 * The student's "Your task" block on a lecture: what to do, by when, where it
 * stands, and the way to send it, for every kind (post link, written answer,
 * file, quiz, custom). Every send changes the status at once and then
 * settles on the server's answer: kept when it saved, put back with the
 * server's sentence when it did not.
 *
 * `compact` (under the video): the details fold away so the page stays calm.
 */
export function TaskBlock({ task, viewerId, compact = false, className }: { task: StudentTask; viewerId: string; compact?: boolean; className?: string }) {
  const router = useRouter();
  const sub = task.submission;
  const stamp = savedStamp(sub);
  const [over, setOver] = React.useState<(Optimistic & { basis: string }) | null>(null);
  // The send in flight counts only until the page has the saved state.
  const live = over && over.basis === stamp ? over : null;

  const hooks: SendHooks = React.useMemo(
    () => ({
      begin: (o) => setOver({ ...o, basis: stamp }),
      fail: () => setOver(null),
      done: () => router.refresh(),
    }),
    [stamp, router],
  );

  const state: TaskState = live?.state ?? sub?.state ?? "not_done";
  const isLate = live ? live.isLate : Boolean(sub?.isLate);
  const pill = pillState(state, { isLate, closed: task.closed && !sub });
  const due = dueLine(task.dueAt);
  const locked = state === "accepted" || state === "rejected" || state === "returned";
  const marks = marksLine(sub?.score ?? null, task.maxMarks);
  const feedback = sub?.feedback?.trim() || null;
  // Once a send is under way, the forms keep their own view until the server answers.
  const canChange = Boolean(sub?.editable) && !live;
  const redo = state === "redo";
  const titleId = React.useId();

  const details: React.ReactNode[] = [];
  if (task.objectives) details.push(<Detail key="o" title="What this task is for">{task.objectives}</Detail>);
  if (task.prompts.length)
    details.push(
      <Detail key="p" title="Ideas to start from">
        <ul className="ml-5 list-disc space-y-1">
          {task.prompts.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </Detail>,
    );
  if (task.guidelines) details.push(<Detail key="g" title="Guidelines">{task.guidelines}</Detail>);
  if (task.rubric) details.push(<Detail key="r" title="How it is marked">{task.rubric}</Detail>);

  // Link or text is decided by what the task takes and the engine's link
  // field, never by how the text looks. Only a checked https link is ever
  // rendered as a link.
  const linkKind = task.kind === "linkedin" ? "linkedin" : "link";
  const takesLink = task.allows.includes("link");
  const takesText = task.allows.includes("text");
  const savedLink = sub ? savedLinkOf(sub, linkKind, takesLink, takesText) : null;
  const sentLink = live ? (live.linkUrl ?? null) : savedLink;
  const sentText = live ? (live.text ?? null) : sub && takesText && !savedLink ? sub.text : null;
  const open = !task.closed || Boolean(sub);

  const linkForm = (label?: string) => (
    <TaskLinkForm
      key={`link-${stamp}`}
      assignmentId={task.id}
      kind={linkKind}
      sentLink={sentLink}
      canChange={canChange}
      startOpen={redo}
      dueAt={task.dueAt}
      hooks={hooks}
      label={label}
    />
  );
  const textForm = (label?: string) => (
    <TaskTextForm
      key={`text-${stamp}`}
      assignmentId={task.id}
      viewerId={viewerId}
      sentText={sentText}
      canChange={canChange}
      startOpen={redo}
      minWords={task.minWords}
      maxWords={task.maxWords}
      dueAt={task.dueAt}
      hooks={hooks}
      label={label}
    />
  );
  const files = sub?.files ?? [];
  const fileForm = () =>
    sub && files.length && !sub.editable && !redo ? (
      <SentFiles names={files.map((f) => f.name)} />
    ) : (
      <SubmissionForm
        assignmentId={task.id}
        viewerId={viewerId}
        dueAt={task.dueAt}
        allowLate={task.allowLate}
        maxFiles={task.maxFiles}
        maxFileMb={task.maxFileMb}
        existing={
          sub && sub.state === "sent" && files.length
            ? { status: "submitted", submittedAt: sub.submittedAt ?? "", isLate: sub.isLate, note: sub.note, files: files.map((f) => ({ id: f.id, originalName: f.name, storagePath: "" })) }
            : null
        }
      />
    );

  let body: React.ReactNode = null;
  if (task.kind === "quiz") {
    body = (
      <TaskQuizForm
        key={`quiz-${stamp}`}
        assignmentId={task.id}
        questions={task.quiz}
        previous={sub?.quiz ?? null}
        canSend={task.canSend}
        maxMarks={task.maxMarks}
        score={sub?.score ?? null}
        hooks={hooks}
      />
    );
  } else if (locked) {
    body = sentLink ? (
      <TaskLinkForm assignmentId={task.id} kind={linkKind} sentLink={sentLink} canChange={false} dueAt={task.dueAt} hooks={hooks} />
    ) : sentText ? (
      <TaskTextForm assignmentId={task.id} viewerId={viewerId} sentText={sentText} canChange={false} final={state === "accepted" || state === "rejected"} minWords={null} maxWords={null} dueAt={task.dueAt} hooks={hooks} />
    ) : files.length ? (
      <SentFiles names={files.map((f) => f.name)} />
    ) : null;
  } else if (!open) {
    body = null;
  } else if (task.kind === "linkedin" || task.kind === "link") {
    body = linkForm();
  } else if (task.kind === "text") {
    body = textForm();
  } else if (task.kind === "file") {
    body = fileForm();
  } else {
    // Custom: the parts the admin allowed, one after the other.
    const parts = task.allows;
    const many = parts.length > 1;
    body = (
      <div className="flex min-w-0 flex-col gap-6">
        {parts.map((p, i) => (
          <div key={p} className={cn("min-w-0", i > 0 && "border-t border-[var(--ds-hairline)] pt-5")}>
            {p === "link"
              ? linkForm(many && i > 0 ? "Or paste a link" : "Paste your link")
              : p === "text"
                ? textForm(many && i > 0 ? "Or write your answer" : "Your answer")
                : (
                  <div className="flex min-w-0 flex-col gap-2">
                    {many ? <p className="type-small font-semibold">{i > 0 ? "Or upload a file" : "Upload a file"}</p> : null}
                    {fileForm()}
                  </div>
                )}
          </div>
        ))}
      </div>
    );
  }

  const detailBlock = details.length ? (
    compact ? (
      <details className="group/td min-w-0 border-y border-[var(--ds-hairline)]">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-lg type-small font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span>Task details</span>
          <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform duration-[var(--ds-state)] ease-[var(--ds-ease)] group-open/td:rotate-180 motion-reduce:transition-none" />
        </summary>
        <div className="ds-fold-body flex min-w-0 flex-col gap-4 pb-4">{details}</div>
      </details>
    ) : (
      <div className="flex min-w-0 flex-col gap-4">{details}</div>
    )
  ) : null;

  return (
    <section aria-labelledby={titleId} data-task-block className={cn("flex min-w-0 flex-col gap-4", className)}>
      <header className="flex min-w-0 items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id={titleId} className="type-h3 [overflow-wrap:anywhere]">
            Your task
          </h2>
          {task.title && task.title !== "Your task" ? <p className="type-body font-semibold [overflow-wrap:anywhere]">{task.title}</p> : null}
          {due || task.maxMarks ? (
            <p className="type-small text-muted-foreground type-num">
              {[due, task.maxMarks ? `Out of ${task.maxMarks} marks` : null].filter(Boolean).join(". ")}
            </p>
          ) : null}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <span className="sr-only">Status: </span>
          <TaskPill state={pill} />
        </div>
      </header>

      {redo ? <NotePanel warm title="Note from your reviewer">{feedback ?? "Your reviewer asked you to send this task again."}</NotePanel> : null}
      {state === "accepted" && !live && (task.kind !== "quiz" || feedback) ? (
        <div className="ds-reveal flex min-w-0 flex-col gap-1 rounded-[var(--ds-radius)] bg-status-success-bg p-4 text-status-success-fg">
          <p className="inline-flex items-center gap-1.5 type-body font-semibold">
            <Check className="size-4" strokeWidth={3} aria-hidden /> Accepted{marks ? `. ${marks}` : ""}
          </p>
          {feedback ? <p className="type-body whitespace-pre-line [overflow-wrap:anywhere]">{feedback}</p> : null}
        </div>
      ) : null}
      {state === "rejected" ? <NotePanel title={marks ? `Not accepted. ${marks}` : "Not accepted"}>{feedback ?? "This task is closed."}</NotePanel> : null}
      {state === "returned" && (feedback || marks) ? <NotePanel title={marks ?? "Feedback"}>{feedback ?? ""}</NotePanel> : null}

      {sub?.earlierFiles?.length ? (
        <details className="min-w-0">
          <summary className="inline-flex min-h-11 cursor-pointer items-center type-small font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Earlier try ({sub.earlierFiles.length === 1 ? "1 file" : `${sub.earlierFiles.length} files`})</summary>
          <ul className="flex min-w-0 flex-col gap-1 pb-2 type-small">
            {sub.earlierFiles.map((f) => (
              <li key={f.id}>
                <OwnFileLink fileId={f.id} name={f.name} />
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <EarlierDecisions list={sub?.earlier} />
      {task.instructions ? <p className="max-w-[60ch] type-reading whitespace-pre-line text-foreground/90 [overflow-wrap:anywhere]">{task.instructions}</p> : null}
      {detailBlock}

      {!open ? <p className="type-body font-semibold text-muted-foreground">The due time has passed.</p> : null}
      {body}
    </section>
  );
}

function SentFiles({ names }: { names: string[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p className="type-small text-muted-foreground">What you sent</p>
      <ul className="flex min-w-0 flex-col gap-1">
        {names.map((n, i) => (
          <li key={i} className="type-body [overflow-wrap:anywhere]">
            {n}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The link a student sent, checked again before it becomes an anchor: the
 * engine's link field, or (before the database step, when a link task kept it
 * only in the text) the text of a task that takes links and no text.
 */
export function savedLinkOf(
  sub: { linkUrl: string | null; text: string | null },
  kind: PostLinkKind,
  takesLink: boolean,
  takesText: boolean,
): string | null {
  if (!takesLink) return null;
  const raw = sub.linkUrl ?? (!takesText ? sub.text : null);
  if (!raw) return null;
  const c = checkPostLink(raw, kind);
  return c.ok ? c.url : null;
}
