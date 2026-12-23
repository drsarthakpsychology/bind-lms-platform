import * as React from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";

import { Tile, TileGrid } from "@/components/ds";
import { BlocksSwitch } from "@/components/ds/v2";
import { AdminPage, Empty, Rows, Status, ViewTabs, btn, nameLink, table } from "./kit";

export type CourseRowV2 = { id: string; title: string; published: boolean; lessons: number; actions?: React.ReactNode };

/** Blocks: a course is a tile that opens it, live ones first. Publish and delete are inside the course, so a slip of the thumb here changes nothing. */
function CourseTiles({ courses }: { courses: CourseRowV2[] }) {
  const list = [...courses].sort((a, b) => Number(b.published) - Number(a.published));
  return (
    <TileGrid label="Courses" className="ds-tiles-odd lg:grid-cols-3!">
      {list.map((c) => (
        <Tile key={c.id} tone={c.published ? "wash" : "plain"} size={1} href={`/admin/courses/${c.id}`} art="lectures" title={c.title} meta={`${c.lessons} ${c.lessons === 1 ? "lecture" : "lectures"}${c.published ? "" : ", draft"}`} className="ds-tile-hub" />
      ))}
    </TileGrid>
  );
}

/** Courses (v2). One purpose: open a course. A table on desktop, rows on phones; one "New course" button at the top. */
export function CoursesListV2({ courses, canCreate }: { courses: CourseRowV2[]; /** False for a View Admin. */ canCreate?: boolean }) {
  const published = courses.filter((c) => c.published).length;
  const st = (c: CourseRowV2) => <Status tone={c.published ? "ok" : "quiet"}>{c.published ? "Published" : "Draft"}</Status>;
  return (
    <AdminPage
      title="Courses and lectures"
      lead={`${published} published of ${courses.length}. Drafts are hidden from students.`}
      actions={
        canCreate ? (
          <Link href="/admin/courses/new" className={btn.primary} data-testid="course-new">
            <Plus aria-hidden /> New course
          </Link>
        ) : undefined
      }
    >
      {courses.length ? (
        <BlocksSwitch next={<CourseTiles courses={courses} />} old={
        <>
          <table className={cn(table.root, "hidden md:table")}>
            <thead>
              <tr>
                <th scope="col" className={table.th}>Course</th>
                <th scope="col" className={cn(table.th, "text-right")}>Lectures</th>
                <th scope="col" className={table.th}>Status</th>
                <th scope="col" className={table.th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id} className={table.tr}>
                  <td className={table.td}><Link href={`/admin/courses/${c.id}`} className={nameLink}>{c.title}</Link></td>
                  <td className={cn(table.td, table.num)}>{c.lessons}</td>
                  <td className={cn(table.td, "whitespace-nowrap")}>{st(c)}</td>
                  <td className={cn(table.td, "text-right")}><span className="inline-flex justify-end">{c.actions}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <Rows className="md:hidden">
            {courses.map((c) => (
              <li key={c.id} className="flex min-w-0 flex-col gap-1 py-1.5">
                <Link href={`/admin/courses/${c.id}`} className="-mx-2 flex min-h-14 min-w-0 flex-col justify-center gap-0.5 rounded-lg px-2 py-2 outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="type-body font-semibold [overflow-wrap:anywhere]">{c.title}</span>
                  <span className="flex flex-wrap items-center gap-x-3 type-small text-muted-foreground">
                    {c.lessons} lectures {st(c)}
                  </span>
                </Link>
                <span className="flex min-w-0 flex-wrap gap-2 pb-2 [&>div]:justify-start">{c.actions}</span>
              </li>
            ))}
          </Rows>
        </>
        } />
      ) : (
        <Empty>{canCreate ? "No courses yet. Press New course to make the first one." : "No courses yet."}</Empty>
      )}
    </AdminPage>
  );
}

/* ---------------------------------------------------------------- */
/* One course                                                        */
/* ---------------------------------------------------------------- */

export type TaskCountsV2 = { sent: number; toCheck: number; href: string };

/** "Task: 3 sent, 1 to check". */
export function taskCountsText(c: { sent: number; toCheck: number }): string {
  return `Task: ${c.sent} sent, ${c.toCheck} to check`;
}

/** The counts as a link to the lecture's review page. */
export function TaskCountsLink({ counts, className }: { counts: TaskCountsV2; className?: string }) {
  return (
    <Link href={counts.href} className={cn("type-small font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline", className)}>
      {taskCountsText(counts)}
    </Link>
  );
}

export const COURSE_TABS = [
  { id: "lectures", label: "Lectures" },
  { id: "students", label: "Students" },
  { id: "files", label: "Files" },
  { id: "settings", label: "Settings" },
] as const;
export type CourseTab = (typeof COURSE_TABS)[number]["id"];

/**
 * One course (v2): the frame of the course editor. The name (renamed in
 * place), whether students can see the course with the one publish control,
 * and four tabs. The lecture list is the first tab because it is the work;
 * students, files and settings each get a tab of their own instead of folds
 * at the bottom of a long page.
 */
export function CourseShellV2({
  courseId,
  tab,
  title,
  name,
  published,
  actions,
  guide,
  children,
}: {
  courseId: string;
  tab: CourseTab;
  title: React.ReactNode;
  /** The course name in plain text, for the breadcrumbs. */
  name?: string;
  published: boolean;
  actions?: React.ReactNode;
  /** The next step of a course just made (the New course flow). */
  guide?: React.ReactNode;
  children: React.ReactNode;
}) {
  const base = `/admin/courses/${courseId}`;
  const tabLabel = COURSE_TABS.find((t) => t.id === tab)?.label ?? "Lectures";
  return (
    <AdminPage
      title={title}
      crumbs={[{ label: "Courses", href: "/admin/courses" }, { label: name ?? "Course", href: base }, { label: tabLabel }]}
      lead={
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
          <Status tone={published ? "ok" : "quiet"}>{published ? "Published" : "Draft"}</Status>
          <span>{published ? "Students can see this course." : "Students cannot see this course yet."}</span>
        </span>
      }
      actions={actions}
    >
      {guide}
      <ViewTabs label="Course sections" current={tab} tabs={COURSE_TABS.map((t) => ({ id: t.id, label: t.label, href: t.id === "lectures" ? base : `${base}?tab=${t.id}` }))} />
      {children}
    </AdminPage>
  );
}

