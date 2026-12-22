import "server-only";
import { loadCourseOverview } from "@/components/course/course-overview";
import { assignmentRows } from "@/lib/app-api/assignments";
import type { Profile } from "@/lib/auth/session";
import { loadAssignment } from "@/lib/course/assignment";
import { dueItems, type DueItem } from "@/lib/course/due";
import { loadMyCourses } from "@/lib/course/mine";
import { toStudentTask, type StudentTask } from "@/lib/course/student-task";
import { AssignmentsList, MAX_SHOWN } from "./assignments-list";

async function load(profile: Profile): Promise<{ items: DueItem[]; tasks: Record<string, StudentTask> }> {
  const mine = await loadMyCourses(profile, profile.scope);
  const models = (await Promise.all(mine.map((c) => loadCourseOverview(c.id, profile)))).filter((m) => m !== null);
  const items = dueItems(await assignmentRows(models, profile.id), Date.now());
  // Only the lines that can still be sent carry their form.
  const open = items.slice(0, MAX_SHOWN).filter((i) => i.group === "todo" && !i.closed);
  const views = await Promise.all(open.map((i) => loadAssignment(profile, i.id)));
  const tasks: Record<string, StudentTask> = {};
  for (const v of views) if (v) tasks[v.id] = toStudentTask(v);
  return { items, tasks };
}

/**
 * The Today page's Assignments block. Place it once:
 *   <Suspense fallback={null}><AssignmentsBlock profile={profile} /></Suspense>
 * It shows nothing when there is nothing, and never breaks the page.
 */
export async function AssignmentsBlock({ profile }: { profile: Profile }) {
  const data = await load(profile).catch((e: unknown) => {
    console.error("assignments block:", e instanceof Error ? e.message : e);
    return null;
  });
  return data ? <AssignmentsList items={data.items} tasks={data.tasks} viewerId={profile.id} /> : null;
}
