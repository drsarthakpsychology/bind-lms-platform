import "server-only";
/** What is due but is more than one question: module re-tests, notes to go over, lab re-checks, and patients to try again. */
import { isFeatureEnabled } from "@/lib/flags";
import { loadHistory } from "@/lib/history/server";
import { hiddenLabIds } from "@/lib/lab/marks-server";
import { istToday, normalise, type LearnState } from "@/lib/learn/engine";
import { buildRevisionPlan, toReviseModule, type ReviseKind } from "@/lib/revise/plan";

export type AlsoDue = { title: string; why: string; href: string };
const ROWS = new Set<ReviseKind>(["retest", "weak-test", "refresh", "lab"]);

export async function alsoDue(userId: string | null, state: LearnState | null, now = Date.now()): Promise<AlsoDue[]> {
  if (!userId) return [];
  const [{ MODULES }, { caseSummaries }, lab, patients] = await Promise.all([import("@/lib/study"), import("@/lib/casebook/summaries"), isFeatureEnabled("lab"), loadHistory(userId, "wwyd").catch(() => ({ ready: false, map: new Map() }))]);
  const plan = buildRevisionPlan(normalise(state), istToday(new Date(now)), MODULES.map(toReviseModule), { lab, caseTitles: lab ? Object.fromEntries(caseSummaries().map((c) => [c.id, c.title])) : {}, hiddenLab: lab ? await hiddenLabIds() : [] });
  const rows = plan.today.filter((x) => ROWS.has(x.kind)).map(({ title, why, href }) => ({ title, why, href }));
  const again = [...patients.map.values()].some((r) => r.ok === false && (r.due ?? 0) <= now);
  return again ? [{ title: "Patients to try again", why: "You chose a weaker step with them last time.", href: "/practice/scenarios?topic=again" }, ...rows] : rows;
}
