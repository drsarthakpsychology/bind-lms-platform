import * as React from "react";
import type { Chart, ClassTotals, Table } from "@/lib/lab/practical";
import { cn } from "@/lib/utils";
import { LineChart } from "../lab-ui";

/** Tables and charts for the practical stages, in the current design system: hairlines, no boxes. */

/** A table from 640px; on phones each row becomes a small block, so nothing scrolls sideways. */
export function DataTable({ table }: { table: Table }) {
  return (
    <figure className="min-w-0 space-y-2">
      <figcaption className="type-small font-semibold">{table.caption}</figcaption>
      <table className="hidden w-full border-collapse type-small type-num sm:table">
        <thead>
          <tr className="border-b border-[var(--ds-card-line)] text-left">
            {table.head.map((h, i) => (
              <th key={i} scope="col" className={cn("py-2 pr-4 font-semibold text-muted-foreground", i > 0 && "text-right last:pr-0")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i} className="border-b border-[var(--ds-hairline)]">
              {r.map((c, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="py-2.5 pr-4 text-left font-semibold">
                    {c}
                  </th>
                ) : (
                  <td key={j} className="py-2.5 pr-4 text-right last:pr-0">
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)] sm:hidden">
        {table.rows.map((r, i) => (
          <li key={i} className="py-3">
            {r[0] !== "" ? <p className="type-small font-bold">{r[0]}</p> : null}
            <dl className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 type-small type-num">
              {r.slice(1).map((c, j) => (
                <React.Fragment key={j}>
                  <dt className="text-muted-foreground">{table.head[j + 1]}</dt>
                  <dd className="text-right font-semibold [overflow-wrap:anywhere]">{c}</dd>
                </React.Fragment>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      {table.note ? <p className="type-small text-muted-foreground">{table.note}</p> : null}
    </figure>
  );
}

function Bars({ chart }: { chart: Extract<Chart, { kind: "bars" }> }) {
  const top = Math.max(1, ...chart.items.map((i) => Math.abs(i.value)));
  return (
    <figure className="min-w-0 space-y-2">
      <figcaption className="type-small font-semibold">{chart.label}</figcaption>
      <ul className="space-y-2">
        {chart.items.map((it) => (
          <li key={it.label} className="grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)] items-center gap-3">
            <span className="type-small font-semibold [overflow-wrap:anywhere]">{it.label}</span>
            <span className="flex min-w-0 items-center gap-2">
              <span className={cn("h-5 shrink rounded-sm", it.highlight ? "bg-link" : "bg-foreground/35")} style={{ width: `${Math.max(2, (Math.abs(it.value) / top) * 78)}%` }} aria-hidden />
              <span className="shrink-0 type-small font-bold type-num">
                {it.value}
                {chart.unit}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function ChartView({ chart }: { chart: Chart }) {
  if (chart.kind === "bars") return <Bars chart={chart} />;
  return (
    <figure className="min-w-0 space-y-2">
      <figcaption className="type-small font-semibold">{chart.label}</figcaption>
      <LineChart ariaLabel={chart.label} series={chart.series} labels={chart.labels} max={chart.max} yLabel={chart.yLabel} xLabel={chart.xLabel} />
    </figure>
  );
}

/**
 * The class on one line: the middle half as a bar, the median as a tick, and
 * the student's own score as a marker. Totals only, so no single student shows.
 */
export function ClassStrip({ totals, mine, unit, dp }: { totals: ClassTotals; mine: number | null; unit: string; dp: number }) {
  const lo = Math.min(totals.p25 - totals.sd, mine ?? totals.p25, 0);
  const hi = Math.max(totals.p75 + totals.sd, mine ?? totals.p75, 0);
  const span = hi - lo || 1;
  const x = (v: number) => 20 + ((v - lo) / span) * 560;
  const f = (v: number) => `${v.toFixed(dp)}${unit}`;
  return (
    <figure className="min-w-0 space-y-1">
      <svg viewBox="0 0 600 96" className="h-auto w-full text-foreground" role="img" aria-label={`Class: middle half from ${f(totals.p25)} to ${f(totals.p75)}, median ${f(totals.median)}.${mine === null ? "" : ` Your score: ${f(mine)}.`}`}>
        <line x1={20} x2={580} y1={56} y2={56} stroke="currentColor" strokeOpacity={0.25} strokeWidth={2} />
        <line x1={x(0)} x2={x(0)} y1={40} y2={72} stroke="currentColor" strokeOpacity={0.45} strokeWidth={2} strokeDasharray="3 4" />
        <rect x={x(totals.p25)} y={44} width={Math.max(2, x(totals.p75) - x(totals.p25))} height={24} rx={4} fill="currentColor" fillOpacity={0.22} />
        <line x1={x(totals.median)} x2={x(totals.median)} y1={40} y2={72} stroke="currentColor" strokeWidth={3} />
        {mine !== null ? (
          <g>
            <circle cx={x(mine)} cy={56} r={9} fill="var(--link)" stroke="var(--background)" strokeWidth={3} />
            <text x={Math.min(560, Math.max(40, x(mine)))} y={26} textAnchor="middle" fontSize={15} fontWeight={700} fill="currentColor">
              You
            </text>
          </g>
        ) : null}
        <text x={x(0)} y={90} textAnchor="middle" fontSize={13} fill="currentColor" fillOpacity={0.7}>
          0
        </text>
      </svg>
      <figcaption className="flex flex-wrap gap-x-5 gap-y-1 type-small text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-3 w-5 rounded-sm bg-foreground/25" /> Middle half of the class
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-4 w-0.5 bg-foreground" /> Median
        </span>
        {mine !== null ? (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="inline-block size-3 rounded-full bg-link" /> You
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
