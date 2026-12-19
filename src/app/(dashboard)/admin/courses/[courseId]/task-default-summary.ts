import { TASK_KIND_LABELS } from "@/lib/course/task";
import type { TaskDefault } from "@/lib/course/task-default";

/**
 * One line saying what new lectures start with. A plain file on purpose: the
 * course page (a server page) and the Default task panel (a browser component)
 * both call it, and a server page cannot call a function that lives in a
 * "use client" file.
 */
export function defaultSummary(d: TaskDefault): string {
  if (!d.on) return "New lectures start with no task.";
  const label = TASK_KIND_LABELS[d.kind] ?? d.kind;
  const due = d.dueHours ? `due ${d.dueHours} hours after students can watch it` : "no due time";
  return `New lectures start with: ${label}, ${due}.`;
}
