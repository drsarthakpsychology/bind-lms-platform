import * as React from "react";
import { View } from "react-native";

import { useDoubts, useMe, useStudyHome } from "@/api/queries";
import { hasStudy } from "@/nav/study";
import { Badge, Beside, Card, ErrorBox, Group, Icon, Row, Screen, Skeleton, T, type IconName } from "@/next/kit";
import { GoOn } from "./go-on";
import { useGoOn } from "./use-lectures";
import { enc } from "./words";

/** One of the two places of Learn. */
function Door({ icon, title, line, to, testID }: { icon: IconName; title: string; line: string; to: string; testID: string }) {
  return (
    <Card to={to} label={`${title}. ${line}`} testID={testID} style={{ flex: 1 }}>
      <Icon name={icon} size="large" tone="word" />
      <View style={{ minHeight: 10 }} />
      <T v="h2">{title}</T>
      <T v="small">{line}</T>
    </Card>
  );
}

/** The Learn tab: carry on where I stopped, then the two separate places, then the other doors. */
export function Learn() {
  const me = useMe().data;
  const study = hasStudy(me);
  const can = me?.access?.can as Record<string, boolean | undefined> | undefined;
  const on = useGoOn();
  const home = useStudyHome(study);
  const mine = useDoubts(true);
  const next = home.data?.next;
  const reading = next && next.kind === "read" ? home.data!.modules.find((m) => m.id === next.moduleId) : undefined;
  const answered = (mine.data?.items ?? []).filter((d) => d.lastReplyBy === "faculty" && d.status !== "solved").length;
  const course = on.course;
  return (
    <Screen title={on.started && on.next?.number ? `Go on with lecture ${on.next.number}` : "Learn"} testID="learn" onRefresh={() => Promise.all([on.q.refetch(), study ? home.refetch() : null])}>
      {on.q.data ? <GoOn on={on} /> : on.q.isError ? <ErrorBox what="your lectures" onRetry={() => on.q.refetch()} error={on.q.error} /> : <Skeleton kind="blue" n={1} />}
      <Beside min={8.4} gap={10}>
        <Door icon="play" title="Lectures" line={course ? `${course.completedCount} of ${course.totalLessons} watched` : "Week by week"} to="/lectures" testID="learn-lectures" />
        {study ? <Door icon="book" title="Subjects" line={"Read about the mind, illness, therapy and law"} to="/subjects" testID="learn-subjects" /> : null}
      </Beside>
      {reading && next?.kind === "read" ? <Row icon="book" title={reading.title} sub={`Go on reading: ${next.label}`} to={`/study/${enc(next.moduleId)}/${enc(next.sectionId)}`} testID="learn-reading" /> : null}
      <Group title="Look it up">
        {can?.medicines === false ? null : <Row icon="pill" title="Medicines" sub="Dose, dangers, who it is for" to="/medicines" />}
        {study ? <Row icon="paper" title="All notes" sub="Short notes, and what each word means" to="/notes" /> : null}
      </Group>
      <Group title="Ask and try">
        {can?.doubts === false ? null : <Row icon="message" title="Doubts" sub="Ask, or help someone" end={answered ? <Badge tone="good">{answered === 1 ? "1 answered" : `${answered} answered`}</Badge> : undefined} to="/doubts" testID="learn-doubts" />}
        {study ? <Row icon="clinic" title="Casebook" sub="Patients to read and think through" to="/casebook" /> : null}
        {study ? <Row icon="star" title="Psychology Lab" sub="Try famous experiments yourself" to="/lab" /> : null}
      </Group>
    </Screen>
  );
}
