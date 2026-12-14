import { MonitorUp } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Button, Field, Row, RowsSkeleton, Sheet } from "@/ds";
import { openLink } from "@/lib/open";
import { config } from "@/lib/config";
import { space, useTheme } from "@/theme";
import { useAdminAction } from "../api";
import type { AdminLessonRow, LessonStatus } from "../contract";
import { ConfirmSheet, FilterChips, Loaded, Notice, OptionRow, Quiet, Status } from "../kit";
import { LESSON_ORDER, LESSON_STATUS, lessonTitleProblem, opsCalls, useLessons } from "../ops";
import { useAdminRole } from "../role";
import { EmptyState, Group, Locked, Panel, Screen } from "../ui";

/**
 * The confirm sheet's words for a status change, from where it starts. Only a
 * change that takes something away from students is shown as a warning.
 * Pure, so it is tested.
 */
export function statusChangeWords(title: string, from: LessonStatus, to: LessonStatus): { title: string; body: string; confirm: string; danger: boolean } {
  if (to === "unlocked") return { title: `Unlock ${title}?`, body: "Students can see it and play it now.", confirm: "Unlock", danger: false };
  if (to === "live" && from === "hidden") return { title: `Show ${title} as coming soon?`, body: "Students see it in the course with a lock. They cannot play it until you unlock it.", confirm: "Show it locked", danger: false };
  if (to === "live") return { title: `Lock ${title}?`, body: "Students still see it, but it will not play. Their progress is kept.", confirm: "Lock it", danger: true };
  return { title: `Hide ${title}?`, body: "It disappears from every student's course at once. Their progress is kept. You can show it again any time.", confirm: "Hide it", danger: true };
}

/** The server's plain line after a change (for example the task's due time could not be set on unlock), or null. Pure, so it is tested. */
export function lessonNotice(r: unknown): string | null {
  const n = r && typeof r === "object" ? (r as { notice?: unknown }).notice : null;
  return typeof n === "string" && n.trim() ? n.trim() : null;
}

const lessonMeta = (l: AdminLessonRow) => [l.week !== null ? `Week ${l.week}` : null, l.hasVideo ? null : "No video yet"].filter(Boolean).join(" · ") || undefined;

/** One lesson: its status, one tap to change (asks first), and its title. */
function LessonSheet({ lesson, statusReady, onClose, onNotice }: { lesson: AdminLessonRow | null; statusReady: boolean; onClose: () => void; onNotice: (line: string) => void }) {
  const { viewOnly } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [ask, setAsk] = React.useState<LessonStatus | null>(null);
  const [title, setTitle] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [id, setId] = React.useState<string | null>(null);
  if (lesson && lesson.id !== id) {
    setId(lesson.id);
    setTitle(lesson.title);
    setError(null);
    setAsk(null);
  }
  if (!lesson) return <Sheet open={false} onClose={onClose} />;
  const words = ask ? statusChangeWords(lesson.title, lesson.status, ask) : null;
  const setStatus = async () => {
    const to = ask;
    if (!to) return;
    const r = await run("switch", () => opsCalls.setLessonStatus(lesson.id, to), { done: (x) => lessonNotice(x) ?? `${lesson.title}: ${LESSON_STATUS[to].label.toLowerCase()}`, tag: "lesson-status" });
    setAsk(null);
    if (r) {
      const n = lessonNotice(r);
      if (n) onNotice(n);
      onClose();
    }
  };
  const rename = async () => {
    const p = lessonTitleProblem(title);
    if (p) return setError(p);
    setError(null);
    const r = await run("switch", () => opsCalls.renameLesson(lesson.id, title.trim()), { done: "Title saved", tag: "lesson-title" });
    if (r) onClose();
  };
  const changedTitle = title.trim() !== lesson.title;
  return (
    <>
      <Sheet open={!ask} onClose={onClose} title={lesson.title} testID="lesson-sheet">
        <View style={{ gap: space[4] }}>
          {statusReady ? (
            <Locked>
              <View accessibilityRole="radiogroup" accessibilityLabel={`${lesson.title}: what students see`}>
                {LESSON_ORDER.map((s) => (
                  <OptionRow key={s} label={LESSON_STATUS[s].label} meta={LESSON_STATUS[s].about} on={lesson.status === s} onPress={() => (s === lesson.status || viewOnly ? undefined : setAsk(s))} testID={`lesson-state-${s}`} />
                ))}
              </View>
            </Locked>
          ) : (
            <Notice tone="warn">Hiding and locking lessons needs a database step first. Every lesson is open for now.</Notice>
          )}
          {viewOnly ? null : (
            <>
              <Field label="Title" value={title} onChangeText={setTitle} error={error} maxLength={200} testID="lesson-title" />
              <Button label={changedTitle ? "Save title" : "No changes"} disabled={!changedTitle} busy={busy === "lesson-title"} onPress={() => void rename()} testID="lesson-title-save" />
            </>
          )}
          <Button kind="text" full label="Close" onPress={onClose} />
        </View>
      </Sheet>
      <ConfirmSheet open={!!ask} onClose={() => setAsk(null)} title={words?.title ?? ""} body={words?.body ?? ""} confirm={words?.confirm ?? "Save"} danger={words?.danger} busy={busy === "lesson-status"} onConfirm={() => void setStatus()} testID="lesson-confirm" />
    </>
  );
}

/**
 * Lessons: each course's lessons with what students see (Hidden, Yet to be
 * live, Unlocked). A tap opens the lesson: change its status (asks first) or
 * its title. Uploading lectures stays on the website.
 */
export function AdminLessonsScreen() {
  const c = useTheme();
  const q = useLessons();
  const [course, setCourse] = React.useState("");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const all = q.data?.courses ?? [];
  const open = all.flatMap((x) => x.lessons).find((l) => l.id === openId) ?? null;
  return (
    <Screen title="Lessons" lead="What students see in each course" testID="admin-lessons" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Loaded q={q} soon what="lessons" skeleton={<RowsSkeleton rows={6} />}>
        {(d) => {
          const shown = d.courses.filter((x) => !course || x.id === course);
          return (
            <View style={{ gap: space[5] }}>
              {notice ? (
                <Notice tone="warn" testID="lessons-notice" action={<Button kind="text" label="Close" onPress={() => setNotice(null)} testID="lessons-notice-close" />}>
                  {notice}
                </Notice>
              ) : null}
              <Row title="Uploads are done on the website" meta="Add a lecture or change its video from a computer" icon={<MonitorUp size={20} color={c.ink} />} onPress={() => void openLink(`${config.site}/admin/courses`)} testID="lessons-website" />
              {d.courses.length > 1 ? <FilterChips label="Course" value={course} onChange={setCourse} options={[{ id: "", name: "All" }, ...d.courses.map((x) => ({ id: x.id, name: x.title }))]} testID="lessons-course" /> : null}
              {!d.courses.length ? <EmptyState title="No courses yet" body="Make a course on the website first." /> : null}
              {shown.map((x) => (
                <Group key={x.id} title={x.title} count={x.lessons.length || undefined}>
                  {x.lessons.length ? (
                    <Panel rows>
                      {x.lessons.map((l) => (
                        <Row key={l.id} testID={`lesson-${l.id}`} title={l.title} meta={lessonMeta(l)} trailing={<Status tone={LESSON_STATUS[l.status].tone}>{LESSON_STATUS[l.status].label}</Status>} onPress={() => setOpenId(l.id)} />
                      ))}
                    </Panel>
                  ) : (
                    <Quiet>No lessons in this course yet.</Quiet>
                  )}
                </Group>
              ))}
            </View>
          );
        }}
      </Loaded>
      <LessonSheet lesson={open} statusReady={q.data?.statusReady ?? true} onClose={() => setOpenId(null)} onNotice={setNotice} />
    </Screen>
  );
}
