import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ClipboardCheck } from "lucide-react";

import { getSession } from "@/lib/auth/session";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { loadMyCourses } from "@/lib/course/mine";
import { loadCourseOverview } from "@/components/course/course-overview";
import { assignmentRows } from "@/lib/app-api/assignments";
import { SochSpot } from "@/components/soch";
import { EmptyLine, PageFrame, quietButton, Row, RowList, Section } from "@/components/ds";
import { UiV2 } from "@/components/ds/v2";
import { VIEW_MODE_COOKIE } from "../view-mode-constants";
import { dueLine, GROUP_TITLES, groupTasks, PILL_LABELS, pillState } from "@/lib/course/task-words";

export const metadata = { title: "Assignments" };

/**
 * /assignments: "My tasks". Every lecture task the student can open, grouped:
 * Do it again, To do (soonest due first), Sent, Accepted, then closed ones.
 * Same reads as the app's GET /assignments: the course models hold only
 * lectures this person may watch, and the engine reads the tasks after that.
 */
export default async function MyTasksPage() {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  const { profile } = session;

  const viewingAsStudent = (await cookies()).get(VIEW_MODE_COOKIE)?.value === "student";
  if (profile.role === "admin" && !viewingAsStudent) redirect("/admin/submissions");
  const scope = profile.role === "admin" ? "lectures_only" : profile.scope;

  const mine = await loadMyCourses(profile, scope);
  const models = (await Promise.all(mine.map((c) => loadCourseOverview(c.id, profile)))).filter((m) => m !== null);
  const rows = await assignmentRows(models, profile.id);
  const groups = groupTasks(rows.map((r) => ({ ...r, state: r.state ?? "not_done" })));

  return (
    <UiV2 on>
      <PageFrame title="Assignments" back={scope === "lectures_only" ? { href: "/courses", label: "Lectures" } : { href: "/learn", label: "Learn" }} width="reading" area="learn">
        {groups.length === 0 ? (
          <EmptyLine art={<SochSpot place="clear" />} title="No assignments yet" action={<Link href="/courses" className={quietButton}>Open my lectures</Link>}>Work from your lectures shows up here.</EmptyLine>
        ) : (
          groups.map(({ group, rows: list }) => (
            <Section key={group} id={`tasks-${group}`} title={GROUP_TITLES[group]}>
              <RowList>
                {list.map((t) => {
                  const named = t.title && t.title !== "Your task";
                  const p = pillState(t.state, { isLate: t.isLate });
                  const meta = [named ? t.lessonTitle : `Week ${t.week}`, group === "todo" || group === "redo" ? dueLine(t.dueAt) : null].filter(Boolean).join(" · ");
                  return (
                    <Row
                      key={t.id}
                      href={`/courses/${t.courseId}/lessons/${t.lessonId}?tab=assignment`}
                      icon={<ClipboardCheck />}
                      title={named ? t.title : t.lessonTitle}
                      meta={meta}
                      trailing={group === "todo" ? null : PILL_LABELS[p]}
                    />
                  );
                })}
              </RowList>
            </Section>
          ))
        )}
      </PageFrame>
    </UiV2>
  );
}
