"use client";

import * as React from "react";

import type { ClinicRoundAdmin } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Block, Empty, Notice, btn, control } from "../../_v2/kit";
import { Msg, useAct, type PrefsActions } from "./round";
import { TIME_WORD, leadsLiveLines, suggestLine } from "./round-logic";

/**
 * OPD schedule, step 2 (admin): pick the leads, while answers are open or
 * after. Each lead gets a team of their time of day. The suggestion and the
 * live line say how many to pick.
 */
export function RoundLeads({ data, patch, canWrite }: { data: ClinicRoundAdmin; patch: PrefsActions["patch"]; canWrite: boolean }) {
  const r = data.round;
  const [leads, setLeads] = React.useState<string[]>(r?.leadIds ?? []);
  const [q, setQ] = React.useState("");
  const { pending, msg, act } = useAct();
  if (!r || r.status === "cancelled") return null;
  if (r.status === "published" || r.status === "publishing") return <Empty>The schedule is published. Change a lead in the Published tab.</Empty>;
  const live = leadsLiveLines(data.people, leads);
  const saved = [...(r.leadIds ?? [])].sort().join() === [...leads].sort().join();
  const needle = q.trim().toLowerCase();
  // Only students on the OPD list can lead (a lead off the list is still shown, to untick).
  const pickable = data.people.filter((p) => p.taking !== false || leads.includes(p.userId));
  const shown = needle ? pickable.filter((p) => `${p.name ?? ""} ${p.roll ?? ""}`.toLowerCase().includes(needle)) : pickable;
  const leadPeople = data.people.filter((p) => leads.includes(p.userId));

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-5)]">
      <p className="max-w-[75ch] type-small">{suggestLine(data)}</p>
      <div role="status" className="flex min-w-0 flex-col gap-1">
        {live.map((l) => (
          <p key={l.text} className={cn("max-w-[75ch] type-small type-num [overflow-wrap:anywhere]", l.alert ? "font-semibold text-status-alert-fg" : undefined)}>
            {l.text}
          </p>
        ))}
      </div>
      {canWrite ? (
        <Block title="Pick leads" count={leads.length}>
          <input type="search" aria-label="Find a student" placeholder="Find a student" value={q} onChange={(e) => setQ(e.target.value)} className={cn(control, "w-full sm:w-72")} />
          <fieldset className="min-w-0">
            <legend className="sr-only">Pick leads</legend>
            <ul className="grid min-w-0 grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((p) => (
                <li key={p.userId} className="min-w-0">
                  <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-3 lg:pointer-fine:min-h-9">
                    <input
                      type="checkbox"
                      checked={leads.includes(p.userId)}
                      onChange={(e) => setLeads((l) => (e.target.checked ? [...l, p.userId] : l.filter((x) => x !== p.userId)))}
                      className="size-5 shrink-0 accent-[var(--link)]"
                    />
                    <span className="min-w-0 type-small [overflow-wrap:anywhere]">
                      {p.name ?? "Student"}
                      <span className="ml-2 text-muted-foreground">{p.timePref ? TIME_WORD[p.timePref] : "Not answered"}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <button type="button" disabled={pending !== null || saved} className={btn.primary} onClick={() => act("leads", () => patch(r.id, { action: "leads", leadIds: leads }), () => "Leads saved.")}>
              {pending ? "Saving" : "Save leads"}
            </button>
            {saved && leads.length ? <span className="type-small text-muted-foreground">Saved.</span> : null}
          </div>
          {r.status === "draft" && !saved ? <Notice>The schedule was made with the earlier leads. Make it again after you save.</Notice> : null}
          <Msg msg={msg} />
        </Block>
      ) : (
        <Block title="Leads" count={leadPeople.length}>
          {leadPeople.length ? <p className="type-small [overflow-wrap:anywhere]">{leadPeople.map((p) => p.name ?? "Student").join(", ")}</p> : <Empty>No leads picked yet.</Empty>}
        </Block>
      )}
    </div>
  );
}
