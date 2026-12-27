import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { loadStudentLab } from "@/lib/lab/teacher";
import { expLabel, MODE_LABEL, readReport, readSummary } from "@/lib/lab/teacher-core";
import { practicalById } from "@/lib/lab/practicals";
import { gradeReport, SECTIONS } from "@/lib/lab/report";
import { ChartView, DataTable } from "@/components/lab/practical/charts";
import { AdminPage, Block, Empty, Facts, LoadError, Notice, Status } from "../../../_v2/kit";

export const metadata: Metadata = { title: "Lab work" };
export const dynamic = "force-dynamic";

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** One student's practical: their runs, data table and chart, and the full report with the checklist. */
export default async function LabStudentPage({ params, searchParams }: { params: Promise<{ userId: string; exp: string }>; searchParams: Promise<{ run?: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const { userId, exp } = await params;
  const { run: runId } = await searchParams;
  const practical = practicalById(exp);
  if (!practical) notFound();

  const back = { href: `/admin/lab?exp=${encodeURIComponent(exp)}`, label: "Lab work" };
  const res = await loadStudentLab(userId, exp);
  if (res.status === "none") notFound();
  if (res.status !== "ok") {
    return (
      <AdminPage title={expLabel(exp)} back={back}>
        {res.status === "not-ready" ? (
          <Notice>
            <span>Not ready yet. The Lab runs table is not in the database.</span>
          </Notice>
        ) : (
          <LoadError what="this student's Lab work" href={`/admin/lab/${userId}/${exp}`} />
        )}
      </AdminPage>
    );
  }

  const chosen = res.runs.find((r) => r.id === runId) ?? res.runs.find((r) => readReport(r.summary)) ?? res.runs[0];
  const summary = readSummary(chosen.summary);
  const report = readReport(chosen.summary);
  let view: ReturnType<typeof practical.data> | null = null;
  try {
    view = summary ? practical.data(summary) : null;
  } catch {
    view = null;
  }
  const grade = summary && report?.text ? safeGrade(practical, report.text, summary) : null;

  return (
    <AdminPage title={res.name} lead={`${expLabel(exp)} · ${res.cohort}`} back={back}>
      <Block title="Runs">
        <ul className="flex flex-wrap gap-2">
          {res.runs.map((r) => (
            <li key={r.id}>
              <Link
                href={`/admin/lab/${userId}/${exp}?run=${r.id}`}
                aria-current={r.id === chosen.id ? "true" : undefined}
                className="inline-flex min-h-11 items-center rounded-md border border-[var(--ds-card-line)] px-3 type-small outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:border-foreground aria-[current=true]:font-semibold lg:pointer-fine:min-h-9"
              >
                {when(r.created_at)} · {MODE_LABEL[r.mode] ?? r.mode}
              </Link>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Numbers">
        {summary && view ? (
          <div className="space-y-5">
            <Facts
              items={[
                { label: "Run type", value: MODE_LABEL[chosen.mode] ?? chosen.mode },
                { label: "Enough clean trials", value: summary.usable ? "Yes" : "No" },
                ...(summary.diff !== null && Number.isFinite(summary.diff) ? [{ label: practical.classSpec.label, value: `${summary.diff.toFixed(practical.classSpec.dp)}${practical.classSpec.unit ? ` ${practical.classSpec.unit}` : ""}` }] : []),
              ]}
            />
            {view.tables.map((t, i) => (
              <DataTable key={i} table={t} />
            ))}
            {view.chart ? <ChartView chart={view.chart} /> : null}
            {view.exclusions.length ? (
              <ul className="list-disc space-y-1 pl-5 type-small text-muted-foreground">
                {view.exclusions.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <Empty>The numbers for this run could not be read.</Empty>
        )}
      </Block>

      <Block title="Lab report" count={report ? `${report.met} of ${report.total} checks` : undefined}>
        {report?.text ? (
          <div className="space-y-5">
            {SECTIONS.map((s) => (
              <section key={s.id} className="space-y-1">
                <h3 className="type-small font-semibold">{s.title}</h3>
                <p className="whitespace-pre-wrap type-body [overflow-wrap:anywhere]">{report.text![s.id].trim() || "Nothing written."}</p>
              </section>
            ))}
            {grade ? (
              <ul className="divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
                {grade.items.map((it) => (
                  <li key={it.id} className="space-y-0.5 py-2.5">
                    <Status tone={it.met ? "ok" : "warn"}>{it.label}</Status>
                    <p className="pl-3.5 type-caption text-muted-foreground">{it.feedback}</p>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="type-caption text-muted-foreground">The checklist looks for parts of a report and the student&apos;s own numbers. It cannot judge how well they explain or argue.</p>
          </div>
        ) : report ? (
          <Empty>{report.met} of {report.total} checks were met. The text was not kept for this run.</Empty>
        ) : (
          <Empty>No report for this run.</Empty>
        )}
      </Block>
    </AdminPage>
  );
}

function safeGrade(p: NonNullable<ReturnType<typeof practicalById>>, text: Parameters<typeof gradeReport>[0], s: Parameters<typeof gradeReport>[2]) {
  try {
    return gradeReport(text, p.report, s);
  } catch {
    return null;
  }
}
