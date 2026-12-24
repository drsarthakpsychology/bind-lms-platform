import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { UrlFilters } from "@/components/filters/filter-button";
import { TabRow } from "@/components/ds";
import { BOARDS } from "@/lib/standing/boards";
import { adminQueryString, type AdminBoardKey, type AdminPage, type AdminSort } from "@/lib/standing/admin-board";
import { cn } from "@/lib/utils";

/** All time is ?board=all; this week needs nothing. */
const withBoard = (board: AdminBoardKey, qs: string) => (board === "overall" ? `${qs ? `${qs}&` : "?"}board=all` : qs);

/** The other numbers, under each name. */
function detail(board: AdminBoardKey, extra: AdminPage["rows"][number]["extra"]): string {
  return board === "league" ? `Last week ${extra.last ?? 0} · all time ${extra.all ?? 0}` : `This week ${extra.now ?? 0} · last week ${extra.last ?? 0}`;
}

/**
 * What an admin sees on a student leaderboard: every student in the chosen
 * cohort (or all), zero scores included, full names, with search, sort and
 * pages. A plain GET form, so it works without JavaScript.
 */
export function AdminBoard({ board, data }: { board: AdminBoardKey; data: AdminPage }) {
  const b = BOARDS[board];
  const q = data.query;
  const href = (patch: Parameters<typeof adminQueryString>[1]) => `${b.href}${withBoard(board, adminQueryString(q, patch))}`;
  const sortLink = (sort: AdminSort) => href({ sort, dir: q.sort === sort && q.dir === "asc" ? "desc" : "asc", page: 1 });
  const arrow = (sort: AdminSort) => (q.sort === sort ? (q.dir === "asc" ? " ↑" : " ↓") : "");
  const cohortName = q.cohort ? data.cohorts.find((c) => c.id === q.cohort)?.name : null;
  const first = (data.page - 1) * data.size + 1;
  const last = Math.min(data.matched, data.page * data.size);

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 space-y-6 px-1 sm:px-0">
      <header className="min-w-0">
        <h1 className="text-h1 [overflow-wrap:anywhere]">Leaderboard</h1>
        <TabRow
          label="Points"
          className="my-3"
          current={board}
          tabs={(["league", "overall"] as const).map((k) => ({ id: k, label: BOARDS[k].label, href: `${b.href}${withBoard(k, adminQueryString(q, { page: 1 }))}` }))}
        />
        <p className="text-sm">{b.explainer}</p>
        <p className="text-caption text-muted-foreground">
          {cohortName ?? "All cohorts"}. Every student, full names. {data.total} {data.total === 1 ? "student" : "students"}.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <form method="get" action={b.href} role="search" className="min-w-0 flex-1 basis-40 sm:max-w-sm">
          {board === "overall" ? <input type="hidden" name="board" value="all" /> : null}
          {q.cohort ? <input type="hidden" name="cohort" value={q.cohort} /> : null}
          {q.sort !== "rank" ? <input type="hidden" name="sort" value={q.sort} /> : null}
          {q.dir !== "asc" ? <input type="hidden" name="dir" value={q.dir} /> : null}
          <Input type="search" name="q" defaultValue={q.q} placeholder="Search a name" aria-label="Search a name" autoComplete="off" />
        </form>
        <UrlFilters
          reset={["page", "dir"]}
          groups={[
            { id: "cohort", label: "Batch", options: [{ value: "", label: "All batches" }, ...data.cohorts.map((c) => ({ value: c.id, label: c.name }))] },
            { id: "sort", label: "Order", options: [{ value: "rank", label: "By rank" }, { value: "name", label: "By name" }, { value: "cohort", label: "By batch" }] },
          ]}
        />
      </div>

      <section aria-label={b.label} className="min-w-0">
        <div className="overflow-hidden rounded-2xl border-2 border-foreground bg-card">
          <table className="w-full table-fixed text-sm">
            <caption className="sr-only">
              {b.label}, {cohortName ?? "all cohorts"}
            </caption>
            <thead className="border-b-2 border-foreground/10 text-left text-caption text-muted-foreground">
              <tr>
                <th scope="col" className="w-16 px-3 py-2" aria-sort={q.sort === "rank" ? (q.dir === "asc" ? "ascending" : "descending") : undefined}>
                  <Link href={sortLink("rank")} className="underline-offset-4 hover:underline">Rank{arrow("rank")}</Link>
                </th>
                <th scope="col" className="px-3 py-2" aria-sort={q.sort === "name" ? (q.dir === "asc" ? "ascending" : "descending") : undefined}>
                  <Link href={sortLink("name")} className="underline-offset-4 hover:underline">Name{arrow("name")}</Link>
                </th>
                <th scope="col" className="hidden w-40 px-3 py-2 sm:table-cell" aria-sort={q.sort === "cohort" ? (q.dir === "asc" ? "ascending" : "descending") : undefined}>
                  <Link href={sortLink("cohort")} className="underline-offset-4 hover:underline">Cohort{arrow("cohort")}</Link>
                </th>
                <th scope="col" className="w-24 px-3 py-2 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-foreground/10">
              {data.rows.map((r) => (
                <tr key={r.key} className={cn(r.points === 0 && "text-muted-foreground")}>
                  <td className="px-3 py-2.5 font-bold tabular-nums">#{r.rank}</td>
                  <td className="min-w-0 px-3 py-2.5">
                    <span className="block truncate font-semibold text-foreground" title={r.name}>{r.name}</span>
                    <span className="block truncate text-caption text-muted-foreground">
                      <span className="sm:hidden">{r.cohorts.join(", ") || "No cohort"} · </span>
                      {detail(board, r.extra)}
                    </span>
                  </td>
                  <td className="hidden truncate px-3 py-2.5 sm:table-cell" title={r.cohorts.join(", ")}>{r.cohorts.join(", ") || "No cohort"}</td>
                  <td className="px-3 py-2.5 text-right font-bold tabular-nums">{r.points.toLocaleString("en-IN")}</td>
                </tr>
              ))}
              {!data.rows.length ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">{q.q ? `No student matches "${q.q}".` : "No students in this cohort yet."}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      {data.matched ? (
        <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="tabular-nums text-muted-foreground">
            {first} to {last} of {data.matched}
          </p>
          <div className="flex items-center gap-2">
            {data.page > 1 ? (
              <Link href={href({ page: data.page - 1 })} className={buttonVariants({ variant: "outline", size: "sm" })} rel="prev">
                <ChevronLeft className="size-4" aria-hidden /> Back
              </Link>
            ) : null}
            <span className="tabular-nums" aria-current="page">
              Page {data.page} of {data.pages}
            </span>
            {data.page < data.pages ? (
              <Link href={href({ page: data.page + 1 })} className={buttonVariants({ variant: "outline", size: "sm" })} rel="next">
                Next <ChevronRight className="size-4" aria-hidden />
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
