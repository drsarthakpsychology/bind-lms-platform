"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { emptyState, istToday, type LearnState } from "@/lib/learn/engine";
import { initLearnStore, useLearnState } from "@/lib/learn/store";
import { caseKey } from "@/lib/casebook/key";
import { FORMAT_LABEL, LEVEL_ORDER, type CaseFormat, type CaseSummary } from "@/lib/casebook/types";
import { FilterButton, FilterLine } from "@/components/filters/filter-button";
import { useAddressWord } from "@/lib/filters/address";
import { useKeptFilter } from "@/lib/filters/kept";
import { CaseCard } from "./casebook-shelf";
import { backLinkClass } from "@/components/design-system/back-link";

const EMPTY = emptyState();
const PAGE = 12;
type Show = "all" | "new" | "due" | "done";

/**
 * /games/lab/cases: the whole Casebook, filterable by topic, format and
 * status, searchable, shown a page at a time so the library can grow without
 * a cap and the screen stays calm.
 */
export function CasebookIndex({ cases, moduleTitles, serverState, save }: { cases: CaseSummary[]; moduleTitles: Record<string, string>; serverState: LearnState | null; save: (s: LearnState) => Promise<unknown> }) {
  initLearnStore(serverState, save);
  const st = useLearnState(serverState ?? EMPTY);
  const today = istToday();
  const CASEBOOK = cases;
  const [q, setQ] = useAddressWord<string>("q", "");
  const [mod, setMod] = useKeptFilter<string>("casebook-topic", "all");
  const [fmt, setFmt] = useKeptFilter<CaseFormat | "all">("casebook-type", "all");
  const [show, setShow] = useKeptFilter<Show>("casebook-show", "all", ["all", "new", "due", "done"]);
  const [rows, setRows] = useAddressWord<string>("rows", "");
  const n = Math.max(PAGE, Number(rows) || 0);

  const modules = [...new Set(CASEBOOK.map((c) => c.module))].sort((a, b) => (moduleTitles[a] ?? a).localeCompare(moduleTitles[b] ?? b));
  const formats = [...new Set(CASEBOOK.map((c) => c.format))];
  const needle = q.trim().toLowerCase();
  const list = CASEBOOK.filter((c) => {
    const r = st.lab[caseKey(c.id)];
    const due = !!r && r.check !== null && r.recheck.due <= today;
    if (mod !== "all" && c.module !== mod) return false;
    if (fmt !== "all" && c.format !== fmt) return false;
    if (show === "new" && r) return false;
    if (show === "done" && !r) return false;
    if (show === "due" && !due) return false;
    return !needle || c.search.includes(needle);
  }).sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] || a.title.localeCompare(b.title));
  const startHereId = CASEBOOK.filter((c) => c.level === "Foundation" && !st.lab[caseKey(c.id)]).sort((a, b) => a.title.localeCompare(b.title))[0]?.id;
  const reset = () => setRows("");
  const groups = [
    { id: "show", label: "Show", options: [{ value: "all", label: "All" }, { value: "new", label: "Not played" }, { value: "due", label: "Due again" }, { value: "done", label: "Played" }] },
    { id: "topic", label: "Topic", options: [{ value: "all", label: "All topics" }, ...modules.map((m) => ({ value: m, label: moduleTitles[m] ?? m }))] },
    { id: "type", label: "Game type", options: [{ value: "all", label: "All types" }, ...formats.map((f) => ({ value: f, label: FORMAT_LABEL[f] }))] },
  ];
  const values = { show, topic: mod, type: fmt };
  const apply = (v: Record<string, string>) => {
    setShow(v.show as Show);
    setMod(v.topic);
    setFmt(v.type as CaseFormat | "all");
    reset();
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-4xl space-y-6">
      <Link href="/games/lab" className={backLinkClass}>
        <ArrowLeft className="size-4" aria-hidden /> Back to the Lab
      </Link>
      <header>
        <p className="text-eyebrow text-link">Casebook</p>
        <h1 className="text-h1">Clinical games</h1>
        <p className="mt-1 text-sm text-muted-foreground">Every case is fictional.</p>
      </header>

      <div className="space-y-3">
        <div className="flex min-w-0 items-center gap-2">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-md border-2 border-foreground bg-background px-3">
          <Search className="size-4 shrink-0" aria-hidden />
          <span className="sr-only">Search the Casebook</span>
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              reset();
            }}
            placeholder="Search, e.g. lithium, grief, delirium"
            className="min-h-11 w-full bg-transparent outline-none"
          />
        </label>
        <FilterButton groups={groups} values={values} onApply={apply} className="min-h-12 lg:min-h-12" />
        </div>
        <FilterLine groups={groups} values={values} onApply={apply} />
      </div>

      <p className="text-sm font-semibold" aria-live="polite">
        {list.length} game{list.length === 1 ? "" : "s"}
      </p>

      {list.length ? (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
          {list.slice(0, n).map((c) => (
            <li key={c.id}>
              <CaseCard c={c} st={st} today={today} startHere={c.id === startHereId} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-foreground/50 p-6 text-center">
          <p className="font-bold">Nothing matches.</p>
          <button type="button" className="mt-2 font-bold text-link underline" onClick={() => (setQ(""), setMod("all"), setFmt("all"), setShow("all"), reset())}>
            Clear filters
          </button>
        </div>
      )}

      {list.length > n && (
        <button type="button" onClick={() => setRows(String(n + PAGE))} className="min-h-11 w-full rounded-full border-2 border-foreground bg-card px-5 py-2 text-sm font-bold">
          Show more ({list.length - n} left)
        </button>
      )}
    </div>
  );
}
