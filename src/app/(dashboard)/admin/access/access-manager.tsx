"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, RotateCcw, Search, ToggleLeft, ToggleRight, X } from "lucide-react";
import { resetFor, setFeatureFor, setScopeFor } from "./actions";
import { FilterButton, FilterLine } from "@/components/filters/filter-button";
import type { FilterGroup, FilterValues } from "@/lib/filters/filters";
import type { ResetKey } from "@/lib/access/features";
import { cn } from "@/lib/utils";
import { btn, control } from "../_v2/kit";
import { SAVE_FAILED } from "@/components/ds/save";
import { useRowPatches } from "@/components/admin/optimistic";

export type AccessRow = {
  id: string;
  email: string;
  name: string | null;
  scope: "full" | "lectures_only";
  locked: boolean;
  cohortIds: string[];
  off: string[];
};

type Opt = { key: string; label: string };
type Job = "level" | "section" | "reset";

const pick = cn(control, "max-w-full");

/**
 * One table for every student. Tick rows (or "all shown"), then pick one job
 * in the bar: Full / Lectures only, a section off or on, or start an area again.
 */
export function AccessManager({
  rows,
  cohorts,
  features,
  resets,
  initialQuery,
  initialCohort,
  v2 = false,
}: {
  /** Admin v2: the bar is a quiet hairline bar, rows are hairlines with 44px targets, status in words. Class names only. */
  v2?: boolean;
  rows: AccessRow[];
  cohorts: { id: string; name: string; courseId: string | null }[];
  features: (Opt & { group: string })[];
  resets: Opt[];
  initialQuery: string;
  initialCohort: string;
}) {
  const router = useRouter();
  const [q, setQ] = React.useState(initialQuery);
  const [cohort, setCohort] = React.useState(initialCohort);
  const [scopeFilter, setScopeFilter] = React.useState<"" | "full" | "lectures_only">("");
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [feature, setFeature] = React.useState(features[0]?.key ?? "");
  const [reset, setReset] = React.useState<string>(resets[0]?.key ?? "");
  const [job, setJob] = React.useState<Job>("level");
  const [busy, setBusy] = React.useState<string | null>(null);
  const [sure, setSure] = React.useState(false);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);

  // Rows show the new access at once; if the save fails they go back and the line says why.
  const patch = useRowPatches<Partial<Pick<AccessRow, "scope" | "off">>>(rows);
  const sending = React.useRef(false);
  const view = rows.map((r) => {
    const p = patch.patches.get(r.id);
    return p ? { ...r, ...p } : r;
  });

  const cohortName = React.useMemo(() => new Map(cohorts.map((c) => [c.id, c.name])), [cohorts]);
  const featureName = React.useMemo(() => new Map(features.map((f) => [f.key, f.label])), [features]);
  const resetName = React.useMemo(() => new Map(resets.map((r) => [r.key, r.label])), [resets]);
  const needle = q.trim().toLowerCase();
  const shown = view.filter(
    (r) =>
      (!needle || `${r.name ?? ""} ${r.email}`.toLowerCase().includes(needle)) &&
      (!cohort || (cohort === "none" ? r.cohortIds.length === 0 : r.cohortIds.includes(cohort))) &&
      (!scopeFilter || r.scope === scopeFilter),
  );
  const allPicked = shown.length > 0 && shown.every((r) => picked.has(r.id));
  const ids = [...picked];

  const run = async (
    key: string,
    fn: () => Promise<{ error: string | null; done: number }>,
    ok: (n: number) => string,
    change?: (r: AccessRow) => Partial<Pick<AccessRow, "scope" | "off">>,
  ) => {
    if (sending.current) return;
    sending.current = true;
    const touched = view.filter((r) => picked.has(r.id));
    if (change) for (const r of touched) patch.set([r.id], { ...patch.patches.get(r.id), ...change(r) });
    setBusy(key);
    setMsg(null);
    const res = await fn().catch(() => ({ error: SAVE_FAILED, done: 0 }));
    sending.current = false;
    setBusy(null);
    setSure(false);
    if (res.error) {
      if (change) patch.drop(touched.map((r) => r.id));
      setMsg({ ok: false, text: `Nothing changed. ${res.error}` });
      return;
    }
    if (change) patch.settle(touched.map((r) => r.id));
    setMsg({ ok: true, text: ok(res.done) });
    router.refresh();
  };

  const counts = { full: view.filter((r) => r.scope === "full").length, lectures: view.filter((r) => r.scope === "lectures_only").length };
  const groups: FilterGroup[] = [
    { id: "cohort", label: "Batch", options: [{ value: "", label: "Every batch" }, ...cohorts.map((c) => ({ value: c.id, label: c.name })), { value: "none", label: "In no batch" }] },
    { id: "scope", label: "Access", options: [{ value: "", label: "Everyone" }, { value: "full", label: "Full access", count: counts.full }, { value: "lectures_only", label: "Lectures only", count: counts.lectures }] },
  ];
  const values: FilterValues = { cohort, scope: scopeFilter };
  const apply = (v: FilterValues) => {
    setCohort(v.cohort);
    setScopeFilter(v.scope as typeof scopeFilter);
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex min-w-0 items-center gap-2">
        <div className="relative min-w-0 flex-1 md:max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or email"
            aria-label="Search students"
            className="h-11 w-full rounded-2xl border-2 border-foreground bg-card pr-10 pl-10 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
          />
          {q ? (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-md hover:bg-muted">
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </div>
        <FilterButton groups={groups} values={values} onApply={apply} />
      </div>
      <FilterLine groups={groups} values={values} onApply={apply} className="-mt-2" />

      {/* Bulk bar */}
      <div data-keep={v2 ? "" : undefined} className={v2 ? "sticky top-0 z-20 space-y-2 border-y border-[var(--ds-card-line)] bg-background py-2 md:top-[var(--top-h)]" : "sticky top-0 z-20 space-y-2 md:top-[var(--top-h)] rounded-2xl border-2 border-foreground bg-brand p-3 text-brand-foreground hard-shadow-sm"}>
        <div className="flex flex-wrap items-center gap-2">
          <label className={v2 ? "flex min-h-11 items-center gap-2 pr-2 type-small font-semibold" : "flex items-center gap-2 text-sm font-bold"}>
            <input
              type="checkbox"
              checked={allPicked}
              onChange={() => setPicked(allPicked ? new Set() : new Set(shown.map((r) => r.id)))}
              className="size-4 accent-[#cdf24b]"
              aria-label="Tick everyone shown"
            />
            {picked.size ? `${picked.size} ticked` : `Tick all ${shown.length}`}
          </label>
          {picked.size ? (
            <button type="button" onClick={() => { setPicked(new Set()); setSure(false); }} className={v2 ? "min-h-11 px-2 type-small font-semibold underline underline-offset-4" : "text-xs font-semibold underline"}>
              Clear
            </button>
          ) : null}
          {picked.size ? null : <span className="type-small text-muted-foreground">Tick students to change what they can open.</span>}
        </div>
        {/* One job at a time: pick what to change, then only its own buttons show. */}
        {picked.size ? (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={job}
              onChange={(e) => {
                setJob(e.target.value as Job);
                setSure(false);
              }}
              aria-label="What to change"
              className={pick}
            >
              <option value="level">How much they can open</option>
              <option value="section">One section, on or off</option>
              <option value="reset">Start something again</option>
            </select>
            {job === "level" ? (
              <>
                <button type="button" disabled={busy !== null} onClick={() => run("full", () => setScopeFor(ids, "full"), (n) => `${n} can now open everything.`, () => ({ scope: "full" }))} className={btn.primary}>
                  {busy === "full" ? <Loader2 className="animate-spin" aria-hidden /> : null} Everything
                </button>
                <button type="button" disabled={busy !== null} onClick={() => run("lec", () => setScopeFor(ids, "lectures_only"), (n) => `${n} can now open lectures only.`, () => ({ scope: "lectures_only" }))} className={btn.quiet}>
                  {busy === "lec" ? <Loader2 className="animate-spin" aria-hidden /> : null} Lectures only
                </button>
              </>
            ) : job === "section" ? (
              <>
                <select value={feature} onChange={(e) => setFeature(e.target.value)} aria-label="Section" className={pick}>
                  {["Sections", "Practice tools"].map((g) => (
                    <optgroup key={g} label={g}>
                      {features
                        .filter((f) => f.group === g)
                        .map((f) => (
                          <option key={f.key} value={f.key}>
                            {f.label}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
                <button type="button" disabled={busy !== null} onClick={() => run("on", () => setFeatureFor(ids, feature, false), (n) => `${featureName.get(feature)} back on for ${n}.`, (r) => ({ off: r.off.filter((f) => f !== feature) }))} className={btn.quiet}>
                  <ToggleRight aria-hidden /> Turn on
                </button>
                <button type="button" disabled={busy !== null} onClick={() => run("off", () => setFeatureFor(ids, feature, true), (n) => `${featureName.get(feature)} switched off for ${n}.`, (r) => ({ off: r.off.includes(feature) ? r.off : [...r.off, feature] }))} className={btn.quiet}>
                  <ToggleLeft aria-hidden /> Turn off
                </button>
              </>
            ) : (
              <>
                <select
                  value={reset}
                  onChange={(e) => {
                    setReset(e.target.value);
                    setSure(false);
                  }}
                  aria-label="What to start again"
                  className={pick}
                >
                  {resets.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <button type="button" disabled={busy !== null} onClick={() => (sure ? run("reset", () => resetFor(ids, reset as ResetKey), (n) => `Started again for ${n}.`) : setSure(true))} className={sure ? btn.danger : btn.quiet}>
                  <RotateCcw aria-hidden /> {sure ? `Yes, start again for ${picked.size}` : "Start again"}
                </button>
                {sure ? (
                  <button type="button" className={btn.ghost} disabled={busy !== null} onClick={() => setSure(false)}>
                    Cancel
                  </button>
                ) : null}
              </>
            )}
          </div>
        ) : null}
        {sure && picked.size ? (
          <p className="text-xs font-semibold">
            Starting again deletes {resetName.get(reset) ?? "their saved progress"} for {picked.size} {picked.size === 1 ? "student" : "students"}. It can&apos;t be undone.
          </p>
        ) : null}
      </div>

      {msg ? (
        <p role={msg.ok ? "status" : "alert"} className={cn("rounded-xl border-2 px-3 py-2 text-sm font-semibold", msg.ok ? "border-foreground bg-muted" : "border-destructive bg-status-alert-bg text-status-alert-fg")}>
          {msg.text}
        </p>
      ) : null}

      {/* Rows */}
      {shown.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-foreground/30 p-6 text-center text-sm font-semibold text-muted-foreground">Nobody matches.</p>
      ) : (
        <ul className={v2 ? "flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]" : "divide-y-2 divide-foreground/10 overflow-hidden rounded-2xl border-2 border-foreground bg-card"}>
          {shown.map((r) => (
            <li key={r.id} className={v2 ? "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 py-1.5" : "flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2.5"}>
              <label className={v2 ? "-ml-3 grid size-11 shrink-0 cursor-pointer place-items-center" : "contents"}>
              <input
                type="checkbox"
                checked={picked.has(r.id)}
                onChange={() =>
                  setPicked((s) => {
                    const n = new Set(s);
                    if (n.has(r.id)) n.delete(r.id);
                    else n.add(r.id);
                    return n;
                  })
                }
                aria-label={`Tick ${r.email}`}
                className="size-4 accent-[#1d44d8]"
              />
              </label>
              <Link href={`/admin/students/${r.id}`} className={v2 ? "flex min-h-11 min-w-0 flex-1 basis-48 flex-col justify-center" : "min-w-0 flex-1 basis-48"}>
                <span className={v2 ? "block type-small font-semibold [overflow-wrap:anywhere] hover:underline" : "block truncate text-sm font-bold hover:underline"}>{r.name || r.email.split("@")[0]}</span>
                <span className={v2 ? "block type-small text-muted-foreground [overflow-wrap:anywhere]" : "block truncate text-caption text-muted-foreground"}>{r.email}</span>
              </Link>
              <span className="flex flex-wrap gap-1">
                {r.cohortIds.map((c) => (
                  <Link key={c} href={`/admin/cohorts/${c}`} className={v2 ? "inline-flex min-h-11 items-center px-1 type-small text-muted-foreground underline-offset-4 hover:text-foreground hover:underline lg:pointer-fine:min-h-0" : "rounded-full border-2 border-foreground/30 px-2 text-[0.7rem] font-bold hover:border-foreground"}>
                    {cohortName.get(c) ?? "Batch"}
                  </Link>
                ))}
              </span>
              <span
                className={
                  v2
                    ? "whitespace-nowrap type-small font-semibold"
                    : cn("whitespace-nowrap rounded-full border-2 border-foreground px-2.5 py-0.5 text-xs font-bold", r.scope === "full" ? "bg-primary text-primary-foreground" : "bg-card")
                }
              >
                {r.scope === "full" ? "Full" : "Lectures only"}
              </span>
              {r.locked ? <span className={v2 ? "type-small font-semibold text-status-alert-fg" : "rounded-full border-2 border-destructive px-2 text-xs font-bold text-status-alert-fg"}>Locked</span> : null}
              {r.off.length ? (
                <span className="flex w-full flex-wrap gap-1 pl-7 sm:w-auto sm:pl-0">
                  {r.off.map((f) => (
                    <span key={f} className={v2 ? "type-small text-muted-foreground" : "rounded-full bg-foreground px-2 py-0.5 text-[0.7rem] font-bold text-background"} title="Switched off">
                      {featureName.get(f) ?? f} off
                    </span>
                  ))}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
