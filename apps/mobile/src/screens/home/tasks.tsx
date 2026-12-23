import { ChevronRight } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { AssignmentRow } from "@/api/contract";
import { useAssignments } from "@/api/learn";
import { go } from "@/api/prefetch";
import { T, Rise } from "@/ds";
import { actionWord, marksText, rowState } from "@/lecture/task-card";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";
import { Press } from "@/motion";
import { dueWord, groupRows, openCount } from "@/screens/learn/assignments";
import { layout, space, useTheme } from "@/theme";

/**
 * Tasks on Today: what is due and by when, with Submit on the row (it opens
 * the hand-in itself), and marks and feedback the moment they are ready. A
 * marked task leaves once it has been opened.
 */

const KEY = "vibha.tasks.seen";
/** Marked tasks already looked at (null: not read from the phone yet). */
const seen = createStore<{ ids: string[] | null }>({ ids: null });
const save = (ids: string[]) => {
  seen.set({ ids });
  void prefs.set(KEY, JSON.stringify(ids)).catch(() => undefined);
};
/** One marking of one task: checked again after a redo, it is new again. */
const markId = (a: AssignmentRow) => `${a.id}:${rowState(a)}:${a.score ?? ""}`;

export type TaskRow = { a: AssignmentRow; kind: "redo" | "todo" | "ready"; line: string; action: string };

/** At most three rows: do again, then the soonest due, with new marks always kept in view. */
export function taskRows(items: AssignmentRow[], seenIds: string[], now: number): TaskRow[] {
  const g = groupRows(items);
  const ready = g.checked.filter((a) => !seenIds.includes(markId(a))).slice(0, 2).map((a): TaskRow => {
    const marks = marksText(a.score, a.maxMarks) ?? (!a.kind && !a.state && a.score !== null ? `${a.score} of 100` : null);
    return { a, kind: "ready", line: marks ? `Marked: ${marks}` : "Checked. Feedback is ready", action: "See" };
  });
  const redo = g.redo.map((a): TaskRow => ({ a, kind: "redo", line: ["Do it again", dueWord(a.dueAt, now)].filter(Boolean).join(" · "), action: "Submit" }));
  const todo = g.todo.map((a): TaskRow => ({ a, kind: "todo", line: dueWord(a.dueAt, now) ?? "No due date", action: a.kind === "quiz" ? actionWord(a.kind, "not_done") : "Submit" }));
  return [...[...redo, ...todo].slice(0, 3 - Math.min(ready.length, 2)), ...ready];
}

/** For tests: forget what was read from the phone. */
export function resetTasksSeen(): void {
  seen.set({ ids: null });
}

export function TasksCard({ now }: { now: number }) {
  const c = useTheme();
  const items = useAssignments().data?.items;
  const ids = seen.use((s) => s.ids);
  React.useEffect(() => {
    if (!items || seen.get().ids) return;
    void prefs
      .get(KEY)
      .catch(() => null)
      .then((raw) => {
        if (seen.get().ids) return;
        try {
          if (raw) return seen.set({ ids: JSON.parse(raw) as string[] });
        } catch {
          /* unreadable: start again below */
        }
        // First time on this phone: marks from before are not news.
        save(groupRows(items).checked.map(markId));
      });
  }, [items]);
  if (!items || !ids) return null;
  const rows = taskRows(items, ids, now);
  if (!rows.length) return null;
  const n = openCount(items);
  const open = (r: TaskRow) => {
    if (r.kind === "ready") save([...ids, markId(r.a)].slice(-200));
    go(`/assignment/${encodeURIComponent(r.a.lessonId)}`);
  };
  return (
    <Rise style={{ flexBasis: "100%", flexGrow: 1 }}>
      <View testID="tile-tasks" style={{ borderRadius: layout.radiusLg, backgroundColor: c.card, paddingTop: space[2], paddingBottom: space[1] }}>
        <Press testID="tasks-all" accessibilityRole="button" accessibilityLabel={n ? `Tasks. ${n} to do. See all` : "Tasks. See all"} onPress={() => go("/assignments")} scale={0.98} innerStyle={{ minHeight: layout.target, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[2], paddingHorizontal: space[4] }}>
          <T v="bodyStrong">Tasks</T>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
            <T v="small" tone="muted" num>
              {n ? `${n} to do` : "See all"}
            </T>
            <ChevronRight size={18} color={c.muted} />
          </View>
        </Press>
        {rows.map((r) => {
          const late = r.line.includes("Was due") || r.line === "Due today" || r.kind === "redo";
          return (
            <Press key={r.a.id} testID={`task-${r.a.id}`} accessibilityRole="button" accessibilityLabel={`${r.a.title}. ${r.line}. ${r.action}`} onPress={() => open(r)} scale={0.98} innerStyle={{ minHeight: 60, flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[4], paddingVertical: space[2] }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <T v="bodyStrong" numberOfLines={2}>
                  {r.a.title}
                </T>
                <T v="small" num style={{ color: r.kind === "ready" ? c.accent : late ? c.warnFg : c.muted }}>
                  {r.line}
                </T>
              </View>
              <View style={{ minHeight: 36, justifyContent: "center", borderRadius: layout.radius, paddingHorizontal: space[3], backgroundColor: c.bg }}>
                <T v="small" style={{ color: c.accent }}>
                  {r.action}
                </T>
              </View>
            </Press>
          );
        })}
      </View>
    </Rise>
  );
}
