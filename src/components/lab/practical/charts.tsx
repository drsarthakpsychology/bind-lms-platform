import * as React from "react";
import type { Chart, ClassTotals, Table } from "@/lib/lab/practical";
import { cn } from "@/lib/utils";

/** Tables and charts for the practical stages, in the current design system: hairlines, no boxes. */

/** A table from 640px; on phones each row becomes a small block, so nothing scrolls sideways. */
export function DataTable({ table }: { table: Table }) {
  // Up to four short columns fit a phone as a real table, which is easier to work from.
  const narrow = table.head.length <= 4;
  return (
    <figure className="min-w-0 space-y-2">
      <figcaption className="type-small font-semibold">{table.caption}</figcaption>
      <table className={cn("w-full border-collapse type-small type-num", narrow ? "table" : "hidden sm:table")}>
        <thead>
          <tr className="border-b border-[var(--ds-card-line)] text-left">
            {table.head.map((h, i) => (
              <th key={i} scope="col" className={cn("py-2 pr-3 align-bottom font-semibold text-muted-foreground", i > 0 && "text-right last:pr-0")}>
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
                  <th key={j} scope="row" className="py-2.5 pr-3 text-left font-semibold">
                    {c}
                  </th>
                ) : (
                  <td key={j} className="py-2.5 pr-3 text-right last:pr-0">
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={cn("divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)] sm:hidden", narrow && "hidden")}>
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

/** A small line chart with type that stays readable on a phone (12px at 320px wide). */
function Lines({ chart }: { chart: Extract<Chart, { kind: "line" }> }) {
  const W = 320;
  const H = 190;
  const pad = { l: 36, r: 12, t: 12, b: 28 };
  const n = Math.max(2, ...chart.series.map((s) => s.values.length));
  const top = chart.max ?? Math.max(1, ...chart.series.flatMap((s) => s.values));
  const x = (i: number) => pad.l + (i / (n - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => H - pad.b - (Math.max(0, v) / top) * (H - pad.t - pad.b);
  return (
    <figure className="min-w-0 space-y-2">
      <figcaption className="type-small font-semibold">{chart.label}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-xl text-foreground" role="img" aria-label={`${chart.label}. ${chart.series.map((s) => `${s.name}: ${s.values.join(", ")}`).join(". ")}.`}>
        <line x1={pad.l} y1={H - pad.b} x2={W - pad.r} y2={H - pad.b} stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.5} />
        <line x1={pad.l} y1={pad.t} x2={pad.l} y2={H - pad.b} stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.5} />
        <text x={pad.l - 5} y={pad.t + 9} textAnchor="end" fontSize={12} fill="currentColor">
          {Math.round(top)}
        </text>
        <text x={pad.l - 5} y={H - pad.b} textAnchor="end" fontSize={12} fill="currentColor">
          0
        </text>
        {chart.series.map((s, si) => (
          <g key={s.name} stroke={si === 0 ? "var(--link)" : "currentColor"}>
            <polyline fill="none" strokeWidth={2.5} strokeDasharray={s.dashed ? "5 4" : undefined} strokeLinejoin="round" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
            {s.values.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r={3.5} fill={si === 0 ? "var(--link)" : "var(--background)"} strokeWidth={2} />
            ))}
          </g>
        ))}
        {chart.labels.map((l, i) =>
          l ? (
            <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 && l.length > 3 ? "start" : i === chart.labels.length - 1 && l.length > 3 ? "end" : "middle"} fontSize={12} fill="currentColor">
              {l}
            </text>
          ) : null,
        )}
      </svg>
      <div className="flex flex-wrap gap-x-5 gap-y-1 type-small text-muted-foreground">
        {chart.series.length > 1
          ? chart.series.map((s, si) => (
              <span key={s.name} className="inline-flex items-center gap-1.5">
                <span aria-hidden className={cn("inline-block w-5 border-t-2", si === 0 ? "border-link" : "border-foreground", s.dashed && "border-dashed")} />
                {s.name}
              </span>
            ))
          : null}
        <span>Up: {chart.yLabel}</span>
        <span>Across: {chart.xLabel}</span>
      </div>
    </figure>
  );
}

export function ChartView({ chart }: { chart: Chart }) {
  return chart.kind === "bars" ? <Bars chart={chart} /> : <Lines chart={chart} />;
}

/**
 * The class on one line: the middle half as a bar, the median as a tick, and
 * the student's own score as a marker. Totals only, so no single student shows.
 */
export function ClassStrip({ totals, mine, unit, dp }: { totals: ClassTotals; mine: number | null; unit: string; dp: number }) {
  const lo = Math.min(totals.p25 - totals.sd, mine ?? totals.p25, 0);
  const hi = Math.max(totals.p75 + totals.sd, mine ?? totals.p75, 0);
  const span = hi - lo || 1;
  const x = (v: number) => 16 + ((v - lo) / span) * 288;
  const f = (v: number) => `${v.toFixed(dp)}${unit}`;
  return (
    <figure className="min-w-0 space-y-1">
      <svg viewBox="0 0 320 84" className="h-auto w-full max-w-xl text-foreground" role="img" aria-label={`Class: middle half from ${f(totals.p25)} to ${f(totals.p75)}, median ${f(totals.median)}.${mine === null ? "" : ` Your score: ${f(mine)}.`}`}>
        <line x1={16} x2={304} y1={46} y2={46} stroke="currentColor" strokeOpacity={0.25} strokeWidth={1.5} />
        <line x1={x(0)} x2={x(0)} y1={32} y2={60} stroke="currentColor" strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="2 3" />
        <rect x={x(totals.p25)} y={36} width={Math.max(2, x(totals.p75) - x(totals.p25))} height={20} rx={3} fill="currentColor" fillOpacity={0.22} />
        <line x1={x(totals.median)} x2={x(totals.median)} y1={32} y2={60} stroke="currentColor" strokeWidth={2.5} />
        {mine !== null ? (
          <g>
            <circle cx={x(mine)} cy={46} r={7} fill="var(--link)" stroke="var(--background)" strokeWidth={2} />
            <text x={Math.min(300, Math.max(20, x(mine)))} y={22} textAnchor="middle" fontSize={12} fontWeight={700} fill="currentColor">
              You
            </text>
          </g>
        ) : null}
        <text x={x(0)} y={78} textAnchor="middle" fontSize={12} fill="currentColor" fillOpacity={0.75}>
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
