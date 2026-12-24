import { SochSpot } from "@/soch";
import { Stack } from "expo-router";
import { pushOnce } from "@/api/prefetch";
import { Ban, Check, Clock, NotebookPen, RotateCcw } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { AssignmentRow, Page } from "@/api/contract";
import { assignmentPageView } from "@/api/adapt-learn";
import { useAssignments } from "@/api/learn";
import { api } from "@/auth";
import { Jyo, Label, QuietEmpty, Screen, Stone, T } from "@/ds";
import { MoreButton, useMorePages } from "@/ds/more";
import { actionWord, KIND_ICONS, KIND_WORDS, marksText, rowState, STATE_WORDS } from "@/lecture/task-card";
import { Enter, StaggerList } from "@/motion";
import { space, useTheme } from "@/theme";
import { Fetched, Group, Pill, Tile, TilesSkeleton } from "./parts";

/**
 * Assignments: the ones the reviewer asked to do again first, then the ones
 * to do, each on its own stone with the due date (soonest on top) and what
 * to do for its kind, then those sent and waiting for a review, then the
 * checked ones with their marks. A stone opens the task's own page.
 */

/** "Due today", "Due 24 Nov", "Was due 12 Nov"; null with no due date. */
export function dueWord(at: string | null, now: number): string | null {
  if (!at) return null;
  const t = Date.parse(at);
  if (!Number.isFinite(t)) return null;
  const days = Math.round((t - now) / 86_400_000);
  const date = new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  if (days < 0) return `Was due ${date}`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due ${date}`;
}

const openAssignment = (a: AssignmentRow) => pushOnce(`/assignment/${encodeURIComponent(a.lessonId)}`);

/** The rows in their groups: asked to redo first, then to do (soonest due first), sent, and checked. */
export function groupRows(items: AssignmentRow[]) {
  const redo = items.filter((a) => rowState(a) === "redo");
  const todo = items
    .filter((a) => a.status === "not_started" && rowState(a) !== "redo")
    .sort((a, b) => (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999") || a.week - b.week);
  const sent = items.filter((a) => rowState(a) === "sent");
  const checked = items.filter((a) => a.status === "graded" && rowState(a) !== "redo" && rowState(a) !== "sent");
  return { redo, todo, sent, checked };
}

/** How many still need the student: to do plus do it again (older servers count redo under to do already). */
export const openCount = (items: AssignmentRow[]) => items.filter((a) => a.status === "not_started" || rowState(a) === "redo").length;

/** True when the server describes tasks (round 12): the new words. Without kinds the list keeps its older words. */
export const hasTaskKinds = (items: AssignmentRow[]) => items.some((a) => !!a.kind);

/** The words of the list: new task words when the server sends kinds, today's words otherwise. */
export function listWords(tasks: boolean) {
  return tasks
    ? { todo: "To do", sent: "Sent, waiting for a review", checked: "Checked", lead: (n: number) => `${n} to do`, allDone: "Nothing left to do" }
    : { todo: "To hand in", sent: "Waiting for a mark", checked: "Marked", lead: (n: number) => `${n} to hand in`, allDone: "All handed in" };
}

function checkedPill(a: AssignmentRow): { label: string; tone: "ink" | "stone" } {
  // An older server's marked row: the score out of 100, or "Marked".
  if (!a.kind && !a.state) return { label: a.score !== null ? `${a.score} of 100` : "Marked", tone: "ink" };
  const st = rowState(a);
  if (st === "rejected") return { label: STATE_WORDS.rejected, tone: "stone" };
  if (st === "returned") return { label: marksText(a.score, a.maxMarks) ?? STATE_WORDS.returned, tone: "stone" };
  return { label: marksText(a.score, a.maxMarks) ?? STATE_WORDS.accepted, tone: "ink" };
}

export function AssignmentsBody({ items, now }: { items: AssignmentRow[]; now: number }) {
  const c = useTheme();
  const { redo, todo, sent, checked } = groupRows(items);
  const words = listWords(hasTaskKinds(items));
  const meta = (a: AssignmentRow) => [`Week ${a.week}`, a.lessonTitle].filter(Boolean).join(" · ");
  if (!items.length) return <QuietEmpty testID="assignments-empty" art={<SochSpot place="clear" size={88} fallback={<Jyo pose="resting" size={64} />} />} title="No assignments yet" body="When a lecture has one, it shows here with its due date." />;
  const stone = (a: AssignmentRow, again: boolean) => {
    const due = dueWord(a.dueAt, now);
    const late = !!due && due.startsWith("Was");
    const action = actionWord(a.kind, again ? "redo" : "not_done");
    const kind = a.kind ? KIND_WORDS[a.kind] : null;
    return (
      <Stone key={a.id} testID={`assignment-${a.id}`} accessibilityLabel={`${a.title}. ${[kind, meta(a)].filter(Boolean).join(". ")}${again ? ". Do it again" : ""}${due ? `. ${due}` : ""}. ${action}`} onPress={() => openAssignment(a)}>
        <View style={{ gap: space[3] }}>
          <View style={{ gap: 2 }}>
            <T v="h3">{a.title}</T>
            <T v="small" tone="muted" num>
              {[kind, meta(a)].filter(Boolean).join(" · ")}
            </T>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], flexShrink: 1 }}>
              {again ? <Pill tone="warm" icon={<RotateCcw size={12} color={c.ink} />}>Do it again</Pill> : null}
              {due ? <Pill tone={!again && (late || due === "Due today") ? "warm" : "stone"} icon={<Clock size={12} color={c.ink} />}>{due}</Pill> : again ? null : <Pill>No due date</Pill>}
            </View>
            <T v="small" tone="link">
              {action}
            </T>
          </View>
        </View>
      </Stone>
    );
  };
  return (
    <>
      {redo.length ? (
        <Enter i={0}>
          <Group>
            <Label>Do it again</Label>
            <StaggerList style={{ gap: space[2] }}>{redo.map((a) => stone(a, true))}</StaggerList>
          </Group>
        </Enter>
      ) : null}
      {todo.length ? (
        <Enter i={1}>
          <Group>
            <Label>{words.todo}</Label>
            <StaggerList style={{ gap: space[2] }}>{todo.map((a) => stone(a, false))}</StaggerList>
          </Group>
        </Enter>
      ) : null}
      {sent.length ? (
        <Enter i={2}>
          <Group>
            <Label>{words.sent}</Label>
            <StaggerList style={{ gap: space[2] }}>
              {sent.map((a) => (
                <Tile key={a.id} testID={`assignment-${a.id}`} icon={a.kind ? KIND_ICONS[a.kind] : NotebookPen} title={a.title} meta={meta(a)} below={<View style={{ paddingTop: space[1] }}><Pill>{a.kind || a.state ? (a.isLate ? "Sent late" : STATE_WORDS.sent) : "Handed in"}</Pill></View>} plain onPress={() => openAssignment(a)} />
              ))}
            </StaggerList>
          </Group>
        </Enter>
      ) : null}
      {checked.length ? (
        <Enter i={3}>
          <Group>
            <Label>{words.checked}</Label>
            <StaggerList style={{ gap: space[2] }}>
              {checked.map((a) => {
                const p = checkedPill(a);
                return <Tile key={a.id} testID={`assignment-${a.id}`} icon={rowState(a) === "rejected" ? Ban : Check} title={a.title} meta={meta(a)} below={<View style={{ paddingTop: space[1] }}><Pill tone={p.tone}>{p.label}</Pill></View>} plain onPress={() => openAssignment(a)} />;
              })}
            </StaggerList>
          </Group>
        </Enter>
      ) : null}
    </>
  );
}

/** Every assignment, 100 at a time; "Show older" brings the next 100 into the same groups. */
function AllAssignments({ first, now }: { first: Page<AssignmentRow>; now: number }) {
  const m = useMorePages(first, async (cursor) => assignmentPageView(await api.get<unknown>("/assignments", { query: { limit: 100, cursor } })));
  return (
    <>
      <AssignmentsBody items={m.items} now={now} />
      <MoreButton more={m.more} busy={m.busy} error={m.error} onPress={() => void m.loadMore()} testID="assignments-more" />
    </>
  );
}

export function AssignmentsScreen() {
  const q = useAssignments();
  const [now] = React.useState(() => Date.now());
  const todo = openCount(q.data?.items ?? []);
  const words = listWords(hasTaskKinds(q.data?.items ?? []));
  return (
    <Screen testID="assignments" title="Assignments" lead={q.data ? (todo ? words.lead(todo) : q.data.items.length ? words.allDone : undefined) : undefined} gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Stack.Screen options={{ title: "" }} />
      <Fetched q={q} what="your assignments" skeleton={<TilesSkeleton card rows={3} />}>
        {(d) => <AllAssignments first={d} now={now} />}
      </Fetched>
    </Screen>
  );
}
