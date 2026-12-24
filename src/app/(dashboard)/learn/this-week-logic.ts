import type { OverviewModel, OverviewWeek } from "@/components/course/course-overview-view";
import { readingSections, sectionHref, sectionTitle } from "@/lib/study/plan";
import type { StudyModule } from "@/lib/study/types";
import { studyKey } from "@/lib/learn/engine";

/** The week the class is in; between weeks, the one the student carries on with. Null when it holds no lecture. */
export function weekToShow(m: Pick<OverviewModel, "weeks" | "next">): OverviewWeek | null {
  const w = m.weeks.find((x) => x.isCurrent && x.lessons.length) ?? m.weeks.find((x) => x.num === m.next?.week && x.lessons.length);
  return w ?? null;
}

/** Sections on screen: enough to see where you are, never the whole list. */
const SHOWN = 6;

/** The study topic in progress: one section back, then what comes next. */
export function sectionsAround(m: StudyModule, nowId: string | undefined, done: Record<string, string>) {
  const all = readingSections(m);
  const is = (id: string) => Boolean(done[studyKey(m.id, id)]);
  const now = nowId && all.some((s) => s.id === nowId) ? nowId : undefined;
  const at = now ? all.findIndex((s) => s.id === now) : 0;
  const from = Math.max(0, Math.min(at - 1, all.length - SHOWN));
  return {
    title: m.title,
    href: `/study/${m.id}`,
    read: all.filter((s) => is(s.id)).length,
    total: all.length,
    rows: all.slice(from, from + SHOWN).map((s) => ({ id: s.id, title: `${s.num} ${sectionTitle(s)}`, href: sectionHref(m, s), done: is(s.id), now: s.id === now })),
  };
}
