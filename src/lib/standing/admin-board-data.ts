import "server-only";
import { adminSight } from "@/lib/people/sight";
import { createAdminClient } from "@/lib/supabase/server";
import { loadBoard, type BoardRow } from "@/lib/learn/leaderboard";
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

  let items: AdminInput[];
  if (board !== "quiz") {
    const { weeks, week } = await loadPoints();
    const at = (w: string, id: string) => weeks.get(w)?.get(id)?.total ?? 0;
    items = students.map((s) => {
      const now = at(week, s.id);
      const all = allTime(weeks, s.id);
      const last = at(previousWeek(week), s.id);
      return { id: s.id, name: s.fullName, cohortIds: s.cohortIds, points: board === "league" ? now : all, extra: { now, last, all } };
    });
  } else {
    const rows = await loadBoard().catch(() => [] as BoardRow[]);
    const by = new Map(rows.map((r) => [r.userId, r]));
    items = students.map((s) => {
      const r = by.get(s.id);
      return { id: s.id, name: s.fullName, cohortIds: s.cohortIds, points: r?.weekXp ?? 0, extra: { xp: r?.xp ?? 0, streak: r?.streak ?? 0 } };
    });
  }
  return adminPage(items, cohorts, query);
}
