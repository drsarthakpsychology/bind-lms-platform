import { useQueries } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { CourseDetail } from "@/api/contract";
import { courseQuery, useCourse } from "@/api/queries";
import { Badge, Blocks, Card, Empty, Group, Icon, Load, Press, Row, Screen, Skeleton, T, useLook } from "@/next/kit";
import { GoOn } from "./go-on";
import { Num } from "./num";
import { useGoOn } from "./use-lectures";
import { enc } from "./words";

type Week = CourseDetail["weeks"][number];
type Lesson = Week["lessons"][number];

/** One lecture in a week: its number is the block, filled when it was watched. */
function LectureRow({ l }: { l: Lesson }) {
  const done = l.state === "done";
  const sub = done ? "Watched" : l.state === "started" ? "You stopped in the middle" : l.state === "live" ? "Live now" : l.state === "later" ? "Opens later" : l.state === "next" ? "Next" : l.hasVideo ? undefined : "To read";
  return (
    <Row
      flat
      lead={<Num tone={done ? "full" : l.state === "started" || l.state === "next" ? "next" : "empty"}>{l.number}</Num>}
      title={l.title}
      sub={sub}
      end={l.openable ? undefined : <Icon name="lock" label="Not open yet" tone="soft" />}
      to={l.openable ? `/lecture/${enc(l.id)}` : undefined}
      label={`Lecture ${l.number}, ${l.title}${sub ? `, ${sub}` : ""}`}
      testID={`lecture-${l.id}`}
    />
  );
}

/** A week: one line, open in place. This week is open. */
function WeekCard({ w, open: start }: { w: Week; open: boolean }) {
  const { c } = useLook();
  const [on, setOn] = React.useState(start);
  const word = w.isFuture ? "Opens later" : w.total ? (w.done >= w.total ? "All watched" : `${w.done} of ${w.total} watched`) : "Files";
  return (
    <Card pad={false} gap={0} testID={`week-${w.num}`}>
      <Press onPress={() => setOn((o) => !o)} label={`Week ${w.num}, ${word}`} state={{ expanded: on }} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14 }}>
        <View style={{ flex: 1, gap: 1 }}>
          <T v="h3">{`Week ${w.num}`}</T>
          <T v="small">{word}</T>
        </View>
        {w.isCurrent ? <Badge tone="word" icon="pin">This week</Badge> : null}
        <Icon name={on ? "up" : "down"} tone="word" size="small" />
      </Press>
      {on ? (
        <View style={{ paddingBottom: 6 }}>
          {w.lessons.map((l) => (
            <View key={l.id} style={{ borderTopWidth: 1, borderColor: c.line }}>
              <LectureRow l={l} />
            </View>
          ))}
          {w.assignments.map((a) => (
            <View key={a.id} style={{ borderTopWidth: 1, borderColor: c.line }}>
              <Row flat icon="pen" title={a.title} sub={a.status === "graded" ? "Checked" : a.status === "submitted" ? "With Kavya" : "To send"} to={a.openable && a.lessonId ? `/assignment/${enc(a.lessonId)}` : undefined} />
            </View>
          ))}
          {w.materials.map((m) => (
            <View key={m.id} style={{ borderTopWidth: 1, borderColor: c.line }}>
              <Row flat icon="paper" title={m.title} sub={m.meta || "File"} to={m.openable ? `/material/${enc(m.id)}` : undefined} />
            </View>
          ))}
          {!w.lessons.length && !w.assignments.length && !w.materials.length ? <T tone="soft" style={{ padding: 16 }}>Nothing here yet.</T> : null}
        </View>
      ) : null}
    </Card>
  );
}

function Weeks({ d }: { d: CourseDetail }) {
  if (d.empty || !d.weeks.length)
    return (
      <Empty title="The lectures come soon" pose="rest">
        You get a notice when the first one is open.
      </Empty>
    );
  const now = d.weeks.find((w) => w.isCurrent) ?? d.weeks.find((w) => w.done < w.total) ?? d.weeks[0]!;
  return (
    <View style={{ gap: 10 }}>
      {d.weeks.map((w) => (
        <WeekCard key={w.num} w={w} open={w.num === now.num} />
      ))}
    </View>
  );
}

const Watched = ({ done, all }: { done: number; all: number }) => (all > 0 && all <= 40 ? <Blocks kind="points" of={all} done={done} label={`${done} of ${all} lectures watched`} /> : null);

/** Lectures: carry on first, then every week. With one course its weeks stand here; with more, each course has its page. */
export function Lectures({ tab }: { tab?: boolean }) {
  const on = useGoOn();
  const courses = on.q.data?.courses ?? [];
  const one = courses.length === 1 ? courses[0]! : null;
  const [detail] = useQueries({ queries: [{ ...courseQuery(one?.id ?? ""), enabled: !!one }] });
  return (
    <Screen title="Lectures" back={tab ? undefined : "/learn"} testID="lectures" onRefresh={() => Promise.all([on.q.refetch(), one ? detail.refetch() : null])}>
      <Load
        q={on.q}
        skeleton="blue"
        what="your lectures"
        isEmpty={(d) => !d.courses.length}
        empty={
          <Empty title="No lectures yet" pose="rest">
            Your course opens on its first day. You get a notice.
          </Empty>
        }
      >
        {() => (
          <View style={{ gap: 14 }}>
            <GoOn on={on} />
            {one ? (
              <Group title={one.title} end={<T v="small">{`${one.completedCount} of ${one.totalLessons} watched`}</T>} gap={10}>
                <Watched done={one.completedCount} all={one.totalLessons} />
                <Load q={detail} skeleton={<Skeleton kind="rows" n={4} />} what="the weeks">
                  {(d) => <Weeks d={d} />}
                </Load>
              </Group>
            ) : (
              <Group title="Your courses" gap={10}>
                {courses.map((c) => (
                  <Card key={c.id} to={`/course/${enc(c.id)}`} gap={8} label={`${c.title}, ${c.completedCount} of ${c.totalLessons} watched`}>
                    <T v="h3">{c.title}</T>
                    <Watched done={c.completedCount} all={c.totalLessons} />
                    <T v="small">{c.completedCount >= c.totalLessons && c.totalLessons ? "All watched" : `${c.completedCount} of ${c.totalLessons} watched${c.next ? `. Next: ${c.next.title}` : ""}`}</T>
                  </Card>
                ))}
              </Group>
            )}
          </View>
        )}
      </Load>
    </Screen>
  );
}

/** One course, week by week. */
export function Course() {
  const { courseId = "" } = useLocalSearchParams<{ courseId: string }>();
  const q = useCourse(String(courseId));
  const d = q.data;
  return (
    <Screen title={d?.title ?? "Course"} back="/lectures" under={d ? `${d.completedCount} of ${d.totalLessons} watched` : undefined} testID="course" onRefresh={q.refetch}>
      <Load q={q} skeleton="rows" what="this course">
        {(x) => (
          <View style={{ gap: 12 }}>
            <Watched done={x.completedCount} all={x.totalLessons} />
            <Weeks d={x} />
          </View>
        )}
      </Load>
    </Screen>
  );
}
