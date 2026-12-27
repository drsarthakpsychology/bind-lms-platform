import { Check, FileText, Link2, ListChecks, NotebookPen, PenLine } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { Assignment, TaskKind } from "@/api/contract";
import { Pill, Tile } from "@/screens/learn/parts";
import { useTheme } from "@/theme";
import { dueText, KIND_WORDS, statusPill, taskKind, taskState, type PillInfo } from "./task-rules";

export * from "./task-rules";

/**
 * "Your task": the rules every task screen shares (which state a hand-in is
 * in, its words, may it be changed now, the due line in India time) and the
 * small card on the lecture's About tab. Pure helpers first, tested in
 * __tests__/r12-task-app.test.tsx.
 *
 * A task the server describes with a `kind` gets the new screens. Without
 * one (an older server, or a kind this build does not know) the screens keep
 * today's assignment behaviour.
 */

export const KIND_ICONS: Record<TaskKind, typeof NotebookPen> = { linkedin: Link2, link: Link2, text: PenLine, file: FileText, quiz: ListChecks, custom: NotebookPen };

/* ------------------------------------------------------------------- parts */

/** The status pill. The word always says it; the tick is a second sign for Accepted. */
export function StatusPill({ info, testID }: { info: PillInfo; testID?: string }) {
  const c = useTheme();
  return (
    <View testID={testID} accessible accessibilityLabel={`Status: ${info.label}`}>
      <Pill tone={info.tone} icon={info.tick ? <Check size={12} color={c.bg} strokeWidth={3} /> : undefined}>
        {info.label}
      </Pill>
    </View>
  );
}

/**
 * The task on the lecture's About tab: what it is, when it is due, where it
 * stands; a tap opens the task tab. With an older server it shows only while
 * nothing is handed in, as before.
 */
export function TaskCard({ a, requires, onOpen, now }: { a: Assignment; requires: boolean; onOpen: () => void; now: number }) {
  const kind = taskKind(a);
  if (!kind) {
    if (a.submission) return null;
    return <Tile testID="lecture-assignment-card" icon={NotebookPen} title={a.title} meta={requires ? "Hand this in to finish the lecture" : "Task for this lecture"} trailing={<Pill tone="warm">To do</Pill>} onPress={onOpen} />;
  }
  const pill = statusPill(a, now);
  const due = taskState(a) === "not_done" || taskState(a) === "redo" ? dueText(a.dueAt, now) : null;
  const meta = [KIND_WORDS[kind], due].filter(Boolean).join(" · ");
  return (
    <Tile
      testID="lecture-assignment-card"
      icon={KIND_ICONS[kind]}
      title={a.title}
      meta={meta}
      trailing={<StatusPill info={pill} />}
      accessibilityLabel={`Your task: ${a.title}. ${meta}. ${pill.label}. Open the task`}
      onPress={onOpen}
    />
  );
}
