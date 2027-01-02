import * as React from "react";

import type { AdminLessonRow, AdminLessons, LessonStatus } from "@/admin/contract";
import { inOrder, orderChanges, stepLecture, type Slot } from "@/admin/lecture-order";
import { courseTitleProblem } from "@/admin/ops";
import { createStore } from "@/lib/store";
import { lectureCalls, lecturesKey, useLectures, useWatched } from "@/next/api/teaching";
import { Badge, Beside, Button, Card, Empty, Field, FilterButton, Group, later, Link, Load, Notice, open, Options, Panel, Quiet, Round, Row, Screen, Search, Showing, SwipeRow, T, type BadgeTone } from "@/next/kit";
import { attempt, patch, useMay } from "./shared";
import { opensWhenReady, opensWords } from "./opens-words";
import { shareWords, stopUpload, tryAgain, uploadStore } from "./uploads";
import { plural } from "./words";

export const STATE: Record<LessonStatus, { word: string; tone: BadgeTone; icon: "eye" | "lock" | "cross" }> = {
  unlocked: { word: "Open", tone: "good", icon: "eye" },
  live: { word: "Coming soon", tone: "word", icon: "lock" },
  hidden: { word: "Hidden", tone: "plain", icon: "cross" },
};
/** What is wrong or special with a lecture, in one word. */
export function lectureBadge(l: AdminLessonRow): { word: string; tone: BadgeTone } {
  if (l.prep?.late && !l.prep.ready) return { word: l.prep.failed ? "Video not prepared" : "Video takes long", tone: "problem" };
  if (l.video === "failed") return { word: "Video could not be read", tone: "problem" };
  if (l.video === "getting-ready") return { word: "Video is getting ready", tone: "careful" };
  if (!l.hasVideo || l.video === "none") return { word: "No video", tone: "careful" };
  return { word: STATE[l.status].word, tone: STATE[l.status].tone };
}
/** Open, coming soon or hidden: at once. Press another one to change it back. */
export function setLectureState(l: AdminLessonRow, status: LessonStatus): void {
  if (status === l.status) return;
  // The server keeps the wish and opens it when the video is ready: nothing is shown as open before.
  const waits = status === "unlocked" && l.video === "getting-ready";
  let back = () => {};
  later({
    policy: "lecture.state",
    word: waits ? "Opens when the video is ready" : status === "unlocked" ? `${l.title} is open` : status === "live" ? "Shown as coming soon" : "Hidden",
    show: () => {
      back = patchLecture(l.id, waits ? { opensAt: new Date().toISOString() } : { status });
    },
    back: () => back(),
    run: () => lectureCalls.setLessonStatus(l.id, status),
    changes: "lecture.change",
  });
}
export const patchLecture = (id: string, x: Partial<AdminLessonRow>) => patch<AdminLessons>(lecturesKey, (d) => ({ ...d, courses: d.courses.map((c) => ({ ...c, lessons: c.lessons.map((l) => (l.id === id ? { ...l, ...x } : l)) })) }));

/** The course on top, kept while the app is open. */
const courseStore = createStore<{ id: string | null }>({ id: null });
type Only = { state: LessonStatus | null; task: boolean };
const NONE: Only = { state: null, task: false };

/** T7. Every lecture, and what students see of it. */
export function Lectures() {
  const q = useLectures(true);
  const watched = useWatched();
  const { may, line } = useMay();
  const picked = courseStore.use((s) => s.id);
  const [find, setFind] = React.useState("");
  const [only, setOnly] = React.useState<Only>(NONE);
  const [folds, setFolds] = React.useState<Record<string, boolean>>({});
  const [panel, setPanel] = React.useState<null | "course" | "filter" | "more" | "one" | "new">(null);
  const [one, setOne] = React.useState<string | null>(null);
  const [order, setOrder] = React.useState<Slot[] | null>(null);
  const ups = uploadStore.use((s) => s.list);
  const courses = q.data?.courses ?? [];
  const course = courses.find((c) => c.id === picked) ?? courses.find((c) => c.published) ?? courses[0];
  const all = course?.lessons ?? [];
  const hidden = all.filter((l) => l.status === "hidden").length;
  const needle = find.trim().toLowerCase();
  const list = all.filter((l) => (!needle || l.title.toLowerCase().includes(needle)) && (!only.state || l.status === only.state) && (!only.task || !!l.task));
  const slots: Slot[] = order ?? inOrder(all.map((l) => ({ id: l.id, week: l.week ?? 1, order: l.order ?? 0 })));
  const weeks = [...new Set(slots.map((s) => s.week))].sort((a, b) => (order ? a - b : b - a));
  const searching = !!needle || !!only.state || only.task;
  const on = Number(!!only.state) + Number(only.task);
  const lecture = all.find((l) => l.id === one) ?? null;
  const by = new Map(all.map((l) => [l.id, l]));
  const row = (l: AdminLessonRow) => {
    const b = lectureBadge(l);
    const w = watched.data?.[l.id];
    const sub = opensWhenReady(l) ? "Opens when the video is ready" : l.opensAt && l.status !== "unlocked" ? `Opens ${opensWords(l.opensAt)}` : l.status === "unlocked" && w ? `${w.watched} of ${w.of} watched it${l.task?.live ? `. ${w.sent} sent the task` : ""}` : l.task ? (l.task.live ? "With a task" : "The task is hidden") : undefined;
    if (order)
      return (
        <Card key={l.id}>
          <T v="bold">{l.title}</T>
          <T v="small">{`Week ${slots.find((s) => s.id === l.id)?.week ?? 1}`}</T>
          <Beside min={6}>
            <Quiet icon="up" onPress={() => setOrder(stepLecture(slots, l.id, "up"))} label={`${l.title} up`} testID={`up-${l.id}`}>
              Up
            </Quiet>
            <Quiet icon="down" onPress={() => setOrder(stepLecture(slots, l.id, "down"))} label={`${l.title} down`} testID={`down-${l.id}`}>
              Down
            </Quiet>
          </Beside>
        </Card>
      );
    const face = (
      <Row
        key={l.id}
        icon="play"
        title={<T v="bold" style={may ? { paddingRight: 34 } : undefined}>{l.title}</T>}
        sub={sub}
        more={<Badge tone={b.tone} icon={b.word === STATE[l.status].word ? STATE[l.status].icon : undefined}>{b.word}</Badge>}
        label={`${l.title}, ${b.word}`}
        to={`/admin/lecture/${l.id}`}
        testID={`lecture-${l.id}`}
      />
    );
    return may ? (
      <SwipeRow key={l.id} yes={l.status !== "unlocked" && l.hasVideo ? { word: "Open it", icon: "eye", run: () => setLectureState(l, "unlocked") } : undefined} more={{ run: () => (setOne(l.id), setPanel("one")) }} testID={`swipe-${l.id}`}>
        {face}
      </SwipeRow>
    ) : (
      face
    );
  };
  const saveOrder = () =>
    attempt(() => lectureCalls.saveOrder(course!.id, { items: orderChanges(all.map((l) => ({ id: l.id, week: l.week ?? 1, order: l.order ?? 0 })), order!) }), "lecture.change", "The order is saved").then(() => setOrder(null));

  return (
    <Screen
      title={order ? "Change the order" : "Lectures"}
      under={order || !q.data ? undefined : `${plural(all.length, "lecture")}${hidden ? `, ${hidden} hidden` : ""}`}
      over={course?.title}
      onOver={courses.length > 1 && !order ? () => setPanel("course") : undefined}
      back="/admin/teaching"
      testID="lectures"
      side={order ? <Round icon="cross" label="Keep the old order" onPress={() => setOrder(null)} /> : <Round icon="more" label="More" onPress={() => setPanel("more")} testID="lectures-more" />}
      onRefresh={() => Promise.all([q.refetch(), watched.refetch()])}
      dock={
        !may || !course ? undefined : order ? (
          <Button icon="check" needsNet onPress={saveOrder}>
            Save the order
          </Button>
        ) : (
          <Button icon="plus" onPress={() => open(`/admin/lectures/add?course=${course.id}`)} testID="add-lecture">
            Add a lecture
          </Button>
        )
      }
    >
      {line}
      {ups.map((u) => (
        <Notice key={u.id} icon="video" tone={u.state === "failed" ? "problem" : u.state === "sending" || u.state === "sent" ? "word" : "careful"} word={u.state === "failed" ? "Try again" : u.state === "held" ? "Go on" : u.state === "lost" ? "Choose it" : u.save || u.replaces ? undefined : "Go on"} onPress={u.state === "failed" || u.state === "held" ? () => tryAgain(u.id) : u.state === "lost" && u.replaces ? () => open(`/admin/lecture/${u.replaces}`) : u.state === "lost" ? () => open(`/admin/lectures/add?course=${u.courseId}&upload=${u.id}`) : u.save || u.replaces ? undefined : () => open(`/admin/lectures/add?course=${u.courseId}&upload=${u.id}`)}>
          {`${u.save?.title ?? u.video.name}: ${shareWords(u)}`}
        </Notice>
      ))}
      {ups.some((u) => u.state === "failed") ? <Link onPress={() => ups.filter((u) => u.state === "failed").forEach((u) => stopUpload(u.id))}>Forget the video that failed</Link> : null}
      <Load q={q} skeleton="rows" n={6} what="the lectures">
        {() =>
          !course ? (
            <Empty title="No course yet" button={may ? "Make a course" : undefined} onPress={() => setPanel("new")}>
              Lectures live in a course. Make the first one.
            </Empty>
          ) : !all.length ? (
            <Empty title="No lectures yet">Add the first one. It stays hidden until you open it.</Empty>
          ) : (
            <>
              {!order && all.length > 8 ? <Search value={find} onChange={setFind} hint="Name of a lecture" side={<FilterButton on={on} onPress={() => setPanel("filter")} />} /> : null}
              {on ? <Showing onClear={() => setOnly(NONE)}>{`Showing ${[only.state ? STATE[only.state].word.toLowerCase() : "", only.task ? "with a task" : ""].filter(Boolean).join(", ")}`}</Showing> : null}
              {!course.published ? <Notice tone="careful" word="See it" onPress={() => open(`/admin/course/${course.id}`)}>This course is a draft. Students do not see it.</Notice> : null}
              {searching ? (
                list.length ? (
                  list.map(row)
                ) : (
                  <T tone="soft">Nothing fits. Try another word or filter.</T>
                )
              ) : (
                weeks.map((w, i) => {
                  const inWeek = slots.filter((s) => s.week === w).map((s) => by.get(s.id)).filter((l): l is AdminLessonRow => !!l);
                  const shown = !!order || (folds[w] ?? (i === 0 || all.length <= 8));
                  if (!shown) {
                    const wrong = inWeek.filter((l) => l.status !== "unlocked" || !l.hasVideo).length;
                    return <Row key={w} icon="down" title={`Week ${w}`} sub={`${plural(inWeek.length, "lecture")}${wrong ? `, ${wrong} not open` : ""}`} onPress={() => setFolds({ ...folds, [w]: true })} testID={`week-${w}`} />;
                  }
                  return (
                    <Group key={w} title={`Week ${w}`} end={order || all.length <= 8 ? undefined : <Link onPress={() => setFolds({ ...folds, [w]: false })} label={`Close week ${w}`} testID={`week-${w}`}>Close</Link>}>
                      {inWeek.map(row)}
                    </Group>
                  );
                })
              )}
            </>
          )
        }
      </Load>

      <Panel open={panel === "course"} onClose={() => setPanel(null)} title="Which course?">
        {courses.map((c) => (
          <Row key={c.id} title={c.title} sub={`${plural(c.lessons.length, "lecture")}. ${c.published ? "Open to students" : "Draft"}`} picked={c.id === course?.id} onPress={() => (courseStore.set({ id: c.id }), setPanel(null))} />
        ))}
      </Panel>
      <Panel open={panel === "filter"} onClose={() => setPanel(null)} title="Show only" foot={<Button onPress={() => setPanel(null)}>Show</Button>}>
        {(Object.keys(STATE) as LessonStatus[]).map((s) => (
          <Row key={s} title={STATE[s].word} sub={plural(all.filter((l) => l.status === s).length, "lecture")} picked={only.state === s} onPress={() => setOnly({ ...only, state: only.state === s ? null : s })} />
        ))}
        <Row title="With a task" sub={plural(all.filter((l) => l.task).length, "lecture")} picked={only.task} onPress={() => setOnly({ ...only, task: !only.task })} />
      </Panel>
      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="Lectures">
        <Options
          items={[
            ...(course ? [{ icon: "book" as const, title: "This course", sub: "Name, files, people, open or draft", onPress: () => (setPanel(null), open(`/admin/course/${course.id}`)), testID: "to-course" }] : []),
            ...(may && all.length > 1 ? [{ icon: "list" as const, title: "Change the order", onPress: () => (setOrder(slots), setPanel(null)) }] : []),
            ...(may ? [{ icon: "pen" as const, title: "What every new lecture starts with", sub: "The usual task", onPress: () => (setPanel(null), open("/admin/lecture/usual/task")), testID: "usual-task" }] : []),
            { icon: "eye" as const, title: "See it as a student", onPress: () => (setPanel(null), open("/admin/as-student")) },
            ...(may ? [{ icon: "plus" as const, title: "New course", onPress: () => setPanel("new") }] : []),
          ]}
        />
      </Panel>
      <NewCourse open={panel === "new"} onClose={() => setPanel(null)} onMade={(id) => (courseStore.set({ id }), setPanel(null), open(`/admin/course/${id}`))} />
      <Panel open={panel === "one" && !!lecture} onClose={() => setPanel(null)} title={lecture?.title ?? ""}>
        {lecture ? (
          <Options
            items={[
              ...(["unlocked", "live", "hidden"] as const).filter((s) => s !== lecture.status).map((s) => ({ icon: STATE[s].icon, title: s === "unlocked" ? "Open it" : s === "live" ? "Show as coming soon" : "Hide it", sub: s === "unlocked" ? "Students can watch it" : s === "live" ? "Students see the name, with a lock" : "Students do not see it", onPress: () => (setPanel(null), setLectureState(lecture, s)) })),
              { icon: "pen" as const, title: "Change", onPress: () => (setPanel(null), open(`/admin/lecture/${lecture.id}`)) },
              { icon: "paper" as const, title: "The task", onPress: () => (setPanel(null), open(`/admin/lecture/${lecture.id}/task`)) },
              ...(lecture.task ? [{ icon: "people" as const, title: "Work students sent", onPress: () => (setPanel(null), open(`/admin/work?lecture=${lecture.id}`)) }] : []),
            ]}
          />
        ) : null}
      </Panel>
    </Screen>
  );
}

function NewCourse({ open: on, onClose, onMade }: { open: boolean; onClose: () => void; onMade: (id: string) => void }) {
  const [name, setName] = React.useState("");
  const [tried, setTried] = React.useState(false);
  const fault = courseTitleProblem(name);
  return (
    <Panel open={on} onClose={onClose} title="New course" foot={<Button icon="plus" needsNet onPress={() => (setTried(true), fault ? undefined : attempt(() => lectureCalls.createCourse({ title: name.trim(), published: false }), "lecture.change").then((r) => (setName(""), onMade(r.id))))}>Make it</Button>}>
      <Field label="Name" value={name} onChange={setName} max={200} error={tried ? fault : null} />
      <T tone="soft">It starts as a draft. Students see it when you open it.</T>
    </Panel>
  );
}
