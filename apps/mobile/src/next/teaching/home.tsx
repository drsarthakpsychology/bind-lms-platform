import * as React from "react";

import type { AdminSession } from "@/clinic/contract";
import { useBatch, useClass, useLectures, useMistakes, useSessions, useWork } from "@/next/api/teaching";
import { addDays, Badge, BlueCard, Button, Card, Load, mondayOf, open, Quiet, Row, Screen, Skeleton, T, timeWords, todayIn } from "@/next/kit";
import { useStart } from "./session-run";
import { useBatchTop, useMay } from "./shared";
import { cap, expected, inThisWeek, placeWords, plural, startOf, whatOf, whenWords } from "./words";

/** T1. What is next to teach, and what came back. It never grows, with one student or 200. */
export function TeachingHome() {
  const batch = useBatchTop();
  const today = todayIn();
  const q = useSessions(batch.id, mondayOf(today), addDays(today, 60));
  const work = useWork();
  const lectures = useLectures();
  const klass = useClass();
  const { line } = useMay();
  const list = (q.data ?? []).filter((s) => s.status !== "cancelled");
  // One that runs stays in front until he ends it, whatever the clock says.
  const running = list.find((s) => s.date === today && (s.tracking?.state === "tracking" || s.tracking?.state === "stopped"));
  const next = running ?? list.find((s) => s.date >= today && s.tracking?.state !== "ended" && s.tracking?.state !== "closed");
  const wait = (work.data ?? []).filter((w) => w.state === "sent");
  const oldest = wait[0];
  const all = lectures.data?.courses.flatMap((c) => c.lessons) ?? [];
  const hidden = all.filter((l) => l.status === "hidden").length;
  const behind = (klass.data?.students ?? []).filter((s) => s.behind && s.account === "active" && (!batch.id || s.cohorts.some((c) => c.id === batch.id))).length;
  const week = list.filter((s) => inThisWeek(s.date)).length;
  // The blue card names the next session: only what it does not say stands here.
  const news = !q.data ? undefined : running ? `${whatOf(running).what} is running` : next ? undefined : wait.length ? `${plural(wait.length, "answer")} wait${wait.length === 1 ? "s" : ""} for you` : "Nothing waits in Teaching";
  const refresh = () => Promise.all([q.refetch(), work.refetch(), lectures.refetch(), klass.refetch()]);
  return (
    <Screen {...batch.top} title="Teaching" under={news} onRefresh={refresh} testID="teaching">
      <Load q={q} skeleton="blue" what="the sessions">
        {() => (next ? <NextCard s={next} running={!!running} /> : <NoSession first={!all.length && !(q.data ?? []).length} />)}
      </Load>
      {next && next.date !== today ? (
        <Quiet icon="plus" onPress={() => open("/admin/sessions/edit")} testID="add-session">
          Add a session
        </Quiet>
      ) : null}
      {work.isPending ? <Skeleton kind="rows" n={1} /> : <Row icon="paper" title="Work students sent" sub={oldest ? `${oldest.name}, ${startOf(oldest.lesson)}` : "Nothing to check now"} end={wait.length ? <Badge tone="word">{`${wait.length} to check`}</Badge> : undefined} to="/admin/work" testID="to-work" />}
      <Row icon="calendar" title="Sessions" sub={q.data ? (week ? `${week} this week` : "None this week") : undefined} to="/admin/sessions" testID="to-sessions" />
      <Row icon="play" title="Lectures" sub={lectures.data ? `${plural(all.length, "lecture")}${hidden ? `, ${hidden} hidden` : ""}` : undefined} to="/admin/lectures" testID="to-lectures" />
      <Row icon="people" title="The class" sub={klass.data ? (behind ? `${behind} are behind` : "Nobody is behind") : undefined} to="/admin/class" testID="to-class" />
      {line}
      {batch.panel}
    </Screen>
  );
}

function NextCard({ s, running }: { s: AdminSession; running: boolean }) {
  const { may } = useMay();
  const { start } = useStart();
  const { id } = useBatch();
  const mistakes = useMistakes(id);
  const m = mistakes.data?.items[0];
  const { what, topic } = whatOf(s);
  const today = s.date === todayIn();
  const n = s.counts;
  return (
    <BlueCard
      icon="people"
      kind={topic || what}
      lead={running ? `Since ${timeWords(s.start)}` : `${cap(whenWords(s.date))} until ${timeWords(s.end)}`}
      big={running ? `${n.in + n.out} of ${expected(s)}` : timeWords(s.start)}
      facts={[{ icon: "door", text: placeWords(s) }, m && !running ? { icon: "brain", text: `Many mix up ${m.label}. ${m.students} of ${m.of} students.` } : null]}
      to={`/admin/session/${s.id}`}
      testID="next-session"
    >
      {running ? (
        <Button icon="qr" onPress={() => open(`/admin/session/${s.id}/code`)} testID="show-code">
          Show the code
        </Button>
      ) : today && may ? (
        <Button icon="play" needsNet onPress={() => start(s.id)} testID="start">
          Start
        </Button>
      ) : null}
    </BlueCard>
  );
}

function NoSession({ first }: { first: boolean }) {
  return (
    <Card>
      <T v="h2">{first ? "Add your first session or lecture" : "No session planned"}</T>
      <T tone="soft">{first ? "Students see it at once in their app." : "Add one, or make one repeat every week."}</T>
      <Button icon="plus" onPress={() => open("/admin/sessions/edit")} testID="add-session">
        Add a session
      </Button>
      {first ? (
        <Quiet icon="video" onPress={() => open("/admin/lectures/add")}>
          Add a lecture
        </Quiet>
      ) : null}
    </Card>
  );
}
