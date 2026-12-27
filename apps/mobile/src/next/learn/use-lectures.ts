import { useQuery } from "@tanstack/react-query";

import type { CourseSummary } from "@/api/contract";
import { qo, useCourses } from "@/api/queries";
import { hrefFor } from "@/nav/targets";

/** The lecture to go on with: the first course that has one, and how much of it is left. */
export function useGoOn() {
  const q = useCourses();
  const course: CourseSummary | null = q.data?.courses.find((c) => c.next && c.next.kind === "lesson" && c.next.midway) ?? q.data?.courses.find((c) => c.next?.kind === "lesson") ?? null;
  const next = course?.next ?? null;
  const href = next ? hrefFor(next.target) : null;
  const id = /^\/lecture\/([^/?]+)/.exec(href ?? "")?.[1] ?? "";
  const lecture = useQuery({ ...qo.lecture(id), enabled: id.length > 0 }).data;
  const all = lecture?.durationSeconds ?? 0;
  const seen = lecture?.progress.watchedSeconds ?? 0;
  return { q, course, next, href, id, lecture: lecture ?? null, seen, left: all > 0 ? Math.max(60, all - seen) : null, started: !!next?.midway || seen > 30 };
}
