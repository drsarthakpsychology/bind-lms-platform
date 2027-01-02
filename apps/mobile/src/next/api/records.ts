import { useQuery } from "@tanstack/react-query";

import type { NoticeAbout, TodayRecord } from "@/api/contract-today";
import { api } from "@/auth";
import { changed } from "@/next/connections";

/**
 * What was asked and how it was decided, also long after it left Today (GET /admin/today/record and /admin/today/done).
 * The keys begin as Today's own, so an answer given anywhere brings these anew too.
 */
const list = (v: unknown): TodayRecord[] => {
  const all = (v as { records?: unknown } | null)?.records;
  return Array.isArray(all) ? (all as TodayRecord[]).filter((r) => !!r?.key && !!r.title).map((r) => ({ ...r, files: Array.isArray(r.files) ? r.files : [] })) : [];
};
export type About = { key: string } | { notice: string };
export const useRecords = (of: About | null) =>
  useQuery({ queryKey: ["next", "today", "record", of], enabled: !!of, queryFn: async () => list(await api.get<unknown>("/admin/today/record", { query: of as Record<string, string> })) });
/** The last 30 days, decided by any admin, newest first. */
export const useDone = (on: boolean) => useQuery({ queryKey: ["next", "today", "done"], enabled: on, queryFn: async () => list(await api.get<unknown>("/admin/today/done")) });

/** Takes the decision back: it waits again. */
export async function changeIt(r: TodayRecord): Promise<void> {
  if (!r.change) return;
  await api.post(r.change.path, r.change.body);
  changed("all.admin");
}

type Item = NoticeAbout["items"][number];
/** Where a record opens: what waits where it is answered, a doubt always with all its words, what is decided as it was decided. */
export function recordHref(r: Pick<Item, "key" | "kind" | "state">): string {
  const id = r.key.slice(r.key.indexOf(":") + 1);
  const talk = (at: string) => `/admin/conversation/${encodeURIComponent(at)}?one=1`;
  if (r.kind === "doubt" || r.kind === "concern") return talk(id);
  if (r.state !== "waiting") return `/admin/record?key=${encodeURIComponent(r.key)}`;
  if (r.kind === "paper") return `/admin/paper/${encodeURIComponent(id)}?one=1`;
  if (r.kind === "call") return talk(`call.${id}`);
  return `/admin/queue?key=${encodeURIComponent(r.key)}&one=1`;
}
/** Where a notice opens. Null: it is about nothing that has a record, or the record is deleted. Then the notice itself opens. */
export function aboutHref(noticeId: string, about: NoticeAbout | undefined): string | null {
  const [one, second] = about?.items ?? [];
  if (!one) return null;
  return second ? `/admin/record?notice=${encodeURIComponent(noticeId)}` : recordHref(one);
}
