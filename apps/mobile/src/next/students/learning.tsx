import * as React from "react";
import { View } from "react-native";

import { config } from "@/lib/config";
import type * as S from "../api/students";
import { useCanWrite, useStudent, useStudentLearning } from "../api/students";
import { Badge, Card, dayWords, Empty, Group, Load, Quiet, Row, Screen, T, todayIn, Under, useLook } from "../kit";
import { ago, firstOf, many } from "./logic";
import { LookOnly, remind, Some, studentAt, useId } from "./parts";
import { at, clock } from "./time";

/** S5. How the learning goes: the lecture they stopped in stands first, then what is owed. The rest is under More. */
export default function LearningPage() {
  const id = useId();
  const who = useStudent(id).data;
  const q = useStudentLearning(id);
  const may = useCanWrite();
  const d = q.data;
  const first = who ? firstOf(who.name) : "They";
  const last = d?.recent[0]?.at;
  return (
    <Screen title={d ? `${d.done} of ${d.open} lectures` : "Lectures and activity"} over={who?.name} back={studentAt(id)} under={d ? (who?.now ? "On VIBHA now" : last ? `Last here ${ago(at(last))}` : "Never here yet") : undefined} onRefresh={q.refetch} testID="student-learning">
      <LookOnly />
      <Load q={q} what="the lectures">
        {(x) =>
          !x.done && !x.recent.length && !x.stopped ? (
            <Empty title="They have not opened a lecture yet.">{`When ${first} starts, you see here how far they are.`}</Empty>
          ) : (
            <>
              <Group title="Lectures">
                <Some items={sortLectures(x.lectures)} word={(n) => `Show all ${n} lectures`}>
                  {(l) => <Row key={l.id} icon={l.state === "done" ? "check" : "play"} tone={l.state === "done" ? "good" : l.state === "new" ? "soft" : undefined} title={l.title} sub={l.words} to={`/admin/lecture/${l.id}`} />}
                </Some>
              </Group>
              {x.tasks ? <Tasks d={x.tasks} may={may} onRemind={() => remind([id], "tasks", first)} first={first} /> : null}
              <Days days={x.days} />
              {x.doubts.length || x.mixes.length || x.tests.length || x.recent.length ? (
                <Under sub="Doubts, tests, the last things they did" gap={12} testID="learning-more">
                  {x.doubts.length ? (
                    <Group title="Doubts and concerns they wrote">
                      <Some items={x.doubts} word={(n) => `Show all ${n}`}>
                        {(b) => <Row key={b.id} icon="help" title={b.title} sub={b.words} to={config.apiMode === "mock" ? "/admin/messages" : `/admin/conversation/${b.id}?one=1`} />}
                      </Some>
                    </Group>
                  ) : null}
                  {x.mixes.length || x.tests.length ? (
                    <Group title="Tests and what they mix up">
                      {x.tests.map((t) => (
                        <Row key={t.title} icon="paper" title={t.title} sub={t.words} />
                      ))}
                      {x.mixes.length ? <Row icon="brain" title="Often mixed up" sub={x.mixes.join(". ")} /> : null}
                    </Group>
                  ) : null}
                  {x.recent.length ? <Recent items={x.recent} /> : null}
                </Under>
              ) : null}
            </>
          )
        }
      </Load>
    </Screen>
  );
}
const RANK = { open: 0, done: 1, new: 2 };
const sortLectures = (l: S.Learning["lectures"]) => [...l].sort((a, b) => RANK[a.state] - RANK[b.state]);

function Tasks({ d, may, onRemind, first }: { d: NonNullable<S.Learning["tasks"]>; may: boolean; onRemind: () => void; first: string }) {
  const due = d.items.filter((t) => t.due);
  const rest = d.items.filter((t) => !t.due);
  return (
    <Group title={`Sent ${d.sent} of ${d.total} tasks they must do`}>
      <Some items={[...due, ...rest]} word={(n) => `Show all ${n} tasks`}>
        {(t) => <Row key={t.id} icon="pen" tone={t.due ? "careful" : undefined} title={t.title} sub={t.words} more={t.due && !/not sent/i.test(t.words) ? <Badge tone="careful">Not sent</Badge> : undefined} to={t.to ?? undefined} />}
      </Some>
      {due.length && may ? (
        <Quiet icon="bell" onPress={onRemind} testID="task-remind">
          {`Remind ${first}`}
        </Quiet>
      ) : null}
    </Group>
  );
}

/** Fourteen days as small bars. The words say it too, so nobody has to read a chart. */
function Days({ days }: { days: { day: string; min: number }[] }) {
  const { c, rem } = useLook();
  if (!days.length) return null;
  const top = Math.max(...days.map((d) => d.min), 1);
  const on = days.filter((d) => d.min > 0);
  const sum = on.reduce((n, d) => n + d.min, 0);
  const words = on.length ? `Here on ${on.length} of the last ${many(days.length, "day")}, ${many(Math.round(sum / on.length), "minute")} on such a day` : `Not here in the last ${days.length} days`;
  return (
    <Card gap={10} label={words}>
      <T v="bold">{words}</T>
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 4, height: 64 }} aria-hidden>
        {days.map((d) => (
          <View key={d.day} style={{ flex: 1, height: d.min ? Math.max(6, (d.min / top) * 64) : 3, borderRadius: 3, backgroundColor: d.min ? c.blue : c.rest }} />
        ))}
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8, minHeight: rem }}>
        <T v="small">{dayWords(days[0]!.day, true)}</T>
        <T v="small">Today</T>
      </View>
    </Card>
  );
}

function Recent({ items }: { items: S.Learning["recent"] }) {
  const today = todayIn();
  return (
    <Group title="The last things they did">
      <Some items={items} word={() => "Show more"}>
        {(r, i) => <Row key={i} icon="clock" tone="soft" title={r.what} sub={`${at(r.at) === today ? "Today" : dayWords(at(r.at), true)}, ${clock(r.at)}`} />}
      </Some>
    </Group>
  );
}
