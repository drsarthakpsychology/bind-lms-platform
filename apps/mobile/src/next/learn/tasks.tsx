import * as React from "react";

import type { AssignmentRow } from "@/api/contract";
import { useAssignments } from "@/api/learn";
import { dueText, marksText, rowState, STATE_WORDS } from "@/lecture/task-rules";
import { Badge, Empty, Group, Load, Mark, Row, Screen, Stack, Under } from "@/next/kit";
import { enc } from "./words";

/** Every task, what is still to send first. A task lives on Today and on its lecture; this page is found by search. */
export function Tasks() {
  const q = useAssignments();
  const [now] = React.useState(() => Date.now());
  const open = (r: AssignmentRow) => ["not_done", "redo"].includes(rowState(r)) && !r.closed;
  const line = (r: AssignmentRow, first: boolean) => {
    const s = rowState(r);
    const due = open(r) ? dueText(r.dueAt, now) : null;
    return (
      <Row
        key={r.id}
        icon="pen"
        title={r.title}
        sub={r.lessonTitle}
        more={due ? first ? <Mark>{due}</Mark> : <Badge tone="careful" icon="clock">{due}</Badge> : <Badge tone={s === "accepted" ? "good" : s === "redo" || s === "rejected" ? "careful" : "plain"} icon={s === "sent" ? "clock" : undefined}>{[STATE_WORDS[s], s === "accepted" ? marksText(r.score, r.maxMarks) : null].filter(Boolean).join(", ")}</Badge>}
        to={`/assignment/${enc(r.lessonId)}`}
      />
    );
  };
  const todo = (q.data?.items ?? []).filter(open).sort((a, b) => (a.dueAt ?? "9").localeCompare(b.dueAt ?? "9"));
  return (
    <Screen title="Tasks" back="/learn" testID="tasks" onRefresh={q.refetch}>
      <Load q={q} what="your tasks" isEmpty={(d) => !d.items.length} empty={<Empty title="No tasks">When a lecture has a task, it shows here and on Today.</Empty>}>
        {(d) => (
          <Stack gap={14}>
            {todo.length ? <Group title="To send">{todo.map((r, i) => line(r, i === 0))}</Group> : null}
            {d.items.some((r) => !open(r)) ? <Under title="Done and sent" sub={d.items.filter((r) => !open(r)).length === 1 ? "1 task" : `${d.items.filter((r) => !open(r)).length} tasks`} testID="tasks-done">{d.items.filter((r) => !open(r)).map((r) => line(r, false))}</Under> : null}
          </Stack>
        )}
      </Load>
    </Screen>
  );
}
