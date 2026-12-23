import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { loadTeacherData } from "@/lib/lab/teacher";
import { expLabel, filterRows, MODE_LABEL, PRACTICAL_IDS, reportHasText, type TeacherRow } from "@/lib/lab/teacher-core";
import { cn } from "@/lib/utils";
import { AdminPage, Block, Empty, Figures, LoadError, Notice, RowLink, Rows, Status, btn, control, nameLink, table } from "../_v2/kit";

export const metadata: Metadata = { title: "Lab work" };
export const dynamic = "force-dynamic";

type SP = { q?: string; cohort?: string; exp?: string };
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });

function reportLine(r: TeacherRow): { text: string; tone: "ok" | "warn" | "quiet" } {
  if (!r.report) return { text: "No report yet", tone: "quiet" };
  if (!reportHasText(r.report)) return { text: `${r.report.met} of ${r.report.total} checks`, tone: "warn" };
  return { text: `${r.report.met} of ${r.report.total} checks`, tone: r.report.met === r.report.total ? "ok" : "warn" };
}

const snippet = (r: TeacherRow) => {
  const t = r.report?.text?.results.trim() || r.report?.text?.aim.trim() || "";
  return t.length > 140 ? `${t.slice(0, 140).trimEnd()}...` : t;
};

/** /admin/lab: who has done each Lab practical, and what they wrote. Any admin can read it. */
export default async function LabWorkPage({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 80);
  const cohort = one(sp.cohort);
  const exp = PRACTICAL_IDS.includes(one(sp.exp)) ? one(sp.exp) : "";

  const data = await loadTeacherData();

  if (data.status !== "ok") {
    return (
      <AdminPage
        title="Lab work"
        lead="Who has done each practical, their numbers and their reports."
        actions={
          <Link href="/admin/lab/experiments" className={btn.quiet}>
            Show or hide experiments
          </Link>
        }
      >
        {data.status === "not-ready" ? (
          <Notice>
            <span>Not ready yet. The Lab runs table is not in the database. Once it is added, student practicals show up here.</span>
          </Notice>
        ) : (
          <LoadError what="Lab work" href="/admin/lab" />
        )}
      </AdminPage>
    );
  }

  const rows = filterRows(data.rows, { q, cohort, exp });
  const cohortOk = cohort === "none" || data.cohorts.some((c) => c.id === cohort);
  const inScope = data.students.filter((s) => (!cohort || !cohortOk ? true : cohort === "none" ? !s.cohortId : s.cohortId === cohort)).length;
  const shown = exp ? [exp] : [...PRACTICAL_IDS];
  const qs = new URLSearchParams();
  if (q) qs.set("q", q);
  if (cohort) qs.set("cohort", cohort);
  if (exp) qs.set("exp", exp);
  const csvHref = `/api/admin/lab/csv${qs.toString() ? `?${qs}` : ""}`;

  return (
    <AdminPage
      title="Lab work"
      lead="Who has done each practical, their numbers and their reports."
      actions={
        <>
          <Link href="/admin/lab/experiments" className={btn.quiet}>
            Show or hide experiments
          </Link>
          <Link href={csvHref} prefetch={false} className={btn.quiet}>
            Download CSV
          </Link>
        </>
      }
    >
      <form method="get" action="/admin/lab" className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center">
        <input type="search" name="q" defaultValue={q} placeholder="Search by student name" aria-label="Search by student name" className={cn(control, "md:w-64")} />
        <select name="cohort" defaultValue={cohortOk ? cohort : ""} aria-label="Cohort" className={control}>
          <option value="">All cohorts</option>
          {data.cohorts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
          <option value="none">No cohort</option>
        </select>
        <select name="exp" defaultValue={exp} aria-label="Practical" className={control}>
          <option value="">All practicals</option>
          {PRACTICAL_IDS.map((id) => (
            <option key={id} value={id}>
              {expLabel(id)}
            </option>
          ))}
        </select>
        <button type="submit" className={btn.primary}>
          Show
        </button>
        {q || cohort || exp ? (
          <Link href="/admin/lab" className={btn.ghost}>
            Clear
          </Link>
        ) : null}
      </form>

      <Figures
        items={shown.map((id) => {
          const done = rows.filter((r) => r.exp === id).length;
          return { value: `${done} of ${inScope}`, label: `${expLabel(id)} done` };
        })}
      />

      {shown.map((id) => {
        const list = rows.filter((r) => r.exp === id);
        return (
          <Block key={id} title={expLabel(id)} count={list.length}>
            {list.length === 0 ? (
              <Empty>No one has done this one{q || cohort ? " in this view" : " yet"}.</Empty>
            ) : (
              <>
                <table className={cn(table.root, "hidden md:table")}>
                  <thead>
                    <tr>
                      <th scope="col" className={table.th}>Student</th>
                      <th scope="col" className={table.th}>Cohort</th>
                      <th scope="col" className={cn(table.th, "text-right")}>Key number</th>
                      <th scope="col" className={table.th}>Report</th>
                      <th scope="col" className={table.th}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((r) => {
                      const rl = reportLine(r);
                      return (
                        <tr key={r.userId} className={table.tr}>
                          <td className={table.td}>
                            <Link href={`/admin/lab/${r.userId}/${r.exp}`} className={nameLink}>
                              {r.name}
                            </Link>
                          </td>
                          <td className={cn(table.td, "text-muted-foreground")}>{r.cohort}</td>
                          <td className={cn(table.td, table.num)}>
                            {r.key ? r.key.text : "None"}
                            {!r.usable || r.mode !== "timed" ? <span className="block type-caption text-muted-foreground">{!r.usable ? "Not enough clean trials" : MODE_LABEL[r.mode]}</span> : null}
                          </td>
                          <td className={cn(table.td, "max-w-[28rem]")}>
                            <Status tone={rl.tone}>{rl.text}</Status>
                            {snippet(r) ? <span className="mt-0.5 block type-caption text-muted-foreground [overflow-wrap:anywhere]">{snippet(r)}</span> : null}
                          </td>
                          <td className={cn(table.td, "whitespace-nowrap text-muted-foreground")}>{day(r.at)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <Rows className="md:hidden">
                  {list.map((r) => (
                    <RowLink
                      key={r.userId}
                      href={`/admin/lab/${r.userId}/${r.exp}`}
                      title={r.name}
                      meta={`${r.cohort} · ${r.key ? r.key.text : "No key number"} · ${reportLine(r).text}`}
                      end={<span>{day(r.at)}</span>}
                    />
                  ))}
                </Rows>
              </>
            )}
          </Block>
        );
      })}
    </AdminPage>
  );
}
