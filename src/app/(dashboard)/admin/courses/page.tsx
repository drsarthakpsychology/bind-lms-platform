import { redirect } from "next/navigation";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import Link from "next/link";
import { BookOpen, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CourseActions } from "./course-actions";

import { PageHeader } from "@/components/design-system/page-header";
import { EmptyState } from "@/components/design-system/empty-state";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { btn } from "../_v2/kit";
import { Badge } from "@/components/ui/badge";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { CoursesListV2 } from "../_v2/courses";
import { allRows } from "@/lib/db/all-rows";

export default async function CoursesPage() {
  // Defence in depth: layouts don't re-render on every navigation, so the page
  // re-checks admin itself before reading data.
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const supabase = await createClient();

  const [{ data: courses }, { data: allLessons }] = await Promise.all([
    supabase.from("courses").select("id, title, is_published").order("title", { ascending: true }),
    allRows(() => supabase.from("lessons").select("course_id").order("id")),
  ]);

  const lessonCounts = new Map<string, number>();
  for (const lesson of allLessons ?? []) {
    lessonCounts.set(lesson.course_id, (lessonCounts.get(lesson.course_id) ?? 0) + 1);
  }

  const published = (courses ?? []).filter((c) => c.is_published).length;

  // A View Admin sees the list; creating, publishing and deleting are Super Admin only.
  const canWrite = isSuperAdmin(me);
  if (uiV2For(await readFlags(), me.role)) {
    return (
      <CoursesListV2
        canCreate={canWrite}
        courses={(courses ?? []).map((c) => ({ id: c.id, title: c.title, published: c.is_published, lessons: lessonCounts.get(c.id) ?? 0, actions: canWrite ? <CourseActions courseId={c.id} isPublished={c.is_published} showOpen={false} /> : undefined }))}
      />
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Courses"
        description="Drafts are hidden from students. Open a course to add lessons and publish."
        badge={
          <Badge variant="secondary">
            {published} published / {(courses ?? []).length} total
          </Badge>
        }
      />

      {canWrite ? (
        <div>
          <Link href="/admin/courses/new" className={btn.primary}>
            <Plus aria-hidden /> New course
          </Link>
        </div>
      ) : null}

      {(courses ?? []).length === 0 ? (
        <EmptyState
          icon={<BookOpen className="size-6" aria-hidden />}
          title="No courses yet"
          description={canWrite ? "Press New course to make the first one." : "A Super Admin makes the first course."}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {(courses ?? []).map((course) => (
            <Card key={course.id} variant="flat" className="h-full">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="text-h3 leading-snug hover:text-link"
                  >
                    {course.title}
                  </Link>
                  {canWrite ? <CourseActions courseId={course.id} isPublished={course.is_published} showOpen={false} /> : null}
                </div>
              </CardHeader>
              <CardContent className="flex items-center justify-between pt-0">
                <span className="text-caption text-muted-foreground">
                  {lessonCounts.get(course.id) ?? 0} lessons
                </span>
                {course.is_published ? (
                  <Badge variant="published">Published</Badge>
                ) : (
                  <Badge variant="draft">Draft</Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
