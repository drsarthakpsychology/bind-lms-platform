
import { SochSpot } from "@/soch";
import { Bookmark, BookOpen, CirclePlay, ClipboardList, MessageCircleQuestion, NotebookText, Pill as PillIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { CourseSummary, CourseWeek } from "@/api/contract";
import { useAssignments } from "@/api/learn";
import { go, pushOnce } from "@/api/prefetch";
import { useCourse, useCourses, useMe, useStudyHome } from "@/api/queries";
import { Block, BlockGrid, Button, Jyo, Label, Pebbles, QuietEmpty, Screen, Skeleton } from "@/ds";
import { toast } from "@/ds/toast";
import { LabShelf } from "@/lab/entries";
import { Enter, ProgressFill, StaggerList } from "@/motion";
import { openTarget } from "@/nav/targets";
import { hasStudy, STUDY_MODULES, STUDY_NOTES } from "@/nav/study";
import { TabTop } from "@/nav/top";
import { layout, space } from "@/theme";
import { dueWord, openCount } from "./assignments";
import { nextLine } from "./lectures";
import { Group, Pill, StateMark, Tile, TilesSkeleton } from "./parts";

/**
 * Learn, the tab, as tiles:
 *   1. the lecture to carry on with (lime; it grows into the lecture)
 *   2. Medicines (blue), Study, Quick notes, Lectures
 *   3. this week's lectures and what is due
 *   4. Assignments, Doubts, Saved
 *   5. the Casebook and the Lab, when they are open
 */

/** The next lecture, with how much of the course is watched. */
function Resume({ course }: { course: CourseSummary }) {
  const n = course.next;
  if (!n) return null;
  const pct = course.totalLessons ? Math.round((course.completedCount / course.totalLessons) * 100) : 0;
  const meta = [nextLine(n), n.midway ? "You stopped part way" : null].filter(Boolean).join(" · ");
  return (
    <Block wide tone="lime" label={n.midway ? "Continue" : course.started ? "Next lecture" : "Start here"} title={n.title} note={meta} grow={() => openTarget(n.target)} testID="learn-resume">
      <ProgressFill pct={pct} height={6} delay={300} color="#111111" track="rgba(17,17,17,0.18)" />
    </Block>
  );
}

/** The week the cohort is in (or the first one with something left to watch). */
export function weekNow(weeks: CourseWeek[]): CourseWeek | null {
  return weeks.find((w) => w.isCurrent) ?? weeks.find((w) => !w.isFuture && w.done < w.total) ?? null;
}

function ThisWeek({ courseId }: { courseId: string }) {
  const q = useCourse(courseId);
  const assignments = useAssignments();
  const [now] = React.useState(() => Date.now());
  const all = () => go(`/course/${encodeURIComponent(courseId)}`);
  const head = (n?: number) => <Label action={<Button kind="text" small label="All lectures" onPress={all} testID="learn-week-all" />}>{n ? `This week · Week ${n}` : "This week"}</Label>;
  if (!q.data)
    return q.isError ? null : (
      <Group>
        {head()}
        <TilesSkeleton rows={2} />
      </Group>
    );
  const w = weekNow(q.data.weeks);
  if (!w) return null;
  const due = (assignments.data?.items ?? []).filter((a) => a.status === "not_started" && a.week === w.num);
  return (
    <Group>
      {head(w.num)}
      <StaggerList style={{ gap: space[2] }}>
        {w.lessons.slice(0, 4).map((l) => (
          <Tile
            key={l.id}
            testID={`learn-week-${l.id}`}
            title={l.title}
            meta={l.state === "done" ? "Watched" : l.state === "started" ? "Started" : l.state === "next" ? "Up next" : l.state === "live" ? "Opens soon" : l.state === "later" ? "Opens later" : `Lecture ${l.number}`}
            lead={<StateMark state={l.state === "done" ? "done" : l.openable ? "todo" : "locked"} n={l.number} />}
            quiet={!l.openable}
            plain={!l.openable}
            grow={l.openable ? () => go(`/lecture/${encodeURIComponent(l.id)}`) : undefined}
            onPress={l.openable ? undefined : () => toast.show(l.state === "live" ? "This lecture opens soon." : "This lecture opens in a later week.")}
          />
        ))}
        {due.map((a) => (
          <Tile key={a.id} testID={`learn-due-${a.id}`} icon={ClipboardList} title={a.title} meta="Task to hand in" below={dueWord(a.dueAt, now) ? <View style={{ paddingTop: space[1] }}><Pill tone="warm">{dueWord(a.dueAt, now)!}</Pill></View> : undefined} onPress={() => pushOnce(`/assignment/${encodeURIComponent(a.lessonId)}`)} />
        ))}
      </StaggerList>
    </Group>
  );
}

export function LearnHub() {
  const me = useMe();
  const can = me.data?.access.can;
  const lectures = can?.lectures !== false;
  const meds = can?.medicines !== false && !me.data?.access.lecturesOnly;
  const studyOn = hasStudy(me.data);
  const courses = useCourses();
  const study = useStudyHome(studyOn);
  const assignments = useAssignments();
  // To do plus "Do it again" (an older server already lists redo as not started).
  const toHandIn = openCount(assignments.data?.items ?? []);
  const list = courses.data?.courses ?? [];
  const course = list.find((x) => x.next) ?? list[0];
  const loading = lectures && !courses.data && !courses.isError;
  const failed = lectures && courses.isError && !courses.data;
  const nothing = !!courses.data && !list.length && (!studyOn || (!!study.data && !study.data.modules.length));
  const mods = study.data?.modules ?? [];
  const modsDone = mods.filter((m) => m.status.complete).length;

  return (
    <Screen tab area="learn" top={<TabTop />} title="Learn" testID="learn" gap={space[5]} onRefresh={() => void Promise.all([courses.refetch(), study.refetch(), assignments.refetch()])} refreshing={courses.isRefetching || assignments.isRefetching}>
      {loading ? (
        <View testID="learn-skeleton" style={{ gap: space[5] }}>
          <Skeleton w="34%" h={14} />
          <TilesSkeleton card rows={3} />
        </View>
      ) : null}
      {failed ? <QuietEmpty testID="load-error" title="Could not load your lectures" body="Check the internet and try again. What you opened before is still on this phone." action={{ label: "Try again", onPress: () => void courses.refetch() }} /> : null}
      {nothing ? <QuietEmpty testID="learn-empty" art={<SochSpot place="empty" size={88} fallback={<Jyo pose="resting" size={64} />} />} title="Nothing to learn yet" body="Your lectures appear here as soon as your course starts." /> : null}
      {!loading && !nothing ? (
        <BlockGrid testID="learn-tiles">
          {lectures && course?.next ? <Resume course={course} /> : null}
          {meds ? <Block tone="blue" label="Medicines" icon={PillIcon} title="Look one up" onPress={() => go("/medicines")} testID="learn-medicines" /> : null}
          {studyOn ? <Block label="Study" icon={BookOpen} big={mods.length ? `${modsDone}/${mods.length}` : undefined} title={mods.length ? undefined : "Read a topic"} note={mods.length ? "topics done" : undefined} onPress={() => pushOnce(STUDY_MODULES)} testID="learn-modules" /> : null}
          {studyOn ? <Block label="Quick notes" icon={NotebookText} title="Look something up" onPress={() => pushOnce(STUDY_NOTES)} testID="learn-notes" /> : null}
          {lectures ? <Block label="Lectures" icon={CirclePlay} big={course ? `${course.completedCount}/${course.totalLessons}` : undefined} title={course ? undefined : "All your lectures"} note={course ? "watched" : undefined} onPress={() => go("/lectures")} testID="learn-lectures" /> : null}
        </BlockGrid>
      ) : null}
      {lectures && course ? (
        <Enter i={3}>
          <ThisWeek courseId={course.id} />
        </Enter>
      ) : null}
      {!loading && !nothing ? (
        <Enter i={4}>
          <Pebbles
            items={[
              ...(lectures ? [{ label: toHandIn ? `Assignments, ${toHandIn}` : "Assignments", icon: ClipboardList, onPress: () => go("/assignments"), testID: "learn-assignments" }] : []),
              { label: "Doubts", icon: MessageCircleQuestion, onPress: () => go("/doubts"), testID: "learn-doubts" },
              ...(studyOn ? [{ label: "Saved", icon: Bookmark, onPress: () => pushOnce("/saved"), testID: "learn-saved" }] : []),
            ]}
          />
        </Enter>
      ) : null}
      {studyOn && !loading && !nothing ? (
        <Enter i={5}>
          <LabShelf />
        </Enter>
      ) : null}
      <View style={{ height: layout.gutter - space[4] }} />
    </Screen>
  );
}
