import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Video } from "lucide-react";

import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { taskCountsByLesson } from "@/lib/admin/submissions-review";
import { findFrom } from "@/lib/admin/find";
import { openingTimes } from "@/lib/course/lecture-opening";
import { preparingLectures, prepStates } from "@/lib/media/lecture-prep";
import { loadCourseCohorts } from "@/lib/cohorts/admin-data";
import { TASK_KIND_LABELS, kindOf } from "@/lib/course/task";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { CourseShellV2, COURSE_TABS, type CourseTab } from "../../_v2/courses";
import { NewCourseSteps } from "../new/steps";
import { Block, btn } from "../../_v2/kit";
import { CourseActions } from "../course-actions";
import { CoursePeoplePanel } from "./course-people";
import { LectureList, type EditorLecture } from "./lecture-list";
import type { LessonStatus } from "./lesson-status-toggle";
import { MaterialUploader } from "./material-uploader";
import { loadCoursePeople } from "./people-actions";
import { RenameCourse } from "./rename-course";
import { TaskDefaultPanel } from "./task-default";
import { loadDefaultForPage } from "./task-default-actions";

type LessonRow = {
  id: string;
  title: string;
  order_index: number;
  week: number | null;
  requires_assignment: boolean;
  video_storage_path: string | null;
  video_status: string | null;
  description: string | null;
  status: string | null;
};

const timeHasCome = (at: string | undefined): boolean => at !== undefined && Date.parse(at) <= Date.now();

/** A lecture row from the database as the editor shows it. Lectures from before the three states count as unlocked, which is how students see them. */
function toEditorLecture(l: LessonRow, task: EditorLecture["task"], sharedWith: string[], preparing: boolean, counts?: EditorLecture["counts"]): EditorLecture {
  return {
    id: l.id,
    title: l.title,
    description: l.description ?? "",
    week: l.week ?? 1,
    order: l.order_index,
    status: (l.status === "live" || l.status === "hidden" ? l.status : "unlocked") as LessonStatus,
    video: !l.video_storage_path ? "none" : l.video_status === "failed" ? "failed" : (l.video_status === "ready" || l.video_status === null) && !preparing ? "ready" : "processing",
    task,
    needsTask: l.requires_assignment,
    sharedWith,
    counts,
  };
}

/**
 * The course editor. Four tabs, one job each: Lectures (the list, where the
 * work happens), Students, Files, and Settings. Each tab loads only what it
 * shows. A View Admin reads everything; every change is Super Admin only.
 */
export default async function CourseDetailPage({ params, searchParams }: { params: Promise<{ courseId: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Defence in depth: layouts don't re-render on every navigation, so the page
  // re-checks admin itself before reading data.
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const { courseId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(courseId)) notFound();
  const sp = await searchParams;
  const tab: CourseTab = COURSE_TABS.some((t) => t.id === sp.tab) ? (sp.tab as CourseTab) : "lectures";
  const cohortParam = typeof sp.cohort === "string" ? sp.cohort : null;
  const canWrite = isSuperAdmin(me);
  const supabase = await createClient();

  const { data: course } = await supabase.from("courses").select("id, title, is_published").eq("id", courseId).single();
  if (!course) notFound();

  // Just made through New course: say what comes next until the first lecture is in.
  const justMade = canWrite && sp.new === "1" && tab === "lectures";
  let guide: React.ReactNode = null;
  if (justMade) {
    const { count } = await supabase.from("lessons").select("id", { count: "exact", head: true }).eq("course_id", courseId);
    guide = <NewCourseSteps at={(count ?? 0) > 0 ? 3 : 2} />;
  }
  const shell = (children: React.ReactNode) => (
    <CourseShellV2
      courseId={courseId}
      tab={tab}
      name={course.title}
      guide={guide}
      title={canWrite ? <RenameCourse courseId={course.id} title={course.title} /> : course.title}
      published={course.is_published}
      actions={canWrite ? <CourseActions courseId={course.id} isPublished={course.is_published} showOpenBuilder={false} /> : undefined}
    >
      {children}
    </CourseShellV2>
  );

  if (tab === "students") {
    const [people, { count }] = await Promise.all([loadCoursePeople(courseId), supabase.from("lessons").select("id", { count: "exact", head: true }).eq("course_id", courseId)]);
    return shell(<CoursePeoplePanel courseId={courseId} lectureCount={count ?? 0} data={people} />);
  }

  if (tab === "files") {
    const { data: courseMaterials } = await supabase.from("materials").select("id, title, kind, format, size_bytes, url, storage_path").eq("course_id", courseId).is("lesson_id", null).order("sort_order", { ascending: true });
    return shell(
      <Block title="Course files" count={(courseMaterials ?? []).length || undefined}>
        <p className="type-small text-muted-foreground">Handouts and links for the whole course. Files for one lecture are added on that lecture&apos;s page.</p>
        {canWrite ? (
          <p className="flex min-w-0 flex-wrap items-center gap-3 type-small text-muted-foreground">
            <Link href={`/admin/courses/${courseId}?add=video`} className={btn.quiet}>
              <Video aria-hidden /> Upload a video file
            </Link>
            A video goes in as a lecture.
          </p>
        ) : null}
        <MaterialUploader
          courseId={courseId}
          lessonId={null}
          materials={(courseMaterials ?? []).map((m) => ({ id: m.id, title: m.title, kind: m.kind, format: m.format, sizeBytes: m.size_bytes, url: m.url, storagePath: m.storage_path }))}
        />
      </Block>,
    );
  }

  const taskDefault = await loadDefaultForPage();
  if (tab === "settings") {
    return shell(
      <Block title="Default task for new lectures">
        <p className="type-small text-muted-foreground">One default for every course.</p>
        {canWrite ? <TaskDefaultPanel initial={taskDefault} /> : <p className="border-y border-[var(--ds-hairline)] py-6 type-small text-muted-foreground">View only. A Super Admin changes the default task.</p>}
      </Block>,
    );
  }

  const [{ data: lessons }, { data: assignments }, courseCohorts, counts, opens] = await Promise.all([
    supabase
      .from("lessons")
      .select("id, title, order_index, week, requires_assignment, video_storage_path, video_status, description, status")
      .eq("course_id", courseId)
      .order("order_index", { ascending: true })
      .order("id", { ascending: true }),
    supabase.from("assignments").select("id, lesson_id, is_published, submission_type, lessons!inner(course_id)").eq("lessons.course_id", courseId),
    loadCourseCohorts(courseId),
    // The counts are a convenience: if they can't be read, the rows simply go without them.
    taskCountsByLesson(courseId).catch(() => ({}) as Awaited<ReturnType<typeof taskCountsByLesson>>),
    openingTimes(createAdminClient()),
  ]);
  const rows = (lessons ?? []) as LessonRow[];
  const preparing = await preparingLectures(createAdminClient(), rows.map((l) => l.id));
  const prep = await prepStates(createAdminClient(), preparing);
  const cohorts = courseCohorts.ready ? courseCohorts.cohorts : [];
  const taskByLesson = new Map<string, EditorLecture["task"]>();
  for (const a of assignments ?? []) taskByLesson.set(a.lesson_id, { published: a.is_published, kindLabel: TASK_KIND_LABELS[kindOf(a.submission_type).kind] });
  const lectures = rows.map((l) => {
    const c = counts[l.id];
    return { ...toEditorLecture(l, taskByLesson.get(l.id) ?? null, courseCohorts.links.get(l.id) ?? [], Boolean(preparing?.has(l.id)), c ? { ...c, href: `/admin/submissions?lesson=${l.id}` } : undefined), opensAt: opens.get(l.id) ?? null, opensWhenReady: Boolean(preparing?.has(l.id)) && timeHasCome(opens.get(l.id)), prep: prep.get(l.id) ?? null };
  });
  // ?cohort=<id> (or "none") narrows the list and pre-picks the cohort of a new lecture.
  const cohortFilter = cohortParam && (cohortParam === "none" || cohorts.some((c) => c.id === cohortParam)) ? cohortParam : null;

  return shell(<LectureList courseId={courseId} lectures={lectures} cohorts={cohorts} cohortFilter={cohortFilter} canWrite={canWrite} taskDefault={taskDefault} find={findFrom(sp)} addFirst={sp.add === "video"} />);
}
