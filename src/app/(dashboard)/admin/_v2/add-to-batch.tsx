"use client";

import * as React from "react";
import { toast } from "sonner";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { addPeopleToCohort } from "../cohorts/actions";
import { btn, control } from "./kit";
import { cn } from "@/lib/utils";

/** The server takes this many at a time. */
const AT_ONCE = 300;

/**
 * Put the ticked students in a batch, and on its OPD list if asked. It is the
 * same path as Add people (addPeopleToCohort), so they get the batch's course
 * too, and nobody leaves a batch they are already in. No email is sent.
 */
export function AddToBatch({ people, cohorts, open, onOpenChange, onDone }: { people: { email: string }[]; cohorts: { id: string; name: string }[]; open: boolean; onOpenChange: (o: boolean) => void; onDone: () => void }) {
  const id = React.useId();
  const [batch, setBatch] = React.useState(cohorts.length === 1 ? cohorts[0].id : "");
  const [opd, setOpd] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const who = `${people.length} student${people.length === 1 ? "" : "s"}`;

  async function save() {
    if (!batch) return setError("Pick a batch first.");
    setBusy(true);
    setError(null);
    let added = 0;
    let already = 0;
    let failed = 0;
    let opdFailed = false;
    for (let i = 0; i < people.length; i += AT_ONCE) {
      const part = people.slice(i, i + AT_ONCE);
      const r = await addPeopleToCohort(batch, part.map((p) => p.email).join("\n"), { sendEmail: false, scope: "full", opd }).catch(() => null);
      if (!r || r.error) {
        setBusy(false);
        const why = r?.error ?? "Could not save. Check the internet and try again.";
        return setError(added || already ? `${why} ${added + already} are done; pressing again is safe.` : why);
      }
      // A row can carry a reason and still be in the batch (the course roster failed): count it as not finished.
      for (const x of r.rows) {
        if (x.outcome === "failed" || x.reason) failed++;
        else if (x.outcome === "already") already++;
        else added++;
      }
      failed += r.invalid.length;
      if (r.opd === "failed") opdFailed = true;
    }
    setBusy(false);
    const name = cohorts.find((c) => c.id === batch)?.name ?? "the batch";
    const line = `${name}: ${added} added${already ? `, ${already} were in it already` : ""}${opd && !opdFailed ? ", all on the OPD list" : ""}.`;
    if (failed || opdFailed) toast.error(`${line}${failed ? ` ${failed} did not finish, try them again.` : ""}${opdFailed ? " The OPD list did not save for everyone, try again." : ""}`);
    else toast.success(line);
    onOpenChange(false);
    onDone();
  }

  return (
    <MobileBottomSheet
      open={open}
      onOpenChange={(o) => !busy && onOpenChange(o)}
      title={`Add ${who} to a batch`}
      desktop="box"
      footer={
        <button type="button" className={cn(btn.primary, "w-full")} disabled={busy} onClick={() => void save()}>
          {busy ? "Adding" : `Add ${who}`}
        </button>
      }
    >
      <div className="flex min-w-0 flex-col gap-4 pb-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`${id}-b`} className="type-small font-semibold">Batch</label>
          <select id={`${id}-b`} value={batch} onChange={(e) => setBatch(e.target.value)} className={cn(control, "w-full text-base md:text-sm")}>
            <option value="">Pick a batch</option>
            {cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 type-small font-semibold">
          <input type="checkbox" className="size-5 accent-[var(--link)]" checked={opd} onChange={(e) => setOpd(e.target.checked)} />
          Also put them on the OPD list
        </label>
        <p className="type-small text-muted-foreground">They stay in the batches they are in now. No email is sent.</p>
        {error ? <p role="alert" className="type-small font-semibold text-status-alert-fg">{error}</p> : null}
      </div>
    </MobileBottomSheet>
  );
}
