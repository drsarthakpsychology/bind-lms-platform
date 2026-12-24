"use client";

/**
 * "Investigate any case": choose any written work-up to play again, outside
 * the daily slot. Cases are listed by who and where, never by diagnosis.
 */
import * as React from "react";
import { ArrowRight, LoaderCircle, Route, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { card, chip } from "@/lib/games/ui/styles";
import { investigateList, type InvestigateItem } from "./actions";

export function InvestigatePicker({ onPick, busy }: { onPick: (id: string) => void; busy: boolean }) {
  const [cases, setCases] = React.useState<InvestigateItem[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [q, setQ] = React.useState("");
  const [guided, setGuided] = React.useState(false);

  React.useEffect(() => {
    let live = true;
    investigateList()
      .then((r) => {
        if (!live) return;
        if (r.ok) setCases(r.cases);
        else setError(r.error);
      })
      .catch(() => live && setError("This did not load. Check your internet and try again."));
    return () => {
      live = false;
    };
  }, []);

  const term = q.trim().toLowerCase();
  const shown = (cases ?? []).filter((c) => (!guided || c.guided) && (!term || `${c.who} ${c.setting}`.toLowerCase().includes(term)));

  return (
    <section className={cn(card, "space-y-3 p-4")} aria-labelledby="any-case-h">
      <h2 id="any-case-h" className="text-lg font-bold">
        Investigate any case
      </h2>
      <p className="text-sm text-muted-foreground">Play any case again from the start. Replays are not saved and earn no points.</p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search by name or place</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or place" className="min-h-11 w-full rounded-md border-2 border-foreground bg-card pl-9 pr-3" />
        </label>
        <button type="button" aria-pressed={guided} onClick={() => setGuided((g) => !g)} className={cn("inline-flex min-h-11 items-center gap-2 rounded-md border-2 border-foreground px-3 text-sm font-bold", guided ? "bg-foreground text-background" : "bg-card hover:bg-accent")}>
          <Route className="size-4" aria-hidden /> With the consultant&apos;s path
        </button>
      </div>
      {error ? (
        <p role="status" className="text-sm font-semibold">
          {error}
        </p>
      ) : !cases ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" aria-hidden /> Loading cases…
        </p>
      ) : shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">No case matches that.</p>
      ) : (
        <ul className="max-h-[32rem] space-y-2 overflow-y-auto pr-1">
          {shown.map((c) => (
            <li key={c.id}>
              <button type="button" disabled={busy} onClick={() => onPick(c.id)} className="flex min-h-11 w-full items-start gap-3 rounded-md border-2 border-foreground bg-card p-3 text-left hover:bg-accent disabled:opacity-50">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{c.who}</span>
                  <span className="block text-sm text-muted-foreground">{c.setting}</span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    <span className={cn(chip, "bg-card text-xs")}>Level {c.difficulty}/3</span>
                    {c.guided ? <span className={cn(chip, "bg-card text-xs")}>Consultant&apos;s path</span> : null}
                  </span>
                </span>
                <ArrowRight className="mt-1 size-4 shrink-0" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
