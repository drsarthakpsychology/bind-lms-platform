import "server-only";
import { adminSight } from "@/lib/people/sight";
import { createAdminClient } from "@/lib/supabase/server";
import { loadStudents } from "@/lib/leagues/data";
import { previousWeek } from "@/lib/leagues/week";
import { loadPoints } from "@/lib/points/data";
import { allTime } from "@/lib/points/rules";
import { adminPage, type AdminBoardKey, type AdminInput, type AdminPage, type AdminQuery } from "./admin-board";

/**
 * The admin board's data: every visible student (test and robot accounts
 * left out), zero scores included, real names. Only for admins; callers check
 * the role first.
 */
export async function loadAdminBoard(board: AdminBoardKey, query: AdminQuery): Promise<AdminPage> {
  const admin = createAdminClient();
  const [everyStudent, allCohorts, sight] = await Promise.all([
    loadStudents(admin),
    admin
      .from("cohorts")
      .select("id, name")
      .order("name")
      .then((r) => (r.error ? [] : ((r.data ?? []) as { id: string; name: string }[])), () => [] as { id: string; name: string }[]),
    adminSight(),
  ]);
  const students = everyStudent.filter((s) => !sight.hiddenPeople.has(s.id));
  const cohorts = allCohorts.filter((c) => !sight.hiddenCohorts.has(c.id));

  // Points only, as the student's board. "quiz" is asked by installed apps (their Games tab): the week's board answers it.
  const { weeks, week } = await loadPoints();
  const at = (w: string, id: string) => weeks.get(w)?.get(id)?.total ?? 0;
  const items = students.map((s): AdminInput => {
    const now = at(week, s.id);
    const all = allTime(weeks, s.id);
    return { id: s.id, name: s.fullName, cohortIds: s.cohortIds, points: board === "overall" ? all : now, extra: { now, last: at(previousWeek(week), s.id), all } };
  });
  return adminPage(items, cohorts, query);
}
