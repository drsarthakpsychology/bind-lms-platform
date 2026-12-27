import Link from "next/link";
import { ChevronDown } from "lucide-react";

import { todayItems, type DueItem } from "@/lib/course/due";
import type { StudentTask } from "@/lib/course/student-task";
import { dueLine, marksLine } from "@/lib/course/task-words";
import { Bone } from "@/components/ds/loading";
import { cn } from "@/lib/utils";
import { DueRow } from "./due-row";

const tag = "shrink-0 rounded-full px-2.5 py-0.5 type-caption font-semibold";

function stateTag(item: DueItem): { text: string; warm?: boolean } | null {
  if (item.group === "todo") {
    if (item.state === "redo") return { text: "Do it again", warm: true };
    if (item.closed) return { text: "Closed", warm: true };
    return item.late ? { text: "Late", warm: true } : null;
  }
  if (item.group === "sent") return { text: item.isLate ? "Sent late" : "Sent" };
  if (item.state === "rejected") return { text: "Not accepted", warm: true };
  return { text: marksLine(item.score, item.maxMarks ?? null) ?? "Checked" };
}

const LIST = "flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]";
const TODO_SHOWN = 2;

/**
 * The block's own place while it is still coming: the same heading and lines of
 * the same height, so the tiles under it do not move. `open`: how many tasks
 * are still to do. None: nothing is kept free.
 */
export function AssignmentsBones({ open }: { open: number }) {
  if (open < 1) return null;
  return (
    <div role="status" aria-label="Loading assignments" className="flex min-w-0 flex-col gap-3">
      <div aria-hidden className="flex min-h-11 items-center">
        <p className="type-h3">Assignments</p>
      </div>
      <div aria-hidden className={LIST}>
        {Array.from({ length: Math.min(TODO_SHOWN, open) }, (_, i) => (
          <div key={i} className="flex min-h-14 min-w-0 flex-col justify-center gap-0.5 py-3">
            <span className="relative block type-body">
              {"\u00a0"}
              <Bone className="absolute inset-y-1 left-0 w-1/2" />
            </span>
            <span className="relative block type-small">
              {"\u00a0"}
              <Bone className="absolute inset-y-1 left-0 w-1/4" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * The Assignments block: each line says what is due and by when. Opening one
 * that can still be sent shows the same hand-in form as the lecture page.
 */
export function AssignmentsList({ items, tasks, viewerId }: { items: DueItem[]; tasks: Record<string, StudentTask>; viewerId: string }) {
  const { shown, more } = todayItems(items);
  if (!shown.length) return null;
  return (
    <section aria-labelledby="assignments-block-title" className="flex min-w-0 flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="assignments-block-title" className="type-h3">
          Assignments
        </h2>
        <Link href="/assignments" aria-label={more ? `${more} more assignments` : undefined} className="inline-flex min-h-11 items-center type-small font-semibold text-link underline-offset-4 hover:underline">
          {more ? `${more} more` : "All assignments"}
        </Link>
      </div>
      <ul className={LIST}>
        {shown.map((item) => {
          const t = stateTag(item);
          const task = tasks[item.id];
          const line = (
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="type-body font-semibold [overflow-wrap:anywhere]">{item.title === "Your task" ? item.lessonTitle : item.title}</span>
              <span className={cn("type-small type-num", item.late ? "font-semibold text-status-alert-fg" : "text-muted-foreground")}>{item.group === "todo" ? (dueLine(item.dueAt) ?? "No due date") : item.lessonTitle}</span>
              {item.group !== "todo" && item.feedback ? <span className="type-body whitespace-pre-line [overflow-wrap:anywhere]">{item.feedback}</span> : null}
            </span>
          );
          const pill = t ? <span className={cn(tag, t.warm ? "bg-[color-mix(in_oklab,var(--status-warn)_18%,var(--card))]" : "bg-[var(--ds-tint)]")}>{t.text}</span> : null;
          return (
            <li key={item.id} className="min-w-0">
              {task ? (
                <DueRow task={task} viewerId={viewerId} href={`/courses/${item.courseId}/lessons/${item.lessonId}?tab=assignment`}>
                  <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                    {line}
                    {pill}
                    <span className="inline-flex shrink-0 items-center gap-1 type-small font-semibold text-link">
                      Submit
                      <ChevronDown aria-hidden className="size-4 transition-transform group-open/due:rotate-180 motion-reduce:transition-none" />
                    </span>
                  </summary>
                </DueRow>
              ) : (
                <Link href={`/courses/${item.courseId}/lessons/${item.lessonId}`} className="flex min-h-14 items-center gap-3 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {line}
                  {pill}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
