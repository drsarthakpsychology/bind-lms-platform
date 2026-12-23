import * as React from "react";
import { View } from "react-native";

import type { AssignmentRow } from "@/api/contract";
import { useAssignments } from "@/api/learn";
import { pushOnce } from "@/api/prefetch";
import { Button, Label, Stone, T } from "@/ds";
import { dueText, marksText, rowState, STATE_WORDS } from "@/lecture/task-card";
import { space } from "@/theme";
import { Group, Pill } from "@/screens/learn/parts";

/**
 * The Today screen's Assignments block: what is due and by when (soonest
 * first, late marked), then what is waiting to be checked, then fresh marks
 * and feedback. A line opens the task's own page, which has the hand-in.
 * Shows nothing when there is nothing. The rule is the website's
 * (src/lib/course/due.ts).
 */

const KEEP_MS = 14 * 86_400_000;
export type DueItem = AssignmentRow & { group: "todo" | "sent" | "checked"; late: boolean };
const ORDER = { todo: 0, sent: 1, checked: 2 } as const;

export function dueItems(rows: readonly AssignmentRow[], now: number): DueItem[] {
  const out: DueItem[] = [];
  const since = (at: string | null | undefined) => (at ? now - Date.parse(at) : Infinity);
  for (const r of rows) {
    const state = rowState(r);
    if (state === "not_done" || state === "redo") {
      if (r.closed && since(r.dueAt) > KEEP_MS) continue;
      out.push({ ...r, group: "todo", late: Boolean(r.dueAt) && Date.parse(r.dueAt!) < now });
    } else if (state === "sent") out.push({ ...r, group: "sent", late: false });
    else if (since(r.checkedAt) <= KEEP_MS) out.push({ ...r, group: "checked", late: false });
  }
  const soon = (r: DueItem) => r.dueAt ?? "9999";
  return out.sort((a, b) => ORDER[a.group] - ORDER[b.group] || (a.group === "checked" ? (b.checkedAt ?? "").localeCompare(a.checkedAt ?? "") : soon(a).localeCompare(soon(b))));
}

/** At most two still to do and the newest mark; the rest is a number that opens the Assignments page. */
export function todayItems(items: readonly DueItem[]): { shown: DueItem[]; more: number } {
  const todo = items.filter((i) => i.group === "todo");
  // One that can still be sent comes before one that is closed.
  const shown = [...[...todo.filter((i) => !i.closed), ...todo.filter((i) => i.closed)].slice(0, 2), ...items.filter((i) => i.group === "checked").slice(0, 1)];
  return { shown, more: items.length - shown.length };
}

function tagOf(a: DueItem): { text: string; warm?: boolean } | null {
  const state = rowState(a);
  if (a.group === "todo") {
    if (state === "redo") return { text: STATE_WORDS.redo, warm: true };
    if (a.closed) return { text: "Closed", warm: true };
    return a.late ? { text: "Late", warm: true } : null;
  }
  if (a.group === "sent") return { text: a.isLate ? "Sent late" : STATE_WORDS.sent };
  if (state === "rejected") return { text: STATE_WORDS.rejected, warm: true };
  return { text: marksText(a.score, a.maxMarks) ?? "Checked" };
}

export function AssignmentsBlockBody({ rows, now }: { rows: readonly AssignmentRow[]; now: number }) {
  const { shown, more } = todayItems(dueItems(rows, now));
  if (!shown.length) return null;
  return (
    <View testID="today-assignments">
      <Group>
        <Label>Assignments</Label>
        {shown.map((a) => {
          const tag = tagOf(a);
          const title = a.title === "Your task" ? a.lessonTitle : a.title;
          const when = a.group === "todo" ? (dueText(a.dueAt, now) ?? "No due date") : a.lessonTitle;
          const action = a.group === "todo" && !a.closed ? "Submit" : null;
          const feedback = a.group === "todo" ? null : a.feedback;
          return (
            <Stone key={a.id} testID={`today-assignment-${a.id}`} accessibilityLabel={[title, when, tag?.text, feedback, action].filter(Boolean).join(". ")} onPress={() => pushOnce(`/assignment/${encodeURIComponent(a.lessonId)}`)}>
              <View style={{ gap: space[2] }}>
                <T v="h3">{title}</T>
                <T v="small" tone={a.late ? "danger" : "muted"} num>
                  {when}
                </T>
                {feedback ? (
                  <T v="small" numberOfLines={4}>
                    {feedback}
                  </T>
                ) : null}
                {tag || action ? (
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] }}>
                    <View style={{ flexShrink: 1 }}>{tag ? <Pill tone={tag.warm ? "warm" : "stone"}>{tag.text}</Pill> : null}</View>
                    {action ? (
                      <T v="small" tone="link">
                        {action}
                      </T>
                    ) : null}
                  </View>
                ) : null}
              </View>
            </Stone>
          );
        })}
        <Button kind="quiet" full={false} label={more ? `${more} more` : "All assignments"} onPress={() => pushOnce("/assignments")} testID="today-assignments-all" />
      </Group>
    </View>
  );
}

/** Place <AssignmentsBlock /> once on the Today screen. */
export function AssignmentsBlock() {
  const q = useAssignments();
  // Fresh answers are judged against the time they arrived.
  return q.data ? <AssignmentsBlockBody rows={q.data.items} now={q.dataUpdatedAt} /> : null;
}
